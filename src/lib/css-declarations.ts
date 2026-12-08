export type Declaration = { property: string; value: string; index: number; valueIndex: number; scope: readonly string[] };

// A declaration scanner for snippets. Ignore delimiters in strings, comments,
// function arguments, and attribute selectors while keeping source offsets.
export function cssDeclarations(css: string, offset = 0): Declaration[] {
  const found: Declaration[] = [];
  const scope: string[] = [];
  let start = 0;
  let depth = 0;
  let quote = '';
  const comment = (value: string) => value.replace(/\/\*[\s\S]*?\*\//g, (part) => ' '.repeat(part.length));
  const save = (end: number) => {
    const entry = comment(css.slice(start, end));
    const match = /^(\s*)(--[\w-]+|[a-z][\w-]*|-webkit-[\w-]+)(\s*:\s*)([\s\S]*?)(?:\s*!important)?\s*$/i.exec(entry);
    if (match?.[4]) {
      const index = offset + start + match[1].length;
      found.push({ property: match[2].startsWith('--') ? match[2] : match[2].toLowerCase(),
        value: match[4], index, valueIndex: index + match[2].length + match[3].length, scope: [...scope] });
    }
  };
  for (let i = 0; i < css.length; i++) {
    const char = css[i];
    if (char === '\\') { i++; continue; }
    if (quote) {
      if (char === quote) quote = '';
      continue;
    }
    if (char === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      if (end === -1) break;
      i = end + 1;
      continue;
    }
    if (char === '"' || char === "'") { quote = char; continue; }
    if (char === '(' || char === '[') depth++;
    if (char === ')' || char === ']') depth = Math.max(0, depth - 1);
    if (depth || !'{};'.includes(char)) continue;
    if (char === '{') scope.push(comment(css.slice(start, i)).trim());
    else {
      save(i);
      if (char === '}') scope.pop();
    }
    start = i + 1;
  }
  save(css.length);
  return found;
}
