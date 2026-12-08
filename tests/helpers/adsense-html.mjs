import { createHash } from 'node:crypto';
import { parse } from 'parse5';

export const sha256 = (content) => createHash('sha256').update(content).digest('hex');
export const attr = (node, name) => node.attrs?.find((item) => item.name === name)?.value;

export function* walk(node) {
  yield node;
  for (const child of node.childNodes ?? []) yield* walk(child);
}

function* readableText(node) {
  if (['script', 'style', 'svg', 'template'].includes(node.tagName) ||
      attr(node, 'hidden') !== undefined || attr(node, 'aria-hidden') === 'true') return;
  if (node.nodeName === '#text') yield node.value;
  for (const child of node.childNodes ?? []) {
    if (node.tagName === 'details' && attr(node, 'open') === undefined && child.tagName !== 'summary') continue;
    yield* readableText(child);
  }
}

export function inspect(html) {
  const nodes = [...walk(parse(html))];
  const main = nodes.find((node) => node.tagName === 'main');
  const article = nodes.find((node) => node.tagName === 'article');
  const descriptor = nodes.find((node) => node.tagName === 'meta' && attr(node, 'name') === 'description');
  const tdh = [
    nodes.find((node) => node.tagName === 'title').childNodes[0].value,
    attr(descriptor, 'content'),
    [...readableText(nodes.find((node) => node.tagName === 'h1'))].join(''),
  ];
  return { main, article, tdh };
}

const segmenters = Object.fromEntries(['en', 'zh'].map((language) => [language, new Intl.Segmenter(language, { granularity: 'word' })]));

export function countWords(node, language) {
  const text = [...readableText(node)].join(' ');
  return [...segmenters[language].segment(text)].filter(({ isWordLike }) => isWordLike).length;
}

export function originalBodyHash(node, addedSection) {
  function snapshot(element) {
    // Asset chunk names can change when unrelated features change their imports.
    if (['script', 'style'].includes(element.tagName)) return [];
    if (addedSection && element.tagName === 'section' && attr(element, 'aria-labelledby') === addedSection) return [];
    if (element.nodeName === '#text') {
      const value = element.parentNode?.tagName === 'pre' ? element.value : element.value.trim();
      return value ? [value] : [];
    }
    return [[element.nodeName, element.attrs, element.childNodes?.flatMap(snapshot)]];
  }
  return sha256(JSON.stringify(snapshot(node)));
}
