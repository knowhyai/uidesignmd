import { SITE_URL } from '../config/site.ts';

export const themePresets = ['vercel', 'linear.app', 'stripe', 'claude', 'notion', 'apple'] as const;
export const themeFormats = ['tailwind-v4', 'shadcn', 'css-vars', 'all'] as const;
export type ThemeFormat = typeof themeFormats[number];

type ThemeSource = {
  slug: string; name: string; colors: Record<string, string | undefined>; fonts: string[];
  radius: string; canvas: string; ink: string; primary: string; accent: string;
};
type Hex = string;

function hex(value?: string): Hex | undefined {
  if (!value || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return undefined;
  return value.length === 4 ? '#' + [...value.slice(1)].map((digit) => digit + digit).join('') : value;
}

const channels = (value: Hex) => [1, 3, 5].map((offset) => parseInt(value.slice(offset, offset + 2), 16));

function luminance(value: Hex) {
  const [r, g, b] = channels(value).map((byte) => {
    const channel = byte / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}

export function contrast(first: Hex, second: Hex) {
  const a = luminance(hex(first)!);
  const b = luminance(hex(second)!);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}

export function readableOn(background: Hex, preferred?: Hex, minimum = 4.5) {
  if (preferred && contrast(background, preferred) >= minimum) return preferred;
  return contrast(background, '#000000') >= contrast(background, '#FFFFFF') ? '#000000' : '#FFFFFF';
}

function mix(base: Hex, tint: Hex, fraction: number) {
  const target = channels(tint);
  return '#' + channels(base).map((channel, i) =>
    Math.round(channel + (target[i] - channel) * fraction).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function towardContrast(value: Hex, background: Hex, target: Hex, minimum: number) {
  if (contrast(value, background) >= minimum) return value;
  for (let step = 1; step < 100; step++) {
    const candidate = mix(value, target, step / 100);
    if (contrast(candidate, background) >= minimum) return candidate;
  }
  return target;
}

function fonts(source: ThemeSource) {
  const names = source.fonts.filter((name) => /^[\p{L}\p{N}\s_-]+$/u.test(name));
  const mono = /mono|courier|menlo|monaco|consolas|source code/i;
  const isGeneric = (name: string) => /^(ui-(?:monospace|sans-serif|serif|rounded)|sans-serif|serif|monospace|system-ui|-apple-system)$/i.test(name);
  const stack = (families: string[], fallback: string) => [
    ...families.map((name) => isGeneric(name) ? name : JSON.stringify(name)), fallback,
  ].join(', ');
  const monoFamilies = names.filter((name) => mono.test(name));
  const proportional = names.filter((name) => !mono.test(name));
  const text = proportional.length ? proportional : monoFamilies;
  const serif = /copernicus|editorial|domaine|georgia|times|serif|breve|lander/i;
  const display = text[0];
  const body = display && serif.test(display) ? text.slice(1).filter((name) => !serif.test(name)) : text;
  const code = '"JetBrains Mono Variable", ui-monospace, monospace';
  const sans = proportional.length ? '"Inter Variable", system-ui, sans-serif' : code;
  return {
    'font-body': stack(body, sans),
    'font-heading': stack(display && serif.test(display) ? [display] : text, display && serif.test(display) ? 'Georgia, serif' : sans),
    'font-code': stack(monoFamilies, code),
    radius: /^\d+(?:\.\d+)?(?:px|rem|em|%)$/.test(source.radius) ? source.radius : '8px',
  };
}

export function themeTokens(source: ThemeSource) {
  const { colors } = source;
  const get = (...keys: string[]) => keys.map((key) => hex(colors[key])).find(Boolean);
  const background = hex(source.canvas) ?? '#FFFFFF';
  const brandInk = hex(source.ink);
  const primary = hex(source.primary) ?? '#171717';
  const accent = hex(source.accent) ?? primary;
  const mode = luminance(background) < .18 ? 'dark' : 'light';
  const typography = fonts(source);

  function palette(dark: boolean) {
    const native = dark === (mode === 'dark');
    const namedCanvas = dark
      ? get('canvas-dark', 'canvas-night', 'surface-canvas-dark', 'dark-canvas', 'surface-dark', 'surface-black')
      : get('canvas-light', 'inverse-canvas', 'light-canvas', 'surface-canvas-light', 'surface-light');
    const canvas = native ? background : namedCanvas ?? mix(dark ? '#111113' : '#FFFFFF', background, .06);
    const preferredInk = native ? brandInk : dark ? get('on-dark', 'body-on-dark') : get('inverse-ink', 'ink-on-light');
    const foreground = readableOn(canvas, preferredInk);
    const matchingSurface = (value?: Hex) => value && (luminance(value) >= .18) !== dark && contrast(value, canvas) <= 2.5;
    const nativeCard = get('surface-card', 'surface', 'surface-1', 'canvas-soft', 'surface-soft', 'surface-pearl', 'canvas-parchment');
    const otherCard = dark
      ? get('surface-dark-elevated', 'surface-night-soft', 'canvas-night-soft', 'surface-tile-1')
      : get('inverse-surface-1', 'light-surface', 'surface-soft-light');
    const candidate = native ? nativeCard : otherCard;
    const card = matchingSurface(candidate) ? candidate! : mix(canvas, foreground, dark ? .07 : .04);
    const subtle = native ? get('surface-soft', 'surface-2', 'canvas-soft', 'surface-strong') : undefined;
    const muted = matchingSurface(subtle) ? subtle! : mix(canvas, foreground, dark ? .1 : .07);
    const primaryFill = !native && dark ? get('primary-on-dark') ?? primary : primary;
    const primaryInk = readableOn(primaryFill, get('on-primary'));
    const softInk = (surface: Hex) => {
      const fallback = readableOn(surface, foreground);
      const preferred = native
        ? get('muted', 'ink-muted', 'ink-mute', 'ink-secondary', 'body', 'mute', 'charcoal', 'muted-text')
        : dark ? get('on-dark-soft', 'on-dark-muted') : undefined;
      return towardContrast(preferred ?? mix(surface, fallback, .65), surface, fallback, 4.5);
    };
    const cardForeground = readableOn(card, foreground);
    const accentSurface = mix(card, accent, dark ? .2 : .12);
    const accentForeground = readableOn(accentSurface, cardForeground);
    const border = (native ? get('hairline', 'hairline-light', 'border', 'card-border', 'border-gray') : undefined)
      ?? mix(card, cardForeground, .17);
    const input = towardContrast((native ? get('hairline-input', 'hairline-strong') : undefined) ?? border, card, cardForeground, 3);
    const ring = towardContrast(primaryFill, card, cardForeground, 3);
    const destructive = get('error', 'semantic-error', 'destructive', 'red') ?? (dark ? '#FB7185' : '#C52239');
    const chart = (value: Hex) => towardContrast(value, card, cardForeground, 3);
    return {
      background: canvas, foreground, card, 'card-foreground': cardForeground,
      popover: card, 'popover-foreground': cardForeground, primary: primaryFill, 'primary-foreground': primaryInk,
      secondary: muted, 'secondary-foreground': readableOn(muted, foreground),
      muted, 'muted-foreground': softInk(muted), 'background-muted-foreground': softInk(canvas), 'card-muted-foreground': softInk(card),
      accent: accentSurface, 'accent-foreground': accentForeground,
      destructive, 'destructive-foreground': readableOn(destructive),
      border, input, ring, 'brand-primary': primary, 'brand-accent': accent,
      'chart-1': chart(primaryFill), 'chart-2': chart(accent),
      'chart-3': chart(get('semantic-success', 'success') ?? mix(primaryFill, accent, .5)),
      'chart-4': chart(get('semantic-warning', 'warning') ?? mix(accent, cardForeground, .4)),
      'chart-5': chart(get('semantic-error', 'error') ?? mix(primaryFill, cardForeground, .4)),
      sidebar: card, 'sidebar-foreground': cardForeground,
      'sidebar-primary': primaryFill, 'sidebar-primary-foreground': primaryInk,
      'sidebar-accent': accentSurface, 'sidebar-accent-foreground': accentForeground,
      'sidebar-border': border, 'sidebar-ring': ring,
    };
  }

  return { mode, light: { ...palette(false), ...typography }, dark: { ...palette(true), ...typography } } as const;
}

export function themeDeclarations(tokens: Record<string, string>, indent = '') {
  return Object.entries(tokens).map(([key, value]) => `${indent}--${key}: ${value};`).join('\n');
}

export function themeArtifacts(source: ThemeSource) {
  const { mode, light, dark } = themeTokens(source);
  const sourceUrl = `${SITE_URL}/design-md/${source.slug}/DESIGN.md`;
  const note = `/* ${source.name} · ${sourceUrl}\n * Reference canvas: ${mode}. Alternate surfaces and contrast adjustments are derived.\n * Reference license: ${SITE_URL}/design-md-license.txt\n * Load licensed brand fonts separately. */\n`;
  const block = (selector: string, values: Record<string, string>) => `${selector} {\n${themeDeclarations(values, '  ')}\n}\n`;
  const darkColors = Object.fromEntries(Object.entries(dark).filter(([key, value]) => value !== light[key as keyof typeof light]));
  const shadcn = note + block(':root', light) + '\n' + block('.dark, [data-theme="dark"]', darkColors);
  const utility = Object.keys(light).flatMap((key) => {
    if (key === 'radius') return ['  --radius-sm: calc(var(--radius) * .6);', '  --radius-md: calc(var(--radius) * .8);', '  --radius-lg: var(--radius);', '  --radius-xl: calc(var(--radius) * 1.4);'];
    if (key.startsWith('font-')) {
      const fontSlots: Record<string, string> = { 'font-body': 'sans', 'font-heading': 'display', 'font-code': 'mono' };
      const slot = fontSlots[key];
      return [`  --font-${slot}: var(--${key});`];
    }
    return [`  --color-${key}: var(--${key});`];
  });
  const tailwind = `@import "tailwindcss";\n\n${shadcn}\n@theme inline {\n${utility.join('\n')}\n}\n`;
  const original = Object.fromEntries(Object.entries(source.colors).flatMap(([key, value]) => {
    const color = hex(value);
    return /^[a-z][a-z\d-]*$/i.test(key) && color ? [[`source-${key}`, color]] : [];
  }));
  const cssVars = shadcn + '\n/* Extracted palette values */\n' + block(':root', original);
  return { referenceMode: mode, sourceUrl, formats: { 'tailwind-v4': tailwind, shadcn, 'css-vars': cssVars } };
}

export function themePrompt(source: ThemeSource, mode: 'light' | 'dark', language = 'en') {
  const sourceUrl = `${SITE_URL}/design-md/${source.slug}/DESIGN.md`;
  if (language === 'zh') {
    return [
      `请使用 ${source.name} 的 DESIGN.md 作为参考，实现我的产品界面。`,
      `动手前先阅读完整规范：${sourceUrl}`,
      `使用导出的语义化 CSS 变量或 Tailwind v4 globals.css。参考规范使用${mode === 'dark' ? '深色' : '浅色'}画布。分别检查浅色和深色外观。`,
      '将参考规范的排版、层级、间距、圆角与组件状态应用到现有产品。保留产品内容、品牌与已有行为。使用有授权的字体或提供的备用字体。',
      '检查响应式布局、键盘焦点、普通文字至少 4.5:1 的对比度，以及减少动态效果的设置。列出修改过的文件并验证主要交互。',
    ].join('\n\n') + '\n';
  }
  return [
    `Implement my interface using the ${source.name} DESIGN.md reference.`,
    `Read the full specification first: ${sourceUrl}`,
    `Use the exported semantic CSS variables or Tailwind v4 globals.css. The reference canvas is ${mode}. Verify light and dark modes independently.`,
    'Apply typography, hierarchy, spacing, radii, and component states to the existing product. Keep its content, branding, and behavior intact. Use licensed fonts or the provided fallbacks.',
    'Check responsive layout, keyboard focus, normal-text contrast of at least 4.5:1, and reduced motion. List changed files and verify the primary interaction.',
  ].join('\n\n') + '\n';
}


export function exportTheme(source: ThemeSource, format: ThemeFormat = 'all') {
  const { referenceMode, sourceUrl, formats } = themeArtifacts(source);
  return { slug: source.slug, name: source.name, format, referenceMode, sourceUrl,
    ...(format === 'all' ? { ...formats, prompt: themePrompt(source, referenceMode) } : { [format]: formats[format] }) };
}
