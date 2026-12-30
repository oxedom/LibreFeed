# Firefox Add-ons listing

Version 0.6.0 is ready to upload. Version 0.5.3 was submitted on 29 December 2026 and is waiting for review. Once Mozilla approves it, the public page will be https://addons.mozilla.org/firefox/addon/librefeed/. Then remove the "in review" notes from the README and project page.

One listing covers Firefox on desktop and Android. [Releasing](../../DEVELOPING.md#releasing) submits each version with the text in `metadata.json`. The two ways below are for doing it by hand. Submit each version number only once.

## From the terminal

Uses `metadata.json`, so there is nothing to paste. Needs [API credentials](https://addons.mozilla.org/developers/addon/api/key/), entered as described in [the signing instructions](../../DEVELOPING.md#signing). **This makes the listing public** once Mozilla approves it.

```sh
pnpm run publish:firefox web-ext-artifacts/librefeed-0.6.0-firefox.zip
```

Then add the screenshots on the add-on's page at [addons.mozilla.org](https://addons.mozilla.org/developers/addons).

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
See only people you follow on Instagram. Hides suggested posts, ads, collabs with strangers, suggested people, the Reels tab and the Explore grid. No tracking, no servers, open source.
```

**Description** (Markdown)

```
See only the people you follow on Instagram.

On instagram.com, LibreFeed hides these items by default.

* Suggested posts from accounts you don't follow
* Collabs with strangers: "friend and someone you don't follow"
* Ads in the feed and in stories
* Suggested people in the sidebar and on profiles
* The Reels tab
* The Explore grid (search keeps working)

You can still search, read messages, view profiles and play a Reel sent by a friend.

Each filter has a checkbox. More options are off until you turn them on: hide the stories row, like and view counts, comments, the notification count or Threads links, or show Instagram in black and white. Home can also open on your messages, or on the Following feed, which shows the newest posts first, without stories.

Select the counter for a 30-day chart. Counts stay on your device.

**Desktop and Android**
Works in Firefox on your computer and in Firefox for Android. On a phone, use instagram.com in Firefox: extensions can't change the Instagram app.

**Private**
LibreFeed has no servers, no accounts and no tracking. It works entirely inside your browser, and only on www.instagram.com.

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
