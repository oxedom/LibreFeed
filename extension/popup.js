const { DEFAULTS } = globalThis.__libreScrollRules;
const form = document.querySelector('form');
const reload = document.querySelector('#reload');

chrome.storage.local.get(['settings', 'stats']).then(({ settings, stats = {} }) => {
  for (const [key, on] of Object.entries({ ...DEFAULTS, ...settings })) form.elements[key].checked = on;
  const posts = (stats.suggested || 0) + (stats.collabs || 0) + (stats.reels || 0);
  document.querySelector('#stats').textContent = `Hidden so far: ${posts} posts, ${stats.ads || 0} ads`;
});

form.addEventListener('change', async () => {
  const settings = Object.fromEntries(Object.keys(DEFAULTS).map((key) => [key, form.elements[key].checked]));
  await chrome.storage.local.set({ settings });
  reload.hidden = false;
});

reload.addEventListener('click', async () => {
  const tabs = await chrome.tabs.query({ active: true, url: 'https://www.instagram.com/*' });
  await Promise.all(tabs.map((tab) => chrome.tabs.reload(tab.id)));
  window.close();
});
