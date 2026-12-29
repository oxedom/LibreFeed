// The database of hidden items, kept in the extension's own storage on this device.
// `stats` holds all-time totals and `days` one row per day. Only numbers, never what was hidden.
globalThis.__libreScrollStats = (() => {
  const KINDS = ['suggested', 'collabs', 'ads', 'people', 'reels', 'explore'];
  const DAYS = 30;

  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // local date
  const daysBack = (now, n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
  const sum = (counts = {}) => KINDS.reduce((total, kind) => total + (counts[kind] || 0), 0);

  // Returns the rows to save. Batches come from an event the page could fake, so only whole counts of known kinds pass.
  function add({ stats = {}, days = {} }, batches, now = new Date()) {
    const oldest = dayKey(daysBack(now, DAYS - 1));
    const today = dayKey(now);
    const total = { ...stats };
    const row = { ...days[today] };
    for (const batch of batches) {
      for (const kind of KINDS) {
        const n = batch?.[kind];
        if (!Number.isSafeInteger(n) || n < 1) continue;
        total[kind] = (total[kind] || 0) + n;
        row[kind] = (row[kind] || 0) + n;
      }
    }
    const kept = Object.entries(days).filter(([day]) => day >= oldest);
    return { stats: total, days: { ...Object.fromEntries(kept), [today]: row } };
  }

  // What the popup shows.
  function summary({ stats = {}, days = {} }, now = new Date()) {
    const perDay = Array.from({ length: DAYS }, (_, i) => {
      const date = daysBack(now, DAYS - 1 - i);
      return { date, count: sum(days[dayKey(date)]) };
    });
    return {
      today: perDay.at(-1).count,
      week: perDay.slice(-7).reduce((total, day) => total + day.count, 0),
      total: sum(stats),
      kinds: Object.fromEntries(KINDS.map((kind) => [kind, stats[kind] || 0])),
      perDay,
    };
  }

  return { add, summary };
})();
