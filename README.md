# Silver Palace Gacha Stats

白银之城抽卡统计是一款非官方的浏览器工具。导入抽卡记录后，可以查看各卡池的保底进度、五星获取率、出金间隔和 UP 记录。

## 本地使用

1. 下载并解压仓库，双击打开 `index.html`。推荐使用桌面版 Edge 或 Chrome。
2. 点击「其他导入」选择记录文件，或粘贴游戏内的抽卡记录。也可以使用「共享游戏窗口」进行识别。
3. 点击标题上方的账号标签管理账号。空账号显示示例数据，导入后会切换到实际统计。

保底进度按已导入的记录估算。缺页、星级识别错误或未确认的 UP 状态都可能影响结果。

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
node pc-test.cjs
node pages-test.cjs
```

独白动机图标来自 [SilverPalace.life 动机图鉴](https://silverpalace.life/zh-hans/database/items/motive/)，游戏图片 © Elementa / Silver Studio。默认账号名显示完整 UID，分享截图前可在账号菜单中改名。

第三方组件的许可说明见仓库内的 `*-license.txt` 文件。游戏名称、角色与相关美术素材归各自权利人所有。
