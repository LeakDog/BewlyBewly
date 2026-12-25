# 貢獻指南

[English](CONTRIBUTING.md) | [官话 - 简体中文](CONTRIBUTING-cmn_CN.md) | 官話 - 繁體中文 | [廣東話](CONTRIBUTING-jyut.md)（暫停維護）

## 建置並在 Chrome 中測試

複製或下載[此儲存庫](https://github.com/LeakDog/BewlyBewly)，安裝 [Node.js](https://nodejs.org/) 和 [pnpm](https://pnpm.io/)，然後在儲存庫根目錄執行：

```sh
pnpm install --frozen-lockfile
pnpm build
```

開啟 `chrome://extensions/`，啟用**開發人員模式**，點選**載入未封裝項目**並選擇 `extension/` 資料夾。修改程式碼後，重新執行 `pnpm build`，重新載入擴充功能，再重新整理正在測試的 B 站頁面。

提交變更前，執行相關檢查：

```sh
pnpm lint
pnpm typecheck --noEmit
pnpm exec vitest run
```

## 回報問題或提交變更

- 先搜尋[現有 Issue](https://github.com/LeakDog/BewlyBewly/issues)。回報錯誤時，請提供瀏覽器與擴充功能版本、受影響的頁面、相關設定和重現步驟。
- 向 `main` 提出 Pull Request，說明變更內容及驗證方式，如有相關 Issue 請附上連結。
- 每次提交聚焦一項變更，使用清楚的提交說明，例如 `fix(dock): refresh the activity page` 或 `docs: update installation steps`。

## 翻譯

直接編輯 [`src/_locales/`](../src/_locales/) 中的 YAML 檔案，保留訊息鍵與預留位置。廣東話翻譯暫停維護，現有翻譯仍可使用。

[返回 README](../README-cmn_TW.md)
