export const deliveryRules = {
  'redundant-image-caption': ['P2', 'anti-slop', 'The figure repeats its image description or adds several caption blocks.', 'Keep one caption when it adds context, attribution, or evidence.'],
  'placeholder-details': ['P1', 'anti-slop', 'The snippet includes familiar placeholder copy or example contact details.', 'Replace the placeholder with verified content or omit the unpublished detail.'],
  'hero-focus': ['P2', 'layout', 'The marked hero has no clear headline or declares competing main focuses.', 'Give the first screen one descriptive headline and one visually primary action when the page has an action.'],
  'webgl-context-budget': ['P1', 'motion', 'The source has more than four WebGL context creation sites. Actual concurrency needs a browser check.', 'Share renderers, create contexts only when needed, and measure peak live contexts in the browser.'],
  'shader-static-fallback': ['P2', 'motion', 'WebGL or shader code is present with no detectable mobile or static fallback marker.', 'Provide a static surface on touch and reduced motion, and verify the fallback with hardware acceleration unavailable.'],
} as const;

type Mark = (rule: keyof typeof deliveryRules, index: number) => void;
const mask = (value: string) => value.replace(/[^\r\n]/g, ' ');
const captionText = (value: string) => value.replace(/<[^>]*>/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
const quote = (tag: string, name: string) => new RegExp('\\s' + name + '\\s*=\\s*(["\'])(.*?)\\1', 'i').exec(tag)?.[2] ?? '';

export function auditDelivery(source: string, markup: boolean, mark: Mark) {
  const renderCode = markup ? source.replace(/<(style|pre|code|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, mask) : source;
  const contexts = [...renderCode.matchAll(/\b(?:getContext\s*\(\s*["'](?:webgl2?|experimental-webgl)["']|new\s+(?:THREE\.)?WebGLRenderer\s*\()/gi)];
  if (contexts.length > 4) mark('webgl-context-budget', contexts[4].index);
  const shader = contexts[0] ?? /\b(?:new\s+(?:THREE\.)?ShaderMaterial|createShader\s*\(|gl_FragColor\s*=)/.exec(renderCode);
  if (shader && !/\b(?:data-(?:static-fallback|webgl-fallback)|(?:any-)?pointer\s*:\s*coarse|(?:any-)?hover\s*:\s*none|prefers-reduced-motion\s*:\s*no-preference)\b/i.test(source)) {
    mark('shader-static-fallback', shader.index);
  }
  if (!markup) return;

  const content = source.replace(/<(head|style|script|pre|code|textarea|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, mask);
  const placeholder = /\blorem\s+ipsum\b|\b123\s+main\s+(?:st(?:reet)?\.?)(?!\w)|\b(?:example|sample)\s+phone\b|(?<!\d)(?:\+?1[- .]?)?\(?\d{3}\)?[- .]?555[- .]?01\d{2}(?!\d)|(?<!\d)123[- .]456[- .]7890(?!\d)/gi;
  for (const text of content.matchAll(/>([^<>{}]+)</g)) {
    for (const hit of text[1].matchAll(placeholder)) mark('placeholder-details', text.index + 1 + hit.index);
  }
  for (const link of content.matchAll(/\bhref\s*=\s*["']tel:([^"']*)/gi)) {
    if ([...link[1].matchAll(placeholder)].length) mark('placeholder-details', link.index);
  }

  for (const figure of content.matchAll(/<figure\b[^>]*>([\s\S]*?)<\/figure\s*>/gi)) {
    const image = /<img\b[^>]*>/i.exec(figure[1]);
    if (!image) continue;
    const captions = [...figure[1].slice(image.index + image[0].length).matchAll(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption\s*>/gi)];
    const alt = captionText(quote(image[0], 'alt'));
    if (captions.length > 1 || alt && captions.some((caption) => alt === captionText(caption[1]))) {
      mark('redundant-image-caption', figure.index + figure[0].indexOf(figure[1]) + image.index + image[0].length + captions[0].index);
    }
  }

  const containers = new Map<string, { index: number; end: number; hero: boolean }[]>();
  for (const { name: rawName, tag, index, closing } of markupTags(content)) {
    const name = rawName.toLowerCase();
    if (!/^(?:header|section|div|main)$/.test(name)) continue;
    const stack = containers.get(name) ?? [];
    if (!closing && !/\/\s*>$/.test(tag)) {
      const classes = quote(tag, 'class(?:Name)?').split(/\s+/);
      const hero = /\sdata-hero(?:\s|=|>)/i.test(tag) || quote(tag, 'id') === 'hero' || classes.includes('hero');
      stack.push({ index, end: index + tag.length, hero });
      containers.set(name, stack);
      continue;
    }
    const section = closing && stack.pop();
    if (!section || !section.hero) continue;
    const body = content.slice(section.end, index);
    const headings = [...body.matchAll(/<h[12]\b(?:(?!>)[\s\S])*?>([\s\S]*?)<\/h[12]\s*>/gi)]
      .filter((heading) => /[\p{L}\p{N}{}]/u.test(heading[1].replace(/<[^>]*>/g, '')));
    const primaryActions = [...body.matchAll(/<(?:button|a)\b[^>]*>/gi)].filter(([action]) =>
      /\sdata-primary(?:\s|=|>)/i.test(action) || quote(action, 'class(?:Name)?').split(/\s+/).some((name) => /^(?:primary|(?:btn|button|cta)-primary)$/.test(name)));
    if (headings.length !== 1 || primaryActions.length > 1) mark('hero-focus', section.index);
  }
}
import { markupTags } from './ui-markup.ts';
