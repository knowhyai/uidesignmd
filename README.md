// design.knowhy.net
//
// Vibe Coding 设计学习资源汇总站（KNOWHY · 新知无尽旗下）：156 条 UI 设计技巧（实时演示 + AI Prompt）、
// 开源图标库、精选资源、AI Design Skills，以及「规范收藏夹 → AI Coding 设计规范 Prompt Pack」生成器。

- Astro 静态站点，中英双语（`<html data-lang>` 前端切换，`localStorage(knowhy-lang)` 记忆）
- 技巧数据在 `src/data/techniques.ts`（156 条），分类守则在 `src/data/categoryGuide.ts`
- 部署：Cloudflare Pages，构建命令 `npm run build`，输出目录 `dist`

## 规范包 / Prompt Pack（R4）

- `src/lib/spec-pack.ts`：纯逻辑层（无 DOM），浏览器与 `node:test` 共用同一份实现。
  生成 `DESIGN_SPEC.md` / `CLAUDE.md` / `.cursorrules` 三种格式，所有技巧内容逐字来自技巧数据。
- `src/shared/SpecBasket.astro`：底部工具条 + 打包面板（`<dialog>`），首页与详情页共用。
- 分享链接：`/?spec=id1,id2&format=…&stack=…`；Starter Pack 深链：`/?pack=<id>`。
- `/spec-data.json`：完整技巧数据，仅在打开面板 / 导入分享链接时懒加载。

## 本地开发

```sh
npm install
npm run dev
```

## 测试

```sh
npm run build            # 先构建（tests/build.test.mjs 校验 dist 产物，缺 dist 时跳过）
npm test                 # node:test 单测：生成器 / Starter Packs 0 死 ID / URL 解析去重 / 构建产物
npm run test:e2e         # Playwright 1440×900 与 390×844 实测：脚本自带静态服务器托管 dist，输出截图 + REPORT.md
```

Playwright **有意不作为项目依赖**（避免拖慢 Cloudflare Pages 构建）。运行 e2e 前请在仓库外准备好：

```sh
npm i -g playwright && npx playwright install chromium          # 或
PLAYWRIGHT_MODULE=/path/to/node_modules npm run test:e2e       # 指定已安装的 playwright 目录
```

可选环境变量：`E2E_BASE_URL`（改测已运行的服务，如 `npm run preview` 的 `http://127.0.0.1:4321`；不设则内置静态服务器）、
`E2E_OUT_DIR`（截图与报告输出目录，默认 `.e2e-r4/`）、`CHROME_EXE`（指定 Chromium 可执行文件路径）。
