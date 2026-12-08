export type MarkupTag = { tag: string; name: string; index: number; closing: boolean };

// Preserve JSX expressions while finding the end of a tag. Overloaded > in an
// event handler and < inside a quoted attribute are not markup delimiters.
export function* markupTags(source: string): Generator<MarkupTag> {
  const opening = /<(\/?)([a-z][\w-]*)\b/gi;
  for (let match = opening.exec(source); match; match = opening.exec(source)) {
    const [, slash, name] = match;
    const index = match.index;
    let cursor = opening.lastIndex;
    let quote = '';
    let braces = 0;
    for (; cursor < source.length; cursor++) {
      const char = source[cursor];
      if (quote) {
        if (char === '\\' && braces) cursor++;
        else if (char === quote) quote = '';
      } else if (char === '"' || char === "'" || char === '\x60') quote = char;
      else if (char === '{') braces++;
      else if (braces && char === '}') braces--;
      else if (!braces && (char === '<' || char === '>')) break;
    }
    if (source[cursor] !== '>') continue;
    opening.lastIndex = cursor + 1;
    yield { tag: source.slice(index, cursor + 1), name, index, closing: Boolean(slash) };
    if (!slash && /^(?:style|script|textarea)$/i.test(name)) {
      const close = new RegExp('</' + name + '\\s*>', 'ig');
      close.lastIndex = cursor + 1;
      const end = close.exec(source);
      if (end) opening.lastIndex = end.index;
    }
  }
}
