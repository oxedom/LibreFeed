// Extension world: copies settings to where page.js can read them synchronously, and stores the counters.
(async () => {
  const KEY = 'librescroll';

  let pending = [];
  let timer;
  async function save() {
    // After the extension reloads or updates, tabs that were already open keep this old copy, which can't save.
    if (!chrome.runtime?.id) return;
    const batches = pending;
    pending = [];
    // One tab at a time, or two tabs saving at once would lose each other's counts.
    await navigator.locks.request('librescroll-stats', async () => {
      const db = await chrome.storage.local.get(['stats', 'days']);
      await chrome.storage.local.set(globalThis.__libreScrollStats.add(db, batches));
    });
  }
  document.addEventListener('librescroll:hidden', (e) => {
    try { pending.push(JSON.parse(e.detail)); } catch { return; }
    clearTimeout(timer);
    timer = setTimeout(save, 500);
  });

  const mirror = (settings = {}) => {
    const next = JSON.stringify(settings);
    if ((localStorage.getItem(KEY) || '{}') === next) return false;
    localStorage.setItem(KEY, next);
    return localStorage.getItem(KEY) === next;
  };

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.settings) mirror(changes.settings.newValue);
  });

  // page.js has already run with the old copy, so start the page over if it was out of date.
  const { settings } = await chrome.storage.local.get('settings');
  if (mirror(settings)) location.reload();
})();
