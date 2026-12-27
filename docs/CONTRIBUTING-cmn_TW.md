# 貢獻指南

[English](CONTRIBUTING.md) | [官话 - 简体中文](CONTRIBUTING-cmn_CN.md) | 官話 - 繁體中文 | [廣東話](CONTRIBUTING-jyut.md)（暫停維護）

歡迎回報問題、分享樣式構想、協助驗證修正，也歡迎改善程式碼、翻譯和文件。專案優先在 Chrome 上開發與驗證。

## 回報問題或提交變更

提交前先搜尋[現有 Issue](https://github.com/LeakDog/BewlyBewly/issues)。如果已有相同問題，請在原 Issue 補充新的重現資訊。每則回饋集中在一個問題或建議。

- **回報問題：** 請提供瀏覽器和擴充功能版本、頁面連結及分頁、相關設定、重現步驟，以及預期和實際結果。若方便，可暫時停用 BewlyBewly 後重新整理頁面，確認 B 站原頁是否也有相同問題。
- **尚未適配的頁面與樣式建議：** 請說明頁面連結、進入方式、希望保留或調整哪些內容。現有的 BewlyBewly 頁面可以作為設計參考。遇到配色或版面問題時，請註明淺色或深色主題，以及是否啟用其他頁面的樣式適配。歡迎附上遮蔽個人資訊的截圖。

## 建置並在 Chrome 中測試

Fork [此儲存庫](https://github.com/LeakDog/BewlyBewly)，複製你的 Fork，再從 `main` 建立分支。使用 LTS 版 [Node.js](https://nodejs.org/)，並依照 [`package.json`](../package.json) 的 `packageManager` 欄位選擇 [pnpm](https://pnpm.io/) 版本。在儲存庫根目錄執行：

```sh
pnpm install --frozen-lockfile
pnpm build
```

使用獨立的 Chrome 設定檔開啟 `chrome://extensions/`，啟用**開發人員模式**，點選**載入未封裝項目**並選擇 `extension/` 資料夾。修改程式碼後，重新建置，在擴充功能管理頁點選**重新載入**，再重新整理正在測試的 B 站頁面。

## 使用 AI 工具

- 可以使用 AI 協助貢獻。請親自審閱並理解提交的內容，能夠說明變更及其影響，並確認 Issue、Pull Request 和留言中的說明屬實。
- 如果最終變更採用了 AI 產生的關鍵邏輯、完整測試案例、成段文件或成組翻譯，請在 Pull Request 中簡要說明涉及的部分。改寫後仍保留實質內容的，也須說明。僅用於理解程式碼、討論構想或一般文字潤飾時，無須揭露。
- 如實記錄實際執行的檢查、結果和未驗證的項目。涉及 B 站頁面時，可以用自動化工具操作實際的瀏覽器，並親自確認畫面與操作結果。使用模擬資料時請註明；示意圖、合成截圖和推測不能當作實測結果。
- 請勿將 Cookie、權杖、已登入的瀏覽器設定檔或其他非公開資料提供給 AI 工具。分享截圖、記錄、網路請求紀錄或頁面內容前，請先移除敏感資訊，並確認工具會自動收集或上傳哪些資料。無法確實移除敏感資訊時，請勿分享。

## 驗證變更

程式碼變更請執行相關檢查：

```sh
pnpm run lint
pnpm run typecheck --noEmit
pnpm run test --run
```

涉及 B 站頁面時，使用實際頁面對照啟用與停用樣式適配的結果，檢查淺色、深色、直接開啟、站內導覽和受影響的設定。如果問題需要有資料的清單、登入或其他特定狀態，請註明實際驗證過哪些狀態。影響建置產物或 Firefox 的變更，再執行 `pnpm run build-firefox`。

## 提出 Pull Request

1. 新功能或較大的行為變更，建議先在 Issue 討論作法，再開始實作。
2. 讓變更聚焦於目前的工作，遵循 [`AGENTS.md`](../AGENTS.md) 中的專案約定。請勿提交建置產物、瀏覽器設定檔或無關的格式調整。
3. 向 `main` 提出 Pull Request，說明問題與變更內容，附上相關 Issue，列出實際執行的檢查和未驗證的項目。介面變更可附上前後對照截圖。
4. 使用清楚的提交說明，例如 `fix(dock): refresh the activity page` 或 `docs: update installation steps`。

## 翻譯

編輯 [`src/_locales/`](../src/_locales/) 中的 YAML 檔案。意思相同時沿用現有的訊息鍵，並保留預留位置。新增介面文字請補齊簡體中文、繁體中文和英文。

目前的維護者平常不使用廣東話，對用詞和語氣不夠熟悉，因此暫不自行翻譯或修改，現有廣東話譯文仍可使用。歡迎廣東話使用者在 Issue 提供譯法，或提出、校對 [`jyut.yml`](../src/_locales/jyut.yml) 的 Pull Request。

[返回 README](../README-cmn_TW.md)
