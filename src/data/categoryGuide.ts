/**
 * 分类「适用场景与提示词要点」守则（中英双语）。
 * 由 /techniques/[id]/ 详情页与规范包生成器（src/lib/spec-pack.ts）共享，作为单一事实来源。
 */
export interface CategoryGuide {
  blurbEn: string;
  whenZh: string[];
  whenEn: string[];
}

export const CATEGORY_GUIDE: Record<string, CategoryGuide> = {
  layout: {
    blurbEn: "Page skeletons, grids, and responsive spatial structure",
    whenZh: [
      "搭建页面主体信息骨架、响应式多栏排布或首屏结构时",
      "告诉 AI 桌面端/移动端断点列数与间距（如 3 列 / 手机 1 列 / 16px 间距）",
      "可搭配「响应式布局」「吸顶定位」一起描述，减少跨端返工",
    ],
    whenEn: [
      "Structuring page skeletons, responsive multi-column grids, or hero sections",
      "Specify desktop/mobile column counts and spacing explicitly (e.g. 3 cols / 1 col on mobile / 16px gap)",
      "Pair with Responsive Layout or Sticky Positioning rules to prevent mobile overflow",
    ],
  },
  navigation: {
    blurbEn: "Wayfinding, menus, hierarchy cues, and view switching",
    whenZh: [
      "页面层级较深、分组较多，或需要同时兼顾桌面导航与移动端收起态时",
      "向 AI 补充当前激活态高亮、键盘可达性（Esc / 焦点）与无刷新切换要求",
      "配合清晰的信息层级，能显著降低用户迷路与跳出率",
    ],
    whenEn: [
      "Deep hierarchies, grouped settings, or navigation shared across desktop and mobile",
      "Mention active-state styling, keyboard accessibility (Esc / focus ring), and client-side transitions",
      "Clear wayfinding reduces bounce rate and keeps multi-section apps scannable",
    ],
  },
  feedback: {
    blurbEn: "Timely system responses, loading states, and status alerts",
    whenZh: [
      "提交、删除、加载、空数据或异常状态需要清晰回应用户操作时",
      "按打扰程度挑选合适组件：低打扰用 Tooltip/Toast，高风险确认再用 Modal",
      "记得提醒 AI 加上无障碍角色（role=\"status\" / aria-live）与自动回收时长",
    ],
    whenEn: [
      "Communicating submit status, loading progress, empty states, or destructive confirmations",
      "Match interruption level to risk: Tooltip/Toast for low friction, Modal for irreversible actions",
      "Ask AI to include ARIA live regions and clear dismiss / auto-hide timings",
    ],
  },
  forms: {
    blurbEn: "Inputs, validation, quick pickers, and low-friction data entry",
    whenZh: [
      "登录注册、搜索筛选、评分计数或需要降低输入门槛的交互环节",
      "向 AI 明确错误提示位置、禁用态、自动聚焦与移动端触控区域（≥44px）",
      "把大表单拆小并加上即时校验，能明显提升填写完成率",
    ],
    whenEn: [
      "Auth flows, instant search, ratings, steppers, and frictionless user input",
      "Specify inline validation placement, disabled states, auto-focus, and ≥44px touch targets",
      "Instant feedback and sensible defaults significantly improve completion rates",
    ],
  },
  display: {
    blurbEn: "Readable data presentation, pricing, feeds, and structured cards",
    whenZh: [
      "展示指标数据、定价方案、时间线、评价背书或高频浏览的信息流时",
      "让 AI 控制单卡信息密度、数字等宽对齐（tabular-nums）与主次对比",
      "统一卡片边框、圆角与留白节奏，信息多也不显杂乱",
    ],
    whenEn: [
      "Presenting KPIs, pricing tiers, timelines, testimonials, or dense content feeds",
      "Ask AI for tabular-nums alignment, balanced card density, and clear visual hierarchy",
      "Consistent borders, radii, and spacing keep content-heavy views calm and scannable",
    ],
  },
  motion: {
    blurbEn: "Purposeful choreography, micro-interactions, and smooth transitions",
    whenZh: [
      "需要引导视线、衔接状态变化或提升点击与滚动手感的界面场景",
      "向 AI 注明时长（微交互 150–300ms）、缓动曲线与 prefers-reduced-motion 降级",
      "优先用 transform 与 opacity 驱动动画，保持 60fps 流畅度",
    ],
    whenEn: [
      "Guiding visual attention, smoothing state changes, and elevating tactile interaction feel",
      "Specify durations (150–300ms for micro-interactions), easing curves, and prefers-reduced-motion",
      "Animate transform and opacity rather than layout properties to keep 60fps performance",
    ],
  },
  effects: {
    blurbEn: "High-impact visual flourishes, shaders, glass, and focal accents",
    whenZh: [
      "落地页首屏、品牌展示区、核心按钮强调或需要一眼记忆点的视觉焦段",
      "特效宜克制使用：全页聚焦 1–2 处亮点，同时兼顾浅/深色背景对比度",
      "提醒 AI 为弱性能设备保留静态回退，不影响正文可读性",
    ],
    whenEn: [
      "Landing page heroes, brand highlights, primary CTAs, or memorable focal sections",
      "Use sparingly: 1–2 hero accents per page while maintaining readable text contrast",
      "Ask AI to preserve legible fallbacks on low-power devices and dark/light themes",
    ],
  },
  visual: {
    blurbEn: "Color discipline, surface hierarchy, dark mode, and brand polish",
    whenZh: [
      "建立整站视觉气质、深浅色主题切换、配色比例与表面层次系统时",
      "向 AI 约束色板数量（如主色+点缀色）与语义 Token，避免页面变花",
      "先定设计 Token 再写组件，后续全站改版与换肤成本最低",
    ],
    whenEn: [
      "Defining overall aesthetic direction, light/dark themes, palettes, and surface elevation",
      "Constrain AI to semantic CSS tokens and a tight 2-color brand palette to avoid visual noise",
      "Establishing tokens before components makes site-wide theming effortless",
    ],
  },
  font: {
    blurbEn: "Type scale, line-height, tracking, and CJK/Latin typography craft",
    whenZh: [
      "优化长文阅读舒适度、标题视觉张力、数字表格对齐或中英混排细节时",
      "明确给出字号阶梯、行高（正文 1.6–1.7 / 标题 1.2–1.3）与字重对比",
      "搭配 text-wrap: balance 与 tabular-nums 可快速拉高页面精致度",
    ],
    whenEn: [
      "Polishing long-form readability, display headings, numeric tables, and bilingual copy",
      "Specify type scale, line-height (1.6–1.7 body / 1.2–1.3 headings), and weight contrast",
      "Pairing text-wrap: balance with tabular-nums immediately sharpens typographic craft",
    ],
  },
  gamefx: {
    blurbEn: "Game-feel juice, hit feedback, HUD meters, and pixel VFX polish",
    whenZh: [
      "Web 小游戏、互动营销页、任务成就反馈或需要强打击感的交互场景",
      "将视觉反馈（闪白/震屏/飘字）与时长节奏组合（50–150ms 瞬时响应）效果更爽快",
      "若你在制作像素风特效或精灵图配色变体，可搭配 KNOWHY 自研的「像素特效换色工具」一键换色",
    ],
    whenEn: [
      "Browser games, gamified milestones, HUD meters, and tactile impact feedback",
      "Layer brief visual cues (50–150ms hit flash, micro-shake, floating numbers) for crisp game feel",
      "For pixel VFX spritesheets, test palette variants against both the gameplay backdrop and nearby UI.",
    ],
  },
};
