# Chrome Web Store listing

Paste these into the [developer dashboard](https://chrome.google.com/webstore/devconsole).

Version 0.5.2 was submitted on 29 December 2026 and is waiting for review. Once Google approves it, the public page will be https://chromewebstore.google.com/detail/bihamlgecindjjkaijmfbjanjjmjfmip. Until then that link is empty, so do not add it to the README or project page yet.

## Package

`web-ext-artifacts/librefeed-0.5.3-chrome.zip` (create it with `store/package.sh`). The name and short summary come from the manifest.

## Store listing

**Description**

```
See only the people you follow on Instagram.

On instagram.com, LibreFeed hides these items by default.

• Suggested posts from accounts you don't follow
• Collabs with strangers: "friend and someone you don't follow"
• Ads in the feed and in stories
• Suggested people in the sidebar and on profiles
• The Reels tab
• The Explore grid (search keeps working)

You can still search, read messages, view profiles and play a Reel sent by a friend.

Each filter has a checkbox. You can also open Home on the Following feed. It shows the newest posts first, without stories.

Select the counter for a 30-day chart. Counts stay on your device.

PRIVATE
LibreFeed has no servers, no accounts and no tracking. It works entirely inside your browser, and only on www.instagram.com.

OPEN SOURCE
Read the code or report a problem: https://github.com/oxedom/LibreFeed

GOOD TO KNOW
• It works on the Instagram website, not in the mobile app.
• When Instagram changes its site, something may slip through until LibreFeed is updated.

LibreFeed is an independent project. It is not affiliated with, endorsed by or sponsored by Instagram or Meta.
```

| Field | Value |
|---|---|
| Category | Social Networking (or the closest one offered) |
| Language | English |
| Store icon | `extension/icons/128.png` |
| Screenshots | `store/images/screenshot-1.png` to `screenshot-4.png`, in order |
| Small promo tile | `store/images/promo-small.png` |
| Marquee promo tile | `store/images/promo-marquee.png` |
| Homepage URL | https://oxedom.github.io/LibreFeed/ |
| Support URL | https://github.com/oxedom/LibreFeed/issues |
| Mature content | No |

## Privacy

**Single purpose**

```
Hide content from accounts the user does not follow, and ads, on instagram.com.
```

**Justification: storage**

```
Saves the user's on/off choice for each filter, and counts of how many items were hidden (totals, and per day for the last 30 days), which are shown in the popup. The counts are only numbers and contain nothing about the items.
```

**Justification: host permission (https://www.instagram.com/*)**

```
The extension only works on instagram.com. It needs to run there to remove suggested posts, ads and other unwanted items from the page, and to reload the open Instagram tab when the user changes a setting. It does not run on any other site.
```

**Remote code:** No, I am not using remote code.

**Data usage:** Google asks for disclosure even when data never leaves the device. Tick:

- **Website content**: it reads Instagram's feed data to decide what to hide.
- **Personally identifiable information**: it reads the user's numeric Instagram ID so their own posts are never hidden.

Then tick all three certifications. They are accurate: nothing is sold, used for unrelated purposes, or used for credit decisions.

**Privacy policy URL:** https://github.com/oxedom/LibreFeed/blob/main/PRIVACY.md

## Distribution

Free, public, all regions.

## Notes for the reviewer (if there is a field for them)

```
Testing needs an Instagram account that follows a few people. Open www.instagram.com while logged in: the feed shows only posts from followed accounts. Uncheck a filter in the popup and press "Reload Instagram to apply" to see the hidden items return.

page.js runs in the page's main world and wraps JSON.parse, because the feed items have to be removed from Instagram's data before the page displays them. The code is not minified and loads nothing remotely.
```
