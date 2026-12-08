import type { APIRoute } from 'astro';
import { brands, specimenStyles } from '../data/brands';
import { themeDeclarations, themePresets, themeTokens } from '../lib/theme-export';

export const GET: APIRoute = () => {
  const rules = brands.map((brand) => {
    const swatches = brand.palette.map((color, i) => `--spec-swatch-${i + 1}: ${color};`).join(' ');
    return `.brand-preview[data-specimen="${brand.slug}"] { ${specimenStyles(brand)}; ${swatches} }`;
  });
  for (const slug of themePresets) {
    const brand = brands.find((item) => item.slug === slug)!;
    const { mode, [mode]: palette } = themeTokens(brand);
    rules.push(`.home-workspace[data-brand="${slug}"] {\n${themeDeclarations(palette, '  ')}\n}`);
  }
  return new Response(rules.join('\n'), { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
};
