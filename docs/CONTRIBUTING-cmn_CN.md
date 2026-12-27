# 贡献指南

[English](CONTRIBUTING.md) | 官话 - 简体中文 | [官話 - 繁體中文](CONTRIBUTING-cmn_TW.md) | [廣東話](CONTRIBUTING-jyut.md)（暂停维护）

欢迎报告问题、分享样式思路、帮忙验证修复，也欢迎改进代码、翻译和文档。项目优先在 Chrome 上开发和验收。

## 报告问题或提交改动

提交前先搜索[已有 Issue](https://github.com/LeakDog/BewlyBewly/issues)。如果已有相同问题，请在原 Issue 补充新的复现信息。每条反馈集中在一个问题或建议上。

- **报告问题：** 请提供浏览器和扩展版本、页面链接及标签页、相关设置、复现步骤，以及预期和实际表现。如果方便，可以暂时停用 BewlyBewly 后刷新页面，对照问题是否也出现在 B 站原页。
- **未适配页面与样式建议：** 请说明页面链接、进入方式、希望保留或调整哪些内容。已有 BewlyBewly 页面可作为设计参考。涉及配色或布局时，请注明浅色或深色主题，以及是否开启「适应其他页面样式」。欢迎附上遮盖个人信息的截图。

## 构建并在 Chrome 中测试

Fork [本仓库](https://github.com/LeakDog/BewlyBewly)，克隆你的 Fork，再从 `main` 创建分支。使用 LTS 版 [Node.js](https://nodejs.org/)，并按 [`package.json`](../package.json) 的 `packageManager` 字段选择 [pnpm](https://pnpm.io/) 版本。在仓库根目录运行：

```sh
pnpm install --frozen-lockfile
pnpm build
```

在单独的 Chrome 配置中打开 `chrome://extensions/`，启用**开发者模式**，点击**加载已解压的扩展程序**并选择 `extension/` 文件夹。修改代码后，重新构建，在扩展管理页点击**重新加载**，再刷新正在测试的 B 站页面。

## 使用 AI 工具

- 可以使用 AI 辅助贡献。请亲自审阅并理解提交的内容，能够说明改动和影响，并核实 Issue、Pull Request 和评论中的说明。
- 如果最终改动采用了 AI 生成的关键逻辑、完整测试用例、成段文档或成组翻译，请在 Pull Request 中简要说明涉及的部分。改写后仍保留实质内容的，也要说明。仅用于理解代码、讨论思路或普通文字润色时，无需披露。
- 如实记录实际运行的检查、结果和未验证项。涉及 B 站页面时，可以用自动化工具操作真实浏览器，并亲自复核实际显示和交互。使用模拟数据时请注明；效果图、合成截图和推断不能作为实测结果。
- 不要向 AI 工具提供 Cookie、令牌、浏览器登录配置或其他非公开数据。分享截图、日志、网络记录或页面内容前，请先移除敏感信息，并核对工具会自动收集或上传哪些数据。无法可靠脱敏时，请勿分享。

## 验证改动

代码改动请运行相关检查：

```sh
pnpm run lint
pnpm run typecheck --noEmit
pnpm run test --run
```

涉及 B 站页面时，用真实页面对照开启和关闭适配，核对浅色、深色、直接打开、站内跳转和受影响的设置。如果问题依赖有数据的列表、登录或其他特定状态，请注明实际验证了哪些状态。影响构建产物或 Firefox 的改动，再运行 `pnpm run build-firefox`。

## 提交 Pull Request

1. 新功能或较大的行为变更，建议先在 Issue 讨论方案，再动手实现。
2. 改动聚焦当前任务，遵循 [`AGENTS.md`](../AGENTS.md) 中的项目约定。不要提交构建产物、浏览器配置或无关格式调整。
3. 向 `main` 提交 Pull Request，说明问题和改动，链接相关 Issue，列出实际运行的检查和未验证项。界面改动可附上前后对比截图。
4. 使用清楚的提交说明，例如 `fix(dock): refresh the activity page` 或 `docs: update installation steps`。

## 翻译

编辑 [`src/_locales/`](../src/_locales/) 中的 YAML 文件。语义相同时复用现有消息键，保留占位符。新增界面文字请补齐简体中文、繁体中文和英文。

现任维护者平时不使用粤语，对用词和语气不够熟悉，因此暂不自行翻译或修改，现有粤语译文继续保留。欢迎粤语使用者在 Issue 提出译法，或提交、校对 [`jyut.yml`](../src/_locales/jyut.yml) 的 Pull Request。

[返回 README](../README-cmn_CN.md)
