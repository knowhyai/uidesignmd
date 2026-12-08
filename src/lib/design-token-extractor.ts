import { cssDeclarations } from './css-declarations.ts';
import { editDistance } from './mcp-data.ts';

export type ReferenceTokens = { colors?: string[]; radii?: string[]; fonts?: string[] };
type Group = 'colors' | 'fontFamilies' | 'fontSizes' | 'radii' | 'spacing' | 'shadows' | 'zIndex';
type Token = { value: string; count: number; variables: string[] };
const groups: Group[] = ['colors', 'fontFamilies', 'fontSizes', 'radii', 'spacing', 'shadows', 'zIndex'];
const titles = ['Colors', 'Font families', 'Font sizes', 'Corner radii', 'Spacing scale', 'Shadows', 'Stacking layers'];
const generic = /^(?:serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-serif|ui-sans-serif|ui-monospace|ui-rounded|emoji|math|fangsong)$/i;
const dimension = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+))(px|rem|em|ch|lh|vw|vh|vi|vb|%)?$/i;
const global = /^(?:inherit|initial|revert(?:-layer)?|unset)$/i;
const colorSyntax = /#[\da-f]{3,8}\b|(?:rgba?|hsla?)\([^()]+\)/gi;

function colorChannels(color: string): number[] | undefined {
  if (/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(color)) {
    const digits = color.slice(1);
    const bytes = digits.length <= 4 ? [...digits].map((part) => part + part) : digits.match(/../g)!;
    const [red, green, blue, alpha = 255] = bytes.map((byte) => parseInt(byte, 16));
    return [red, green, blue, alpha / 255];
  }
  const fn = /^(rgb|hsl)a?\(([^()]+)\)$/i.exec(color);
  if (!fn) return;
  const parts = fn[2].trim().split(/\s*[,/]\s*|\s+/);
  if (parts.length !== 3 && parts.length !== 4 || parts.some((piece) => !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:%|deg|rad|grad|turn)?$/i.test(piece))) return;
  const [a, b, c, alpha = '1'] = parts;
  const clamp = (n: number, max = 1) => Math.min(max, Math.max(0, n));
  const scale = (value: string, max: number) => clamp(parseFloat(value) / (value.endsWith('%') ? 100 : max));
  const opacity = scale(alpha, 1);
  if (fn[1].toLowerCase() === 'rgb') {
    if ([a, b, c, alpha].some((part) => /[a-z]/i.test(part))) return;
    return [a, b, c].map((part) => scale(part, 255) * 255).concat(opacity);
  }
  if (!b.endsWith('%') || !c.endsWith('%') || a.endsWith('%') || /[a-z]/i.test(alpha)) return;
  const unit = a.match(/[a-z]+$/i)?.[0].toLowerCase();
  const degrees = parseFloat(a) * (unit === 'turn' ? 360 : unit === 'grad' ? .9 : unit === 'rad' ? 180 / Math.PI : 1);
  const hue = (degrees % 360 + 360) % 360 / 30;
  const saturation = scale(b, 1);
  const light = scale(c, 1);
  const amplitude = saturation * Math.min(light, 1 - light);
  const channel = (offset: number) => {
    const phase = (offset + hue) % 12;
    return (light - amplitude * Math.max(-1, Math.min(phase - 3, 9 - phase, 1))) * 255;
  };
  return [channel(0), channel(8), channel(4), opacity];
}

const colorKey = (value: number[]) => value.map((channel, index) => Math.round(channel * (index === 3 ? 255 : 1))).join(',');
const splitFamilies = (value: string) => (value.match(/(?:[^,"']|"[^"]*"|'[^']*')+/g) ?? [])
  .map((name) => name.trim().replace(/^(["'])([\s\S]*)\1$/, '$2'))
  .filter((name) => name && !global.test(name) && !/[();{}]/.test(name));
const lengthParts = (value: string) => value.split(/[\s/]+/).filter((part) => dimension.test(part));

const code = (value: string) => '\x60\x60 ' + value.replace(/[\r\n]+/g, ' ').replaceAll('\x60', '\u02cb').replaceAll('|', '\\|') + ' \x60\x60';
const cleanName = (name: string) => name.replace(/[\u0000-\u001f<>]/g, ' ').replace(/[\\*_[\]#\x60]/g, '\\$&').trim();

export function extractDesignTokens({ css, brandName = 'Design System', referenceTokens }: { css: string; brandName?: string; referenceTokens?: ReferenceTokens }) {
  const inventories = Object.fromEntries(groups.map((group) => [group, new Map<string, Token>()])) as Record<Group, Map<string, Token>>;
  const lineBreaks = [...css.matchAll(/\r\n|\r|\n/g)].map((match) => match.index! + match[0].length);
  const lineAt = (index: number) => {
    let lo = 0;
    let hi = lineBreaks.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (lineBreaks[mid] <= index) lo = mid + 1;
      else hi = mid;
    }
    return lo + 1;
  };
  const drift = {
    colors: new Map<string, { value: string; line: number; count: number; nearestApprovedToken: string | null }>(),
    radii: new Map<string, { value: string; line: number; count: number; nearestApprovedToken: string | null }>(),
    fonts: new Map<string, { value: string; line: number; count: number; nearestApprovedToken: string | null }>(),
  };
  const referenceColors = referenceTokens?.colors?.flatMap((value) => {
    const channels = colorChannels(value.trim());
    return channels ? [{ value, channels, key: colorKey(channels) }] : [];
  });
  const radiusValue = (value: string) => {
    const match = dimension.exec(value.trim());
    const amount = match ? Number(match[1]) : NaN;
    const unit = match?.[2]?.toLowerCase() ?? '';
    return { amount, unit };
  };
  const nearest = <T>(candidates: T[], distance: (candidate: T) => number) => {
    let minimum = Infinity;
    let best: T | undefined;
    for (const candidate of candidates) {
      const delta = distance(candidate);
      if (delta < minimum) { minimum = delta; best = candidate; }
    }
    return best;
  };
  const add = (group: Group, value: string, key: string, variable?: string) => {
    const token = inventories[group].get(key) ?? { value, count: 0, variables: [] };
    token.count++;
    if (variable && !token.variables.includes(variable)) token.variables.push(variable);
    inventories[group].set(key, token);
  };
  const flag = (group: keyof typeof drift, value: string, key: string, index: number, suggestion: string | null) => {
    const previous = drift[group].get(key);
    if (previous) previous.count++;
    else drift[group].set(key, { value, line: lineAt(index), count: 1, nearestApprovedToken: suggestion });
  };
  const variables: Record<string, string[]> = Object.create(null);
  const declarations = cssDeclarations(css);
  const directVariables = new Map<string, Set<string>>();
  for (const { property, value } of declarations) {
    if (!property.startsWith('--')) continue;
    variables[property] = [...new Set([...(variables[property] ?? []), value])];
    const refs = new Set([...value.matchAll(/\bvar\(\s*(--[\w-]+)/g)].map((match) => match[1]));
    if (refs.size) directVariables.set(property, refs);
  }
  const groupFor = (property: string): Group | undefined => {
    const prop = property.toLowerCase();
    if (/^(?:font-family|--font-(?!(?:size|weight|stretch|feature)-))/.test(prop)) return 'fontFamilies';
    if (/^(?:border(?:-[\w-]+)?-radius|--(?:border-)?radi(?:us|i)(?:-|$))/.test(prop)) return 'radii';
    if (/^(?:font-size|--(?:font-size|text)(?:-|$))/.test(prop) && !/--line-height$/.test(prop)) return 'fontSizes';
    if (/^(?:(?:margin|padding)(?:-[\w-]+)?|(?:row-|column-)?gap|--spac(?:e|ing)(?:-[\w-]+)?)$/.test(prop)) return 'spacing';
    if (/^(?:(?:box|text)-shadow|--(?:shadow|inset-shadow)(?:-|$))/.test(prop)) return 'shadows';
    if (/^(?:z-index|--z(?:-index)?(?:-|$))/.test(prop)) return 'zIndex';
    return undefined;
  };
  const useGroups = new Map<string, Set<Group>>();
  const stack: [string, Group][] = [];
  for (const { property, value } of declarations) {
    const group = groupFor(property);
    if (group) for (const [, name] of value.matchAll(/\bvar\(\s*(--[\w-]+)/g)) stack.push([name, group]);
  }
  while (stack.length) {
    const [name, group] = stack.pop()!;
    const known = useGroups.get(name) ?? new Set<Group>();
    if (known.has(group)) continue;
    known.add(group);
    useGroups.set(name, known);
    for (const ref of directVariables.get(name) ?? []) stack.push([ref, group]);
  }

  for (const { property, value, index, valueIndex } of declarations) {
    const variable = property.startsWith('--') ? property : undefined;
    const prop = property.toLowerCase();
    const recognized = new Set(useGroups.get(property));
    const group = groupFor(property);
    if (group) recognized.add(group);
    const shorthand = property === 'font' ? /(?:^|\s)(\d*\.?\d+(?:px|em|rem|pt|%))(?:\s*\/\s*\S+)?\s+(.+)$/.exec(value) : null;
    const font = recognized.has('fontFamilies') || shorthand;
    const paintValue = /^(?:content|font-family|src|--font)/.test(prop) ? ''
      : value.replace(/url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)|"[^"]*"|'[^']*'/gi, (part) => ' '.repeat(part.length));
    for (const match of paintValue.matchAll(colorSyntax)) {
      const literal = match[0];
      const channels = colorChannels(literal);
      if (!channels) continue;
      const key = colorKey(channels);
      add('colors', literal, key, variable);
      if (referenceColors && !referenceColors.some((entry) => entry.key === key)) {
        const suggestion = nearest(referenceColors, (entry) => channels.reduce((sum, channel, i) => sum + ((entry.channels[i] - channel) * (i === 3 ? 255 : 1)) ** 2, 0));
        flag('colors', literal, key, valueIndex + match.index!, suggestion?.value ?? null);
      }
    }
    if (font) for (const family of splitFamilies(shorthand?.[2] ?? value)) {
      const key = family.toLowerCase();
      add('fontFamilies', family, key, variable);
      if (referenceTokens?.fonts && !generic.test(family) && !referenceTokens.fonts.some((item) => splitFamilies(item).some((name) => name.toLowerCase() === key))) {
        flag('fonts', family, key, index, nearest(referenceTokens.fonts, (item) => editDistance(key, (splitFamilies(item)[0] ?? item).toLowerCase())) ?? null);
      }
    }
    if (recognized.has('radii')) for (const length of lengthParts(value)) {
      const parsed = radiusValue(length);
      const key = parsed.amount === 0 ? '0' : parsed.amount + parsed.unit;
      add('radii', length, key, variable);
      if (referenceTokens?.radii && !referenceTokens.radii.some((item) => {
        const approved = radiusValue(item);
        return approved.amount === parsed.amount && (parsed.amount === 0 || approved.unit === parsed.unit);
      })) {
        const suggestion = nearest(referenceTokens.radii, (item) => {
          const approved = radiusValue(item);
          return approved.unit === parsed.unit || approved.amount === 0 ? Math.abs(approved.amount - parsed.amount) : Infinity;
        });
        flag('radii', length, key, index, suggestion ?? null);
      }
    }
    if (recognized.has('fontSizes') || shorthand) for (const length of lengthParts(shorthand?.[1] ?? value)) add('fontSizes', length, length, variable);
    if (recognized.has('spacing')) for (const length of lengthParts(value)) add('spacing', length, length, variable);
    if (recognized.has('shadows') && !global.test(value) && !/^none$|^var\(/i.test(value)) add('shadows', value, value, variable);
    if (recognized.has('zIndex') && /^-?\d+$/.test(value)) add('zIndex', value, value, variable);
  }

  const tokens = Object.fromEntries(groups.map((group) => [group, [...inventories[group].values()].sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, 'en'))])) as Record<Group, Token[]>;
  const designMd = [
    '# ' + (cleanName(brandName) || 'Design System'),
    'Use these values as the starting point for component styling. Promote repeated literals to named tokens before adding new ones.',
    ...groups.flatMap((group, index) => {
      const entries = tokens[group];
      if (!entries.length) return [];
      return [['## ' + titles[index], '| Value | Occurrences | Custom properties |', '| --- | ---: | --- |',
        ...entries.map(({ value, count, variables }) => '| ' + code(value) + ' | ' + count + ' | ' + (variables.map(code).join(', ') || '—') + ' |')].join('\n')];
    }),
    ...(Object.keys(variables).length ? ['## Custom properties\n' + Object.entries(variables).map(([name, values]) =>
      '- ' + code(name) + ' → ' + values.map(code).join(', ')).join('\n')] : []),
  ].join('\n\n') + '\n';
  const driftReport = referenceTokens && {
    colors: [...drift.colors.values()], radii: [...drift.radii.values()], fonts: [...drift.fonts.values()],
  };
  return { tokens, variables, variableReferences: Object.fromEntries([...directVariables].map(([name, refs]) => [name, [...refs]])), designMd,
    ...(driftReport ? { driftReport: { ...driftReport, total: driftReport.colors.length + driftReport.radii.length + driftReport.fonts.length } } : {}),
  };
}
