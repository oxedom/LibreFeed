# Contributing

Bug reports, ideas and pull requests are welcome.

## Report something

[Open an issue](https://github.com/oxedom/LibreFeed/issues/new/choose). The most useful report is "this slipped through": Instagram changes often, and not everyone gets the same version of the site. Issues are public, so leave out personal details. Report security problems [privately](SECURITY.md).

## Change the code

There is nothing to build. You need Node 22 or newer for the tests, and pnpm for the lint command.

1. Fork and clone the repo.
2. Load the `extension/` folder in your browser, as in [Install from the ZIP](README.md#install-from-the-zip).
3. Make the change. After editing, reload the extension, then reload Instagram.
4. Run `pnpm test` and `pnpm lint`.
5. Open a pull request.

Start with [How LibreFeed works](DEVELOPING.md). Most fixes are a renamed field in [`rules.js`](extension/rules.js) and a test in [`rules.test.mjs`](tests/rules.test.mjs).

For anything bigger than a fix, open an issue first so we can agree on it before you spend time.

## What fits

- **Use Instagram's data, not its looks.** Match fields and link targets. Label text changes with the language, and class names change with every release.
- **If unsure, show it.** Letting an ad through is better than hiding a friend.
- **Nothing leaves the browser.** No network requests, analytics or new permissions.
- **No dependencies in the extension.** Anyone should be able to read all of it.
- **Invented data only.** Never put real accounts or responses in tests or screenshots.

By contributing, you agree that your work is released under the [MIT license](LICENSE). Please follow the [code of conduct](CODE_OF_CONDUCT.md).
