# How LibreScroll works

Instagram parses its embedded page data and its API responses with `JSON.parse`. `page.js` wraps that function before any Instagram code runs and removes unwanted items, so they are never rendered. The decision uses Instagram's own fields (`ad`, `explore_story`, `friendship_status.following`), not label text or CSS class names, so it works in any language.

- `rules.js`: what to hide and where to redirect. Pure functions, covered by the tests.
- `page.js`: the `JSON.parse` wrapper, redirects and link handling. Runs in the page's own world.
- `hide.css`: the Reels tab, the sidebar box and the empty Explore spinner.
- `bridge.js`: copies settings to the page and saves the counts.
- `stats.js`: the counts. All-time totals, plus one row per day for 30 days, in the extension's local storage. Something Instagram sends again is counted again.
- `popup.*`: the toggles and the counts.

It makes no requests of its own, and nothing leaves the browser. If a rule throws, the page is shown unfiltered.

## Updating filters

If suggestions return, a field was probably renamed. The names are constants at the top of `rules.js`. Find the new one in the `/graphql/query` responses in DevTools, then update the rule and its test.

```sh
pnpm test    # filtering and counts
pnpm lint    # Mozilla's add-on checks
pnpm build   # unsigned zip in web-ext-artifacts/
```

## Settings and counts

Open the yellow colander in the browser toolbar. Change a checkbox and choose **Reload Instagram to apply**. **Hidden so far** counts suggested posts and hidden collabs together, with ads counted separately. Click the counter for all filters, including suggested people, Reels and Explore posts. The chart covers the last 30 days.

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
