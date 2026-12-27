# Stemma 产品官网

[官网](https://driver066.github.io/stemma-site/) · [文科写作](https://driver066.github.io/stemma-site/#writing) · [下载](https://driver066.github.io/stemma-site/download.html) · [使用手册](https://driver066.github.io/stemma-site/manual/01-getting-started.html) · [English](https://driver066.github.io/stemma-site/en/)

这里是 [Stemma 桌面版](https://github.com/Driver066/stemma) 的官网源码。网站通过 GitHub Pages 发布，提供功能介绍、写作样稿、官方安装包入口和在线使用手册。中文版从 `index.html` 进入，英文版从 `en/index.html` 进入。所有站内链接使用相对路径，可部署在项目子目录。站点不需要服务端数据库，也不会运行用户代码。

## 内容如何同步

- `Driver066/stemma` 的稳定版 Release 是下载来源。只接受正式标签、已发布的非预发布版本和名称匹配的四个已上传安装包。点击链接后，安装包由 GitHub 提供。四个文件都有 SHA-256 时，站点将 GitHub 发布数据中的校验值汇总为 `SHA256SUMS.txt`，方便下载后核对。
- `scripts/ingest.cjs` 从同一标签核对版本、加载手册、解析练习与公式包。只在构建机上运行本体中的 TypeScript。Node 24 使用 `--experimental-transform-types` 处理参数属性，模块解析钩子补齐本体源码中省略的扩展名。无需安装 Electron 或构建桌面程序。
- `scripts/manual.cjs` 复用 Stemma 自带的手册解析、Markdown、KaTeX、mhchem 和静态绘图渲染。页面、搜索索引和字体都随站点生成。正文修改应在本体的中英文手册中完成。
- `scripts/catalog.cjs` 维护按任务撰写的中英文介绍。手册章号、小节英文锚点和沙盒目录号把每项连接到操作说明。每次版本更新时复核语义映射、平台要求、签名状态和首页示例。小节改名后旧锚点缺失时，校验会中止。核对中英文顺序、章节名称与练习主题后再更新目录。
- `examples/` 下的中英文短评供读者下载，文件名由下载链接指定。两个版本都配有在 Stemma 0.16.1 中拍摄的原稿和段落试排截图。更新时用样稿打开「大纲 → 段落摘要 → 段落重组」，选中第 5 至 7 项，整体上移三次。试排截图保留未应用的状态。文科写作入口是 `index.html#writing`。
- `ui/` 包含公共样式和浏览器脚本。`scripts/pages.cjs` 生成首页、功能、沙盒索引和下载页，`scripts/frame.cjs` 维护导航和页脚。该站不需要运行时 API 密钥或第三方 CDN。

## 本地验证

需要 Node.js 24、npm、Git、curl 和 Bash。以下命令在全新的官网工作区内运行。若已有 `upstream`，请复用该检出或用独立目录指定对应标签。

```bash
npm ci --ignore-scripts
curl -fsSL https://api.github.com/repos/Driver066/stemma/releases/latest -o release.json
tag=$(node -p 'require("./release.json").tag_name')
git clone --depth=1 --branch "$tag" https://github.com/Driver066/stemma.git upstream
npm run build
npm test
```

也可以使用 `npm run build -- /absolute/path/to/clean/release-checkout`。工作树的 HEAD 须与 `release.json` 对应的本地 Git 标签一致。官网预览入口是 `dist/index.html`，内页也可直接打开。输出包含网页、截图、写作样稿、字体、样式、脚本、版本和许可文件。

`npm test` 检查资源路径、目录链接、页内锚点、中英文下载页和搜索索引，也会测试拒绝草稿、预发布、缺少安装包及下载域名不符的情况。手册的中英文小节一一对应，可在切换语言时保留当前锚点。移动版应核对菜单、切换学科、搜索和长表格。测试时使用项目子路径。

## 发布

1. 当前站点使用 [GitHub Pages](https://driver066.github.io/stemma-site/)。**Settings → Pages** 中的发布来源为 **Deploy from a branch → gh-pages → / (root)**。该分支只放自动生成的静态文件和 `.nojekyll`，有自定义域名时保留 `CNAME`。请在源码分支提交修改。
2. 功能分支向 `main` 发起 PR。拉取请求只构建和验证。合入后工作流核对发布来源，仅将通过测试的 `dist/` 内容发布到 `gh-pages`。安装包、桌面版源码及内部评审文件不进入站点。
3. 工作流使用仓库自带的短期令牌推送，只在内容变化时提交。推送后先核对 Pages 的构建记录，同一提交已排队、正在构建或已构建成功时直接结束。若短暂等待后仍没有对应构建，或上一次构建失败，则补发一次请求。可在 Actions 中查看 **Stemma website** 和 **pages build and deployment** 的结果。在 [version.json](https://driver066.github.io/stemma-site/version.json) 中，`commit` 是桌面版提交，`siteCommit` 是官网构建使用的提交。本地复现发布产物可在构建和测试前运行 `export SITE_COMMIT=$(git rev-parse HEAD)`。
4. 如将来源改为 **GitHub Actions**，请确认 `github-pages` 环境允许 `main` 部署。工作流会自动改为上传 Pages 产物并直接部署。其他分支或目录配置会暂停发布，避免意外覆盖文件。
5. 官网 `main` 更新会构建。定时任务每六小时检查稳定版，也可从 Actions 手动运行 **Stemma website**。主仓库的 Release 事件不会直接触发另一个仓库里的同名事件。若 GitHub 停用长期无活动仓库的定时任务，需在 Actions 重新启用。
6. 若需锁定回退版本，在 **Settings → Secrets and variables → Actions → Variables** 设置 `STEMMA_TAG`，例如 `v0.16.1`，再从 `main` 手动重跑。恢复跟随后删除变量并再次运行。校验失败时部署作业跳过，线上保留前一次成功结果。站点样式或实现需回退时对该修改发起回退 PR。

## 许可

网站按 GPL-3.0-or-later 提供。Stemma 桌面版、图标、截图及原文版权归 Xiaocheng Zhu 及原贡献者所有。生成页面保留出处、许可证及第三方声明。KaTeX 的许可随构建产物提供。
