# Silver Palace Gacha Stats

**[打开在线版](https://zilliax117.github.io/silver-palace-gacha-stats/)**

首次打开显示示例数据。点击「其他导入」即可导入自己的记录。使用窗口识别时，浏览器会按需下载识别组件。

本地文件与在线版的存档相互独立。要迁移已有记录，请在原网页的「本地数据」中导出 JSON，再到在线版导入。多个账号请分别导出并切换账号后导入。

白银之城抽卡统计是一款非官方的浏览器工具。导入抽卡记录后，可以查看各卡池的保底进度、五星获取率、出金间隔和 UP 记录。

## 本地使用

1. 下载并解压仓库，双击打开 `index.html`。推荐使用桌面版 Edge 或 Chrome。
2. 点击「其他导入」选择记录文件，或粘贴游戏内的抽卡记录。也可以使用「共享游戏窗口」进行识别。
3. 点击标题上方的账号标签管理账号。空账号显示示例数据，导入后会切换到实际统计。

保底进度按已导入的记录估算。缺页、星级识别错误或未确认的 UP 状态都可能影响结果。

窗口识别时请保留完整表头和页码，尽量取消文字选中，看到「已收录」再翻页。首次读取失败时，停留在同一页会自动增强对比度重试一次。颜色无法判断时，程序会用[动机图鉴](https://silverpalace.life/zh-hans/database/items/motive/)中的 18 个三星名称核对高置信度的识别结果。导入前仍可手动修正。

## 数据与备份

账号和记录保存在当前浏览器中。切换设备、移动网页或清理浏览器数据之前，请在「本地数据」中为每个账号导出 JSON 备份。请勿将含有 UID 或个人抽卡记录的备份提交到公开仓库。

## 构建与测试

安装 Node.js 后，在项目根目录运行 `node package.cjs`，即可生成可单独打开的 `白银之城抽卡分析.html`。构建所需的脚本、图片和识别模型已随仓库提供。

运行浏览器测试需要安装 Microsoft Edge，并先运行 `npm ci`。

```sh
node package.cjs
node accounts-test.cjs
node archive-test.cjs
node file-history-test.cjs
node report-test.cjs
node theme-test.cjs
node ocr-test.cjs
node pc-test.cjs
node pages-test.cjs
```

独白动机图标来自 [SilverPalace.life 动机图鉴](https://silverpalace.life/zh-hans/database/items/motive/)，游戏图片 © Elementa / Silver Studio。默认账号名显示完整 UID，分享截图前可在账号菜单中改名。

第三方组件的许可说明见仓库内的 `*-license.txt` 文件。游戏名称、角色与相关美术素材归各自权利人所有。

## 在线版发布

GitHub Pages 使用 `gh-pages` 分支根目录。运行 `node build-site.cjs <新目录>` 生成发布文件。只将该目录的内容提交到发布分支，保留其中的 `.nojekyll`。推送 `main` 只更新源码。

安装测试依赖后，运行 `node online-test.cjs` 可在隔离的浏览器会话中验证线上首页、示例数据、导入、刷新保存和识别组件加载。
