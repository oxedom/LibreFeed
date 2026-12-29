// What to hide. Pure functions over Instagram's own JSON: no DOM, no network, no text matching.
globalThis.__libreScrollRules = (() => {
  const DEFAULTS = Object.freeze({
    suggested: true, // posts from accounts you don't follow
    collabs: true,   // "friend and stranger" posts: joint posts with anyone you don't follow
    ads: true,       // feed and story ads
    people: true,    // "Suggested for you" accounts
    reels: true,     // Reels tab, and unconnected Reels in the viewer
    explore: true,   // Explore grid (search keeps working)
    following: false, // open Home on Instagram's chronological Following feed (it has no stories row)
  });

  const FEED = 'xdt_api__v1__feed__timeline__connection';
  const REELS = 'xdt_api__v1__clips__home__connection_v2';
  const STORY_ADS = 'xdt_injected_story_units';
  const SIMILAR = 'xdt_api__v1__discover__chaining'; // "Suggested for you" on profiles
  const MAX_EMPTY_PAGES = 5;
  const NEEDLE = new RegExp(`"(?:${FEED}|${REELS}|${STORY_ADS}|${SIMILAR}|ayml|sectional_items)"`);

  const mightMatch = (text) => text.length > 100 && NEEDLE.test(text);

  const authors = (media) => [media.user, ...(media.coauthor_producers || [])].filter(Boolean);
  const isViewer = (p, ctx) => Boolean(ctx.viewerId) && String(p.pk ?? p.id) === ctx.viewerId;

  // Shown because of someone you follow: the author, a co-author, or you.
  // Missing follow data counts as connected, so a schema change shows too much rather than hiding friends.
  function isConnected(media, ctx) {
    const people = authors(media);
    if (!people.length) return true;
    return people.some((p) => {
      if (isViewer(p, ctx)) return true;
      const following = p.friendship_status?.following;
      return following === undefined || following === null ? p === media.user : following;
    });
  }

  // A joint post where at least one account is known not to be followed. Your own collabs never count.
  function isMixedCollab(media, ctx) {
    const people = authors(media);
    return people.length > 1
      && !people.some((p) => isViewer(p, ctx))
      && people.some((p) => p.friendship_status?.following === false);
  }

  // Returns the kind of junk a feed item is, or null to keep it.
  function classify(node, ctx) {
    if (!node) return null;
    if (node.ad || node.ad4ad_in_webfeed || node.explore_story?.ad) return 'ads';
    if (node.suggested_users) return 'people';
    if (node.stories_netego || node.bloks_netego) return 'suggested';
    const media = node.media || node.explore_story?.media;
    if (media) {
      if (!isConnected(media, ctx)) return 'suggested';
      return isMixedCollab(media, ctx) ? 'collabs' : null;
    }
    return node.explore_story ? 'suggested' : null;
  }

  function cleanFeed(conn, s, ctx, count) {
    if (!Array.isArray(conn?.edges)) return;
    const before = conn.edges.length;
    conn.edges = conn.edges.filter((e) => {
      const kind = classify(e?.node, ctx);
      if (!kind || !s[kind]) return true;
      count(kind);
      return false;
    });
    // Once friends' posts run out, Instagram pages through suggestions forever. End the feed instead.
    if (conn.edges.length) ctx.emptyPages = 0;
    else if (before && (ctx.emptyPages = (ctx.emptyPages || 0) + 1) >= MAX_EMPTY_PAGES && conn.page_info) {
      conn.page_info.has_next_page = false;
    }
  }

  function cleanReels(conn, s, ctx, count) {
    if (!s.reels || !Array.isArray(conn?.edges)) return;
    conn.edges = conn.edges.filter((e) => {
      const media = e?.node?.media;
      // Keep the Reel you actually opened (e.g. from a DM), whoever made it.
      if (!media || (ctx.openCode && media.code === ctx.openCode)) return true;
      const kind = !isConnected(media, ctx) ? 'reels' : s.collabs && isMixedCollab(media, ctx) ? 'collabs' : null;
      if (kind) count(kind);
      return !kind;
    });
    // Reels are nearly all unconnected. Stop here instead of paging forever through filtered-out results.
    if (conn.page_info) conn.page_info.has_next_page = false;
  }

  // Edits a parsed payload in place.
  function clean(root, s, ctx = {}, count = () => {}) {
    const stack = [root];
    while (stack.length) {
      const o = stack.pop();
      if (!o || typeof o !== 'object') continue;
      if (Array.isArray(o)) { for (const v of o) stack.push(v); continue; }
      if (s.explore && Array.isArray(o.sectional_items) && 'more_available' in o) {
        o.sectional_items = [];
        o.more_available = false;
        o.auto_load_more_enabled = false;
        continue;
      }
      for (const key in o) {
        const v = o[key];
        if (key === FEED) cleanFeed(v, s, ctx, count);
        else if (key === REELS) cleanReels(v, s, ctx, count);
        else if (key === STORY_ADS) {
          if (s.ads && v?.ad_media_items?.length) {
            v.ad_media_items.forEach(() => count('ads'));
            v.ad_media_items = [];
          }
        } else if (key === 'ayml') {
          if (s.people && Array.isArray(v?.groups)) v.groups = [];
        } else if (key === SIMILAR) {
          if (s.people && Array.isArray(v?.users)) v.users = [];
        } else if (v && typeof v === 'object') stack.push(v);
      }
    }
    return root;
  }

  // Where a URL should go instead, or null to leave it alone.
  function reroute(href, s) {
    const url = new URL(href);
    if (url.hostname !== 'www.instagram.com') return null;
    const home = s.following ? '/?variant=following' : '/';
    if (s.reels && /^\/reels\/?$/.test(url.pathname)) return home;
    if (s.people && /^\/explore\/people(\/|$)/.test(url.pathname)) return home;
    if (s.following && url.pathname === '/' && !url.searchParams.has('variant')) {
      url.searchParams.set('variant', 'following');
      return url.pathname + url.search + url.hash;
    }
    return null;
  }

  return { DEFAULTS, mightMatch, isConnected, classify, clean, reroute };
})();
