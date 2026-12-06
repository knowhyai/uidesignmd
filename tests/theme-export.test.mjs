import { readFile } from 'node:fs/promises';
import { describe, expect, test } from 'vitest';
import brands from '../src/data/design-md/index.json';
import { contrast, exportTheme, themeTokens } from '../src/lib/theme-export.ts';

const pairings = [
  ['foreground', 'background', 4.5],
  ['background-muted-foreground', 'background', 4.5],
  ['card-foreground', 'card', 4.5],
  ['card-muted-foreground', 'card', 4.5],
  ['muted-foreground', 'muted', 4.5],
  ['primary-foreground', 'primary', 4.5],
  ['secondary-foreground', 'secondary', 4.5],
  ['accent-foreground', 'accent', 4.5],
  ['popover-foreground', 'popover', 4.5],
  ['destructive-foreground', 'destructive', 4.5],
  ['sidebar-foreground', 'sidebar', 4.5],
  ['sidebar-primary-foreground', 'sidebar-primary', 4.5],
  ['sidebar-accent-foreground', 'sidebar-accent', 4.5],
  ['input', 'card', 3],
  ['ring', 'card', 3],
  ...[1, 2, 3, 4, 5].map((index) => [`chart-${index}`, 'card', 3]),
];

describe('Contrast and deterministic exports for all 84 DESIGN.md references', () => {
  test.each(brands)('$name keeps extracted identity and produces safe light and dark pairings', async (brand) => {
    const theme = themeTokens(brand);
    const reference = theme[theme.mode];
    expect(reference.background).toBe(brand.canvas);
    expect(reference.primary).toBe(brand.primary);
    expect(reference['brand-accent']).toBe(brand.accent);
    expect(reference.radius).toBe(brand.radius);
    expect(reference['font-heading']).toContain(brand.fonts[0]);
    for (const mode of ['light', 'dark']) {
      for (const [foreground, background, minimum] of pairings) {
        expect(contrast(theme[mode][foreground], theme[mode][background]), `${brand.slug} ${mode} ${foreground}/${background}`).toBeGreaterThanOrEqual(minimum);
      }
    }

    const result = exportTheme(brand);
    expect(result).toEqual(exportTheme(brand, 'all'));
    expect(result['css-vars']).toMatch(/--source-[a-z]/);
    expect(result['tailwind-v4']).toContain('@import "tailwindcss";');
    expect(result['tailwind-v4']).toContain('@theme inline {\n  --color-background: var(--background);');
    expect(result['tailwind-v4']).toContain('--font-display: var(--font-heading);');
    expect(result.shadcn).toContain('.dark, [data-theme="dark"]');
    expect(result.shadcn).toContain(`--radius: ${brand.radius};`);
    expect(result.prompt).toContain(result.sourceUrl);
    for (const [file, output] of [['globals.css', result['tailwind-v4']], ['shadcn.css', result.shadcn], ['prompt.txt', result.prompt]]) {
      expect(await readFile(`dist/design-md/${brand.slug}/${file}`, 'utf8')).toBe(output);
    }
    expect(await readFile(`dist/zh/design-md/${brand.slug}/prompt.txt`, 'utf8')).toMatch(/分别检查浅色和深色/);
  });
});
