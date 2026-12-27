# BewlyBewly

English | [官话 - 简体中文](README-cmn_CN.md) | [官話 - 繁體中文](README-cmn_TW.md) | [廣東話](README-jyut.md)（暫停維護）

<p align="center"><img width="240" alt="BewlyBewly logo" src="assets/bewly-vtuber-style-logo.png"></p>

BewlyBewly is a browser extension that customizes the Bilibili homepage and other commonly used pages. This repository is the community-maintained continuation of the archived [original project](https://github.com/BewlyBewly/BewlyBewly).

## Maintenance

- Chrome is the priority. Other browsers may receive less support.
- The current maintainer doesn't use Cantonese and isn't familiar enough with it to translate or revise it reliably. The existing translation remains available, and [Cantonese speakers are welcome to contribute or review translations](docs/CONTRIBUTING.md#translations).
- [Report bugs or suggest improvements](https://github.com/LeakDog/BewlyBewly/issues). There is no guaranteed response time.
- Found a Bilibili page BewlyBewly hasn't adapted yet, or have an idea for improving its layout, colors, or controls? We'd love to hear about it in [Issues](https://github.com/LeakDog/BewlyBewly/issues). A page URL, the affected tab or steps to reach it, and a screenshot with personal information redacted are helpful. If you have a design idea, tell us what you'd keep or change, or link to an existing BewlyBewly page as a reference.

## Install in Chrome

1. Download `extension.zip` from the [latest GitHub Release](https://github.com/LeakDog/BewlyBewly/releases/latest) and extract it to a folder you can keep.
2. Open `chrome://extensions/`, enable **Developer mode**, click **Load unpacked**, and select the folder containing `manifest.json`.

If you are switching from the old store version, export your settings from **Settings → About** first, disable the old extension, and import the settings into the new one. To update an existing unpacked installation, replace its files in the same folder and click **Reload** in Chrome.

### Build from source

Clone or download this repository and install [Node.js](https://nodejs.org/) and [pnpm](https://pnpm.io/). Run these commands in the repository root:

```sh
pnpm install --frozen-lockfile
pnpm build
```

Open `chrome://extensions/`, enable **Developer mode**, click **Load unpacked**, and select the generated `extension/` folder.

For development, see the [contribution guide](docs/CONTRIBUTING.md).

## Credits and license

Originally created by [Hakadao](https://github.com/hakadao) and the [upstream contributors](https://github.com/BewlyBewly/BewlyBewly/graphs/contributors). Copyright © 2021 Hakadao. Licensed under the [MIT License](LICENSE).

Thanks to [vitesse-webext](https://github.com/antfu/vitesse-webext), [bilibiliHome](https://github.com/indefined/UserScripts/tree/master/bilibiliHome), [bilibili-app-recommend](https://github.com/magicdawn/bilibili-app-recommend), [Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved), and [bilibili-API-collect](https://github.com/SocialSisterYi/bilibili-API-collect).
