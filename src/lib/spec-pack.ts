/**
 * 规范包（Spec Pack）纯逻辑层 —— 无 DOM、无副作用，浏览器与 node:test 共用同一份实现。
 *
 * 真实性约束（R4 红线）：
 * - 生成文档里的每一条技巧内容都逐字取自 src/data/techniques.ts
 *   （desc / descEn / prompt / promptAnim / say / plain）与 src/data/categoryGuide.ts，
 *   本模块只做「切分 + 编排 + 去重」，不改写、不评分、不编造。
 * - DO     = 标准版 Prompt 按句 / 分号切出的原文片段；
 *   DON'T  = 原始描述或 Prompt 中带显式否定 / 限制语气的原句——原文没有就不列。
 */
import type { Category, Technique } from "../data/techniques.ts";
import { SITE_URL } from "../config/site.ts";
import { CATEGORY_GUIDE } from "../data/categoryGuide.ts";

export type SpecFormat = "design-spec" | "claude" | "cursor";
export type SpecStack = "tailwind" | "css" | "react";
export type SpecLang = "zh" | "en";

/** 规范包最多收录的技巧条数（上限保护） */
export const SPEC_BASKET_LIMIT = 20;
export { SITE_URL };
/** localStorage 键：技巧 ID 列表 / 导出偏好 */
export const SPEC_STORAGE_KEY = "uidesignmd-spec";
export const SPEC_PREFS_KEY = "uidesignmd-spec-prefs";

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ORIGIN_RE = /^https?:\/\/[a-z0-9.-]+(?::\d+)?$/i;

interface Bi {
  zh: string;
  en: string;
}

export interface SpecFormatDef {
  id: SpecFormat;
  /** 下载文件名 */
  file: string;
  name: Bi;
  blurb: Bi;
}

export interface SpecStackDef {
  id: SpecStack;
  name: Bi;
}

export const SPEC_FORMATS: readonly SpecFormatDef[] = [
  {
    id: "design-spec",
    file: "DESIGN_SPEC.md",
    name: { zh: "通用 DESIGN_SPEC.md", en: "Generic DESIGN_SPEC.md" },
    blurb: {
      zh: "结构化 Markdown 设计约束文档，Claude / Codex / 任意助手通用",
      en: "Structured Markdown constraints for Claude, Codex, or any assistant",
    },
  },
  {
    id: "claude",
    file: "CLAUDE.md",
    name: { zh: "CLAUDE.md", en: "CLAUDE.md" },
    blurb: {
      zh: "Claude Code 项目记忆风格：MUST / NEVER 约束，放进仓库根目录",
      en: "Claude Code project memory style: MUST / NEVER rules for the repo root",
    },
  },
  {
    id: "cursor",
    file: ".cursorrules",
    name: { zh: ".cursorrules", en: ".cursorrules" },
    blurb: {
      zh: "Cursor 规则文件风格：纯文本 Always / Never 规则行",
      en: "Cursor rules style: plain-text Always / Never rule lines",
    },
  },
];

export const SPEC_STACKS: readonly SpecStackDef[] = [
  { id: "tailwind", name: { zh: "Tailwind CSS", en: "Tailwind CSS" } },
  { id: "css", name: { zh: "原生 CSS", en: "Vanilla CSS" } },
  { id: "react", name: { zh: "React", en: "React" } },
];

/** 技术栈提示：只描述「怎么落地」，不新增任何技巧内容 */
export const STACK_NOTES: Record<SpecStack, { zh: string[]; en: string[] }> = {
  tailwind: {
    zh: [
      "颜色、间距、圆角、字号全部走 Tailwind 主题 token（`theme.extend` 的 `colors` / `spacing` / `borderRadius` / `fontSize`），组件里不写裸 px 与裸色值；本规范出现的具体数值映射到最接近的刻度（如 16px 间距 → `gap-4`、12px 圆角 → `rounded-xl`）。",
      "响应式约束写成移动优先的工具类（例如「桌面 3 列 / 手机 1 列」→ `grid grid-cols-1 md:grid-cols-3`），断点统一在 `theme.screens` 定义。",
      "动效时长与缓动统一映射到 `transition-*` / `duration-*` / `ease-*` 工具类，并为所有动效补 `motion-reduce:` 变体作为 `prefers-reduced-motion` 降级。",
      "深浅色模式用语义化颜色 token（如 `bg-surface`、`text-ink`）配合 `dark:` 变体切换，不要在组件里判断主题手写两套色值。",
      "吸顶、毛玻璃、渐变文字等效果优先用内置工具类（`sticky`、`backdrop-blur`、`bg-clip-text`），不足时再写 `@layer components`。",
    ],
    en: [
      "Drive color, spacing, radius, and type scale through Tailwind theme tokens (`theme.extend` → `colors` / `spacing` / `borderRadius` / `fontSize`); never hard-code raw px or hex values in components. Map concrete numbers from this spec to the nearest scale step (16px gap → `gap-4`, 12px radius → `rounded-xl`).",
      "Express responsive rules as mobile-first utilities (e.g. \"3 columns on desktop / 1 on mobile\" → `grid grid-cols-1 md:grid-cols-3`) and define breakpoints once in `theme.screens`.",
      "Map motion timing and easing to `transition-*` / `duration-*` / `ease-*` utilities, and add the `motion-reduce:` variant to every animation as the `prefers-reduced-motion` fallback.",
      "Use semantic color tokens (e.g. `bg-surface`, `text-ink`) with the `dark:` variant for theming; never branch on theme inside a component with two hard-coded palettes.",
      "Prefer built-in utilities for sticky, glass, and gradient-text effects (`sticky`, `backdrop-blur`, `bg-clip-text`); drop to `@layer components` only when they fall short.",
    ],
  },
  css: {
    zh: [
      "设计 token 用 CSS 自定义属性定义在 `:root`（颜色 / 间距 / 圆角 / 字号 / 动效时长），深色主题在 `[data-theme=\"dark\"]` 下覆盖同名变量。",
      "布局用 Grid / Flex 配合 `minmax(0, 1fr)` 防止子元素撑破容器，响应式靠媒体查询或容器查询（`@container`），标题字号可用 `clamp()` 流式缩放。",
      "所有动画只用 `transform` 与 `opacity` 驱动，并在 `@media (prefers-reduced-motion: reduce)` 下去除或降级为淡入。",
      "类名按「组件-元素--修饰」命名（如 `.tech-card__title--muted`），关键样式不写进行内 style。",
      "数字对齐用 `font-variant-numeric: tabular-nums`，标题换行用 `text-wrap: balance`，中英混排注意中西文之间留半角空格。",
    ],
    en: [
      "Define design tokens as CSS custom properties on `:root` (color / spacing / radius / type scale / motion durations) and override the same variables under `[data-theme=\"dark\"]` for dark mode.",
      "Build layouts with Grid / Flex plus `minmax(0, 1fr)` so children cannot blow out the container; handle responsiveness with media or container queries (`@container`) and use `clamp()` for fluid heading sizes.",
      "Animate only `transform` and `opacity`, and remove or degrade them under `@media (prefers-reduced-motion: reduce)`.",
      "Name classes as `component-element--modifier` (e.g. `.tech-card__title--muted`); never put critical styles in inline `style` attributes.",
      "Align numbers with `font-variant-numeric: tabular-nums`, balance headings with `text-wrap: balance`, and keep half-width spacing between CJK and Latin text.",
    ],
  },
  react: {
    zh: [
      "每条技巧落成一个可复用组件（如 `<Masonry />`、`<Toast />`），差异走 props，禁止在页面之间复制粘贴实现。",
      "交互状态用 hooks 管理（`useState` / `useReducer`）；滚动触发的动效（淡入、交错出现）用 `IntersectionObserver` 且只触发一次。",
      "依赖鼠标位置的效果（倾斜卡片、磁吸按钮、光标跟随）用 ref + `requestAnimationFrame` 更新 `transform`，避免每次 mousemove 触发 React 重渲染。",
      "用 `matchMedia('(prefers-reduced-motion: reduce)')` 的 hook 关闭动效；SSR / 静态导出场景下所有 `window` 访问必须放在 `useEffect` 内。",
      "浮层（弹窗、抽屉、下拉）必须处理键盘可达性：焦点陷阱、Esc 关闭、`aria-expanded` / `aria-controls`。",
    ],
    en: [
      "Turn every technique into one reusable component (e.g. `<Masonry />`, `<Toast />`) with differences driven by props; never copy-paste implementations between pages.",
      "Manage interaction state with hooks (`useState` / `useReducer`); drive scroll-triggered motion (fade-up, stagger) with `IntersectionObserver` and fire it once.",
      "For pointer-driven effects (tilt cards, magnetic buttons, custom cursor) update `transform` through a ref inside `requestAnimationFrame` instead of re-rendering React on every mousemove.",
      "Disable motion through a `matchMedia('(prefers-reduced-motion: reduce)')` hook; under SSR / static export, keep every `window` access inside `useEffect`.",
      "Overlays (modal, drawer, dropdown) must be keyboard-accessible: focus trap, Esc to close, `aria-expanded` / `aria-controls`.",
    ],
  },
};

export interface StarterPack {
  id: string;
  name: Bi;
  desc: Bi;
  /** 全部为仓库真实技巧 ID（单测校验 0 死 ID） */
  ids: readonly string[];
}

/** 4 套高频实战预设组合 */
export const STARTER_PACKS: readonly StarterPack[] = [
  {
    id: "saas-dashboard",
    name: { zh: "SaaS 仪表盘质感包", en: "SaaS Dashboard Polish Pack" },
    desc: {
      zh: "后台首页一眼专业：顶栏、KPI 数据卡、等宽数字、内容卡片与悬停抬升，配上骨架屏、空状态、标签页与轻提示补齐加载 / 空 / 切换 / 反馈四态。",
      en: "A dashboard that reads professional at a glance: navbar, KPI stat cards, tabular numbers, content cards with hover lift, plus skeleton, empty state, tabs, and toast to cover loading, empty, switching, and feedback.",
    },
    ids: ["navbar", "statcard", "tabular-nums", "card", "hoverlift", "skeleton", "empty", "tabs", "toast"],
  },
  {
    id: "indie-landing",
    name: { zh: "独立工具站首屏转化包", en: "Indie Tool Above-the-Fold Pack" },
    desc: {
      zh: "独立开发者产品落地页的转化骨架：顶栏 + 左右分屏首屏，淡入与交错入场，流光 CTA 按钮，定价表、用户评价与滚动数字建立信任，页脚收口。",
      en: "The conversion skeleton for an indie product landing page: navbar + split-screen hero, fade-in and staggered entrances, a shimmer CTA button, then pricing, testimonials, and count-up numbers for trust, closed by a footer.",
    },
    ids: ["navbar", "split", "fade-in", "stagger", "shimmerbtn", "pricing", "testimonial", "countup", "footer"],
  },
  {
    id: "mobile-rescue",
    name: { zh: "移动端防翻车排错包", en: "Mobile Bulletproof Pack" },
    desc: {
      zh: "手机上最容易翻车的地方逐条兜底：响应式列数、抽屉导航、横向滚动留 swipe、流式字号、验证码输入、即时表单校验、防重复点击的加载按钮、减少动态偏好与返回顶部。",
      en: "A checklist for the places mobile UI most often breaks: responsive columns, drawer navigation, swipe-friendly horizontal scroll, fluid type, OTP input, inline validation, a loading button that blocks double taps, reduced motion, and back-to-top.",
    },
    ids: ["responsive", "drawer", "h-scroll", "fluid-type", "otp", "formvalid", "loadingbtn", "reduced-motion", "backtop"],
  },
  {
    id: "dark-premium",
    name: { zh: "暗黑模式高级感包", en: "Dark Mode Craft Pack" },
    desc: {
      zh: "深色主题不显廉价的组合拳：深浅色切换与 60-30-10 配色比例打底，毛玻璃与弥散渐变玻璃做层次，霓虹发光点睛，噪点质感与流体形状去塑料感，最后用缓动曲线统一动效性格。",
      en: "The combo that keeps dark themes from feeling cheap: dark mode toggle and a 60-30-10 palette as the base, glassmorphism and aurora glass for depth, neon glow as the accent, grain and blob shapes to kill the plastic look, all unified by easing curves.",
    },
    ids: ["darkmode", "colorscheme", "glass", "mg-aurora-glass", "neon", "grain", "blob", "easing"],
  },
];

// ---------------------------------------------------------------------------
// ID 规范化 / 分享链接
// ---------------------------------------------------------------------------

/**
 * 去重 + 校验 + 截断：保持首次出现顺序；传入 known 时丢弃不存在的 ID。
 * 纯函数，不修改入参。
 */
export function normalizeSpecIds(
  raw: Iterable<string>,
  known?: Iterable<string>,
  limit: number = SPEC_BASKET_LIMIT,
): string[] {
  const allow = known ? new Set(known) : null;
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const id = item.trim().toLowerCase();
    if (!id || !ID_RE.test(id) || seen.has(id)) continue;
    if (allow && !allow.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= limit) break;
  }
  return out;
}

/** 求并集（先 a 后 b 中新增项），受上限保护 */
export function mergeSpecIds(
  a: readonly string[],
  b: readonly string[],
  known?: Iterable<string>,
  limit: number = SPEC_BASKET_LIMIT,
): string[] {
  return normalizeSpecIds([...a, ...b], known, limit);
}

export function isSpecFormat(v: unknown): v is SpecFormat {
  return SPEC_FORMATS.some((f) => f.id === v);
}
export function isSpecStack(v: unknown): v is SpecStack {
  return SPEC_STACKS.some((s) => s.id === v);
}
export function isSpecLang(v: unknown): v is SpecLang {
  return v === "zh" || v === "en";
}

export interface ShareParams {
  /** `?spec=` 的原始 ID 列表（未校验、未去重） */
  ids: string[];
  format: SpecFormat | null;
  stack: SpecStack | null;
  pack: string | null;
}

/**
 * 解析分享链接参数。接受完整 URL、`?spec=a,b`、裸 query 或裸 ID 列表。
 * 只做切分，不校验 ID 是否存在——调用方再按真实技巧表 normalize。
 */
export function parseSpecShare(input: string): ShareParams {
  const text = String(input ?? "").trim();
  let query = text;
  const q = text.indexOf("?");
  if (q >= 0) query = text.slice(q + 1);
  else if (text.startsWith("?")) query = text.slice(1);
  const hash = query.indexOf("#");
  if (hash >= 0) query = query.slice(0, hash);

  let ids: string[] = [];
  let format: SpecFormat | null = null;
  let stack: SpecStack | null = null;
  let pack: string | null = null;

  if (query && !query.includes("=")) {
    ids = query.split(",");
  } else {
    const params = new URLSearchParams(query);
    ids = (params.get("spec") ?? "").split(",");
    const f = params.get("format");
    const s = params.get("stack");
    if (isSpecFormat(f)) format = f;
    if (isSpecStack(s)) stack = s;
    pack = (params.get("pack") ?? "").trim() || null;
  }
  return {
    ids: ids.map((s) => s.trim()).filter(Boolean),
    format,
    stack,
    pack,
  };
}

export interface ShareOptions {
  format?: SpecFormat | null;
  stack?: SpecStack | null;
}

/** 生成可分享的规范包 URL：`{origin}/?spec=id1,id2&format=…&stack=…` */
export function buildSpecShareUrl(
  ids: readonly string[],
  origin: string = "",
  opts: ShareOptions = {},
): string {
  const list = normalizeSpecIds(ids);
  const cleanedOrigin = origin.replace(/\/+$/, "");
  const safeOrigin = ORIGIN_RE.test(cleanedOrigin) ? cleanedOrigin : "";
  const base = `${safeOrigin}/`;
  if (!list.length) return base;
  const parts = [`spec=${list.join(",")}`];
  if (isSpecFormat(opts.format)) parts.push(`format=${opts.format}`);
  if (isSpecStack(opts.stack)) parts.push(`stack=${opts.stack}`);
  return `${base}?${parts.join("&")}`;
}

export function specFileName(format: SpecFormat): string {
  return SPEC_FORMATS.find((f) => f.id === format)?.file ?? SPEC_FORMATS[0].file;
}

export function techniqueUrl(id: string): string {
  return `${SITE_URL}/guides/${id}/`;
}

// ---------------------------------------------------------------------------
// 原文切分：DO / DON'T 抽取（只切不改）
// ---------------------------------------------------------------------------

/** 句子 / 分号切分：跳过括号内与 e.g. / i.e. 这类缩写，小数点（0.4s）不会误切 */
export function splitSentences(text: string): string[] {
  const s = String(text ?? "").replace(/\s+/g, " ").trim();
  const out: string[] = [];
  let buf = "";
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    buf += ch;
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    const cjkEnd = ch === "。" || ch === "！" || ch === "？" || ch === "；";
    const latinEnd = ch === "." || ch === "!" || ch === "?" || ch === ";";
    if ((cjkEnd || latinEnd) && depth === 0) {
      const next = s[i + 1];
      if (cjkEnd || next === undefined || next === " ") {
        if (!/(?:\be\.g|\bi\.e|\betc|\bvs|\bapprox)\.$/i.test(buf)) {
          out.push(buf.trim());
          buf = "";
        }
      }
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}

/** 去掉引号内的界面文案（如 'No orders yet'），避免把 UI 文案误判为否定句 */
function stripQuoted(text: string): string {
  return text.replace(/'[^']*'|“[^”]*”|"[^"]*"|「[^」]*」/g, "");
}

// 显式否定 / 限制语气（中文）：排除「分别 / 区别 / 类别 / 特别」等含「别」的非否定词
const ZH_DONT_RE =
  /(?<![分区识类性个差特级辨判种类级送告])别(?!名|称|致)|不要|避免|切勿|勿|不能|不该|禁止|而非|控制在|(?:只|仅)(?:用于|用在|出现|在|能|可|给|保留|显示|适用|做)/;
/**
 * Prompt 里的「纯否定句」：必须以否定祈使开头才算禁区（Do not mix… / Never wait… / No …）。
 * 句中带否定词的正面规则（non-blocking、so … don't、rather than、without）一律留在 DO。
 */
const EN_NEVER_START_RE = /^(?:and\s+|then\s+|please\s+)?(?:do\s+not|don'?t|never|avoid|no\s+|must\s+not|refrain\s+from)\b/i;
/** 英文描述按子句判断：子句以否定祈使开头，或含 never / only / avoid */
const EN_CLAUSE_START_RE = /^(?:do\s+not|don'?t|never|avoid|no\s+|must\s+not|refrain\s+from)\b/i;
const EN_CLAUSE_ANY_RE = /\b(?:never|only|avoid)\b/i;

const TRIM_PUNCT = /[。；;，,.\s]+$/;

function unique(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    const t = item.replace(TRIM_PUNCT, "").trim();
    if (!t || seen.has(t)) continue;
    seen.add(t);
    out.push(t);
  }
  return out;
}

export interface SpecEntry {
  id: string;
  /** 当前语言下的显示名（zh → name，en → nameEn） */
  name: string;
  /** 另一语言的名称 */
  nameAlt: string;
  cat: string;
  catName: string;
  /** 核心规则：当前语言的描述原文 */
  core: string;
  /** DO：标准版 Prompt 的原文句 / 分句 */
  do: string[];
  /** DON'T：原始描述 / Prompt 中带显式否定或限制语气的原句 */
  dont: string[];
  /** 标准版 Prompt（逐字） */
  prompt: string;
  /** 动效版 Prompt（逐字；与标准版相同时为空串） */
  promptAnim: string;
  /** 大白话说法（中文原句） */
  say: string;
  plain: string[];
  url: string;
}

/** 中文描述按「。；」再按「，」切到分句，便于精确命中禁区句 */
function zhClauses(text: string): string[] {
  const out: string[] = [];
  for (const sentence of splitSentences(text)) {
    for (const clause of sentence.split(/[，,]/)) {
      const t = clause.trim();
      if (t) out.push(t);
    }
  }
  return out;
}

/** 英文描述按「— ; : ,」切到子句 */
function enClauses(text: string): string[] {
  const out: string[] = [];
  for (const sentence of splitSentences(text)) {
    for (const clause of sentence.split(/\s*[—–;:,]\s*/)) {
      const t = clause.trim();
      if (t) out.push(t);
    }
  }
  return out;
}

export function buildSpecEntry(tech: Technique, category: Category | undefined, lang: SpecLang): SpecEntry {
  const zh = lang === "zh";
  const promptSentences = splitSentences(tech.prompt);

  // DON'T 候选：当前语言的描述 + 标准版 / 动效版 Prompt 里的纯否定句
  const dontCandidates: string[] = [];
  if (zh) {
    for (const c of zhClauses(tech.desc)) if (ZH_DONT_RE.test(c)) dontCandidates.push(c);
  } else {
    for (const c of enClauses(tech.descEn || tech.desc)) {
      const bare = stripQuoted(c);
      if (EN_CLAUSE_START_RE.test(bare) || EN_CLAUSE_ANY_RE.test(bare)) dontCandidates.push(c);
    }
  }
  for (const s of promptSentences) {
    if (EN_NEVER_START_RE.test(stripQuoted(s))) dontCandidates.push(s);
  }
  for (const s of splitSentences(tech.promptAnim || "")) {
    if (EN_NEVER_START_RE.test(stripQuoted(s))) dontCandidates.push(s);
  }
  const dont = unique(dontCandidates);

  // DO = 标准版 Prompt 的原文句；已归入 DON'T 的否定句不再重复出现在 DO
  const doList = unique(promptSentences.filter((s) => !dont.includes(s.replace(TRIM_PUNCT, "").trim())));

  return {
    id: tech.id,
    name: zh ? tech.name : tech.nameEn,
    nameAlt: zh ? tech.nameEn : tech.name,
    cat: tech.cat,
    catName: category ? (zh ? `${category.name}（${category.en}）` : category.en) : tech.cat,
    core: zh ? tech.desc : tech.descEn || tech.desc,
    do: doList,
    dont,
    prompt: tech.prompt,
    promptAnim: tech.promptAnim && tech.promptAnim !== tech.prompt ? tech.promptAnim : "",
    say: tech.say,
    plain: [...tech.plain],
    url: techniqueUrl(tech.id),
  };
}

// ---------------------------------------------------------------------------
// 文案（双语）
// ---------------------------------------------------------------------------

interface Labels {
  project: string;
  projectLabel: string;
  title: (project: string) => string;
  meta: (n: number, k: number, stack: string, date: string) => string;
  audience: string;
  howToTitle: string;
  howTo: string[];
  globalTitle: (stack: string) => string;
  scope: (n: number, k: number, cats: string[]) => string;
  guardTitle: string;
  scopeLabel: string;
  rulesTitle: string;
  checkTitle: string;
  sourceTitle: string;
  claudeHead: string;
  claudeCtx: string;
  claudeGlobal: string;
  claudeComponents: string;
  claudeDod: string;
  cursorIntro: (project: string) => string;
  cat: string;
  core: string;
  say: string;
  doTitle: string;
  dontTitle: string;
  prompt: string;
  animPrompt: string;
  plain: string;
  ref: string;
  done: (n: number, name: string, id: string) => string;
  reopen: (url: string) => string;
  credit: (total: number, used: number) => string;
  empty: string;
  must: string;
  never: string;
  cursorAlways: string;
  cursorNever: string;
}

const LABELS: Record<SpecLang, Labels> = {
  zh: {
    project: "我的项目",
    projectLabel: "项目",
    title: (p) => `${p} · UI 设计规范`,
    meta: (n, k, stack, date) =>
      [
        "UIDesignMD 规范包",
        `${n} 条技巧`,
        `${k} 个分类`,
        `技术栈：${stack}`,
        date ? `生成日期 ${date}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    audience:
      "适用 Claude / Codex / Cursor / Antigravity 等 AI 编程助手：把本文档整份粘贴进对话，或放进仓库根目录作为设计约束来源。",
    howToTitle: "如何使用本文档",
    howTo: [
      "实现或修改任何界面之前先通读第 1–3 节；第 3 节的每条技巧都是必须满足的设计约束。",
      "第 4 节是交付前逐项自检的验收清单，全部确认后才算完成。",
      "所有规则均逐字来自 UIDesignMD 技巧库的原始 Prompt 与描述（`#id` 为技巧编号，可在对应详情页查看实时演示），没有改写、评分或模板套话。",
      "DON'T 仅在技巧原始数据含显式否定 / 限制时列出；未列出 DON'T 的技巧适用其所属分类守则（第 2 节）。",
    ],
    globalTitle: (stack) => `全局约束（技术栈：${stack}）`,
    scope: (n, k, cats) => `${n} 条技巧、${k} 个分类：${cats.join("、")}。`,
    guardTitle: "分类守则（适用场景与提示词要点）",
    scopeLabel: "覆盖范围",
    rulesTitle: "技巧规则",
    checkTitle: "验收清单",
    sourceTitle: "来源与复现",
    claudeHead: "UI 设计规范（Spec Pack）",
    claudeCtx: "实现或修改本仓库任何界面时必须遵守以下规则；与个人偏好冲突时以本文档为准。",
    claudeGlobal: "全局规则",
    claudeComponents: "组件规则",
    claudeDod: "完成标准（Definition of Done）",
    cursorIntro: (p) =>
      `你是资深前端工程师，正在为「${p}」实现界面。生成或修改任何 UI 代码时必须遵守以下全部规则，不得以个人偏好覆盖。`,
    cat: "分类",
    core: "核心规则",
    say: "可以这样说",
    doTitle: "DO（逐字来自标准版 Prompt）",
    dontTitle: "DON'T（原始数据声明的禁区 / 限制）",
    prompt: "标准版 Prompt",
    animPrompt: "动效版 Prompt",
    plain: "常见叫法",
    ref: "详情与实时演示",
    done: (n, name, id) => `${n}. ${name}（#${id}）已按第 3 节对应条目实现并自测通过`,
    reopen: (url) => `重新打开并微调此规范包：${url}`,
    credit: (total, used) => `UIDesignMD（uidesignmd.com）· 技巧库共 ${total} 条，本规范选用其中 ${used} 条。`,
    empty: "尚未选择任何技巧：请先在技巧卡片或详情页点「加入规范」。",
    must: "必须",
    never: "禁止",
    cursorAlways: "必须",
    cursorNever: "禁止",
  },
  en: {
    project: "My Project",
    projectLabel: "Project",
    title: (p) => `${p} · UI Design Spec`,
    meta: (n, k, stack, date) =>
      [
        "UIDesignMD spec pack",
        `${n} techniques`,
        `${k} categories`,
        `Stack: ${stack}`,
        date ? `Generated ${date}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    audience:
      "For AI coding assistants such as Claude, Codex, Cursor, and Antigravity: paste this whole document into the chat, or drop it into the repository root as the design constraint source.",
    howToTitle: "How to use this document",
    howTo: [
      "Read sections 1–3 before implementing or changing any UI; every technique in section 3 is a binding design constraint.",
      "Section 4 is the acceptance checklist to verify before delivery; nothing is done until every item is confirmed.",
      "Every rule is quoted verbatim from the original prompts and descriptions in the UIDesignMD technique library (`#id` is the technique slug; each links to a live demo). Nothing is paraphrased, scored, or boilerplate.",
      "DON'T lines appear only where the source data states an explicit prohibition or limit; techniques without one follow their category guardrails (section 2).",
    ],
    globalTitle: (stack) => `Global constraints (stack: ${stack})`,
    scope: (n, k, cats) => `${n} techniques across ${k} categories: ${cats.join(", ")}.`,
    guardTitle: "Category guardrails (when to use & prompt tips)",
    scopeLabel: "Scope",
    rulesTitle: "Technique rules",
    checkTitle: "Acceptance checklist",
    sourceTitle: "Source & reopen",
    claudeHead: "UI design rules (Spec Pack)",
    claudeCtx:
      "Follow these rules whenever you implement or change any UI in this repository; when they conflict with personal preference, this document wins.",
    claudeGlobal: "Global rules",
    claudeComponents: "Component rules",
    claudeDod: "Definition of Done",
    cursorIntro: (p) =>
      `You are an expert front-end engineer implementing the UI for ${p}. Always follow every rule below when generating or editing UI code, and never override them with personal preference.`,
    cat: "Category",
    core: "Core rule",
    say: "Say this (ZH)",
    doTitle: "DO (verbatim from the standard prompt)",
    dontTitle: "DON'T (prohibitions / limits stated in the source data)",
    prompt: "Standard prompt",
    animPrompt: "Animated prompt",
    plain: "Also known as",
    ref: "Detail & live demo",
    done: (n, name, id) => `${n}. ${name} (#${id}) implemented per its entry in section 3 and self-tested`,
    reopen: (url) => `Reopen and tweak this spec pack: ${url}`,
    credit: (total, used) => `UIDesignMD (uidesignmd.com) · ${total} techniques in the library; this pack uses ${used} of them.`,
    empty: "No techniques selected yet: click “Add to Spec” on any card or detail page first.",
    must: "MUST",
    never: "NEVER",
    cursorAlways: "Always",
    cursorNever: "Never",
  },
};

// ---------------------------------------------------------------------------

export interface SpecPackInput {
  ids: readonly string[];
  format: SpecFormat;
  stack: SpecStack;
  lang: SpecLang;
  techniques: readonly Technique[];
  categories: readonly Category[];
  /** 项目 / 产品名，可空 */
  projectName?: string;
  /** YYYY-MM-DD；不传则不写日期 */
  generatedAt?: string;
}

interface Group {
  cat: Category;
  items: { tech: Technique; entry: SpecEntry; n: number }[];
}

function sanitizeProject(name: string | undefined, fallback: string): string {
  const s = String(name ?? "")
    .replace(/[\r\n]+/g, " ")
    .replace(/[#`<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
  return s || fallback;
}

function guardrailsFor(catId: string, lang: SpecLang): string[] | null {
  const guide = CATEGORY_GUIDE[catId];
  if (!guide) return null;
  return [...(lang === "zh" ? guide.whenZh : guide.whenEn)];
}

function catTitle(cat: Category, lang: SpecLang): string {
  return lang === "zh" ? `${cat.name}（${cat.en}）` : cat.en;
}

/** 括号随语言切换全角 / 半角 */
function paren(inner: string, tail: string, lang: SpecLang): string {
  return lang === "zh" ? `${inner}（${tail}）` : `${inner} (${tail})`;
}

/** `Name (Alt)`，括号随语言切换全角 / 半角 */
function bilingualName(e: SpecEntry, lang: SpecLang): string {
  return paren(e.name, e.nameAlt, lang);
}

/** 单条技巧的规范条目（design-spec 版式）；详情页静态预览与完整文档共用 */
export function renderSpecEntryMarkdown(
  tech: Technique,
  categories: readonly Category[],
  lang: SpecLang,
  index = 1,
): string {
  const L = LABELS[lang];
  const colon = lang === "zh" ? "：" : ": ";
  const category = categories.find((c) => c.id === tech.cat);
  const e = buildSpecEntry(tech, category, lang);
  const lines: string[] = [];
  lines.push(`### ${index}. ${bilingualName(e, lang)} \`#${e.id}\``);
  lines.push(`- ${L.cat}${colon}${e.catName}`);
  lines.push(`- ${L.core}${colon}${e.core}`);
  if (lang === "zh") lines.push(`- ${L.say}：${e.say}`);
  // DO / DON'T 为空时不输出空标题（原文没有禁区就不列）
  if (e.do.length) {
    lines.push(`- ${L.doTitle}${colon}`);
    for (const d of e.do) lines.push(`  - ${d}`);
  }
  if (e.dont.length) {
    lines.push(`- ${L.dontTitle}${colon}`);
    for (const d of e.dont) lines.push(`  - ${d}`);
  }
  lines.push(`- ${L.prompt}${colon}`, `  > ${e.prompt}`);
  if (e.promptAnim) lines.push(`- ${L.animPrompt}${colon}`, `  > ${e.promptAnim}`);
  if (e.plain.length) lines.push(`- ${L.plain}${colon}${e.plain.join(" / ")}`);
  lines.push(`- ${L.ref}${colon}${e.url}`);
  return lines.join("\n");
}

/**
 * 生成完整的 AI Coding 设计规范 Prompt Pack。
 * 输出完全由入参决定——同输入同输出，便于单测与快照。
 */
export function generateSpecPack(input: SpecPackInput): string {
  const { format, stack, lang, techniques, categories } = input;
  const L = LABELS[lang];
  const ids = normalizeSpecIds(input.ids, techniques.map((t) => t.id));
  const byId = new Map(techniques.map((t) => [t.id, t]));
  const stackName = SPEC_STACKS.find((s) => s.id === stack)?.name[lang] ?? stack;
  const project = sanitizeProject(input.projectName, L.project);
  const date = input.generatedAt ? String(input.generatedAt).slice(0, 10) : "";
  const colon = lang === "zh" ? "：" : ": ";

  if (!ids.length) return `# ${L.title(project)}\n\n${L.empty}\n`;

  // 按分类顺序分组，组内保持勾选顺序
  const groups: Group[] = [];
  let n = 0;
  for (const cat of categories) {
    const items: Group["items"] = [];
    for (const id of ids) {
      const tech = byId.get(id);
      if (!tech || tech.cat !== cat.id) continue;
      n += 1;
      items.push({ tech, entry: buildSpecEntry(tech, cat, lang), n });
    }
    if (items.length) groups.push({ cat, items });
  }
  const flat = groups.flatMap((g) => g.items);
  const catNames = groups.map((g) => catTitle(g.cat, lang));
  const share = buildSpecShareUrl(ids, SITE_URL, { format, stack });
  const stackNotes = STACK_NOTES[stack][lang];
  const meta = L.meta(ids.length, groups.length, stackName, date);

  const out: string[] = [];
  const push = (...ls: string[]) => {
    for (const l of ls) out.push(l);
  };
  const pushGuardrails = (heading: string, subPrefix: string) => {
    push(heading);
    for (const g of groups) {
      const tips = guardrailsFor(g.cat.id, lang);
      if (!tips) continue;
      push(`${subPrefix}${catTitle(g.cat, lang)}`);
      for (const tip of tips) push(`- ${tip}`);
      push("");
    }
  };

  // ---------------- DESIGN_SPEC.md ----------------
  if (format === "design-spec") {
    push(`# ${L.title(project)}`, "", `> ${meta}`, `> ${L.audience}`, "");
    push(`## 0. ${L.howToTitle}`);
    for (const h of L.howTo) push(`- ${h}`);
    push("");
    push(`## 1. ${L.globalTitle(stackName)}`);
    for (const s of stackNotes) push(`- ${s}`);
    push(`- ${L.scope(ids.length, groups.length, catNames)}`, "");
    pushGuardrails(`## 2. ${L.guardTitle}`, "### ");
    push(`## 3. ${L.rulesTitle}`);
    for (const g of groups) {
      for (const it of g.items) push("", renderSpecEntryMarkdown(it.tech, categories, lang, it.n));
    }
    push("");
    push(`## 4. ${L.checkTitle}`);
    for (const it of flat) push(`- [ ] ${L.done(it.n, it.entry.name, it.entry.id)}`);
    push("");
    push(`## 5. ${L.sourceTitle}`);
    push(`- ${L.reopen(share)}`);
    push(`- ${L.credit(techniques.length, ids.length)}`);
    return out.join("\n") + "\n";
  }

  // ---------------- CLAUDE.md ----------------
  if (format === "claude") {
    push(`# CLAUDE.md — ${project}`, "");
    push(`## ${L.claudeHead}`);
    push(L.claudeCtx);
    push(`- ${meta}`);
    push(`- ${L.scopeLabel}${colon}${L.scope(ids.length, groups.length, catNames)}`);
    push(`- ${L.reopen(share)}`, "");
    push(`## ${paren(L.claudeGlobal, stackName, lang)}`);
    for (const s of stackNotes) push(`- ${L.must} ${s}`);
    push("");
    pushGuardrails(`## ${L.guardTitle}`, "### ");
    push(`## ${L.claudeComponents}`);
    for (const g of groups) {
      for (const it of g.items) {
        const e = it.entry;
        push("", `### ${bilingualName(e, lang)} \`#${e.id}\``);
        push(`- ${L.must} ${L.core}${colon}${e.core}`);
        if (lang === "zh") push(`- ${L.say}${colon}${e.say}`);
        for (const d of e.do) push(`- ${L.must} ${d}`);
        for (const d of e.dont) push(`- ${L.never} ${d}`);
        push(`- ${L.prompt}${colon}\`${e.prompt}\``);
        if (e.promptAnim) push(`- ${L.animPrompt}${colon}\`${e.promptAnim}\``);
        if (e.plain.length) push(`- ${L.plain}${colon}${e.plain.join(" / ")}`);
        push(`- ${L.ref}${colon}${e.url}`);
      }
    }
    push("");
    push(`## ${L.claudeDod}`);
    for (const it of flat) push(`- [ ] ${L.done(it.n, it.entry.name, it.entry.id)}`);
    return out.join("\n") + "\n";
  }

  // ---------------- .cursorrules（纯文本） ----------------
  push(L.cursorIntro(project), "");
  push(`${L.projectLabel}${colon}${project}`);
  push(meta);
  push(`${L.scopeLabel}${colon}${L.scope(ids.length, groups.length, catNames)}`);
  push(L.reopen(share), "");
  push(`# ${L.globalTitle(stackName)}`);
  for (const s of stackNotes) push(`- ${L.cursorAlways}${colon}${s}`);
  push("");
  pushGuardrails(`# ${L.guardTitle}`, "## ");
  push(`# ${L.rulesTitle}`);
  for (const g of groups) {
    for (const it of g.items) {
      const e = it.entry;
      push(`## ${bilingualName(e, lang)} #${e.id}`);
      push(`- ${L.cursorAlways}${colon}${e.core}`);
      if (lang === "zh") push(`- ${L.say}${colon}${e.say}`);
      for (const d of e.do) push(`- ${L.cursorAlways}${colon}${d}`);
      for (const d of e.dont) push(`- ${L.cursorNever}${colon}${d}`);
      push(`- ${L.prompt}${colon}${e.prompt}`);
      if (e.promptAnim) push(`- ${L.animPrompt}${colon}${e.promptAnim}`);
      if (e.plain.length) push(`- ${L.plain}${colon}${e.plain.join(" / ")}`);
      push(`- ${L.ref}${colon}${e.url}`);
      push("");
    }
  }
  push(`# ${L.checkTitle}`);
  for (const it of flat) push(`- ${L.done(it.n, it.entry.name, it.entry.id)}`);
  return out.join("\n") + "\n";
}
