import { readFileSync } from 'node:fs';
import { parseFragment } from 'parse5';
import { parse } from 'yaml';
import { transformWithOxc } from 'vite';
import { expect, test } from 'vitest';
import { auditUiCode } from '../src/lib/ui-code-auditor.ts';
import { checkColorContrast, contrast } from '../src/lib/color-contrast.ts';
import { generateDesignMd, moods } from '../src/lib/custom-design-md.ts';
import { resolveSystem } from '../src/lib/mcp-data.ts';
import { generateSectionLayout, sections, sectionStacks } from '../src/lib/section-generator.ts';
import { themeTokens } from '../src/lib/theme-export.ts';

test('audits multiline JSX for contextual craft, accessibility, layout, and motion defects', () => {
  const result = auditUiCode([
    '<div className="bg-linear-to-r from-purple-500 via-fuchsia-500 to-pink-400">',
    '  <div className="absolute blur-3xl opacity-50 bg-linear-to-r" />',
    '  <h1 className="bg-clip-text text-transparent from-blue-400 to-red-400">Unlock the power of workflows</h1>',
    '  <button className="animate-bounce outline-none focus-visible:ring-0">🚀</button>',
    '  <span className="text-xs uppercase tracking-[0.22em]">Beta</span>',
    '  <img className="w-[640px]" src="dashboard.webp" />',
    '  <div className="z-[999]"></div>',
    '  <div style={{ width: 1 }} />',
    '  <div style={{ width: 2 }} />',
    '  <div style={{ width: 3 }} />',
    '</div>',
  ].join('\n'), 'react-tailwind');
  expect(result.score).toBeLessThan(45);
  expect(result.findings.map(({ ruleId }) => ruleId)).toEqual(expect.arrayContaining([
    'generic-gradient', 'blurred-glow', 'gradient-text', 'placeholder-copy', 'decorative-animation',
    'emoji-icon', 'focus-visible', 'unnamed-button', 'reduced-motion', 'micro-label', 'fixed-width',
    'missing-alt', 'stacking-order', 'inline-styles',
  ]));
  expect(result.findings.find(({ ruleId }) => ruleId === 'missing-alt')).toMatchObject({
    line: 6, severity: 'high', snippet: expect.stringContaining('<img'), why: expect.any(String), fix: expect.any(String),
  });
  expect(result.countsBySeverity.high).toBeGreaterThanOrEqual(4);
  expect(result.quickPatchPrompt).toContain('Keep the native outline');
});

test('audits standalone CSS and honors reduced motion and responsive max-width', () => {
  const result = auditUiCode(`@keyframes fade { to { opacity: 1; } }
.glow { width: 600px; filter: blur(48px); background: linear-gradient(90deg, #a855f7, #ec4899); }
.caption { text-transform: uppercase; letter-spacing: .21em; z-index: 1000; }
.safe { width: 700px; max-width: 100%; }
button:focus-visible { outline: none; }
a:focus-visible { outline: 2px solid currentColor; }
@media (prefers-reduced-motion: reduce) { .glow { animation: none; } }`);
  expect(result.findings.map(({ ruleId, line }) => [ruleId, line])).toEqual([
    ['blurred-glow', 2], ['fixed-width', 2], ['generic-gradient', 2],
    ['micro-label', 3], ['stacking-order', 3], ['focus-visible', 5],
  ]);
});

test('scores clean, named and focusable controls high and ignores comments', () => {
  const result = auditUiCode(`<!-- <img src="bad"> Supercharge -->
<section>
  <h2>Recent releases</h2>
  <a href="/releases" class="focus-visible:outline-2">Browse releases</a>
  <button class="focus-visible:ring-2 outline-none" aria-label="Delete draft"><svg aria-hidden="true"></svg></button>
  <img src="preview.svg" width="640" height="360" alt="" class="w-[640px] max-w-full" />
  <div class="loading motion-safe:animate-pulse" aria-busy="true"></div>
</section>`);
  expect(result).toMatchObject({ score: 100, countsBySeverity: { high: 0, medium: 0, low: 0 }, findings: [] });
});

test.each([
  ['#000', '#fff', 21],
  ['#abc', '#aabbcc', 1],
  ['rgb(255, 0, 0)', '#fff', 3.9984767707539985],
  ['rgb(100% 0% 0%)', '#fff', 3.9984767707539985],
  ['rgb(127.5 127.5 127.5)', 'rgb(255 255 255)', 3.976653024912438],
])('calculates WCAG contrast for %s on %s', (foreground, background, ratio) => {
  expect(checkColorContrast({ foreground, background }).ratio).toBeCloseTo(ratio, 12);
});

test('returns the nearest rounded neutral fix and reports an unreachable AAA target', () => {
  expect(checkColorContrast({ foreground: '#777', background: '#fff', largeText: true })).toMatchObject({
    passes: { aa: true, aaNormal: false, aaLarge: true, aaaNormal: false },
    fixes: { aa: null, aaNormal: { hex: '#767676' }, aaaNormal: { hex: '#595959' } },
  });
  expect(checkColorContrast({ foreground: '#777', background: '#777' }).fixes.aaaNormal).toBeNull();
});

test.each([
  ['#FF00B8', '#FFF'], ['#2563EB', '#2A56CD'], ['#006040', '#010302'],
  ['#21BA76', '#FFFF00'], ['#42FDB1', '#EEE'], ['rgb(10% 60% 20%)', '#A46771'],
])('returns real compliant hex fixes for %s on %s', (foreground, background) => {
  const output = checkColorContrast({ foreground, background });
  for (const [key, minimum] of [['aaNormal', 4.5], ['aaaNormal', 7]]) {
    const fix = output.fixes[key];
    if (fix) {
      expect(fix.hex).toMatch(/^#[\dA-F]{6}$/);
      expect(fix.ratio).toBe(contrast(fix.hex, background));
      expect(fix.ratio).toBeGreaterThanOrEqual(minimum);
    } else {
      expect(output.ratio >= minimum || Math.max(contrast('#fff', background), contrast('#000', background)) < minimum).toBe(true);
    }
  }
});

test('pairs foreground, primary, muted, and borders within each CSS theme', () => {
  const result = checkColorContrast({
    css: `:root { --background: #fff; --foreground: #888; --primary: #2563eb; --primary-foreground: #fff;
      --muted: #eee; --muted-foreground: #555; --border: #dedede; }
      .dark { --background: #111; --foreground: #fff; --border: #aaa; }`,
  });
  expect(result.pairs.map(({ selector, foregroundToken }) => [selector, foregroundToken])).toEqual([
    [':root', '--foreground'], [':root', '--primary-foreground'], [':root', '--muted-foreground'], [':root', '--border'],
    ['.dark', '--foreground'], ['.dark', '--border'],
  ]);
  expect(result.pairs[0].fixes.aa.hex).toBe('#767676');
  expect(result.pairs[4].passes.aaaNormal).toBe(true);
});

test('keeps conditional palette overrides separate from their base tokens', () => {
  const { pairs } = checkColorContrast({
    css: `:root { --background: #fff; --foreground: #111; }
    @media (prefers-color-scheme: dark) {
      :root { --background: #111; --foreground: #fff !important; }
    }`,
  });
  expect(pairs).toMatchObject([
    { selector: ':root', foreground: '#111111', background: '#FFFFFF' },
    { selector: '@media (prefers-color-scheme: dark) / :root', foreground: '#FFFFFF', background: '#111111' },
  ]);
});

const systems = JSON.parse(readFileSync('dist/api/design-systems.json', 'utf8'));
const brands = [['linear', 'linear.app'], ['Stripe', 'stripe'], ['claude', 'claude']];
test.each(sections.flatMap((section) => sectionStacks.map((stack) => [section, stack])))(
  'generates the %s section for %s with verified source tokens in every appearance',
  async (section, stack) => {
    for (const [alias, slug] of brands) {
      const source = resolveSystem(systems, alias);
      for (const appearance of ['original', 'light', 'dark']) {
        const result = generateSectionLayout(source, section, stack, appearance);
        const themes = themeTokens(source);
        expect(result).toMatchObject({ section, designSystem: { slug }, stack, appearance });
        expect(result.resolvedAppearance).toBe(appearance === 'original' ? themes.mode : appearance);
        expect(result.tokensUsed).toEqual(Object.fromEntries(
          Object.keys(result.tokensUsed).map((key) => [key, themes[result.resolvedAppearance][key]]),
        ));
        const t = result.tokensUsed;
        expect(contrast(t.foreground, t.background)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(t['primary-foreground'], t.primary)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(t['card-foreground'], t.card)).toBeGreaterThanOrEqual(4.5);
        expect(result.code.length).toBeGreaterThan(2000);
        expect(result.code.length).toBeLessThan(6100);
        expect(result.code).toMatch(/<section [^>]*aria-label=/);
        expect(result.code).toContain(':focus-visible');
        expect(result.code).toContain('prefers-reduced-motion');
        if (stack === 'tailwind-react') {
          expect((await transformWithOxc(result.code, 'Section.jsx')).code).toContain('export default');
        } else {
          expect(parseFragment(result.code).childNodes.filter(({ nodeName }) => nodeName !== '#text')
            .map(({ nodeName }) => nodeName)).toEqual(['style', 'section']);
        }
      }
    }
  },
);

test.each(moods.flatMap((mood) => ['light', 'dark'].map((surface) => [mood, surface])))(
  'creates a valid and contrast-verified %s %s DESIGN.md and CSS',
  (mood, surface) => {
    const primaryColor = surface === 'light' ? '#fff' : '#151618';
    const output = generateDesignMd({ brandName: 'Studio: 中文 [One]', primaryColor, mood, surface, fontStyle: 'serif' });
    expect(parse(output.markdown.split('---\n')[1])).toMatchObject({
      name: output.brandName, mood, surface, colors: { primary: output.tokens.primary },
      typography: { heading: 'Georgia, serif' }, spacing: { xs: '4px' }, radius: output.tokens.radius,
    });
    expect(output.markdown).toMatch(/## Typography[\s\S]*## Spacing and shape[\s\S]*## Do[\s\S]*## Don't/);
    expect(output.shadcn).toContain(':root {');
    expect(output.tailwindV4).toContain('@theme inline {');
    expect(output.tailwindV4).toContain(output.shadcn);
    for (const [name, value] of Object.entries(output.tokens)) expect(output.shadcn).toContain(`--${name}: ${value};`);
    for (const { foreground, background, ratio } of output.contrastChecks) {
      expect(ratio).toBe(contrast(output.tokens[foreground], output.tokens[background]));
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
  },
);
