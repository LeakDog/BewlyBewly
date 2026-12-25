# BewlyBewly

[English](README.md) | [官话 - 简体中文](README-cmn_CN.md) | 官話 - 繁體中文 | [廣東話](README-jyut.md)（暫停維護）

<p align="center"><img width="240" alt="BewlyBewly 標誌" src="assets/bewly-vtuber-style-logo.png"></p>

BewlyBewly 是一套用於自訂 Bilibili 首頁及其他常用頁面的瀏覽器擴充功能。此儲存庫由社群接續維護，[原專案](https://github.com/BewlyBewly/BewlyBewly)已封存。

## 維護範圍

- 優先維護 Chrome，其他瀏覽器不保證取得同等支援。
- 廣東話翻譯暫停維護，現有翻譯仍可使用。
- 歡迎在此儲存庫的 [Issues](https://github.com/LeakDog/BewlyBewly/issues) 回報問題或提出建議，不承諾回覆時限。

## 在 Chrome 中從原始碼安裝

社群維護版尚未公開發佈。複製或下載此儲存庫，安裝 [Node.js](https://nodejs.org/) 和 [pnpm](https://pnpm.io/)，然後在此儲存庫根目錄執行：

```sh
pnpm install --frozen-lockfile
pnpm build
```

開啟 `chrome://extensions/`，啟用**開發人員模式**，點選**載入未封裝項目**，選擇產生的 `extension/` 資料夾。

開發說明請參閱[貢獻指南](docs/CONTRIBUTING-cmn_TW.md)。

## 鳴謝與授權

原專案由 [Hakadao](https://github.com/hakadao) 和[上游貢獻者](https://github.com/BewlyBewly/BewlyBewly/graphs/contributors)建立。版權 © 2021 Hakadao，採用 [MIT 授權條款](LICENSE)。

感謝 [vitesse-webext](https://github.com/antfu/vitesse-webext)、[bilibiliHome](https://github.com/indefined/UserScripts/tree/master/bilibiliHome)、[bilibili-app-recommend](https://github.com/magicdawn/bilibili-app-recommend)、[Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) 和 [bilibili-API-collect](https://github.com/SocialSisterYi/bilibili-API-collect)。
