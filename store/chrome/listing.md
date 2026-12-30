# Chrome Web Store listing

[Releasing](../../DEVELOPING.md#releasing) submits each new version. Google has no API for the rest of this page, so paste changes into the [developer dashboard](https://chrome.google.com/webstore/devconsole).

Version 0.6.0 is ready to upload. Version 0.5.3 was submitted on 29 December 2026. Once Google approves it, the public page will be https://chromewebstore.google.com/detail/bihamlgecindjjkaijmfbjanjjmjfmip. Then remove the "in review" notes from the README and project page.

## Package

`web-ext-artifacts/librefeed-0.6.0-chrome.zip` (create it with `store/package.sh`). The name and short summary come from the manifest.

## Store listing

**Description**

```
Choose what you see on Instagram.

LibreFeed takes out the parts of instagram.com you never asked for. If you want a quieter Instagram, it can hide a lot more. There are 14 options, each with its own checkbox.

ON FROM THE START
• Suggested posts: posts from accounts you don't follow
• Collabs with strangers: joint posts that include someone you don't follow
• Ads: in the feed and in stories
• Suggested people: in the feed, in the sidebar and on profiles
• Reels tab: the tab, and Reels from strangers. A Reel a friend sends you still plays
• Explore grid: the grid goes, search keeps working

HIDE MORE, IF YOU WANT
• Stories row: the stories at the top of Home, friends' stories included
• Like and view counts: the numbers on posts
• Comments: the comments and the box to write one
• Notification count: the number on the heart. The count on Messages stays
• Threads links

CHANGE HOW INSTAGRAM OPENS AND LOOKS
• Open the Following feed: Home shows the newest posts first, without stories
• Open Messages instead: Home opens your messages, so there is no feed at all
• Black and white: Instagram without color

SEE WHAT IT HID
Open LibreFeed from the toolbar to see how many posts and ads it has hidden: today, in the last 7 days and in total, with a chart of the last 30 days.

THE REST STILL WORKS
You can still search, read messages, view profiles and play a Reel sent by a friend. LibreFeed reads Instagram's own data, not the words on the page, so it works in any language.

PRIVATE
LibreFeed has no servers, no accounts and no tracking. It works entirely inside your browser, and only on www.instagram.com. Your settings and counts stay on your device.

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
Let the user choose what to see on instagram.com: hide content from accounts they do not follow, ads, and other parts of the page.
```

**Justification: storage**

```
Saves the user's on/off choice for each option, and counts of how many items were hidden (totals, and per day for the last 30 days), which are shown in the popup. The counts are only numbers and contain nothing about the items.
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
