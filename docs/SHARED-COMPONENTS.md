# knowhy 共享组件（src/shared/）

> 2026-10-26 · design.knowhy.net 母版改造产出。目标：knowhy 家族各站（lab / news / design / 主站）
> 复用同一套页眉、页脚、语言控件与设计 token，保持「深蓝 + 白卡 + 橙强调」的全站 UI 基准。
> 依据见《REFERENCE-NOTES.md》（A7/A8/K1/K2/L1–L6）。

四件套（均为纯 HTML + CSS + 少量原生 JS，零外部依赖、零构建依赖）：

| 文件 | 作用 |
| --- | --- |
| `src/shared/tokens.css` | 设计 token：品牌色、表面阶梯、圆角三档、字阶、间距、pill、深色模式翻转 |
| `src/shared/SharedHeader.astro` | 全站页眉：字标 + 导航 + 语言控件 + 深色切换，60px 吸顶 + 毛玻璃 |
| `src/shared/SharedFooter.astro` | 全站页脚：三栏（品牌口号 / 本站导航 / 旗下站点）+ 独立版权行 |
| `src/shared/LangSwitch.astro` | 语言下拉：点击展开、当前项高亮、机翻「AI」角标、Esc/点外收起 |

Astro 组件内部样式已自带（`kh-*` 类名，互不冲突）；`tokens.css` 是唯一前置依赖。

---

## 1. tokens.css

```css
/* 引入一次即可（全部组件的 var(--kh-*) 默认值也内联了兜底，缺 token 不会裸奔） */
<link rel="stylesheet" href="/tokens.css">
```

主要 token（完整清单见文件内注释）：

| 组 | 变量 | 值（浅色） | 用途 |
| --- | --- | --- | --- |
| 品牌 | `--kh-blue` / `--kh-blue-2` | `#0b1f3a` / `#16305a` | Hero、主按钮 / hover |
| 品牌 | `--kh-orange` / `--kh-orange-tint` | `#e85d2a` / `#fdf1ea` | 唯一强调色 / 浅底 |
| 表面 | `--kh-paper` / `--kh-wash` | `#ffffff` / `#f8fafc` | 页面底 / 次级面板 |
| 线条 | `--kh-line` / `--kh-line-strong` | `#e4e7ec` / `#b9c4d4` | 1px 发丝线 / hover 边框 |
| 文字 | `--kh-ink` / `--kh-muted` / `--kh-faint` | `#101828` / `#475467` / `#667085` | 标题正文 / 说明 / 辅助 |
| 圆角 | `--kh-r-ctrl` / `--kh-r-card` / `--kh-r-box` / `--kh-pill` | `8px` / `12px` / `16px` / `9999px` | 控件 / 卡片 / 大容器 / 药丸 |
| 字阶 | `--kh-fs-display / -h2 / -h3 / -body / -sm / -caption` | `clamp(30px,5vw,46px)` / `24` / `17` / `15` / `13.5` / `12` px | 展示 1 级 + 标题 2 级 + 正文 4 级 |
| 间距 | `--kh-sp-1…6` | `4/8/16/24/32/56px` | 4px 基数 |
| 动效 | `--kh-t-fast` / `--kh-t-pop` / `--kh-ease` | `150ms` / `200ms` / `ease-out` | hover / 弹层 |
| 焦点 | `--kh-ring` | `0 0 0 2px rgba(232,93,42,.55)` | 键盘焦点环 |

深色模式：给 `<html data-theme="dark">` 即整组翻转（表面阶梯 `#101724 → #17202f`、发丝线 `#263043`，
文字 `#e9edf5 / #9aa5b8 / #7d8799`；参照 L1「层级靠底色台阶 + 边框，不用阴影」）。
另提供 `.kh-pill` / `.tag`（标签、日期药丸）工具类与语义别名（`--ink/--paper/...` → `--kh-*`，
本站旧样式零改动接入）。

**接入深色**：复制本站 `Layout.astro` 头部的内联初始化脚本（localStorage `knowhy-theme` > 系统偏好），
切换时改 `document.documentElement.dataset.theme` 即可。

---

## 2. SharedHeader.astro

```astro
---
import SharedHeader from "../shared/SharedHeader.astro";
---
<SharedHeader current="icons" />
<!-- /ai/ 页需要右侧扩展控件时 -->
<SharedHeader current="ai">
  <button slot="actions" class="my-clear-btn">清空</button>
</SharedHeader>
```

**Props**

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `current` | `"home" \| "icons" \| "resources" \| "skills" \| "ai" \| "privacy" \| ""` | `""` | 当前页高亮（橙字 + `aria-current="page"`） |
| `home` | `string` | `"/"` | 字标链接目标（移植到其它站时改成本站首页） |

**Slot**：`actions`——插入到语言控件左侧的额外按钮（本站 /ai/ 的「清空」）。

**内置行为**：导航 5 项（技巧查询 / 图标库 / 资源导航 / Skill 空间 / AI 助手，中英双语）；
右侧 LangSwitch + `[data-themetoggle]` 深色按钮（主题逻辑由页面全局脚本接管，见 §5）；
≤720px 导航横滑、字标缩排；≤480px 语言按钮收成 🌐+▾ 给导航让位。

**改导航项**：组件顶部 `const NAV = [...]` 数组（`{ id, href, zh, en }`）。

---

## 3. SharedFooter.astro

```astro
<SharedFooter current="design" />
```

**Props**（全部可配置，跨站移植时只改这里）

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `siteLinks` | `{ href, zh, en }[]` | 技巧分类 / 图标库 / 资源导航 / Skill 空间 / AI 助手 | 「本站导航」列 |
| `network` | `{ href, zh, en, current?, external? }[]` | 主站 / 教程(Lab) / 快讯(News) / 设计（本站） | 「旗下站点」列；`current:true` 加粗标注不外跳，`external:true` 自动加 `target="_blank" rel="noopener"` 与 ↗ |
| `tagline` | `{ zh, en }` | 查术语、看演示、复制 prompt… | 品牌口号 |
| `year` / `domain` / `privacyHref` | `number / string / string` | `2026` / `design.knowhy.net` / `/privacy/` | 版权行 |

**结构（A8/K2）**：三栏 = 品牌与口号 | 本站导航 | 旗下站点；底部独立版权行 `© year KNOWHY · domain · 隐私政策`。
英文模式全部切换（`t-zh/t-en` span，CSS 驱动），品牌行只出现一次 KNOWHY，不会出现「KNOWHY · KNOWHY」。

---

## 4. LangSwitch.astro

```astro
<LangSwitch
  langs={[
    { code: "zh", label: "中文" },
    { code: "en", label: "English", ai: true },   // ai:true → 机翻角标
    { code: "ja", label: "日本語", ai: true },
  ]}
  current="zh"
/>
```

**Props**：`langs`（语言列表，`ai` 标记机翻）、`current`（SSR 初始态）、`storageKey`（默认 `knowhy-lang`）。

**交互（K1，原型 lab.knowhy.net）**：`🌐 当前语言 ▾` 按钮点击展开；当前项橙色高亮 + ✓；
机翻语言名后缀「AI」小角标；Esc / 点击外部 / 选中即收起；`aria-haspopup/expanded/selected` 齐全。

**切换时发生什么**：
1. 写 `<html data-lang="…">` 与 `localStorage[knowhy-lang]`；
2. 全站 `t-zh/t-en` span 由 CSS 翻转（`[data-lang="en"] .t-zh{display:none}` 等，无需 JS 遍历）；
3. 派发 `document` 级 `CustomEvent("knowhy:langchange", { detail: code })`——**页面脚本监听此事件**更新
   JS 渲染的部分（placeholder、动态列表等）。本站 `demos.js` / `icons-page.js` 已内置监听，可参考。

无 JS 环境降级：下拉不可开，但页面按 `localStorage`→`data-lang`（头部初始化脚本）仍显示正确语言。

---

## 5. Astro 站接入（3 步）

1. 复制 `src/shared/` 四个文件到你的仓库同路径；
2. 布局组件引入 token：`import "../shared/tokens.css";`，并在 `<head>` 加主题/语言初始化内联脚本
   （照抄本站 `src/layouts/Layout.astro`，键名 `knowhy-theme` / `knowhy-lang`）；
3. 每页放 `<SharedHeader current="…"/>`（`<body>` 开头）与 `<SharedFooter />`（末尾）。

本站 7 个页面（index / icons / ai / skills / resources / privacy / 404）均已改用这套组件实现，
即「自食其力」验证：页眉页脚单一来源，样式与行为全站一致。

## 6. 非 Astro 站移植（Hugo / 纯 HTML）

组件本质是 HTML 片段 + CSS + 一段原生 JS，无任何 Astro 运行时依赖：

1. **token**：把 `tokens.css` 原样拷入站点 CSS 目录并 `<link>` 引入；
2. **取编译产物**：`npm run build` 后，从 `dist/_astro/*.css` 里抽 `kh-header / kh-footer / kh-lang` 相关规则
   （或直接从 `.astro` 文件的 `<style>` 段拷贝，去掉 Astro 作用域属性 `data-astro-cid-*` 选择器即可原样使用）；
   页面 `<head>` 里同样加主题/语言初始化脚本与 `[data-lang] .t-en` 两条 CSS 规则；
3. **Hugo**：把页眉/页脚做成 `layouts/partials/header.html`、`footer.html`，导航数组和页脚列改成 partial 参数
   （对应 `.astro` 文件 frontmatter 里的 `NAV` / `siteLinks` / `network` 默认值，逻辑照搬）；
   语言列表按 `LangSwitch` 的 `<ul>` 结构写死即可；
4. **JS**：`LangSwitch.astro` 底部 `<script is:inline>` 是完整自包含逻辑（含多实例守卫），整段拷到
   `</body>` 前即可；深色切换同理拷 `[data-themetoggle]` 委托段（本站 `Layout.astro` 底部）；
5. **语言联动**：在站点自身脚本里加 `document.addEventListener("knowhy:langchange", e => …)` 更新动态文案。

**约定**：类名统一 `kh-` 前径避免冲突；状态键 `knowhy-theme` / `knowhy-lang` 全家族共用（跨站记忆语言与主题）。
