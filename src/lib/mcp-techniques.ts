import { MissingEntry } from './mcp-data.ts';

export const techniqueCategories = ['material', 'color', 'layout', 'typography', 'motion', 'states'] as const;
type Technique = {
  slug: string;
  name: string;
  nameZh: string;
  category: typeof techniqueCategories[number];
  applyTo: string;
  tokens: Record<string, string>;
  css: string;
  guardrails: string[];
};

// Each craft owns a selector or a set of CSS properties. A surface composes these
// against its named slots and emits both the variables and their consumers.
export const techniques = [
  {
    slug: 'frosted-glass', name: 'Liquid frosted glass', nameZh: '磨砂玻璃', category: 'material',
    applyTo: 'One elevated, bounded utility region (.craft-glass).',
    tokens: { '--craft-glass-filter': 'blur(12px) saturate(125%)', '--craft-glass-fill': 'rgb(255 255 255 / 90%)', '--craft-glass-solid': '#ffffff', '--craft-glass-ink': '#19212b', '--craft-glass-edge': 'inset 0 1px 0 rgb(255 255 255 / 75%)' },
    css: `.craft-glass { background-color: var(--craft-glass-solid); color: var(--craft-glass-ink); box-shadow: var(--craft-glass-edge); }
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .craft-glass { background-color: var(--craft-glass-fill); -webkit-backdrop-filter: var(--craft-glass-filter); backdrop-filter: var(--craft-glass-filter); }
}
@media (prefers-reduced-transparency: reduce), (forced-colors: active) {
  .craft-glass { background-color: var(--craft-glass-solid); -webkit-backdrop-filter: none; backdrop-filter: none; }
}`,
    guardrails: ['Keep text at WCAG AA (4.5:1 normal, 3:1 large) over the darkest possible backdrop, including Safari fallback.', 'Blur one small stable overlay, cap blur at 12px, avoid nested filters and never animate the filter. Profile mobile Safari while scrolling.'],
  },
  {
    slug: 'paper-grain', name: 'Editorial print texture', nameZh: '暖白纸张噪点', category: 'material',
    applyTo: 'Static canvas behind ink (.craft-paper).',
    tokens: { '--craft-paper': '#faf6ed', '--craft-paper-ink': '#25221c', '--craft-grain-alpha': '.08' },
    css: `.craft-paper { position: relative; isolation: isolate; background-color: var(--craft-paper); color: var(--craft-paper-ink); }
.craft-paper::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: var(--craft-grain-alpha); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.72' numOctaves='2' seed='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E"); }`,
    guardrails: ['Use a small repeat tile and warm, solid ink. Measure contrast with the tile enabled.', 'Disable the texture for forced colors and when vector-only print output is required.'],
  },
  {
    slug: 'hairline-specular-border', name: 'Specular hairline border', nameZh: '1px 精细反光描边', category: 'material',
    applyTo: 'Panel edge (.craft-edge).',
    tokens: { '--craft-edge': 'color-mix(in srgb, currentColor 24%, transparent)', '--craft-edge-rim': 'rgb(255 255 255 / 24%)' },
    css: '.craft-edge { border: 1px solid var(--craft-edge); background-image: linear-gradient(var(--craft-edge-rim), transparent 2px); }',
    guardrails: ['Reserve a full CSS pixel and check standard- and high-density screens.', 'Keep an independent high-contrast focus outline and explicit form boundaries.'],
  },
  {
    slug: 'darkroom-elevation', name: 'Darkroom elevation', nameZh: '暗房明度层级', category: 'color',
    applyTo: 'Dark canvas (.craft-darkroom), panel (.craft-depth), and raised utility (.craft-raised).',
    tokens: { '--craft-dark-base': '#0C0C0C', '--craft-dark-panel': '#141416', '--craft-dark-raised': '#1C1C1F', '--craft-dark-ink': '#f3f3f4' },
    css: '.craft-darkroom { background-color: var(--craft-dark-base); color: var(--craft-dark-ink); }\n.craft-darkroom .craft-depth { background-color: var(--craft-dark-panel); color: var(--craft-dark-ink); }\n.craft-darkroom .craft-raised:not(.craft-glass) { background-color: var(--craft-dark-raised); color: var(--craft-dark-ink); }',
    guardrails: ['Step through the three luminance levels in order and use a visible divider where boundaries carry meaning.', 'Skip glow and use a distinct, readable focus indicator.'],
  },
  {
    slug: 'tactile-clay-press', name: 'Tactile clay press', nameZh: '微拟物触感按键', category: 'motion',
    applyTo: 'Primary button or CTA (.craft-press).',
    tokens: { '--craft-press-shadow': '0 2px 4px rgb(0 0 0 / 18%), inset 0 1px 0 rgb(255 255 255 / 22%)', '--craft-press-scale': '.97', '--craft-press-duration': '120ms' },
    css: `.craft-press { box-shadow: var(--craft-press-shadow); transition: transform var(--craft-press-duration) ease-out; }
.craft-press:active { transform: scale(var(--craft-press-scale)); }
@media (prefers-reduced-motion: reduce) { .craft-press { transition: none; } .craft-press:active { transform: none; box-shadow: none; } }`,
    guardrails: ['Keep the hit box and adjacent layout stable. Preserve visible focus and a clear pressed-state cue with motion disabled.'],
  },
  {
    slug: 'controlled-spotlight', name: 'Controlled local spotlight', nameZh: '克制局部聚光灯', category: 'material',
    applyTo: 'One decorative anchor (.craft-spotlight).',
    tokens: { '--craft-spotlight': 'color-mix(in srgb, var(--surface-accent, #32545d) 12%, transparent)', '--craft-spotlight-size': '28rem' },
    css: '.craft-spotlight { background-image: radial-gradient(ellipse var(--craft-spotlight-size) 11rem at 55% 0%, var(--craft-spotlight), transparent 70%); }',
    guardrails: ['Use one stationary radial source. Keep text legible at the brightest point.', 'Use a neutral or brand-tinted light with no cursor tracking or purple glow blobs.'],
  },
  {
    slug: 'color-60-30-10', name: '60–30–10 semantic color', nameZh: '60-30-10 色彩秩序', category: 'color',
    applyTo: 'Neutral canvas (.craft-color), secondary payload (.craft-secondary), and main action (.craft-accent).',
    tokens: { '--craft-neutral': '#f7f8f8', '--craft-secondary': '#e5eded', '--craft-ink': '#1b3037', '--craft-accent': '#175e65', '--craft-on-accent': '#ffffff' },
    css: '.craft-color { background-color: var(--craft-neutral); color: var(--craft-ink); }\n.craft-secondary { background-color: var(--craft-secondary); color: var(--craft-ink); }\n.craft-accent { background-color: var(--craft-accent); color: var(--craft-on-accent); }',
    guardrails: ['Budget roughly 60% for neutral canvas, 30% for contextual surfaces and 10% for actionable emphasis.', 'Check the three foreground/background pairs at 4.5:1 or better. Label status in text as well as color.'],
  },
  {
    slug: 'bento-grid', name: 'Asymmetric bento grid', nameZh: '非对称便当盒网格', category: 'layout',
    applyTo: 'A collection (.craft-bento) with one priority tile (.craft-anchor).',
    tokens: { '--craft-bento-gap': '16px', '--craft-bento-min': '15rem' },
    css: `.craft-bento { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--craft-bento-min)), 1fr)); gap: var(--craft-bento-gap); }
@media (min-width: 56rem) { .craft-bento { grid-template-columns: repeat(4, minmax(0, 1fr)); } .craft-bento > .craft-anchor { grid-column: span 2; } }`,
    guardrails: ['Use one visual anchor with a predictable DOM, reading and keyboard order. At narrow sizes, collapse naturally without horizontal scroll.'],
  },
  {
    slug: 'cjk-latin-rhythm', name: 'CJK–Latin rhythm and tabular values', nameZh: '中英混排节奏与等宽数字', category: 'typography',
    applyTo: 'Mixed-script text (.craft-rhythm) and changing values (.craft-number).',
    tokens: { '--craft-cjk-leading': '1.7', '--craft-latin-leading': '1.55' },
    css: `.craft-rhythm { line-height: var(--craft-latin-leading); }
.craft-rhythm:lang(zh), .craft-rhythm:lang(ja) { line-height: var(--craft-cjk-leading); line-break: strict; text-spacing-trim: trim-start; }
.craft-number { font-variant-numeric: tabular-nums; }`,
    guardrails: ['Set the correct lang attribute. Keep locale punctuation and use optical punctuation where supported.', 'Align numeric columns to the inline end, reserve digit width, and keep units separate.'],
  },
  {
    slug: 'editorial-measure', name: 'Editorial reading measure', nameZh: '黄金阅读行宽', category: 'typography',
    applyTo: 'Reading column (.craft-prose) and its heading (.craft-heading).',
    tokens: { '--craft-measure': '68ch', '--craft-measure-cjk': '38ic', '--craft-title-track': '-.025em' },
    css: `.craft-prose { max-inline-size: var(--craft-measure); }
.craft-prose:lang(zh), .craft-prose:lang(ja) { max-inline-size: var(--craft-measure-cjk); }
.craft-heading:lang(en) { letter-spacing: var(--craft-title-track); text-wrap: balance; }`,
    guardrails: ['Keep Latin prose at 62–72ch where room allows and let it shrink at narrow widths.', 'Keep letter spacing natural for CJK and Arabic, with generous line-height.'],
  },
  {
    slug: 'origin-popover-motion', name: 'Origin popover and tab motion', nameZh: '原点生长弹窗与标签指示条', category: 'motion',
    applyTo: 'A native popover (.craft-popover) and optional active tab indicator (.craft-indicator).',
    tokens: { '--craft-popover-ease': 'cubic-bezier(0.23, 1, 0.32, 1)', '--craft-popover-enter': '180ms', '--craft-popover-origin': 'top left' },
    css: `.craft-popover { transform-origin: var(--craft-popover-origin); }
.craft-popover:popover-open { animation: craft-unfold var(--craft-popover-enter) var(--craft-popover-ease); }
.craft-indicator { transition: transform var(--craft-popover-enter) var(--craft-popover-ease); }
@keyframes craft-unfold { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .craft-popover:popover-open, .craft-indicator { animation: none; transition: none; } }`,
    guardrails: ['Use Emil Kowalski’s ease-out approach for entry. Set transform-origin against the trigger; use logical alignment for RTL.', 'Use native Escape dismissal and maintain focus return. Move the tab line with transform and keep selection understandable without motion.'],
  },
  {
    slug: 'zero-cls-states', name: 'Layout-stable states', nameZh: '零抖动骨架屏与空错态切换', category: 'states',
    applyTo: 'A payload slot that houses ready, loading, empty and error content (.craft-state).',
    tokens: { '--craft-state-min': '9rem', '--craft-state-row': '2.75rem' },
    css: '.craft-state { display: grid; min-block-size: var(--craft-state-min); align-content: start; grid-auto-rows: minmax(var(--craft-state-row), auto); }\n.craft-state > [hidden] { display: none; }',
    guardrails: ['Reserve real payload geometry, including media aspect ratio and expected row count. Keep skeletons aria-hidden and set aria-busy on the region while loading.', 'Keep empty and error states in the same region with a useful next action. Use a polite status update and verify CLS under slow loading.'],
  },
] as const satisfies readonly Technique[];

export const techniqueSlugs = techniques.map(({ slug }) => slug);
export type TechniqueSlug = typeof techniqueSlugs[number];
export function techniqueUri(slug: string) {
  return `designmd://techniques/${slug}`;
}

export function getDesignTechnique(slug?: string, category?: string) {
  if (slug) {
    const match = techniques.find((item) => item.slug === slug && (!category || item.category === category));
    if (!match) throw new MissingEntry(`No design technique matches ${slug}${category ? ` in ${category}` : ''}.`);
    return { ...match, uri: techniqueUri(match.slug) };
  }
  return {
    categories: techniqueCategories,
    techniques: techniques.filter((item) => !category || item.category === category)
      .map(({ slug, name, nameZh, category, applyTo }) => ({ slug, name, nameZh, category, applyTo, uri: techniqueUri(slug) })),
  };
}

export function composeTechniques(slugs: readonly string[]) {
  const selected = [...new Set(slugs)].map((slug) => techniques.find((item) => item.slug === slug)!);
  return {
    techniques: selected.map((item) => ({ ...item, uri: techniqueUri(item.slug) })),
    tokens: Object.assign({}, ...selected.map(({ tokens }) => tokens)) as Record<string, string>,
    css: selected.map(({ css }) => css).join('\n'),
  };
}
