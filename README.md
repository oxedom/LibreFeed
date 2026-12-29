![LibreScroll — Free, open source browser extension](branding/header.png)

# LibreScroll

See only people you follow on instagram.com. LibreScroll works in Chrome, Firefox and Firefox for Android. It runs in your browser, with no LibreScroll account, servers or tracking.

[Project page](https://oxedom.github.io/LibreScroll/) · [Install](#install) · [Privacy](PRIVACY.md) · [Design system](https://oxedom.github.io/LibreScroll/branding/) · [MIT license](LICENSE)

![Illustrated example with invented accounts. LibreScroll removes a shoe ad and a suggested bicycle post, keeping the sailboat and cat posts from followed accounts. The settings show sample counts.](store/images/screenshot-1.png)

## What gets hidden

| Setting | Effect | Default |
|---|---|---|
| Suggested posts | Feed posts where neither the author nor a co-author is someone you follow | on |
| Collabs with strangers | Joint posts ("friend **and** someone") unless you follow every account on them. Your own collabs stay | on |
| Ads | Feed ads and story ads | on |
| Suggested people | The sidebar box, similar accounts on profiles, `/explore/people/` | on |
| Reels tab | The tab and `/reels/`. A Reel you open directly still plays, without the endless feed after it | on |
| Explore grid | The grid. Search on the same page keeps working | on |
| Open the Following feed | Opens Home on Instagram's newest-first feed, which has no stories row | off |

## Install

The public store listings aren’t available yet. For desktop testing, [download the unsigned source ZIP](https://oxedom.github.io/LibreScroll/downloads/librescroll-0.5.1-source.zip) and unzip it. If you cloned the repository instead, use the `extension/` folder. Both contain the same files. No build step is needed.

### Chrome

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the folder containing `manifest.json`.
3. Reload Instagram.

After editing the code, click the reload icon on the extension’s card, then reload Instagram.

### Firefox

Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and select `manifest.json`. Reload Instagram. Firefox removes the temporary add-on at restart.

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
- `bridge.js`: copies settings to the page and saves the counts.
- `stats.js`: the counts. All-time totals, plus one row per day for 30 days, in the extension's local storage. Something Instagram sends again is counted again.
- `popup.*`: the toggles and the counts.

It makes no requests of its own, and nothing leaves the browser. If a rule throws, the page is shown unfiltered.

## When Instagram changes something

If suggestions return, a field was probably renamed. The names are constants at the top of `rules.js`. Find the new one in the `/graphql/query` responses in DevTools, then update the rule and its test.

```sh
pnpm test    # filtering and counts
pnpm lint    # Mozilla's add-on checks
pnpm build   # unsigned zip in web-ext-artifacts/
```

## Settings and counts

Open the yellow colander in the browser toolbar. Change a checkbox and choose **Reload Instagram to apply**. **Hidden so far** counts suggested posts and hidden collabs together, with ads counted separately. Expand **Hidden items by day** for all filters, including suggested people, Reels and Explore posts. The chart covers the last 30 days.

## Project files

Open [index.html](index.html) locally for the project page or [branding/index.html](branding/index.html) for the design system. Both share [ui.css](extension/ui.css) with the extension and work offline. The [artwork](store/artwork.html) uses local illustrations and screenshots of the popup with invented counts. [Image sources and capture notes](branding/README.md) explain how to update them.

Run `store/package.sh` with `jq`, `zip` and `sha256sum` installed to make the unsigned source, [Chrome](store/chrome/listing.md) and [Firefox](store/firefox/listing.md) ZIPs in `web-ext-artifacts/`. Each browser ZIP omits the other browser’s manifest settings. This command does not submit anything.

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

Inspired by [F.B. Purity](https://www.fbpurity.com/).

LibreScroll is an independent project. It is not affiliated with, endorsed by or sponsored by Instagram, Meta or F.B. Purity.
