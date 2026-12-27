# BewlyBewly

[English](README.md) | [官话 - 简体中文](README-cmn_CN.md) | [官話 - 繁體中文](README-cmn_TW.md) | 廣東話（暫停維護）

<p align="center"><img width="240" alt="BewlyBewly 標誌" src="assets/bewly-vtuber-style-logo.png"></p>

BewlyBewly 係一個可以自訂 Bilibili 主頁同其他常用頁面嘅瀏覽器擴充功能。呢個 repo 由社群接手維護，[原專案](https://github.com/BewlyBewly/BewlyBewly)已經封存。

## 維護範圍

- 優先維護 Chrome，其他瀏覽器唔保證有同等支援。
- [廣東話翻譯暫停維護](docs/CONTRIBUTING-cmn_TW.md#翻譯)，現有翻譯仲用得。
- 想報 bug 或者提建議，可以去本 repo 嘅 [Issues](https://github.com/LeakDog/BewlyBewly/issues)，冇保證幾時覆。

## 喺 Chrome 安裝

1. 喺 [GitHub 最新發佈](https://github.com/LeakDog/BewlyBewly/releases/latest) 下載 `extension.zip`，解壓縮去一個可以長期留低嘅資料夾。
2. 打開 `chrome://extensions/`，開啟**開發人員模式**，撳**載入未封裝項目**，揀有 `manifest.json` 嘅資料夾。

如果由舊商店版轉過嚟，先喺「設定 → 關於」匯出設定，再停用舊擴充功能，跟住將設定匯入新版。要更新已經用未封裝方式裝好嘅版本，就喺原本資料夾換入新檔案，再喺 Chrome 撳「重新載入」。

### 用原始碼建置

複製或者下載呢個 repo，裝好 [Node.js](https://nodejs.org/) 同 [pnpm](https://pnpm.io/)，再喺 repo 根目錄執行：

```sh
pnpm install --frozen-lockfile
pnpm build
```

打開 `chrome://extensions/`，開啟**開發人員模式**，撳**載入未封裝項目**，揀建置完產生嘅 `extension/` 資料夾。

想知點樣開發，可以睇[貢獻指南](docs/CONTRIBUTING-jyut.md)。

## 鳴謝同授權

原專案由 [Hakadao](https://github.com/hakadao) 同[上游貢獻者](https://github.com/BewlyBewly/BewlyBewly/graphs/contributors)建立。版權 © 2021 Hakadao，採用 [MIT 授權條款](LICENSE)。

多謝 [vitesse-webext](https://github.com/antfu/vitesse-webext)、[bilibiliHome](https://github.com/indefined/UserScripts/tree/master/bilibiliHome)、[bilibili-app-recommend](https://github.com/magicdawn/bilibili-app-recommend)、[Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) 同 [bilibili-API-collect](https://github.com/SocialSisterYi/bilibili-API-collect)。
