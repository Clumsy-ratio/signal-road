# 信号之路 · 网优工程师

从迅达通信的第一张路测工单出发，历经网管值班、项目交付与全球投标。全程包含 4 幕、12 张主线工单、17 段过场和 5 种职业结局。

**[下载单机版 HTML](signal-road/单机版/信号之路_网优工程师.html)**　·　**[游戏源码和启动说明](signal-road/README.md)**

在 GitHub 文件页选择 **Download raw file**，保存后用浏览器打开即可离线游玩。无需安装 Node.js，插画、声音与过场都已内置。建议定期在游戏设置中导出存档。

| 版本 | 入口 | 使用方式 |
| --- | --- | --- |
| 单机版 | [信号之路_网优工程师.html](signal-road/单机版/信号之路_网优工程师.html) | 一个文件，可离线游玩 |
| 网页试玩版 | [站点文件](docs/index.html) | 适用于 GitHub Pages 的 `main` 分支、`/docs` 目录，进度保存在浏览器 |
| 私人版 | [Private.cmd](signal-road/Private.cmd) | 仅限站主登录，需 Node.js 24 |
| 完整在线版 | [Online.cmd](signal-road/Online.cmd) | 注册、云存档、排行榜与账号管理，需 Node.js 24 和持久化存储 |

私人版和完整在线版的启动方式见 [服务说明](signal-road/README.md)。请下载完整仓库并在 `signal-road` 目录运行。运行时账号、密码和存档均不随源码发布。

### 仓库名称与试玩网址

- 本项目建议使用仓库名 `signal-road`。如仍显示为 `-`，仓库所有者可在 GitHub 的 **Settings → General → Repository name** 中改名。Windows 也可以运行 [Rename.cmd](signal-road/Rename.cmd)。改名工具仅调整名称，保留可见性和历史记录。
- 发布试玩页时，在 GitHub 的 **Settings → Pages** 中选择 **Deploy from a branch → main → /docs → Save**。也可以运行 [Publish.cmd](signal-road/Publish.cmd)，它会为当前项目开启或检查 Pages，核对线上版本并把实际试玩地址保存到同目录的 `URL.txt`。工具不会更改仓库的公开或私有状态。
- Windows 管理工具需要 [Node.js 24](https://nodejs.org/) 和 [GitHub CLI](https://cli.github.com/)，限仓库所有者使用。只有开启网页发布时，`docs/` 下的试玩内容才会通过 Pages 对外提供。GitHub Free 的个人私有仓库不支持 Pages，请先核对仓库可见性和授权范围。
- 游戏源文件在 `signal-road/docs/`。修改后在 `signal-road` 下执行 `node tools/check.cjs` 和 `node tools/release.cjs`，再提交单机版和根目录的 `docs/index.html`。页面发布源始终是仓库根目录下的 `/docs`。

### 权利说明

本仓库根目录原有的 Apache-2.0 许可证不适用于 `signal-road/` 和 `docs/` 中的游戏内容。游戏供试玩与查阅源码，暂未授予开源许可。详见[游戏权利说明](signal-road/RIGHTS.txt)。
