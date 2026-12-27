# Contribution Guide

English | [官话 - 简体中文](https://github.com/LeakDog/BewlyBewly/blob/main/docs/CONTRIBUTING-cmn_CN.md) | [官話 - 繁體中文](https://github.com/LeakDog/BewlyBewly/blob/main/docs/CONTRIBUTING-cmn_TW.md) | [廣東話](https://github.com/LeakDog/BewlyBewly/blob/main/docs/CONTRIBUTING-jyut.md)（暫停維護）

You can help by reporting a bug, sharing a design idea, testing a fix, or improving code, translations, or documentation. Chrome is the primary browser for development and testing.

## Report an issue or submit a change

Search the [existing issues](https://github.com/LeakDog/BewlyBewly/issues) before opening one. If you find the same issue, add new reproduction details there. Keep each report focused on one problem or suggestion.

- **Bug reports:** Include the browser and extension versions, the page URL and tab, relevant settings, steps to reproduce, and what you expected versus what happened. If you can, temporarily disable BewlyBewly and reload the page to see whether the issue also occurs on Bilibili itself.
- **Unsupported pages and design ideas:** Share the page URL and how to reach it, what should stay visible or change, and any existing BewlyBewly page that could serve as a reference. For color or layout issues, say whether you were using light or dark mode and whether the page style adaptation setting was enabled. Screenshots are welcome; cover personal information before sharing them.

## Build and test in Chrome

Fork [the repository](https://github.com/LeakDog/BewlyBewly), clone your fork, and create a branch from `main`. Use an LTS version of [Node.js](https://nodejs.org/) and the [pnpm](https://pnpm.io/) version specified in `packageManager` in [`package.json`](https://github.com/LeakDog/BewlyBewly/blob/main/package.json). From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm build
```

In a separate Chrome profile, open `chrome://extensions/`, enable **Developer mode**, and use **Load unpacked** to select `extension/`. After changing the code, rebuild, click **Reload** for the extension, and refresh the Bilibili page you are testing.

## Using AI tools

- You may use AI to help with a contribution. Review and understand what you submit so you can explain the change and its effects. Verify the claims you make in issues, pull requests, and comments.
- If your final change incorporates AI-generated key logic, a complete test case, a section of documentation, or a batch of translations, briefly note the affected parts in the pull request. This also applies if you reworked the output but kept its substance. Understanding code, discussing ideas, and routine copyediting do not require disclosure.
- Report the checks you actually ran, their results, and what you could not verify. For Bilibili page changes, you can use automation to drive a real browser if you review what actually rendered and how it responded. Label mock data as such; mockups, synthetic screenshots, and inferences do not count as live-site testing.
- Keep cookies, tokens, signed-in browser profiles, and other nonpublic data out of AI tools. Redact sensitive information from screenshots, logs, network traces, and page content before sharing. Check what your tools collect or upload automatically; if you cannot reliably redact it, do not share it.

## Verify your change

For code changes, run the relevant checks:

```sh
pnpm run lint
pnpm run typecheck --noEmit
pnpm run test --run
```

For Bilibili page changes, compare the real page with adaptation on and off. Check light and dark modes, opening the URL directly and navigating to it within the site, and any affected settings. If the issue requires a populated list, a signed-in account, or another specific state, say which of those you could verify. For changes that affect packaging or Firefox, also run `pnpm run build-firefox`.

## Open a pull request

1. For a new feature or substantial behavior change, discuss the proposed approach in an issue before investing in the implementation.
2. Keep the change focused. Follow the project conventions in [`AGENTS.md`](https://github.com/LeakDog/BewlyBewly/blob/main/AGENTS.md) and leave out build artifacts, browser profiles, and unrelated formatting changes.
3. Open the pull request against `main`. Explain the problem and what changed, link the related issue, and list the checks you ran and anything you could not verify. For UI changes, include before-and-after screenshots when helpful.
4. Use a descriptive commit message, such as `fix(dock): refresh the activity page` or `docs: update installation steps`.

## Translations

Edit the YAML files in [`src/_locales/`](https://github.com/LeakDog/BewlyBewly/tree/main/src/_locales). Reuse existing message keys where the meaning matches, and preserve placeholders. Add new UI text in Simplified Chinese, Traditional Chinese, and English.

The current maintainer doesn't use Cantonese and isn't familiar enough with its wording or tone to translate or revise it reliably. The existing Cantonese translation remains available. If you use Cantonese, you're welcome to suggest wording in an issue or submit or review a pull request for [`jyut.yml`](https://github.com/LeakDog/BewlyBewly/blob/main/src/_locales/jyut.yml).

[Back to the README](https://github.com/LeakDog/BewlyBewly/blob/main/README.md)
