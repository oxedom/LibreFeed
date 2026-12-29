// Extension world: copies settings to where page.js can read them synchronously, and stores the counters.
(async () => {
  const KEY = 'librescroll';

  let pending = {};
  let timer;
  document.addEventListener('librescroll:hidden', (e) => {
    try {
      for (const [kind, n] of Object.entries(JSON.parse(e.detail))) pending[kind] = (pending[kind] || 0) + Number(n);
    } catch { return; }
    clearTimeout(timer);
    timer = setTimeout(async () => {
      // After the extension reloads or updates, tabs that were already open keep this old copy, which can't save.
      if (!chrome.runtime?.id) return;
      const batch = pending;
      pending = {};
      const { stats = {} } = await chrome.storage.local.get('stats');
      for (const [kind, n] of Object.entries(batch)) stats[kind] = (stats[kind] || 0) + n;
      await chrome.storage.local.set({ stats });
    }, 500);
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
