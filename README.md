# 剑心犹在

HD-2D 回合制剧情 RPG。像素角色站在三维场景里，移轴景深，单文件网页，断网也能玩。

> 一年前你杀死了那头龙，全国都给你立了铜像。周年庆那天它飞了回来，胸口还插着你的剑。

## 玩

- 网页：用浏览器打开 `dist/index.html`。
- Windows：`npm run desktop` 生成 `release/JianxinYouzai.exe`，双击运行。只有这个版本有窗口震动。

| 操作 | 键盘 | 触屏 |
|---|---|---|
| 移动 | 方向键 / WASD | 左半屏拖动 |
| 确认、互动、按准时机 | Z / 空格 / 回车 | 点按 |
| 返回、菜单 | X / Esc | 左上角按钮 |
| 地图、日志 | M、J | 左上角按钮 |
| 快进剧情 | 按住 Tab | |
| 切换跑和走 | Shift | |

## 内容

序章加六章，3 处主岔路，5 个结局，23 张地图，35 种敌人（13 个头目级），17 条任务：同伴任务 3 条、支线 8 条、讨伐 6 条。通关后标题画面会出现岔路图，可以从任意岔口重来。

## 开发

```sh
npm install
npm run build     # 打包 dist/index.html
npm run dev       # 本地预览 http://localhost:5173
npm test          # 地图可达性、剧情走查（五个结局）、数值底线
npm run e2e       # 真浏览器冒烟（需要 Playwright）
npm run sim       # 战斗模拟
npm run font      # 台词改过以后，重新裁剪字体
npm run desktop   # 打包 Windows 程序（需要 Go 1.26 以上）
```

- `docs/00-策划案.md`：故事、战斗、数值（全文剧透）
- `docs/01-需求与优先级.md`：需求对照和制作顺序
- `src/story/`：剧情脚本，一章一个文件；`src/world/`：地图；`src/battle/`：战斗；`src/gfx/`：画面

第三方：[three.js](https://threejs.org)（MIT）、思源宋体（SIL OFL 1.1，裁剪后内嵌）、[Wails](https://wails.io)（MIT，Windows 外壳）。
