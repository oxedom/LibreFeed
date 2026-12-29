<p align="center"><img src="branding/logo.png" width="128" alt="LibreScroll logo"></p>

# LibreScroll

A browser extension that makes instagram.com show only people you follow. Works in Chrome, Firefox and Firefox for Android. Inspired by [F.B. Purity](https://www.fbpurity.com/).

| Toggle | Hides | Default |
|---|---|---|
| Suggested posts | Feed posts where neither the author nor a co-author is someone you follow | on |
| Collabs with strangers | Joint posts ("friend **and** someone") unless you follow every account on them. Your own collabs stay | on |
| Ads | Feed ads and story ads | on |
| Suggested people | The sidebar box, similar accounts on profiles, `/explore/people/` | on |
| Reels tab | The tab and `/reels/`. A Reel you open directly still plays, without the endless feed after it | on |
| Explore grid | The grid. Search on the same page keeps working | on |
| Open the Following feed | Opens Home on Instagram's newest-first feed, which has no stories row | off |

## Install

### Chrome

1. Clone this repo, or download it as a ZIP and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension/` folder.
4. Reload Instagram.

After editing the code, click the reload icon on the extension's card, then reload Instagram.

### Firefox

To try it until Firefox restarts, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and select `extension/manifest.json`.

To keep it installed, Firefox needs a copy signed by Mozilla (see [Signing](#signing)). Drag the signed `.xpi` into a Firefox window.

### Firefox for Android

Needs the signed `.xpi`, saved on the phone.

1. In Firefox, open **Settings > About Firefox** and tap the logo five times.
2. Go back to **Settings**, tap **Install Extension from File** and pick the `.xpi`.
3. Use Instagram at instagram.com in Firefox. Extensions can't change the Instagram app.

## How it works

Instagram parses its embedded page data and its API responses with `JSON.parse`. `page.js` wraps that function before any Instagram code runs and removes unwanted items, so they are never rendered. The decision uses Instagram's own fields (`ad`, `explore_story`, `friendship_status.following`), not label text or CSS class names, so it works in any language.

- `rules.js`: what to hide and where to redirect. Pure functions, covered by the tests.
- `page.js`: the `JSON.parse` wrapper, redirects and link handling. Runs in the page's own world.
- `hide.css`: the Reels tab, the sidebar box and the empty Explore spinner.
- `bridge.js`: copies settings to the page and saves the counters.
- `popup.*`: the toggles.

It makes no requests of its own, and nothing leaves the browser. If a rule throws, the page is shown unfiltered.

## When Instagram changes something

If junk comes back, a field was probably renamed. The names are constants at the top of `rules.js`. Find the new one in the `/graphql/query` responses in DevTools, then update the rule and its test.

```sh
pnpm test    # rules
pnpm lint    # Mozilla's add-on checks
pnpm build   # unsigned zip in web-ext-artifacts/
```

## Signing

Create API credentials at [addons.mozilla.org](https://addons.mozilla.org/developers/addon/api/key/), then run this in a terminal. Mozilla signs each version number once, so raise `version` in `extension/manifest.json` first.

```sh
read -rp 'JWT issuer: ' WEB_EXT_API_KEY; read -rsp 'JWT secret: ' WEB_EXT_API_SECRET
export WEB_EXT_API_KEY WEB_EXT_API_SECRET
pnpm run sign   # signed .xpi in web-ext-artifacts/
```

## License

[MIT](LICENSE)

---

LibreScroll is an independent project. It is not affiliated with, endorsed by or sponsored by Instagram, Meta or F.B. Purity.
