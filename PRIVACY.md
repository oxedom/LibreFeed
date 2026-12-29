# LibreScroll privacy policy

Last updated: 29 December 2026

**LibreScroll does not send your data anywhere.** It has no servers, accounts, analytics or ads, and it makes no network requests of its own.

## What it reads

LibreScroll runs only on `www.instagram.com`. To decide what to hide, it reads the following inside your browser tab:

- **The feed data Instagram sends to your browser**, such as who posted, whether you follow them, and whether something is an ad or a suggestion.
- **Your numeric Instagram user ID**, from Instagram's `ds_user_id` cookie, so it never hides your own posts.

This is used in the moment and is not saved. To find the feed data, LibreScroll checks whether data loaded by the page contains certain Instagram field names. Anything without them, such as your messages, is passed through without being examined further or saved. LibreScroll never reads your password and never acts on your behalf.

## What it stores

These stay in your browser's extension storage:

- Your on/off choices. A copy is kept in Instagram's local storage on your device, so the filter can start before the page loads. Instagram's own code could read that copy.
- Counts of what was hidden, by type (such as ads or suggested posts): all-time totals, and daily counts for the last 30 days. You can see them in the popup. They are only numbers, with no names, posts or links.

Removing the extension deletes its storage. To remove the copy as well, clear the site data for instagram.com.

## Sharing

None. Your data is not sold, shared or transferred to anyone, and is not used for advertising, credit decisions or any purpose other than hiding what you chose to hide.

The use of information complies with the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/policies), including the Limited Use requirements.

## Changes and questions

Changes to this policy are published on this page. For questions, [open an issue](https://github.com/oxedom/LibreScroll/issues). Issues are public, so leave out personal details.
