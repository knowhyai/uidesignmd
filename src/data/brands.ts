import index from './design-md/index.json';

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

function luminance(hex: string) {
  let digits = hex.slice(1);
  if (digits.length === 3) digits = [...digits].map((digit) => digit + digit).join('');
  const [r, g, b] = [0, 2, 4].map((offset) => {
    const channel = Number.parseInt(digits.slice(offset, offset + 2), 16) / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}

function readableOn(background: string, preferred?: string) {
  const light = luminance(background);
  if (preferred) {
    const ink = luminance(preferred);
    if ((Math.max(light, ink) + .05) / (Math.min(light, ink) + .05) >= 4.5) return preferred;
  }
  return light > .179 ? '#000000' : '#FFFFFF';
}
