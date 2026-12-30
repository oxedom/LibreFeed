![LibreFeed](branding/header.png)

[![Release](https://img.shields.io/github/v/release/oxedom/LibreFeed?label=release&color=1a7f4b)](https://github.com/oxedom/LibreFeed/releases/latest)
[![Tests](https://github.com/oxedom/LibreFeed/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/oxedom/LibreFeed/actions/workflows/test.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-496d90)](LICENSE)

**See only the people you follow on Instagram.** LibreFeed is a free browser extension for Chrome, Firefox and Firefox for Android. It hides ads, suggestions and the rest on **instagram.com**. Search and messages still work.

[Project page](https://oxedom.github.io/LibreFeed/) · [Install](#install) · [Privacy](PRIVACY.md) · [Changelog](CHANGELOG.md) · [Contribute](CONTRIBUTING.md)

## Features

Fourteen options, each with its own checkbox.

### On from the start

| Filter | What goes away |
|---|---|
| **Suggested posts** | Posts from accounts you don't follow |
| **Collabs with strangers** | Joint posts that include anyone you don't follow |
| **Ads** | Ads in the feed and in stories |
| **Suggested people** | "Suggested for you" in the feed, the sidebar and on profiles |
| **Reels tab** | The tab, and Reels from strangers. A Reel you open directly, such as one from a friend's message, still plays |
| **Explore grid** | The grid. Search keeps working |

### Off until you turn them on

| Section | Option | What it does |
|---|---|---|
| Also hide | **Stories row** | Hides the row of stories on Home, friends' stories included |
| Also hide | **Like and view counts** | Hides the numbers on posts |
| Also hide | **Comments** | Hides comments and the box to write one |
| Also hide | **Notification count** | Hides the count on the heart. The count on Messages stays |
| Also hide | **Threads links** | Hides links to Threads |
| Home | **Open the Following feed** | Home shows the newest posts first, without stories |
| Home | **Open Messages instead** | Home opens your messages, so there is no feed at all. If both Home options are on, this one wins |
| Look | **Black and white** | Shows Instagram without color |

### Counts

The popup shows how many items LibreFeed has hidden today, in the last 7 days and in total, with a chart of the last 30 days and a total for each of the six filters above.

## Install

- **Chrome** — [Chrome Web Store](https://chromewebstore.google.com/detail/bihamlgecindjjkaijmfbjanjjmjfmip)
- **Firefox and Firefox for Android** — [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/librefeed/)

Mozilla is still reviewing LibreFeed, so the Firefox link opens once it is approved. Until then, install from the ZIP.

### Install from the ZIP

Download the Chrome or Firefox ZIP from the [latest release](https://github.com/oxedom/LibreFeed/releases/latest) and unzip it, or use the `extension/` folder from this repo. No build needed.

- **Chrome** — Open `chrome://extensions`, enable **Developer mode**, then **Load unpacked** and select the folder.
- **Firefox** — In `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and select `manifest.json`. It lasts until restart.

Reload Instagram. Open the sieve to change options or check counts. After a change, choose **Reload Instagram to apply**.

### Firefox for Android

Until the store page opens, this requires a Mozilla-signed `.xpi`. In **Settings → About Firefox**, tap the logo five times, then choose **Settings → Install Extension from File**. Use Instagram in Firefox.

## Private by design

- **Nothing leaves your browser.** No servers, tracking or extra account. LibreFeed makes no network requests of its own.
- **It asks for little.** Storage for your settings and counts, and access to `www.instagram.com`. No other site.
- **You can check it.** The code is small, not minified and has no dependencies. The ZIPs can be rebuilt from source with [`store/package.sh`](store/package.sh).

## How it works

Instagram sends your browser a list of posts, and each one says whether it is an ad and whether you follow its author. LibreFeed removes the unwanted ones from that list before Instagram draws the page. It doesn't look at label text, so it works in any language.

- If filtering leaves Home empty, LibreFeed opens the Following feed instead of a blank page.
- If a filter breaks, Instagram shows unfiltered.

When Instagram changes its site, something may slip through until LibreFeed is updated. The Instagram app is not affected. [More about how it works](DEVELOPING.md).

## Contribute

Did something slip through? [Tell us](https://github.com/oxedom/LibreFeed/issues/new/choose). That is the most useful help there is. To fix it yourself, read [CONTRIBUTING.md](CONTRIBUTING.md). There is nothing to build.

[Development](DEVELOPING.md) · [Design system](https://oxedom.github.io/LibreFeed/branding/) · [Security](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

[MIT license](LICENSE). Independent of Instagram and Meta. Inspired by [F.B. Purity](https://www.fbpurity.com/).
