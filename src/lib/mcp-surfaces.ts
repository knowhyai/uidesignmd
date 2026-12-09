import { dataset, resolveSystem, type AssetReader, type System } from './mcp-data.ts';
import { slideMarkup, type SurfaceSpec } from './mcp-surface-specs.ts';
import { composeTechniques } from './mcp-techniques.ts';
import { themeTokens } from './theme-export.ts';

export const surfaceLocales = ['en', 'zh', 'ja', 'ar'] as const;
export type SurfaceLocale = typeof surfaceLocales[number];

const labels = {
  product: ['Product', '产品', '製品', 'المنتج'],
  intro: ['Describe the outcome and who needs it.', '说明要实现的结果与适用人群。', '目的と対象者を説明します。', 'صِف النتيجة والجمهور المستهدف.'],
  specific: ['Replace this example with verified product content.', '替换为已核实的产品内容。', '確認済みの製品情報に置き換えてください。', 'استبدل المثال بمحتوى مؤكد عن المنتج.'],
  action: ['Continue with this example', '继续试用示例', 'この例で続行', 'تابع باستخدام هذا المثال'],
  next: ['Next step', '下一步', '次のステップ', 'الخطوة التالية'],
  details: ['Details', '详情', '詳細', 'التفاصيل'],
  demo: ['Demo preview', '示例预览', 'デモプレビュー', 'معاينة العرض'],
  current: ['Current state', '当前状态', '現在の状態', 'الحالة الحالية'],
  status: ['Example ready', '示例已就绪', '例の準備完了', 'المثال جاهز'],
  statusLabel: ['Status', '状态', '状態', 'الحالة'],
  proof: ['Verified evidence', '可核实的证据', '検証済みの根拠', 'أدلة مؤكدة'],
  source: ['Add the original source here.', '在此添加原始来源。', 'ここに一次情報源を追加します。', 'أضف المصدر الأصلي هنا.'],
  price: ['Price and billing', '价格与计费', '価格と請求', 'السعر والفوترة'],
  terms: ['Confirm the terms with the seller.', '请向卖方确认条款。', '販売元に条件をご確認ください。', 'تحقق من الشروط لدى البائع.'],
  input: ['Input', '输入', '入力', 'الإدخال'],
  output: ['Results', '结果', '結果', 'النتائج'],
  copy: ['Copy result', '复制结果', '結果をコピー', 'نسخ النتيجة'],
  export: ['Export result', '导出结果', '結果をエクスポート', 'تصدير النتيجة'],
  navigation: ['Workspace navigation', '工作区导航', 'ワークスペースのナビゲーション', 'التنقل في مساحة العمل'],
  navigationWidth: ['Navigation width', '导航栏宽度', 'ナビゲーションの幅', 'عرض التنقل'],
  summary: ['Summary', '摘要', '概要', 'الملخص'],
  amount: ['—', '—', '—', '—'],
  amountLabel: ['Amount', '数值', '金額', 'المبلغ'],
  filter: ['Filter or search', '筛选或搜索', '絞り込み・検索', 'التصفية أو البحث'],
  filters: ['Filters', '筛选条件', '絞り込み条件', 'خيارات التصفية'],
  example: ['Example category', '示例分类', 'カテゴリ例', 'فئة نموذجية'],
  item: ['Example item', '示例条目', '項目例', 'عنصر نموذجي'],
  contents: ['On this page', '本页目录', 'このページの内容', 'في هذه الصفحة'],
  note: ['Implementation note', '实现说明', '実装メモ', 'ملاحظة التنفيذ'],
  pages: ['Result pages', '结果页', '結果ページ', 'صفحات النتائج'],
  email: ['Email address', '电子邮箱', 'メールアドレス', 'البريد الإلكتروني'],
  refund: ['Refund terms', '退款条款', '返金条件', 'شروط الاسترداد'],
  commands: ['Commands', '快捷指令', 'コマンド', 'الأوامر'],
  close: ['Dismiss', '关闭', '閉じる', 'إغلاق'],
  reset: ['Clear filters', '清除筛选', '絞り込みを解除', 'مسح عوامل التصفية'],
  retry: ['Retry', '重试', '再試行', 'إعادة المحاولة'],
  error: ['The records could not be loaded.', '无法加载记录。', 'レコードを読み込めませんでした。', 'تعذر تحميل السجلات.'],
  empty: ['No matching records.', '没有匹配记录。', '該当するレコードがありません。', 'لا توجد سجلات مطابقة.'],
  copyDone: ['Copied result.', '已复制结果。', '結果をコピーしました。', 'تم نسخ النتيجة.'],
  copyError: ['Could not copy. Select the result to copy it.', '无法复制。请选择结果后手动复制。', 'コピーできませんでした。結果を選択してコピーしてください。', 'تعذر النسخ. حدد النتيجة لنسخها.'],
  parseError: ['Check that the input is valid JSON.', '请检查输入是否为有效 JSON。', '入力が有効な JSON か確認してください。', 'تحقق من صحة بيانات JSON المُدخلة.'],
  quote: ['Insert a short verified quote with attribution.', '插入简短、可核实且有署名的引语。', '出典を明記した引用を挿入します。', 'أضف اقتباسًا قصيرًا موثقًا مع ذكر المصدر.'],
} as const;

const localeType = {
  en: { fonts: 'system-ui, sans-serif', lineHeight: '1.55', direction: 'ltr' },
  zh: { fonts: '"PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", system-ui, sans-serif', lineHeight: '1.7', direction: 'ltr' },
  ja: { fonts: '"Hiragino Sans", "Noto Sans CJK JP", "Yu Gothic", system-ui, sans-serif', lineHeight: '1.7', direction: 'ltr' },
  ar: { fonts: '"Noto Sans Arabic", Tahoma, system-ui, sans-serif', lineHeight: '1.75', direction: 'rtl' },
} as const;
const escapeHtml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

const baseCss = `
.design-surface { box-sizing: border-box; display: grid; gap: 16px; inline-size: 100%; max-inline-size: var(--surface-max); margin-inline: auto; padding: var(--surface-gutter); background: var(--surface-bg); color: var(--surface-ink); font: 400 1rem/var(--surface-leading) var(--surface-font); overflow-wrap: anywhere; }
.design-surface *, .design-surface *::before, .design-surface *::after { box-sizing: inherit; }
.design-surface :is(h1, h2, p, figure) { margin-block: 0; }
.design-surface h1 { font-size: clamp(1.5rem, 4vw, 2.75rem); line-height: 1.15; }
.design-surface :is(h1, h2) { font-family: var(--surface-heading-font); }
.design-surface code { font-family: var(--surface-code-font); }
.design-surface h2 { font-size: 1.2rem; }
.design-surface .panel { display: grid; align-content: start; gap: 12px; min-inline-size: 0; padding: 16px; border: 1px solid var(--surface-line); border-radius: var(--surface-radius); background-color: var(--surface-card); color: var(--surface-card-ink); }
.design-surface .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.design-surface :is(button, textarea, input, select) { font: inherit; max-inline-size: 100%; }
.design-surface :is(input, textarea, select) { color: var(--surface-ink); background: var(--surface-bg); border: 1px solid var(--surface-input); }
.design-surface :is(.primary, button) { display: inline-flex; align-items: center; justify-content: center; inline-size: fit-content; min-block-size: 44px; padding: 8px 14px; border: 1px solid transparent; border-radius: var(--surface-radius); background-color: var(--surface-accent); color: var(--surface-action-ink); }
.design-surface a:not(.primary) { color: inherit; }
.design-surface button.secondary { color: var(--surface-ink); background: var(--surface-bg); border-color: var(--surface-input); }
.design-surface :focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.design-surface [hidden], .design-surface [popover]:not(:popover-open) { display: none; }
.design-surface .craft-number { font-variant-numeric: tabular-nums; }
`;

type StarterInput = {
  spec: SurfaceSpec;
  markup: string;
  frameCss: string;
  selected: ReturnType<typeof composeTechniques>;
  goal: string;
  system: System;
  locale: SurfaceLocale;
  overlay: boolean;
  preset: string;
};

function starter({ spec, markup, frameCss, selected, goal, system, locale, overlay, preset }: StarterInput) {
  const langIndex = surfaceLocales.indexOf(locale);
  const type = localeType[locale];
  const active = new Set(selected.techniques.map(({ slug }) => slug));
  const has = (slug: typeof selected.techniques[number]['slug']) => active.has(slug);
  const copy = Object.fromEntries(Object.entries(labels).map(([key, values]) => [key, values[langIndex]]));
  const words = { ...copy, title: goal } as Record<string, string>;
  const render = (html: string) => html.replace(/\{\{(\w+)\}\}/g, (_, key: string) => escapeHtml(words[key]));
  const publication = spec.id === 'slide-deck-ppt' || spec.id === 'social-graphic-card';
  const artboard = /class="(?:slide|graphic) /;
  const rootClasses = ['design-surface', 'craft-rhythm'];
  const assign = (enabled: boolean, search: string, value: string) => {
    if (enabled) markup = markup.replace(search, value);
  };

  if (has('darkroom-elevation')) rootClasses.push('craft-darkroom');
  else if (has('paper-grain') && !publication) rootClasses.push('craft-paper');
  else if (has('color-60-30-10')) rootClasses.push('craft-color');

  // Use separate slots for color/material crafts where they would compete for the same backdrop.
  if (publication && has('paper-grain')) markup = markup.replace(artboard, '$&craft-paper ');
  if (has('paper-grain') && has('darkroom-elevation') && !publication) {
    assign(true, 'class="panel', 'class="panel craft-paper');
  }
  if (has('controlled-spotlight') && !markup.includes('craft-spotlight')) {
    if (markup.includes('class="hero-grid')) assign(true, 'class="hero-grid', 'class="hero-grid craft-spotlight');
    else rootClasses.push('craft-spotlight');
  }
  if (has('hairline-specular-border')) {
    markup = publication ? markup.replace(artboard, '$&craft-edge ') : markup.replace('class="panel', 'class="panel craft-edge');
  }
  if (has('darkroom-elevation')) markup = markup.replaceAll('class="panel', 'class="panel craft-depth');
  if (has('color-60-30-10')) {
    markup = publication ? markup.replace(artboard, '$&craft-secondary ') : markup.replace('class="panel', 'class="panel craft-secondary');
  }
  assign(has('color-60-30-10'), 'class="craft-press', 'class="craft-press craft-accent');
  assign(has('color-60-30-10'), 'class="primary craft-press"', 'class="primary craft-press craft-accent"');
  if (has('frosted-glass')) {
    if (markup.includes('craft-raised')) assign(true, 'craft-raised', 'craft-raised craft-glass');
    else if (markup.includes('class="panel')) assign(true, 'class="panel', 'class="panel craft-glass');
    else assign(true, 'craft-heading', 'craft-heading craft-glass');
  }
  if (has('editorial-measure') && !markup.includes('craft-prose')) {
    assign(true, 'craft-heading', 'craft-heading craft-prose');
  }
  if (has('zero-cls-states') && !markup.includes('craft-state')) rootClasses.push('craft-state');

  if (has('bento-grid')) {
    if (spec.id === 'directory-catalog' && preset === 'grid') {
      markup = markup.replace('class="results"', 'class="results craft-bento"').replace('<li class="panel', '<li class="panel craft-anchor');
    } else if (!publication) {
      markup += '\n<section class="craft-bento" aria-label="{{details}}"><article class="panel craft-anchor"><h2>{{summary}}</h2><p>{{specific}}</p></article><article class="panel"><h2>{{next}}</h2><p>{{source}}</p></article></section>';
    } else {
      markup = markup.replace('craft-heading"', 'craft-heading craft-anchor"').replace(/class="((?:slide|graphic)-safe)"/, 'class="$1 craft-bento"');
    }
  }
  const needsPopover = has('origin-popover-motion') && !markup.includes('craft-popover');
  if (needsPopover) {
    markup += '\n<div class="preview-controls" data-export-ignore><button class="craft-press" type="button" popovertarget="craft-details">{{details}}</button><aside id="craft-details" popover class="panel craft-popover"><p>{{specific}}</p><button type="button" popovertarget="craft-details" popovertargetaction="hide">{{close}}</button></aside></div>';
  } else if (publication && has('tactile-clay-press')) {
    markup += '\n<div class="preview-controls" data-export-ignore><button class="craft-press" type="button" onclick="window.print()">{{export}}</button></div>';
  }

  if (locale === 'ar') markup = markup.replace(/<(input|textarea)\b/g, '<$1 dir="auto"');
  markup = markup.replace(/<pre\b|<code\b/g, (tag) => `${tag} dir="ltr"`);

  const theme = themeTokens(system);
  const p = theme[theme.mode];
  const tokens = {
    '--surface-bg': p.background, '--surface-ink': p.foreground,
    '--surface-card': p.card, '--surface-card-ink': p['card-foreground'],
    '--surface-line': p.border, '--surface-input': p.input,
    '--surface-accent': p.primary, '--surface-action-ink': p['primary-foreground'],
    '--surface-gutter': publication ? '0px' : '16px',
    '--surface-max': publication ? '100%' : spec.id === 'commerce-checkout' ? (preset === 'pricing' ? '1160px' : '1080px') : '1200px',
    '--surface-font': locale === 'en' ? p['font-body'] : type.fonts,
    '--surface-heading-font': locale === 'en' ? p['font-heading'] : type.fonts,
    '--surface-code-font': p['font-code'], '--surface-radius': p.radius,
    '--surface-leading': type.lineHeight,
    ...selected.tokens,
  };
  const def = Object.entries(tokens).map(([key, value]) => `  ${key}: ${value};`).join('\n');
  const stageCss = publication ? '.design-surface { container-type: inline-size; }\n.design-surface :is(.slide-safe, .graphic-safe) { align-content: start; }\n@media print { .preview-controls { display: none; } }' : '';
  const overrides = `
.design-surface .craft-paper { background-color: var(--craft-paper, var(--surface-bg)); color: var(--craft-paper-ink, var(--surface-ink)); }
.design-surface .craft-depth:not(.craft-paper):not(.craft-glass):not(.craft-secondary) { background-color: var(--craft-dark-panel); color: var(--craft-dark-ink); }
.design-surface .craft-secondary:not(.craft-paper):not(.craft-glass) { background-color: var(--craft-secondary); color: var(--craft-ink); }
.design-surface .craft-glass { background-color: var(--craft-glass-solid); color: var(--craft-glass-ink); }
.design-surface .craft-accent { background-color: var(--craft-accent); color: var(--craft-on-accent); }
.design-surface .craft-edge { border-color: var(--craft-edge); }
.design-surface .craft-edge.craft-spotlight { background-image: linear-gradient(var(--craft-edge-rim), transparent 2px), radial-gradient(ellipse var(--craft-spotlight-size) 11rem at 55% 0%, var(--craft-spotlight), transparent 70%); }
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .design-surface .craft-glass { background-color: var(--craft-glass-fill); color: var(--craft-glass-ink); }
}
@media (prefers-reduced-transparency: reduce), (forced-colors: active) {
  .design-surface .craft-glass { background-color: var(--craft-glass-solid); }
}
@media (forced-colors: active) { .craft-paper::after { display: none; } }`;
  const css = `.design-surface {\n${def}\n}\n${baseCss}\n${frameCss}\n${stageCss}\n${selected.css}\n${overrides}`;
  const shell = `<main class="${rootClasses.join(' ')}" lang="${locale}" dir="${type.direction}">\n${render(markup)}\n</main>`;
  const javascript = overlay ? `// Run in the extension content script after importing these two static strings.
const host = document.createElement('div');
const shadow = host.attachShadow({ mode: 'open' });
const style = document.createElement('style');
style.textContent = starterCss;
const template = document.createElement('template');
template.innerHTML = starterHtml;
shadow.append(style, template.content.cloneNode(true));
const previousFocus = document.activeElement;
const dismiss = () => {
  host.remove();
  previousFocus?.focus();
};
shadow.querySelector('.overlay .secondary').addEventListener('click', dismiss);
shadow.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') dismiss();
});
document.body.append(host);
shadow.querySelector('.craft-press').focus();` : spec.id === 'desktop-app-ui' ? `const navWidth = document.querySelector('#nav-size');
navWidth.addEventListener('input', () => {
  document.querySelector('.workspace').style.setProperty('--nav-width', navWidth.value + 'px');
});
const commands = document.querySelector('#commands');
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    commands.showPopover();
  }
});` : spec.id === 'tool-workbench' && preset === 'text' ? `const source = document.querySelector('#source');
const formatted = document.querySelector('#formatted-json');
const status = document.querySelector('#formatter-status');
source.form.addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    formatted.textContent = JSON.stringify(JSON.parse(source.value), null, 2);
    source.removeAttribute('aria-invalid');
    status.textContent = ${JSON.stringify(words.status)};
  } catch {
    source.setAttribute('aria-invalid', 'true');
    status.textContent = ${JSON.stringify(words.parseError)};
  }
});
document.querySelector('#copy-result').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(formatted.textContent);
    status.textContent = ${JSON.stringify(words.copyDone)};
  } catch {
    status.textContent = ${JSON.stringify(words.copyError)};
  }
});
document.querySelector('#export-result').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'result.json';
  link.href = URL.createObjectURL(new Blob([formatted.textContent], { type: 'application/json' }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});` : spec.id === 'saas-landing' && preset === 'demo' ? `const picker = document.querySelector('#demo-task');
picker.addEventListener('change', () => {
  document.querySelector('output[for=demo-task]').textContent = picker.selectedOptions[0].textContent;
});` : publication ? `// Invoke before capturing or exporting the artboard. Fix density if this throws.
function verifyExportFrame() {
  const frame = document.querySelector('.slide, .graphic');
  const content = frame.firstElementChild;
  const bounds = frame.getBoundingClientRect();
  const inner = content.getBoundingClientRect();
  const ratio = getComputedStyle(frame).aspectRatio.split('/').map(Number);
  const expectedHeight = bounds.width * ratio[1] / ratio[0];
  if (bounds.height > expectedHeight + 1 || inner.bottom > bounds.top + expectedHeight + 1
      || content.scrollWidth > content.clientWidth + 1 || content.scrollHeight > content.clientHeight + 1) {
    throw new Error('Shorten the content or split it across multiple frames before export.');
  }
}` : undefined;
  return {
    tokens,
    starter: {
      html: shell, css, ...(javascript && { javascript }),
      ...(overlay && { mount: 'Pass starter.html and starter.css as starterHtml and starterCss in the extension content script. Keep all widget CSS inside the shadow root.', isolation: 'Shadow DOM contains selectors in both directions; the host document can still deliberately hide or remove the mount node.' }),
    },
  };
}

export function surfaceReference(spec: SurfaceSpec) {
  const { tool, id, label, zh, description, system, crafts, hierarchy, typography, spacing, antiSlop, option, frames } = spec;
  return {
    tool, surface: id, title: label, titleZh: zh, description, designSystem: system, recommendedTechniques: crafts,
    componentHierarchy: hierarchy, typography, spacing, antiSlop,
    variants: Object.fromEntries(Object.entries(frames).map(([name, { canvas, wireframe, safeZones }]) => [name, { canvas, wireframe, safeZones }])),
    option,
  };
}

export async function designSurface(spec: SurfaceSpec, args: Record<string, unknown>, read: AssetReader) {
  const goal = (args.goal as string).trim();
  const locale = (args.locale ?? 'en') as SurfaceLocale;
  const option = (args[spec.option] ?? Object.keys(spec.frames)[0]) as string;
  const frame = spec.frames[option];
  const system = resolveSystem(await dataset<System>(read, 'design-systems.json'), (args.designSystem ?? spec.system) as string);
  const crafts = composeTechniques((args.techniques ?? spec.crafts) as string[]);
  const slideType = (args.slideType ?? 'cover') as Parameters<typeof slideMarkup>[0];
  const language = localeType[locale];
  const markup = spec.id === 'slide-deck-ppt' ? slideMarkup(slideType) : frame.html;
  const output = starter({
    spec, markup, frameCss: frame.css, selected: crafts, goal, system, locale,
    overlay: spec.id === 'browser-extension-ui' && option === 'content-overlay', preset: option,
  });
  return {
    surface: spec.id, goal, locale,
    options: { [spec.option]: option, ...(spec.id === 'slide-deck-ppt' && { slideType }) },
    designSystem: { slug: system.slug, name: system.name, uri: `designmd://systems/${system.slug}`, license: 'MIT', guidelines: system.keyGuidelines },
    architecture: {
      canvas: frame.canvas, aboveTheFold: frame.wireframe, safeZones: frame.safeZones,
      componentHierarchy: spec.hierarchy,
      typography: { rules: spec.typography, direction: language.direction, lineHeight: language.lineHeight, fontStack: language.fonts },
      spacing: spec.spacing, antiSlop: spec.antiSlop,
    },
    composition: { techniques: crafts.techniques, tokens: crafts.tokens },
    ...output,
  };
}
