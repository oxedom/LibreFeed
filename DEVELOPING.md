# How LibreFeed works

Instagram parses its embedded page data and its API responses with `JSON.parse`. `page.js` wraps that function before any Instagram code runs and removes unwanted items, so they are never rendered. The decision uses Instagram's own fields (`ad`, `explore_story`, `friendship_status.following`), not label text or CSS class names, so it works in any language.

- `rules.js`: what to hide and where to redirect. Pure functions, covered by the tests.
- `page.js`: the `JSON.parse` wrapper, redirects and link handling. Runs in the page's own world.
- `hide.css`: the Reels tab, the sidebar box, the empty Explore spinner, Threads links and black and white.
- `bridge.js`: copies settings to the page and saves the counts.
- `stats.js`: the counts. All-time totals, plus one row per day for 30 days, in the extension's local storage. Something Instagram sends again is counted again.
- `popup.*`: the toggles and the counts. The SVGs beside it are its section icons.

It makes no requests of its own, and nothing leaves the browser. If a rule throws, the page is shown unfiltered.

## Updating filters

If suggestions return, a field was probably renamed. The names are constants at the top of `rules.js`. Find the new one in the `/graphql/query` responses in DevTools, then update the rule and its test.

```sh
pnpm test    # filtering and counts
pnpm lint    # Mozilla's add-on checks
pnpm build   # unsigned zip in web-ext-artifacts/
```

## Settings and counts

Open the sieve in the browser toolbar. Change a checkbox and choose **Reload Instagram to apply**. **Hidden so far** counts suggested posts and hidden collabs together, with ads counted separately. Click the counter for all filters, including suggested people, Reels and Explore posts. The chart covers the last 30 days.

## Project files

Open [index.html](index.html) locally for the project page or [branding/index.html](branding/index.html) for the design system. Both share [ui.css](extension/ui.css) with the extension and work offline. The [artwork](store/artwork.html) uses local illustrations and screenshots of the popup with invented counts. [Image sources and capture notes](branding/README.md) explain how to update them.

Run `store/package.sh` with `jq`, `zip` and `sha256sum` installed to make the unsigned source, [Chrome](store/chrome/listing.md) and [Firefox](store/firefox/listing.md) ZIPs in `web-ext-artifacts/`. Each browser ZIP omits the other browser’s manifest settings. This command does not submit anything.

## Releasing

1. Raise `version` in `extension/manifest.json` and `package.json`.
2. Add the changes to [CHANGELOG.md](CHANGELOG.md), under a heading like the others.
3. Run `store/package.sh` and replace the ZIP in `downloads/` with the new `-source.zip`.
4. In `index.html`, update the download link, version, size, date, changelog and SHA-256.
5. Commit and push. When the tests pass, tag that commit:

```sh
git tag -a v0.5.4 -m 'LibreFeed 0.5.4'
git push origin v0.5.4
```

The [release workflow](.github/workflows/release.yml) checks the tag against the manifest, runs the tests, checks that the ZIP in `downloads/` matches the source and publishes the Chrome and Firefox ZIPs with the changelog entry. It then submits the same ZIPs to both stores, where they go public once approved.

| | Firefox | Chrome |
|---|---|---|
| New version | Automatic | Automatic |
| Listing text | Automatic, from [metadata.json](store/firefox/metadata.json) | By hand, from the [listing](store/chrome/listing.md) |
| Release notes | Automatic, from the changelog | None |
| Icon and screenshots | Automatic, from [store/images](store/images) | By hand |

If a store refuses a version, the release stays up and only that job fails. Chrome waits for one review at a time: when the earlier version is approved, choose **Re-run failed jobs**. To submit an existing release:

```sh
gh workflow run release.yml -f tag=v0.6.0 -f store=both   # or firefox, chrome
```

### Store access

The keys belong to the `stores` environment on GitHub, which only `main` and `v*` tags can use.

- **Firefox**: the secrets `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET`, from [addons.mozilla.org](https://addons.mozilla.org/developers/addon/api/key/).
- **Chrome**: no stored key. GitHub signs in to Google as a service account. Run [setup.sh](store/chrome/setup.sh) once in [Cloud Shell](https://shell.cloud.google.com) and follow what it prints. Until then the Chrome job is skipped.

## Signing

Create API credentials at [addons.mozilla.org](https://addons.mozilla.org/developers/addon/api/key/), then run this in a terminal. Mozilla signs each version number once, so raise `version` in `extension/manifest.json` first.

```sh
read -rp 'JWT issuer: ' WEB_EXT_API_KEY; read -rsp 'JWT secret: ' WEB_EXT_API_SECRET
export WEB_EXT_API_KEY WEB_EXT_API_SECRET
pnpm run sign   # signed .xpi in web-ext-artifacts/
```
