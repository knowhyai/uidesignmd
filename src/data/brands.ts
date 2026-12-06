import index from './design-md/index.json';
import { readableOn } from '../lib/theme-export';

export type Brand = (typeof index)[number];
export const brands = index;
export const brandCategories = ['Developer & AI', 'Editorial & Docs', 'Consumer & Creative', 'Finance & Data', 'Hardware & Auto'];
export const brandSource = 'https://github.com/VoltAgent/awesome-design-md';
export const brandRevision = '2f5d1079d7401716c2fc6f49a7fa4e0974c28e61';
const files = import.meta.glob<string>('./design-md/*.md', { query: '?raw', import: 'default', eager: true });
export { default as mitNotice } from './design-md/MIT.txt?raw';

export function brandMarkdown(slug: string) {
  const text = files[`./design-md/${slug}.md`];
  if (!text) throw new Error(`No DESIGN.md source for ${slug}`);
  return text;
}

export function specimenStyles(brand: Brand) {
  const parsedRadius = brand.radius.match(/^\d+(?:\.\d+)?(?:px|rem|em|%)$/)?.[0] ?? '8px';
  const ink = readableOn(brand.canvas, brand.ink);
  return `--spec-primary:${brand.primary};--spec-canvas:${brand.canvas};--spec-accent:${brand.accent};--spec-ink:${ink};--spec-on-primary:${readableOn(brand.primary)};--spec-radius:${parsedRadius}`;
}
