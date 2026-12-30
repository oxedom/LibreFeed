// What to hide. Pure functions over Instagram's own JSON: no DOM, no network, no text matching.
globalThis.__libreFeedRules = (() => {
  const DEFAULTS = Object.freeze({
    suggested: true, // posts from accounts you don't follow
    collabs: true,   // "friend and stranger" posts: joint posts with anyone you don't follow
    ads: true,       // feed and story ads
    people: true,    // "Suggested for you" accounts
    reels: true,     // Reels tab, and unconnected Reels in the viewer
    explore: true,   // Explore grid (search keeps working)
    stories: false,  // the stories row on Home, friends included
    likes: false,    // like and view counts
    comments: false, // comments, and the box to write one
    badge: false,    // the notification count on the heart
    threads: false,  // links to Threads (hide.css)
    grayscale: false, // no color (hide.css)
    inbox: false,    // open Home on Messages. Wins over `following`
    following: false, // open Home on Instagram's chronological Following feed (it has no stories row)
  });

  const FEED = 'xdt_api__v1__feed__timeline__connection';
  const REELS = 'xdt_api__v1__clips__home__connection_v2';
  const STORY_ADS = 'xdt_injected_story_units';
  const SIMILAR = 'xdt_api__v1__discover__chaining'; // "Suggested for you" on profiles
  const STORIES = 'xdt_api__v1__feed__reels_tray'; // the stories row on Home
  const BADGE = 'xdt_notification_badge';
  // Instagram's own switches, which authors use to hide the counts or turn comments off.
  const LIKES = 'like_and_view_counts_disabled';
  const COMMENTS = ['comments_disabled', 'commenting_disabled_for_viewer'];
  const MAX_EMPTY_PAGES = 5;
  const SIDEBAR_SIZE = 5; // accounts the sidebar box shows
  const NEEDLE = new RegExp(`"(?:${FEED}|${REELS}|${STORY_ADS}|${SIMILAR}|${STORIES}|${BADGE}|ayml|sectional_items)"`);

  const switches = (s) => [...(s.likes ? [LIKES] : []), ...(s.comments ? COMMENTS : [])];

  // Nearly every response with a post in it has these switches, so only look for them when they're wanted.
  const mightMatch = (text, s = DEFAULTS) => text.length > 100 && (NEEDLE.test(text) || switches(s).some((key) => text.includes(`"${key}"`)));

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

  // If a feed starts with nothing at all, Instagram shows its new-user screen: no stories, and it never loads more.
  // So an emptied page keeps one item of a kind that Instagram counts but doesn't draw. It carries the ID of the item
  // it replaces, because Instagram may send back the IDs it has shown.
  function standIn(edge) {
    const { media, explore_story: story, ad } = edge?.node || {};
    const id = media?.id ?? story?.media?.id ?? ad?.items?.[0]?.id ?? ad?.ad_id ?? '0';
    const blank = Object.entries(edge?.node || {}).map(([key, v]) => [key, v && typeof v === 'object' ? null : v]);
    return { ...edge, node: { ...Object.fromEntries(blank), stories_netego: { id } } };
  }

  function cleanFeed(conn, s, ctx, count) {
    if (!Array.isArray(conn?.edges)) return;
    const [first] = conn.edges;
    conn.edges = conn.edges.filter((e) => {
      const kind = classify(e?.node, ctx);
      if (!kind || !s[kind]) return true;
      count(kind, e.node.suggested_users?.suggestions?.length || 1);
      return false;
    });
    // Once friends' posts run out, Instagram pages through suggestions forever. End the feed instead.
    if (conn.edges.length) ctx.emptyPages = 0;
    else if (first) {
      ctx.emptyPages = (ctx.emptyPages || 0) + 1;
      if (ctx.emptyPages >= MAX_EMPTY_PAGES && conn.page_info) {
        conn.page_info.has_next_page = false;
        ctx.ranDry = true; // page.js opens the Following feed if this leaves Home blank
      }
      conn.edges = [standIn(first)];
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

  // Explore nests its tiles differently per layout, but every tile is a `media` object.
  function countMedia(root) {
    let n = 0;
    const stack = [root];
    while (stack.length) {
      for (const [key, v] of Object.entries(stack.pop())) {
        if (!v || typeof v !== 'object') continue;
        if (key === 'media') n++;
        else stack.push(v);
      }
    }
    return n;
  }

  // Posts turn up in every kind of response, so this looks everywhere, including inside the feeds.
  function flip(root, keys, comments) {
    const stack = [root];
    while (stack.length) {
      const o = stack.pop();
      for (const key of keys) if (key in o) o[key] = true;
      if (comments && Array.isArray(o.preview_comments)) o.preview_comments = [];
      // Turning comments off removes the button but leaves its number behind. Instagram shows no number for 0.
      if (comments && typeof o.comment_count === 'number') o.comment_count = 0;
      for (const v of Object.values(o)) if (v && typeof v === 'object') stack.push(v);
    }
  }

  // What Instagram sends when there are no notifications: a total of 0, and null for each kind.
  function zero(badge) {
    if ('total_count' in badge) badge.total_count = 0;
    const kinds = badge.activity_badge_counts;
    if (kinds) for (const kind in kinds) kinds[kind] = null;
  }

  // Edits a parsed payload in place, and calls count(kind, howMany) for what it removes.
  function clean(root, s, ctx = {}, count = () => {}) {
    const stack = [root];
    while (stack.length) {
      const o = stack.pop();
      if (!o || typeof o !== 'object') continue;
      if (Array.isArray(o)) { for (const v of o) stack.push(v); continue; }
      if (s.explore && Array.isArray(o.sectional_items) && 'more_available' in o) {
        count('explore', countMedia(o.sectional_items));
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
            count('ads', v.ad_media_items.length);
            v.ad_media_items = [];
          }
        } else if (key === STORIES) {
          if (s.stories && Array.isArray(v?.tray)) v.tray = [];
        } else if (key === BADGE) {
          // Instagram sends zeros when there is nothing new. Without the counts it drops the whole heart.
          if (s.badge && v?.badge_count) zero(v.badge_count);
        } else if (key === 'ayml') {
          if (s.people && Array.isArray(v?.groups)) {
            // Instagram sends the sidebar's accounts, then a longer list repeating them. Count what the box would have shown.
            const people = v.groups.reduce((n, group) => n + (group?.items?.length || 0), 0);
            if (people && !ctx.sidebarCounted) {
              ctx.sidebarCounted = true;
              count('people', Math.min(people, SIDEBAR_SIZE));
            }
            v.groups = [];
          }
        } else if (key === SIMILAR) {
          if (s.people && Array.isArray(v?.users)) {
            count('people', v.users.length);
            v.users = [];
          }
        } else if (v && typeof v === 'object') stack.push(v);
      }
    }
    const keys = switches(s);
    if (keys.length && root && typeof root === 'object') flip(root, keys, s.comments);
    return root;
  }

  // Where a URL should go instead, or null to leave it alone.
  function reroute(href, s) {
    const url = new URL(href);
    if (url.hostname !== 'www.instagram.com') return null;
    const home = s.inbox ? '/direct/inbox/' : s.following ? '/?variant=following' : '/';
    if (s.reels && /^\/reels\/?$/.test(url.pathname)) return home;
    if (s.people && /^\/explore\/people(\/|$)/.test(url.pathname)) return home;
    if (s.inbox && url.pathname === '/') return home;
    if (s.following && url.pathname === '/' && !url.searchParams.has('variant')) {
      url.searchParams.set('variant', 'following');
      return url.pathname + url.search + url.hash;
    }
    return null;
  }

  // Where to go when Home ran dry: the Following feed, which has no suggestions. Null anywhere else, so it can't loop.
  function fallback(href) {
    const url = new URL(href);
    return url.pathname === '/' && !url.searchParams.has('variant') ? '/?variant=following' : null;
  }

  return { DEFAULTS, mightMatch, isConnected, classify, clean, reroute, fallback };
})();
