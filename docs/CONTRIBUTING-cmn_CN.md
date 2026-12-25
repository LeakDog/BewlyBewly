# 贡献指南

[English](CONTRIBUTING.md) | 官话 - 简体中文 | [官話 - 繁體中文](CONTRIBUTING-cmn_TW.md) | [廣東話](CONTRIBUTING-jyut.md)（暂停维护）

## 构建并在 Chrome 中测试

克隆或下载[本仓库](https://github.com/LeakDog/BewlyBewly)，安装 [Node.js](https://nodejs.org/) 和 [pnpm](https://pnpm.io/)，然后在仓库根目录运行：

```sh
pnpm install --frozen-lockfile
pnpm build
```

打开 `chrome://extensions/`，启用**开发者模式**，点击**加载已解压的扩展程序**并选择 `extension/` 文件夹。修改代码后，重新运行 `pnpm build`，重新加载扩展，再刷新正在测试的 B 站页面。

提交改动前，运行相关检查：

```sh
pnpm lint
pnpm typecheck --noEmit
pnpm exec vitest run
```

## 报告问题或提交改动

- 先搜索[已有 Issue](https://github.com/LeakDog/BewlyBewly/issues)。报告缺陷时，请提供浏览器和扩展版本、出问题的页面、相关设置和复现步骤。
- 向 `main` 提交 Pull Request，说明改了什么、如何验证，并在有相关 Issue 时附上链接。
- 每次提交聚焦一项改动，使用便于理解的提交说明，例如 `fix(dock): refresh the activity page` 或 `docs: update installation steps`。

## 翻译

直接编辑 [`src/_locales/`](../src/_locales/) 中的 YAML 文件，保留消息键和占位符。粤语翻译暂停维护，现有翻译仍可使用。

[返回 README](../README-cmn_CN.md)
