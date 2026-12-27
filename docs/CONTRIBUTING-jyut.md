# 貢獻指南

[English](CONTRIBUTING.md) | [官话 - 简体中文](CONTRIBUTING-cmn_CN.md) | [官話 - 繁體中文](CONTRIBUTING-cmn_TW.md) | 廣東話（暫停維護）

## 建置同喺 Chrome 度測試

複製或者下載[呢個 repo](https://github.com/LeakDog/BewlyBewly)，裝好 [Node.js](https://nodejs.org/) 同 [pnpm](https://pnpm.io/)，之後喺 repo 根目錄執行：

```sh
pnpm install --frozen-lockfile
pnpm build
```

打開 `chrome://extensions/`，開啟**開發人員模式**，撳**載入未封裝項目**，揀 `extension/` 資料夾。改完程式碼之後，再執行 `pnpm build`、重新載入擴充功能，再重新整理你測試緊嘅 B 站頁面。

提交改動之前，執行相關檢查：

```sh
pnpm lint
pnpm typecheck --noEmit
pnpm exec vitest run
```

## 報問題或者提交改動

- 先搵吓[現有 Issue](https://github.com/LeakDog/BewlyBewly/issues)。報 bug 嗰陣，請寫低瀏覽器同擴充功能版本、出事嘅頁面、相關設定同重現步驟。
- 向 `main` 開 Pull Request，講清楚改咗乜同點樣驗證；有相關 Issue 嘅話就附埋條連結。
- 每次提交集中做一樣改動，寫清楚提交訊息，例如 `fix(dock): refresh the activity page` 或者 `docs: update installation steps`。

## 翻譯

直接改 [`src/_locales/`](../src/_locales/) 入面嘅 YAML 檔案，保留訊息鍵同佔位符。[廣東話翻譯暫停維護](CONTRIBUTING-cmn_TW.md#翻譯)，現有翻譯仲用得。

[返去 README](../README-jyut.md)
