# BewlyBewly

[English](README.md) | [官话 - 简体中文](README-cmn_CN.md) | 官話 - 繁體中文 | [廣東話](README-jyut.md)（暫停維護）

<p align="center"><img width="240" alt="BewlyBewly 標誌" src="assets/bewly-vtuber-style-logo.png"></p>

BewlyBewly 是一套用於自訂 Bilibili 首頁及其他常用頁面的瀏覽器擴充功能。此儲存庫由社群接續維護，[原專案](https://github.com/BewlyBewly/BewlyBewly)已封存。

## 維護範圍

- 優先維護 Chrome，其他瀏覽器不保證取得同等支援。
- 目前的維護者平常不使用廣東話，對用詞和語氣不夠熟悉，因此暫不自行翻譯或修改，現有譯文仍可使用。歡迎[廣東話使用者補充翻譯或協助校對](docs/CONTRIBUTING-cmn_TW.md#翻譯)。
- 歡迎在此儲存庫的 [Issues](https://github.com/LeakDog/BewlyBewly/issues) 回報問題或提出建議，不承諾回覆時限。
- 歡迎在 [Issues](https://github.com/LeakDog/BewlyBewly/issues) 提供尚未適配的 B 站頁面，或分享改善現有頁面版面、配色和控制項的想法。請盡量附上頁面連結、對應分頁或進入步驟，以及遮蔽個人資訊的截圖；如果有樣式構想，可以說明希望保留或調整哪些地方，也可以附上現有的 BewlyBewly 頁面作為參考。

## 在 Chrome 中安裝

1. 從 [GitHub 最新發佈](https://github.com/LeakDog/BewlyBewly/releases/latest) 下載 `extension.zip`，解壓縮到可以長期保留的資料夾。
2. 開啟 `chrome://extensions/`，啟用**開發人員模式**，點選**載入未封裝項目**，選擇含有 `manifest.json` 的資料夾。

從舊商店版切換時，請先在「設定 → 關於」匯出設定，再停用舊擴充功能並將設定匯入新版。更新以未封裝方式安裝的版本時，在原資料夾替換擴充功能檔案，再到 Chrome 點選「重新載入」。

### 從原始碼建置

複製或下載此儲存庫，安裝 [Node.js](https://nodejs.org/) 和 [pnpm](https://pnpm.io/)，然後在此儲存庫根目錄執行：

```sh
pnpm install --frozen-lockfile
pnpm build
```

開啟 `chrome://extensions/`，啟用**開發人員模式**，點選**載入未封裝項目**，選擇產生的 `extension/` 資料夾。

開發說明請參閱[貢獻指南](docs/CONTRIBUTING-cmn_TW.md)。

## 鳴謝與授權

原專案由 [Hakadao](https://github.com/hakadao) 和[上游貢獻者](https://github.com/BewlyBewly/BewlyBewly/graphs/contributors)建立。版權 © 2021 Hakadao，採用 [MIT 授權條款](LICENSE)。

感謝 [vitesse-webext](https://github.com/antfu/vitesse-webext)、[bilibiliHome](https://github.com/indefined/UserScripts/tree/master/bilibiliHome)、[bilibili-app-recommend](https://github.com/magicdawn/bilibili-app-recommend)、[Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) 和 [bilibili-API-collect](https://github.com/SocialSisterYi/bilibili-API-collect)。
