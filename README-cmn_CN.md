# BewlyBewly

[English](README.md) | 官话 - 简体中文 | [官話 - 繁體中文](README-cmn_TW.md) | [廣東話](README-jyut.md)（暂停维护）

<p align="center"><img width="240" alt="BewlyBewly 标志" src="assets/bewly-vtuber-style-logo.png"></p>

BewlyBewly 是一个用于自定义 Bilibili 首页和其他常用页面的浏览器扩展。本仓库由社区接续维护，[原项目](https://github.com/BewlyBewly/BewlyBewly)已归档。

## 维护范围

- 优先维护 Chrome，其他浏览器不保证获得同等支持。
- 现任维护者平时不使用粤语，对粤语的用词和语气不够熟悉，因此暂不自行翻译或修改，现有译文继续保留。欢迎[粤语使用者补充翻译或参与校对](docs/CONTRIBUTING-cmn_CN.md#翻译)。
- 欢迎在本仓库的 [Issues](https://github.com/LeakDog/BewlyBewly/issues) 报告问题或提出建议，不承诺回复时限。
- 欢迎在 [Issues](https://github.com/LeakDog/BewlyBewly/issues) 提供尚未适配的 B 站页面，或分享对现有页面布局、配色和控件的改进思路。请尽量附上页面链接、对应标签页或进入步骤，以及遮盖个人信息的截图；有样式思路的话，可以说明希望保留或调整什么，也可以附上已有 BewlyBewly 页面作为参考。

## 在 Chrome 中安装

1. 从 [GitHub 最新发布](https://github.com/LeakDog/BewlyBewly/releases/latest) 下载 `extension.zip`，解压到可以长期保留的文件夹。
2. 打开 `chrome://extensions/`，启用**开发者模式**，点击**加载已解压的扩展程序**，选择含有 `manifest.json` 的文件夹。

从旧商店版切换时，请先在「设置 → 关于」导出设置，再停用旧扩展并将设置导入新版。更新已解压安装的版本时，在原文件夹替换扩展文件，然后在 Chrome 点击「重新加载」。

### 从源码构建

克隆或下载本仓库，安装 [Node.js](https://nodejs.org/) 和 [pnpm](https://pnpm.io/)，然后在本仓库根目录运行：

```sh
pnpm install --frozen-lockfile
pnpm build
```

打开 `chrome://extensions/`，启用**开发者模式**，点击**加载已解压的扩展程序**，选择生成的 `extension/` 文件夹。

开发说明见[贡献指南](docs/CONTRIBUTING-cmn_CN.md)。

## 鸣谢与许可

原项目由 [Hakadao](https://github.com/hakadao) 和[上游贡献者](https://github.com/BewlyBewly/BewlyBewly/graphs/contributors)创建。版权 © 2021 Hakadao，采用 [MIT 许可证](LICENSE)。

感谢 [vitesse-webext](https://github.com/antfu/vitesse-webext)、[bilibiliHome](https://github.com/indefined/UserScripts/tree/master/bilibiliHome)、[bilibili-app-recommend](https://github.com/magicdawn/bilibili-app-recommend)、[Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) 和 [bilibili-API-collect](https://github.com/SocialSisterYi/bilibili-API-collect)。
