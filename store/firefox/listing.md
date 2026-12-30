# Firefox Add-ons listing

Version 0.6.0 is ready to upload. Version 0.5.3 was submitted on 29 December 2026 and is waiting for review. Once Mozilla approves it, the public page will be https://addons.mozilla.org/firefox/addon/librefeed/. Then remove the "in review" notes from the README and project page.

One listing covers Firefox on desktop and Android. [Releasing](../../DEVELOPING.md#releasing) submits each version with the text in `metadata.json`. The two ways below are for doing it by hand. Submit each version number only once.

## From the terminal

Uses `metadata.json`, so there is nothing to paste. Needs [API credentials](https://addons.mozilla.org/developers/addon/api/key/), entered as described in [the signing instructions](../../DEVELOPING.md#signing). **This makes the listing public** once Mozilla approves it.

```sh
pnpm run publish:firefox web-ext-artifacts/librefeed-0.6.0-firefox.zip
```

Then run `node store/firefox/images.mjs` to replace the icon and screenshots.

## On the website

[Submit a new add-on](https://addons.mozilla.org/developers/addon/submit/distribution), choose **On this site**, and upload `web-ext-artifacts/librefeed-0.6.0-firefox.zip` (create it with `store/package.sh`).

| Field | Value |
|---|---|
| Compatible with | Firefox and Firefox for Android |
| Source code needed? | No. The code is not minified or generated |
| Name | LibreFeed |
| Add-on URL | `librefeed` |
| Categories | Social & Communication, Privacy & Security |
| Tags | social media, content blocker, ad blocker, privacy |
| Experimental | No |
| Requires payment | No |
| Support website | https://github.com/oxedom/LibreFeed/issues |
| Homepage | https://oxedom.github.io/LibreFeed/ |
| License | MIT |
| Privacy policy | Not required, because nothing is transmitted. You can still paste the text of `PRIVACY.md` |
| Screenshots | `store/images/screenshot-1.png` to `screenshot-4.png`, in order |

**Summary** (250 characters at most)

```
Choose what you see on Instagram. Hides suggested posts, ads, collabs with strangers, Reels and the Explore grid. Can also hide stories, likes, comments and more, or open on your messages. No tracking, open source.
```

**Description** (Markdown)

```
Choose what you see on Instagram.

LibreFeed takes out the parts of instagram.com you never asked for. If you want a quieter Instagram, it can hide a lot more. There are 14 options, each with its own checkbox.

**On from the start**

* **Suggested posts**: posts from accounts you don't follow
* **Collabs with strangers**: joint posts that include someone you don't follow
* **Ads**: in the feed and in stories
* **Suggested people**: in the feed, in the sidebar and on profiles
* **Reels tab**: the tab, and Reels from strangers. A Reel a friend sends you still plays
* **Explore grid**: the grid goes, search keeps working

**Hide more, if you want**

* **Stories row**: the stories at the top of Home, friends' stories included
* **Like and view counts**: the numbers on posts
* **Comments**: the comments and the box to write one
* **Notification count**: the number on the heart. The count on Messages stays
* **Threads links**

**Change how Instagram opens and looks**

* **Open the Following feed**: Home shows the newest posts first, without stories
* **Open Messages instead**: Home opens your messages, so there is no feed at all
* **Black and white**: Instagram without color

**See what it hid**
Open LibreFeed from the toolbar to see how many posts and ads it has hidden: today, in the last 7 days and in total, with a chart of the last 30 days.

**The rest still works**
You can still search, read messages, view profiles and play a Reel sent by a friend. LibreFeed reads Instagram's own data, not the words on the page, so it works in any language.

**Desktop and Android**
Works in Firefox on your computer and in Firefox for Android. On a phone, use instagram.com in Firefox: extensions can't change the Instagram app.

**Private**
LibreFeed has no servers, no accounts and no tracking. It works entirely inside your browser, and only on www.instagram.com. Your settings and counts stay on your device.

**Open source**
Read the code or report a problem on [GitHub](https://github.com/oxedom/LibreFeed).

**Good to know**
When Instagram changes its site, something may slip through until LibreFeed is updated.

LibreFeed is an independent project. It is not affiliated with, endorsed by or sponsored by Instagram or Meta.
```

**Notes for reviewers**

```
Testing needs an Instagram account that follows a few people. Open www.instagram.com while logged in: the feed shows only posts from followed accounts. Uncheck a filter in the popup and press "Reload Instagram to apply" to see the hidden items return.

page.js runs in the page's main world and wraps JSON.parse, because the feed items have to be removed from Instagram's data before the page displays them. The code is not minified, has no build step or dependencies, makes no network requests and loads nothing remotely.
```

The manifest already declares that no data is collected (`data_collection_permissions: none`). Mozilla means data sent outside the browser, and LibreFeed sends none. Google's form asks about local use too, which is why the two answers differ.
