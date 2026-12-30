const { DEFAULTS } = globalThis.__libreFeedRules;
const form = document.querySelector('form');
const reload = document.querySelector('#reload');
const message = document.querySelector('#message');
const keys = Object.keys(DEFAULTS);
let initial;

document.querySelector('#version').textContent = 'v' + chrome.runtime.getManifest().version;
chrome.storage.local.get(['settings', 'stats', 'days']).then(({ settings, ...db }) => {
  initial = { ...DEFAULTS, ...settings };
  for (const key of keys) form.elements[key].checked = initial[key];
  showOn();
  showStats(globalThis.__libreFeedStats.summary(db));
}).catch(() => {
  message.textContent = 'Could not read your settings. Reopen LibreFeed to try again.';
  for (const box of form.querySelectorAll('input')) box.disabled = true;
});

// How many options are on in each closed section, so none is on without you seeing it.
function showOn() {
  for (const section of form.querySelectorAll('details')) {
    const on = section.querySelectorAll('input:checked').length;
    section.querySelector('summary small').textContent = on ? `${on} on` : 'Off';
  }
}

function quantity(n, noun) {
  return n.toLocaleString() + ' ' + noun + (n === 1 ? '' : 's');
}

function showStats({ perDay, kinds, ...totals }) {
  document.querySelector('#posts').textContent = quantity(kinds.suggested + kinds.collabs, 'post');
  document.querySelector('#ads').textContent = quantity(kinds.ads, 'ad');
  for (const [id, n] of Object.entries(totals)) document.getElementById(id).textContent = n.toLocaleString();
  const names = { suggested: 'Suggested posts', collabs: 'Collabs', ads: 'Ads', people: 'Suggested people', reels: 'Reels', explore: 'Explore posts' };
  for (const [kind, n] of Object.entries(kinds)) {
    const label = document.createElement('dt');
    label.textContent = names[kind];
    const total = document.createElement('dd');
    total.textContent = n.toLocaleString();
    document.querySelector('#kinds').append(label, total);
  }

  const chart = document.querySelector('#chart');
  const most = Math.max(...perDay.map((day) => day.count));
  chart.setAttribute('aria-label', `Items hidden per day over the last ${perDay.length} days. Most in one day: ${most}.`);
  chart.replaceChildren(...perDay.map(({ date, count }) => {
    const bar = document.createElement('i');
    bar.title = `${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${count.toLocaleString()}`;
    if (count) bar.style.height = `${Math.max(8, (count / most) * 100)}%`;
    return bar;
  }));
}

form.addEventListener('change', async () => {
  const settings = Object.fromEntries(keys.map(key => [key, form.elements[key].checked]));
  showOn();
  message.textContent = '';
  reload.disabled = true;
  try {
    await chrome.storage.local.set({ settings });
    reload.hidden = keys.every(key => initial[key] === settings[key]);
    reload.disabled = false;
  } catch {
    message.textContent = 'Could not save your settings. Reopen LibreFeed to try again.';
  }
});

reload.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true, url: 'https://www.instagram.com/*' });
    if (!tab) {
      message.textContent = 'Settings saved. Open Instagram to use them.';
      return;
    }
    await chrome.tabs.reload(tab.id);
    window.close();
  } catch {
    message.textContent = 'Settings saved. Reload the Instagram tab yourself.';
  }
});
