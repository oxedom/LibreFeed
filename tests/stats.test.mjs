import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

(0, eval)(readFileSync(new URL('../extension/stats.js', import.meta.url), 'utf8'));
const { add, summary } = globalThis.__libreScrollStats;

const at = (day, hour = 12) => new Date(2026, 11, day, hour); // December 2026, local time

test('counts go into the total and into the day', () => {
  let db = add({}, [{ ads: 2 }, { ads: 1, suggested: 4 }], at(28));
  db = add(db, [{ ads: 5 }], at(29));
  assert.deepEqual(db.stats, { ads: 8, suggested: 4 });
  assert.deepEqual(db.days, { '2026-12-28': { ads: 3, suggested: 4 }, '2026-12-29': { ads: 5 } });
});

test('totals from before daily counts existed are kept', () => {
  const db = add({ stats: { ads: 97 } }, [{ ads: 1 }], at(29));
  assert.deepEqual(db, { stats: { ads: 98 }, days: { '2026-12-29': { ads: 1 } } });
  assert.equal(summary({ stats: { ads: 97 } }, at(29)).total, 97);
});

test('faked or broken counts are ignored', () => {
  const db = add({}, [null, 'x', { ads: NaN }, { ads: -5 }, { ads: 1.5 }, { ads: '9' }, { other: 3 }, { ads: 1 }], at(29));
  assert.deepEqual(db.stats, { ads: 1 });
});

test('days older than 30 days are dropped, but stay in the total', () => {
  const db = add({ stats: { ads: 9 }, days: { '2026-11-29': { ads: 4 }, '2026-11-30': { ads: 5 } } }, [{ ads: 1 }], at(29));
  assert.deepEqual(Object.keys(db.days).sort(), ['2026-11-30', '2026-12-29']);
  assert.equal(db.stats.ads, 10);
});

test('the summary splits today, the week and all time', () => {
  const days = { '2026-12-22': { ads: 100 }, '2026-12-23': { ads: 10 }, '2026-12-29': { ads: 1, people: 2 } };
  const s = summary({ stats: { ads: 500, people: 2 }, days }, at(29, 0));
  assert.deepEqual([s.today, s.week, s.total], [3, 13, 502]);
  assert.deepEqual([s.perDay.length, s.perDay.at(-1).count, s.perDay.at(-8).count], [30, 3, 100]);
  assert.deepEqual(s.kinds, { suggested: 0, collabs: 0, ads: 500, people: 2, reels: 0, explore: 0 });
});
