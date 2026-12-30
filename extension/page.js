// Runs in Instagram's own JS world before any of its code, so junk is removed before it is ever rendered.
(() => {
  const rules = globalThis.__libreFeedRules;
  delete globalThis.__libreFeedRules;

  const nativeParse = JSON.parse;
  const settings = { ...rules.DEFAULTS };
  try {
    // bridge.js mirrors the extension's settings here, because this world needs them synchronously.
    Object.assign(settings, nativeParse(localStorage.getItem('librefeed') || '{}'));
  } catch { /* unreadable: keep the defaults */ }

  const viewerId = () => document.cookie.match(/(?:^|;\s*)ds_user_id=(\d+)/)?.[1];

  const ctx = {}; // lives as long as the page: also remembers empty feed pages and whether the sidebar was counted

  // --- Data -------------------------------------------------------------------------------------
  // Instagram parses both the JSON embedded in the page and every API response with JSON.parse.
  JSON.parse = new Proxy(nativeParse, {
    apply(target, self, args) {
      const out = Reflect.apply(target, self, args);
      try {
        if (typeof args[0] === 'string' && rules.mightMatch(args[0], settings)) {
          const hidden = {};
          ctx.viewerId = viewerId();
          ctx.openCode = location.pathname.match(/^\/reels?\/([^/]+)/)?.[1];
          rules.clean(out, settings, ctx, (kind, n = 1) => { if (n) hidden[kind] = (hidden[kind] || 0) + n; });
          if (Object.keys(hidden).length) {
            document.dispatchEvent(new CustomEvent('librefeed:hidden', { detail: JSON.stringify(hidden) }));
          }
          if (ctx.ranDry) {
            ctx.ranDry = false;
            const to = viewerId() && rules.fallback(location.href);
            const blank = ![...document.querySelectorAll('article')].some((post) => post.offsetHeight);
            if (to && blank) location.replace(to);
          }
        }
      } catch (e) {
        console.warn('[librefeed] filter failed, showing the page unfiltered', e);
      }
      return out;
    },
  });

  // --- Leftover page furniture (hide.css) ---------------------------------------------------------
  const markPath = () => document.documentElement?.setAttribute('data-librefeed-path', location.pathname);
  const mark = () => {
    for (const [key, on] of Object.entries(settings)) {
      if (on) document.documentElement.setAttribute(`data-librefeed-${key}`, '');
    }
    markPath();
  };
  if (document.documentElement) mark();
  else {
    new MutationObserver((_, observer) => {
      if (!document.documentElement) return;
      observer.disconnect();
      mark();
    }).observe(document, { childList: true });
  }

  // --- Routes -------------------------------------------------------------------------------------
  const destination = (href) => (viewerId() ? rules.reroute(href, settings) : null);

  const here = destination(location.href);
  if (here) location.replace(here);

  document.addEventListener('click', (e) => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest?.('a[href]');
    const to = link && destination(link.href);
    if (!to) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (location.pathname + location.search === to && scrollY > 0) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    else location.assign(to);
  }, true);

  // In-app navigation that doesn't come from a link. replaceState never redirects, to rule out loops.
  for (const method of ['pushState', 'replaceState']) {
    const native = history[method];
    history[method] = function (...args) {
      const result = native.apply(this, args);
      markPath();
      const to = method === 'pushState' && destination(location.href);
      if (to) location.replace(to);
      return result;
    };
  }
  addEventListener('popstate', markPath);
})();
