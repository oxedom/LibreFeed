import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

(0, eval)(readFileSync(new URL('../extension/rules.js', import.meta.url), 'utf8'));
const { DEFAULTS, clean, mightMatch, reroute, fallback } = globalThis.__libreFeedRules;

const FEED = 'xdt_api__v1__feed__timeline__connection';
const REELS = 'xdt_api__v1__clips__home__connection_v2';
const user = (name, following) => ({ pk: name, username: name, friendship_status: { following } });
const media = (name, following, extra = {}) => ({ code: name, user: user(name, following), coauthor_producers: [], ...extra });
const feed = (...nodes) => ({ data: { [FEED]: { edges: nodes.map((node) => ({ node })), page_info: { has_next_page: true } } } });
const run = (payload, off = {}, ctx) => {
  const hidden = {};
  clean(payload, { ...DEFAULTS, ...off }, ctx, (k, n = 1) => { hidden[k] = (hidden[k] || 0) + n; });
  return hidden;
};
const codes = (p) => p.data[FEED].edges.map(({ node }) => (node.media || node.explore_story?.media)?.code ?? Object.keys(node)[0]);

const mixed = () => feed(
  { media: media('friend', true) },
  { ad: { ad_id: '1' } },
  { explore_story: { media: media('stranger', false) } },
  { suggested_users: { suggestions: [] } },
  { media: media('unfollowed', false) },
  { end_of_feed_demarcator: { id: 'x' } },
);

test('feed keeps only people you follow', () => {
  const p = mixed();
  assert.deepEqual(run(p), { ads: 1, suggested: 2, people: 1 });
  assert.deepEqual(codes(p), ['friend', 'end_of_feed_demarcator']);
  assert.equal(p.data[FEED].page_info.has_next_page, true);
});

test('each toggle only affects its own kind', () => {
  let p = mixed(); run(p, { ads: false });
  assert.deepEqual(codes(p), ['friend', 'ad', 'end_of_feed_demarcator']);
  p = mixed(); run(p, { suggested: false });
  assert.deepEqual(codes(p), ['friend', 'stranger', 'unfollowed', 'end_of_feed_demarcator']);
  p = mixed(); run(p, { people: false });
  assert.deepEqual(codes(p), ['friend', 'suggested_users', 'end_of_feed_demarcator']);
});

test('mixed collabs are hidden, whoever posted them', () => {
  const page = () => feed(
    { media: media('all-friends', true, { coauthor_producers: [user('b', true)] }) },
    { media: media('friend-and-stranger', true, { coauthor_producers: [user('x', false)] }) },
    { media: media('stranger-and-friend', false, { coauthor_producers: [user('b', true)] }) },
    { media: media('mine', false, { user: user('42', false), coauthor_producers: [user('x', false)] }) },
    { media: media('unknown', true, { coauthor_producers: [{ pk: '9' }] }) },
  );
  let p = page();
  assert.deepEqual(run(p, {}, { viewerId: '42' }), { collabs: 2 });
  assert.deepEqual(codes(p), ['all-friends', 'mine', 'unknown']);
  p = page();
  assert.deepEqual(run(p, { collabs: false }, { viewerId: '42' }), {});
  assert.equal(codes(p).length, 5);
});

test('with the collab toggle off, one followed co-author is enough', () => {
  const p = feed(
    { media: media('collab', false, { coauthor_producers: [user('x', false), user('friend', true)] }) },
    { media: media('strangers', false, { coauthor_producers: [user('x', false)] }) },
  );
  run(p, { collabs: false });
  assert.deepEqual(codes(p), ['collab']);
});

test('your own posts stay, and missing follow data fails open', () => {
  const p = feed({ media: media('42', false) }, { media: { code: 'unknown', user: { pk: '7' } } });
  run(p, {}, { viewerId: '42' });
  assert.deepEqual(codes(p), ['42', 'unknown']);
});

test('embedded page payloads are cleaned at any depth', () => {
  const p = mixed();
  run({ require: [['ScheduledServerJS', 'handle', null, [{ __bbox: { result: p } }]]] });
  assert.deepEqual(codes(p), ['friend', 'end_of_feed_demarcator']);
});

test('reels viewer keeps the opened reel and followed people, then stops', () => {
  const p = { data: { [REELS]: { edges: ['opened', 'stranger'].map((n) => ({ node: { media: media(n, false) } })).concat({ node: { media: media('friend', true) } }), page_info: { has_next_page: true } } } };
  assert.deepEqual(run(p, {}, { openCode: 'opened' }), { reels: 1 });
  assert.deepEqual(p.data[REELS].edges.map((e) => e.node.media.code), ['opened', 'friend']);
  assert.equal(p.data[REELS].page_info.has_next_page, false);
});

test('story ads, sidebar people and the explore grid are emptied', () => {
  const p = { data: { xdt_injected_story_units: { ad_media_items: [{}, {}] }, ayml: { groups: [{ items: [{}, {}, {}] }] }, xdt_api__v1__discover__chaining: { users: [{}, {}] } } };
  assert.deepEqual(run(p), { ads: 2, people: 5 });
  assert.deepEqual(p.data, { xdt_injected_story_units: { ad_media_items: [] }, ayml: { groups: [] }, xdt_api__v1__discover__chaining: { users: [] } });
  const tile = () => ({ media: { user: {}, carousel_media: [{}] } });
  const e = { sectional_items: [{ layout_content: { one_by_two_item: { clips: { items: [tile()] } }, fill_items: [tile(), tile()] } }, {}], more_available: true };
  assert.deepEqual(run(e), { explore: 3 });
  assert.deepEqual([e.sectional_items, e.more_available], [[], false]);
});

test('a page of nothing but junk keeps one invisible item, so the feed goes on', () => {
  const blanks = { __typename: 'XDTFeedItem', media: null, explore_story: null, ad: null };
  const p = feed({ ...blanks, explore_story: { media: { id: '7_9', ...media('stranger', false) } } }, { ...blanks, ad: { ad_id: '1' } });
  assert.deepEqual(run(p), { suggested: 1, ads: 1 });
  assert.deepEqual(p.data[FEED].edges, [{ node: { ...blanks, stories_netego: { id: '7_9' } } }]);
  assert.equal(p.data[FEED].page_info.has_next_page, true);

  const empty = feed(); // what Instagram itself sends to an account that follows no one
  run(empty);
  assert.deepEqual(empty.data[FEED].edges, []);
});

test('the sidebar counts once per page, as the five accounts it would show', () => {
  const ctx = {};
  const box = (n) => ({ data: { ayml: { groups: [{ items: Array(n).fill({}) }] } } });
  assert.deepEqual(run(box(0), {}, ctx), {});
  assert.deepEqual(run(box(5), {}, ctx), { people: 5 });
  const longer = box(30);
  assert.deepEqual(run(longer, {}, ctx), {});
  assert.deepEqual(longer.data.ayml.groups, []);
  assert.deepEqual(run(box(30)), { people: 5 });
});

test('feed ends after five fully filtered pages in a row', () => {
  const ctx = {};
  const page = (following) => { const p = feed({ media: media('a', following) }); run(p, {}, ctx); return p.data[FEED].page_info.has_next_page; };
  assert.deepEqual([false, false, false, false].map(page), [true, true, true, true]);
  assert.equal(page(true), true); // a friend's post resets the count
  assert.deepEqual([false, false, false, false, false].map(page), [true, true, true, true, false]);
});

test('unrelated JSON is not walked', () => {
  assert.equal(mightMatch(JSON.stringify({ messages: 'x'.repeat(500) })), false);
  assert.equal(mightMatch(JSON.stringify({ pad: 'x'.repeat(200), ...mixed() })), true);
});

test('routes', () => {
  const at = (path, off) => reroute(`https://www.instagram.com${path}`, { ...DEFAULTS, ...off });
  const on = { following: true };
  assert.equal(at('/'), null);
  assert.equal(at('/', on), '/?variant=following');
  assert.equal(at('/?variant=following', on), null);
  assert.equal(at('/?variant=favorites', on), null);
  assert.equal(at('/reels/'), '/');
  assert.equal(at('/reels/', on), '/?variant=following');
  assert.equal(at('/reels/', { reels: false }), null);
  assert.equal(at('/explore/people/'), '/');
  for (const ok of ['/reels/ABC/', '/reel/ABC/', '/reels/audio/1/', '/explore/', '/explore/tags/cats/', '/direct/inbox/', '/someone/']) assert.equal(at(ok), null, ok);
});

const tray = () => ({ data: { xdt_api__v1__feed__reels_tray: { tray: [{ id: '1' }], broadcasts: [] } } });

test('the stories row stays unless its option is on', () => {
  let p = tray(); run(p);
  assert.equal(p.data.xdt_api__v1__feed__reels_tray.tray.length, 1);
  p = tray(); run(p, { stories: true });
  assert.deepEqual(p.data.xdt_api__v1__feed__reels_tray, { tray: [], broadcasts: [] });
  assert.ok(mightMatch(JSON.stringify(tray()).padEnd(101)));
});

test('like counts are hidden everywhere, and only when the option is on', () => {
  const counts = { like_and_view_counts_disabled: false, like_count: 7 };
  const page = () => ({ ...feed({ media: media('friend', true, counts) }), other: [null, { media: { ...counts } }] });
  const flags = (p) => [p.data[FEED].edges[0].node.media, p.other[1].media].map((m) => m.like_and_view_counts_disabled);
  let p = page(); run(p);
  assert.deepEqual(flags(p), [false, false]);
  p = page(); assert.deepEqual(run(p, { likes: true }), {});
  assert.deepEqual(flags(p), [true, true]);
  const text = JSON.stringify(counts).padEnd(101);
  assert.ok(!mightMatch(text));
  assert.ok(mightMatch(text, { ...DEFAULTS, likes: true }));
});

test('payloads that are not objects survive the like option', () => {
  for (const root of [null, 1, 'x']) assert.equal(clean(root, { ...DEFAULTS, likes: true }), root);
});

test('comments are switched off the way Instagram does it, without touching likes', () => {
  const post = { comments_disabled: false, commenting_disabled_for_viewer: null, like_and_view_counts_disabled: false, preview_comments: [{ text: 'hi' }], comment_count: 9 };
  const page = () => feed({ media: media('friend', true, structuredClone(post)) });
  const read = (p) => Object.fromEntries(Object.keys(post).map((k) => [k, p.data[FEED].edges[0].node.media[k]]));
  let p = page(); run(p);
  assert.deepEqual(read(p), post);
  p = page(); run(p, { comments: true });
  assert.deepEqual(read(p), { comments_disabled: true, commenting_disabled_for_viewer: true, like_and_view_counts_disabled: false, preview_comments: [], comment_count: 0 });
});

test('the notification count goes only when its option is on', () => {
  const page = () => ({ data: { xdt_notification_badge: { badge_count: { total_count: 3, activity_badge_counts: { comments: 1, likes: 2, relationships: null, usertags: null } } } } });
  let p = page(); run(p);
  assert.equal(p.data.xdt_notification_badge.badge_count.total_count, 3);
  p = page(); run(p, { badge: true });
  // Not null: Instagram then leaves the heart out of the menu.
  assert.deepEqual(p.data.xdt_notification_badge.badge_count, { total_count: 0, activity_badge_counts: { comments: null, likes: null, relationships: null, usertags: null } });
});

test('a feed that runs dry says so once the limit is reached, and not before', () => {
  const ctx = {};
  const page = () => ({ data: { [FEED]: { edges: [{ node: { media: media('stranger', false) } }], page_info: { has_next_page: true } } } });
  for (let n = 1; n < 5; n++) { const p = page(); clean(p, DEFAULTS, ctx); assert.ok(!ctx.ranDry); assert.ok(p.data[FEED].page_info.has_next_page); }
  const last = page(); clean(last, DEFAULTS, ctx);
  assert.ok(ctx.ranDry);
  assert.equal(last.data[FEED].page_info.has_next_page, false);
});

test('a dry Home falls back to the Following feed, and nothing else does', () => {
  assert.equal(fallback('https://www.instagram.com/'), '/?variant=following');
  for (const path of ['?variant=following', '?variant=favorites', 'explore/', 'friend/', 'direct/inbox/']) assert.equal(fallback(`https://www.instagram.com/${path}`), null);
});

test('Home can open on Messages, ahead of the Following feed', () => {
  const s = { ...DEFAULTS, inbox: true, following: true };
  assert.equal(reroute('https://www.instagram.com/', s), '/direct/inbox/');
  assert.equal(reroute('https://www.instagram.com/?variant=following', s), '/direct/inbox/');
  assert.equal(reroute('https://www.instagram.com/reels/', s), '/direct/inbox/');
  assert.equal(reroute('https://www.instagram.com/direct/inbox/', s), null);
  assert.equal(reroute('https://www.instagram.com/friend/', s), null);
});
