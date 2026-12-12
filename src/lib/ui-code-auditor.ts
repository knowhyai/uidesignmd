import { parseMarkup } from './ui-markup.ts';
import { auditCraft, auditCssBlocks, craftRules, type AuditOptions, type Category, type Priority } from './ui-audit-craft.ts';
import { auditDelivery, deliveryRules } from './ui-audit-delivery.ts';

export const auditFrameworks = ['auto', 'html', 'react-tailwind', 'css'] as const;
export type AuditFramework = typeof auditFrameworks[number];

const legacyRules = {
  'incomplete-markup': ['high', 'The markup ends before a tag is complete.', 'Provide complete tags, including closing quotes and required end tags.'],
  'generic-gradient': ['medium', 'Purple-to-blue or purple-to-pink gradients can overwhelm the content hierarchy.', 'Use a solid surface and reserve the brand color for the primary action.'],
  'blurred-glow': ['medium', 'Large decorative blurs compete with content and add paint work.', 'Remove the decorative glow or use a flat, low-contrast surface.'],
  'gradient-text': ['medium', 'Gradient lettering makes contrast vary within a word.', 'Use a solid, contrast-checked text color.'],
  'emoji-icon': ['medium', 'Emoji glyphs vary by platform and can add a spoken label.', 'Use a consistent SVG icon marked aria-hidden when adjacent text names the control.'],
  'decorative-animation': ['medium', 'Repeated motion on persistent UI draws attention away from the task.', 'Use motion for a meaningful state change and keep loading indicators scoped.'],
  'micro-label': ['low', 'All caps with wide tracking reduce readability at small sizes.', 'Use sentence case and normal tracking.'],
  'reduced-motion': ['high', 'The snippet declares motion without a reduced-motion variant.', 'Add a prefers-reduced-motion rule or motion-reduce or motion-safe utilities.'],
  'focus-visible': ['high', 'A visible keyboard focus treatment could not be found for this control.', 'Keep the native outline or add a contrasting :focus-visible outline or ring.'],
  'fixed-width': ['high', 'A wide fixed width can force horizontal scrolling on narrow screens.', 'Use width: 100% with a max-width, or scope the fixed width to a large breakpoint.'],
  'missing-alt': ['high', 'This image has no text alternative.', 'Add descriptive alt text or use alt="" for decorative images.'],
  'unnamed-button': ['high', 'This button appears to have no accessible name.', 'Give the button visible text or an aria-label that describes its action.'],
  'placeholder-copy': ['low', 'Generic marketing language hides what the product actually does.', 'Name the user action or outcome in concrete terms.'],
  'stacking-order': ['low', 'An unusually high z-index can conflict with dialogs or popovers.', 'Use a small, documented set of stacking tokens.'],
  'inline-styles': ['low', 'Repeated or dense inline styles make shared states harder to maintain.', 'Move static declarations into a class and keep dynamic values in custom properties.'],
} as const;

const categoriesByLegacyRule = {
  'incomplete-markup': ['P0', 'a11y'],
  'generic-gradient': ['P2', 'anti-slop'], 'blurred-glow': ['P2', 'anti-slop'],
  'gradient-text': ['P2', 'anti-slop'], 'emoji-icon': ['P2', 'anti-slop'],
  'decorative-animation': ['P2', 'anti-slop'], 'micro-label': ['P3', 'typography'],
  'reduced-motion': ['P1', 'motion'], 'focus-visible': ['P1', 'a11y'],
  'fixed-width': ['P1', 'mobile'], 'missing-alt': ['P0', 'a11y'],
  'unnamed-button': ['P0', 'a11y'], 'placeholder-copy': ['P2', 'anti-slop'],
  'stacking-order': ['P3', 'layout'], 'inline-styles': ['P3', 'layout'],
} as const satisfies Record<keyof typeof legacyRules, readonly [Priority, Category]>;
const engineeringRules = { ...craftRules, ...deliveryRules };
const rules = { ...legacyRules, ...engineeringRules };
export const auditRuleCount = Object.keys(rules).length;
type LegacyRule = keyof typeof legacyRules;
type RuleId = keyof typeof rules;
type Severity = 'high' | 'medium' | 'low';
type Finding = { ruleId: RuleId; severity: Severity; startOffset: number; line: number; snippet: string; why: string; fix: string; priority: Priority; category: Category; message: string };
const emoji = /\p{Extended_Pictographic}/u;
const tailwindGradient = /(?:^|[\s:"'`])(?:from|via|to)-(?:purple|violet|fuchsia|pink|magenta)-\d+/g;
const focusPaint = (css: string) => [...css.matchAll(/(?:^|;)\s*(?:outline(?:-color|-width|-style)?|box-shadow|border(?:-color)?)\s*:\s*([^;}]+)/gi)]
  .some(([, value]) => !/^(?:none|0(?:px)?|transparent|unset|inherit)(?:\s|$)/i.test(value.trim()));
const focusUtility = /(?:^|[:\s])focus-visible:!?(?:ring(?:-(?!0(?:\s|$)|transparent(?:\s|$))[^\s]+)?|outline(?:-(?!none(?:\s|$)|0(?:\s|$)|transparent(?:\s|$))[^\s]+)?|border-(?!transparent(?:\s|$))[^\s]+)(?=\s|$)/i;
const classes = /\bclass(?:Name)?\s*=\s*(?:\{\s*)?(["'`])([\s\S]*?)\1/;
const attr = (tag: string, name: string) => new RegExp(`\\s${name}(?=\\s*=|\\s|/?>)`, 'i').test(tag);

function purpleGradient(value: string) {
  const stops = value.match(/linear-gradient\([^;{}]+/i)?.[0];
  if (!stops) return false;
  const names = stops.match(/\b(?:purple|violet|indigo|magenta|fuchsia|pink|hotpink|deeppink|orchid|plum)\b/gi) ?? [];
  const hexStops = (stops.match(/#[\da-f]{6}\b|#[\da-f]{3}\b/gi) ?? []).filter((color) => {
    const digits = color.slice(1);
    const [r, g, b] = (digits.length === 3 ? [...digits].map((digit) => digit.repeat(2)) : digits.match(/../g)!)
      .map((byte) => parseInt(byte, 16));
    return r - g >= 35 && b - g >= 35;
  });
  const blue = /\b(?:blue|dodgerblue|royalblue|deepskyblue)\b/i.test(stops)
    || (stops.match(/#[\da-f]{6}\b|#[\da-f]{3}\b/gi) ?? []).some((color) => {
      const hex = color.length === 4 ? [...color.slice(1)].map((byte) => byte.repeat(2)).join('') : color.slice(1);
      const [r, g, b] = hex.match(/../g)!.map((byte) => parseInt(byte, 16));
      return b >= 120 && b - r >= 45 && b - g >= 25;
    });
  return names.length + hexStops.length >= 2 || blue && names.length + hexStops.length >= 1;
}

export function auditUiCode(code: string, framework: AuditFramework = 'auto', options: AuditOptions = {}) {
  const source = code.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\r\n]/g, ' '));
  const lines = code.split(/\r\n|\r|\n/);
  const starts = [0, ...Array.from(code.matchAll(/\r\n|\r|\n/g), (match) => match.index! + match[0].length)];
  const findings: Finding[] = [];
  const seen = new Set<string>();
  const add = (ruleId: RuleId, index: number) => {
    let low = 0;
    let high = starts.length;
    while (high - low > 1) {
      const mid = (low + high) >>> 1;
      if (starts[mid] <= index) low = mid;
      else high = mid;
    }
    const key = `${ruleId}:${index}`;
    if (seen.has(key)) return;
    seen.add(key);
    const isLegacy = Object.hasOwn(legacyRules, ruleId);
    const [priority, category] = isLegacy ? categoriesByLegacyRule[ruleId as LegacyRule] : engineeringRules[ruleId as keyof typeof engineeringRules];
    const [severity, why, fix] = isLegacy ? legacyRules[ruleId as LegacyRule] : [
      priority === 'P0' || priority === 'P1' ? 'high' : priority === 'P2' ? 'medium' : 'low',
      engineeringRules[ruleId as keyof typeof engineeringRules][2], engineeringRules[ruleId as keyof typeof engineeringRules][3],
    ] as const;
    const column = index - starts[low];
    const start = Math.max(0, column - 35);
    const excerpt = lines[low].slice(start, start + 150);
    const snippet = (start ? '…' : '') + excerpt.trim() + (lines[low].length > start + 150 ? '…' : '');
    findings.push({ ruleId, severity, startOffset: index, line: low + 1, snippet, why, fix, priority, category, message: why });
  };

  const hasMarkup = framework !== 'css' && (framework !== 'auto' || /<[a-z]/i.test(source));
  const styleRules = auditCssBlocks(source, hasMarkup);
  const styleText = (declarations: typeof styleRules[number]['declarations']) =>
    declarations.map(({ property, value }) => property + ':' + value).join(';');
  const focusSelectors = styleRules.filter(({ selector, declarations }) => /:focus(?:-visible)?\b/.test(selector) && focusPaint(styleText(declarations)))
    .flatMap(({ selector }) => selector.split(',').filter((part) => /:focus(?:-visible)?\b/.test(part)).map((part) => part.trim()));
  const parsed = hasMarkup ? parseMarkup(source) : undefined;
  if (parsed) {
    if (parsed.incomplete) add('incomplete-markup', parsed.offset);
    const tags = parsed.tags.filter(({ closing }) => !closing);
    const textOf = (value: string) => value
      .replace(/<svg\b[\s\S]*?<\/svg\s*>|<([\w-]+)\b[^>]*aria-hidden\s*=\s*["']true["'][^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<[^>]*>/g, '').trim();
    const inlineStyles = tags.filter(({ tag }) => /\sstyle\s*=/.test(tag));
    if (inlineStyles.length >= 3) add('inline-styles', inlineStyles[0].index);

    for (const { tag, name: rawName, index } of tags) {
      const name = rawName.toLowerCase();
      const cssClass = classes.exec(tag)?.[2] ?? '';
      const style = /\sstyle\s*=\s*(["'])([\s\S]*?)\1/.exec(tag)?.[2] ?? '';
      if ([...cssClass.matchAll(tailwindGradient)].length >= 2 || /(?:from|via)-(?:purple|violet|indigo)-\d+/.test(cssClass) && /(?:via|to)-(?:blue|sky)-\d+/.test(cssClass) || purpleGradient(style)) add('generic-gradient', index);
      if (/(?:^|\s)(?:blur-3xl|blur-\[(?:[4-9]\d|\d{3,})(?:\.\d+)?px\])(?:\s|$)/.test(cssClass) && /\b(?:bg-gradient-|bg-linear-|opacity-)/.test(cssClass)) add('blurred-glow', index);
      if (/\bbg-clip-text\b/.test(cssClass) && /\btext-transparent\b/.test(cssClass) && /\b(?:bg-gradient-|bg-linear-|from-)/.test(cssClass)) add('gradient-text', index);
      if (/\banimate-(?:pulse|bounce|ping)\b/.test(cssClass) && !/\b(?:skeleton|loading)\b|aria-busy\s*=\s*["']true/.test(tag)) add('decorative-animation', index);
      if (/\buppercase\b/.test(cssClass) && /\b(?:text-xs|text-\[(?:[89]|1[0-3])px\])(?=\s|$)/.test(cssClass) && (/\btracking-widest\b/.test(cssClass) || [...cssClass.matchAll(/tracking-\[(\d*\.?\d+)em\]/g)].some(([, size]) => Number(size) >= .12))) add('micro-label', index);
      if ([...cssClass.matchAll(/(?:^|\s)((?:min-)?w)-\[(\d+(?:\.\d+)?)px\]/g)].some(([, kind, width]) => Number(width) >= 500
        && (kind === 'min-w' || !/\bmax-w-(?:full|\[100%\])(?=\s|$)/.test(cssClass)))) add('fixed-width', index);
      if ([...cssClass.matchAll(/\bz-\[(\d+)\]/g)].some(([, level]) => Number(level) >= 999)) add('stacking-order', index);
      if (/\sstyle\s*=/.test(tag) && (tag.length >= 240 || style.split(';').filter((part) => part.trim()).length >= 5)) add('inline-styles', index);
      if (name === 'img' && !attr(tag, 'alt')) add('missing-alt', index);

      if (/^(?:button|a|input|select|textarea)$/.test(name) && (name !== 'a' || attr(tag, 'href'))
        && !attr(tag, 'disabled') && !/\btype\s*=\s*["']hidden["']/.test(tag)) {
        const hasCssFocus = focusSelectors.some((selector) => {
          const target = selector.split(/:focus(?:-visible)?/)[0].trim().split(/[\s>+~]+/).at(-1) ?? '';
          const simple = /^(\w+)?(?:([.#])([\w-]+))?$/.exec(target);
          if (!target || target === '*') return true;
          if (!simple) return false;
          const [, element, kind, value] = simple;
          if (element && element !== name) return false;
          if (kind === '.') return cssClass.split(/\s+/).includes(value);
          if (kind === '#') return /\bid\s*=\s*["']([^"']+)["']/.exec(tag)?.[1] === value;
          return true;
        });
        if ((options.strict || /(?:^|\s)outline-(?:none|0)(?:\s|$)|outline\s*:\s*(?:none|0)/i.test(cssClass + ' ' + style)) && !focusUtility.test(cssClass) && !hasCssFocus) add('focus-visible', index);
      }

      if (/^(?:button|a|nav|h[1-6]|span)$/.test(name) && (name !== 'span' || /\bbadge\b/.test(tag))) {
        // Bound inspection to the local fragment. Dynamic expressions are ambiguous,
        // so only flag an unnamed button when the snippet provides no naming evidence.
        const after = source.slice(index + tag.length, index + tag.length + 3000);
        const closing = new RegExp(`<\\/${name}\\s*>`, 'i').exec(after);
        const body = /\/\s*>$/.test(tag) ? '' : closing ? after.slice(0, closing.index) : '';
        const content = textOf(body);
        if (emoji.test(content)) add('emoji-icon', index);
        if (name === 'button' && (closing || /\/\s*>$/.test(tag))
          && !/[\p{L}\p{N}{}]/u.test(content) && !/\s(?:aria-label(?:ledby)?|title)\s*=\s*(?!["']\s*["'])[^\s>]/i.test(tag)
          && !/<img\b[^>]*\salt\s*=\s*["'][^"']+["']/i.test(body)) add('unnamed-button', index);
      }
    }
  }

  for (const { selector, declarations } of styleRules) {
    const get = (property: string) => declarations.findLast((entry) => entry.property === property)?.value ?? '';
    const css = styleText(declarations);
    if (/:focus(?:-visible)?\b/.test(selector) && !focusPaint(css)) {
      const outline = declarations.find(({ property, value }) => /^outline(?:-width|-style)?$/.test(property) && /^(?:none|0(?:px)?)$/.test(value));
      if (outline) add('focus-visible', outline.index);
    }
    const background = declarations.find(({ property, value }) => /^background(?:-image)?$/.test(property) && /gradient\(/i.test(value));
    if (background && purpleGradient(background.value)) add('generic-gradient', background.index);
    const blur = declarations.find(({ property, value }) => property === 'filter' && /\bblur\(\s*(?:[4-9]\d|\d{3,})(?:\.\d+)?px/i.test(value));
    if (blur && (background || get('opacity'))) add('blurred-glow', blur.index);
    const clip = declarations.find(({ property, value }) => /^(?:-webkit-)?background-clip$/.test(property) && value === 'text');
    if (background && clip && [get('color'), get('-webkit-text-fill-color')].includes('transparent')) add('gradient-text', clip.index);
    const tracking = declarations.find(({ property, value }) => property === 'letter-spacing' && /em$/i.test(value) && parseFloat(value) >= .12);
    if (tracking && get('text-transform') === 'uppercase'
      && (/\b(?:caption|badge|eyebrow|micro-label)\b/.test(selector) || /^(?:[89]|1[0-3])px$/.test(get('font-size')))) add('micro-label', tracking.index);
    for (const { property, value, index } of declarations) {
      if (/^(?:min-)?width$/.test(property) && /px$/.test(value) && parseFloat(value) >= 500
        && (property === 'min-width' || get('max-width') !== '100%')) add('fixed-width', index);
      if (property === 'z-index' && Number(value) >= 999) add('stacking-order', index);
    }
  }
  const animation = /@(?:-webkit-)?keyframes\b|\b(?:animation|transition)\s*:\s*(?!none\b)[^\s;}]|(?<![\w-])(?:animate|transition)-(?!none\b)[\w\[]+|\.\s*animate\s*\(/.exec(source);
  if (animation && !/prefers-reduced-motion\s*:\s*(?:no-preference|reduce\b)|motion-(?:safe|reduce):/.test(source)) add('reduced-motion', animation.index);
  if (hasMarkup) {
    for (const body of source.matchAll(/>([^<>{}]+)</g)) {
      for (const phrase of body[1].matchAll(/\b(?:revolutionize|unlock the power|elevate your|seamless|supercharge|game-changing|AI-powered)\b/gi)) {
        add('placeholder-copy', body.index! + 1 + phrase.index!);
      }
    }
  }
  auditCraft(source, hasMarkup, styleRules, options, add);
  auditDelivery(source, hasMarkup, add);
  findings.sort((a, b) => a.line - b.line || a.ruleId.localeCompare(b.ruleId, 'en'));
  const countsBySeverity = { high: 0, medium: 0, low: 0 };
  for (const { severity } of findings) countsBySeverity[severity]++;
  const summary = { p0: 0, p1: 0, p2: 0, p3: 0, total: findings.length };
  const categories: Record<Category, number> = { a11y: 0, 'anti-slop': 0, cls: 0, motion: 0, typography: 0, layout: 0, mobile: 0, cjk: 0 };
  for (const issue of findings) {
    summary[issue.priority.toLowerCase() as 'p0' | 'p1' | 'p2' | 'p3']++;
    categories[issue.category]++;
  }
  const score = Math.max(0, Math.min(summary.p0 ? 79 : 100, 100 - 20 * summary.p0 - 9 * summary.p1 - 4 * summary.p2 - summary.p3));
  const grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';
  const failed = new Set(findings.map(({ ruleId }) => ruleId));
  const markupRules = new Set<string>([
    'emoji-icon', 'decorative-animation', 'missing-alt', 'unnamed-button', 'placeholder-copy', 'inline-styles',
    'unlabeled-field', 'clickable-static', 'viewport-zoom-disabled', 'disabled-pointer-only', 'skipped-heading', 'autoplay-media',
    'blank-no-noopener', 'positive-tabindex', 'iframe-title', 'image-dimensions', 'iframe-dimensions', 'video-dimensions',
    'async-slot', 'small-touch-target', 'nested-card', 'repeated-icon-tile', 'metric-tabular', 'missing-dir-auto',
    'duplicate-id', 'positive-role-button', 'hidden-focusable', 'invalid-inputmode',
  ]);
  // Delivery heuristics only report positive evidence. A snippet cannot prove
  // that copy, focus or the runtime rendering budget passed on the full page.
  const passedChecks = parsed?.incomplete ? [] : Object.keys(rules).filter((ruleId) => ruleId !== 'incomplete-markup' && !Object.hasOwn(deliveryRules, ruleId) && !failed.has(ruleId as RuleId) && (hasMarkup || !markupRules.has(ruleId))
    && (options.locale === 'cjk' || !['tight-cjk-leading', 'cjk-oblique'].includes(ruleId))
    && (options.locale === 'rtl' || !['missing-dir-auto', 'physical-direction'].includes(ruleId))
    && (options.strict || ruleId !== 'disabled-pointer-only'));
  const fixes = [...new Set(findings.map(({ fix }) => fix))];
  return {
    ...(parsed?.incomplete && { incomplete: true }), score, grade, summary, categories, issues: findings, passedChecks,
    summaryText: findings.length ? fixes.length + ' rules triggered by ' + findings.length + ' findings.' : 'No matching issues in this snippet.',
    countsBySeverity,
    findings: findings.slice(0, 40),
    quickPatchPrompt: fixes.length
      ? 'Apply these fixes to the submitted UI while preserving behavior. Verify keyboard focus, narrow layouts, and reduced motion.\n' + fixes.map((fix) => '- ' + fix).join('\n')
      : 'Verify the snippet in context with a keyboard and a narrow viewport.',
  };
}
