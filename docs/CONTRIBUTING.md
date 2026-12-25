# Contribution Guide

English | [官话 - 简体中文](CONTRIBUTING-cmn_CN.md) | [官話 - 繁體中文](CONTRIBUTING-cmn_TW.md) | [廣東話](CONTRIBUTING-jyut.md)（暫停維護）

## Build and test in Chrome

Clone or download [this repository](https://github.com/LeakDog/BewlyBewly) and install [Node.js](https://nodejs.org/) and [pnpm](https://pnpm.io/). From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm build
```

In `chrome://extensions/`, enable **Developer mode** and use **Load unpacked** to select `extension/`. After changing the code, run `pnpm build` again, reload the extension, and refresh the Bilibili page you are testing.

Before submitting changes, run the relevant checks:

```sh
pnpm lint
pnpm typecheck --noEmit
pnpm exec vitest run
```

## Report an issue or submit a change

- Search [existing issues](https://github.com/LeakDog/BewlyBewly/issues) first. For a bug report, include the browser and extension versions, the affected page, relevant settings, and steps to reproduce it.
- Open pull requests against `main`. Describe the change and how you verified it. Link the relevant issue when there is one.
- Keep commits focused and use descriptive prefixes, for example `fix(dock): refresh the activity page` or `docs: update installation steps`.

## Translations

Edit the YAML files in [`src/_locales/`](../src/_locales/) directly. Keep message keys and placeholders intact. Cantonese translation maintenance is paused; the existing translation remains available.

[Back to the README](../README.md)
