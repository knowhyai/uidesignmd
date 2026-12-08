import { cssDeclarations } from './css-declarations.ts';
import { markupTags } from './ui-markup.ts';

export const auditLocales = ['en', 'cjk', 'rtl'] as const;
export type AuditOptions = { strict?: boolean; locale?: typeof auditLocales[number] };
export type Priority = 'P0' | 'P1' | 'P2' | 'P3';
export type Category = 'a11y' | 'anti-slop' | 'cls' | 'motion' | 'typography' | 'layout' | 'mobile' | 'cjk';
type Rule = readonly [Priority, Category, string, string];
export const craftRules = {
  'unlabeled-field': ['P0', 'a11y', 'A form field has no accessible label.', 'Give the field a visible label linked by for and id.'],
  'clickable-static': ['P0', 'a11y', 'A click handler on a static element lacks keyboard semantics.', 'Use a native button or anchor for the action.'],
  'focus-suppressed': ['P0', 'a11y', 'The native focus outline is reset without a visible substitute.', 'Draw a contrasting 2px outline on the focused control.'],
  'viewport-zoom-disabled': ['P0', 'mobile', 'The viewport configuration blocks pinch zoom.', 'Remove user-scalable=no and maximum-scale.'],
  'disabled-pointer-only': ['P1', 'a11y', 'An aria-disabled control still has a click handler.', 'Guard activation in the handler for both pointer and keyboard input.'],
  'skipped-heading': ['P1', 'a11y', 'A heading jumps more than one level.', 'Choose the next heading level and style it independently.'],
  'autoplay-media': ['P1', 'motion', 'Autoplay media has neither muted nor controls.', 'Remove autoplay or supply muted playback and accessible controls.'],
  'blank-no-noopener': ['P1', 'a11y', 'A new-tab link lacks an explicit opener isolation token.', 'Add rel="noopener" or rel="noreferrer".'],
  'positive-tabindex': ['P1', 'a11y', 'Positive tabindex overrides document focus order.', 'Arrange DOM order and use tabindex="0" or "-1" where needed.'],
  'iframe-title': ['P1', 'a11y', 'The embedded frame has no title.', 'Set title to a short description of the embedded content.'],
  'image-dimensions': ['P1', 'cls', 'The image has no detectable intrinsic dimensions or aspect ratio.', 'Supply width and height attributes with the source ratio.'],
  'iframe-dimensions': ['P1', 'cls', 'The frame has no detectable dimensions or aspect ratio.', 'Reserve the embed’s final space with aspect-ratio or width and height.'],
  'video-dimensions': ['P1', 'cls', 'The video has no detectable dimensions or aspect ratio.', 'Reserve a box with the video’s width and height or aspect-ratio.'],
  'font-display': ['P1', 'cls', 'This font face omits font-display: swap or optional.', 'Set font-display: swap or optional and size the fallback metrics.'],
  'async-slot': ['P1', 'cls', 'A loading placeholder has no detectable size reservation.', 'Give the placeholder the final content’s min-block-size or aspect-ratio.'],
  'layout-keyframe': ['P1', 'cls', 'A keyframe animates a layout property.', 'Animate transform or opacity on a box with stable geometry.'],
  'layout-transition': ['P1', 'cls', 'The transition targets a layout property.', 'Transition transform or opacity and keep layout dimensions stable.'],
  'transition-all': ['P1', 'motion', 'The transition applies to every changing property.', 'List only the properties that should interpolate.'],
  'slow-interaction': ['P2', 'motion', 'An interactive transition exceeds 500 ms.', 'Set the interaction transition to 120–220 ms.'],
  'ease-in-enter': ['P2', 'motion', 'An entrance animation delays its visible response with ease-in.', 'Give the entrance a decelerating ease-out curve.'],
  'missing-press-state': ['P3', 'motion', 'The button has a custom hover state with no visible press state in the snippet.', 'Add a distinct :active color or 1px translation.'],
  'small-touch-target': ['P2', 'mobile', 'An explicit dimension of this interactive target is below 44px.', 'Provide a hit area at least 44px wide and high.'],
  'neon-shadow': ['P2', 'anti-slop', 'A broad, saturated colored shadow reads as a glow.', 'Use a neutral 0 2px 8px shadow below 16% opacity.'],
  'nested-card': ['P2', 'anti-slop', 'A framed card repeats its treatment inside another card.', 'Use spacing or a single divider for the inner grouping.'],
  'repeated-icon-tile': ['P2', 'anti-slop', 'Three cards repeat the same boxed icon treatment.', 'Remove the tiles and retain icons only where they communicate a distinction.'],
  'generic-accent': ['P2', 'anti-slop', 'A stock indigo or violet color is hardcoded.', 'Reference a semantic brand token with a contrast-tested value.'],
  'heavy-display': ['P3', 'typography', 'Display text uses a weight of 800 or higher.', 'Try weight 650–750 and use size for visual emphasis.'],
  'tiny-body': ['P2', 'typography', 'Body copy is set below 13px.', 'Use at least 13px for secondary copy and 16px for primary reading.'],
  'wide-prose': ['P2', 'typography', 'The reading column exceeds 80 characters.', 'Cap prose at 60–75ch and let the surrounding grid expand.'],
  'metric-tabular': ['P3', 'typography', 'A numeric comparison surface has no tabular digits in the snippet.', 'Set font-variant-numeric: tabular-nums on numeric cells.'],
  'tight-cjk-leading': ['P2', 'cjk', 'CJK body text has a line height below 1.5.', 'Use 1.6–1.75 line height for CJK body copy.'],
  'cjk-oblique': ['P3', 'cjk', 'CJK text is styled italic or oblique.', 'Use weight or emphasis marks for the CJK span.'],
  'missing-dir-auto': ['P2', 'cjk', 'A user-entered text field has no explicit direction.', 'Add dir="auto" so entered text can determine its direction.'],
  'physical-direction': ['P2', 'layout', 'A physical side declaration can misalign RTL content.', 'Replace it with the corresponding inline logical property.'],
  'duplicate-id': ['P1', 'a11y', 'The same static id occurs more than once.', 'Generate a unique id and update references to it.'],
  'positive-role-button': ['P1', 'a11y', 'A custom button is omitted from the keyboard tab order.', 'Use a native button or add tabindex="0" and keyboard activation.'],
  'select-text-disabled': ['P3', 'a11y', 'A prose surface prevents text selection.', 'Keep body text selectable and scope user-select to drag handles.'],
  'hidden-focusable': ['P0', 'a11y', 'An aria-hidden control remains keyboard reachable.', 'Remove aria-hidden or disable and remove the control from the tab order.'],
  'invalid-inputmode': ['P2', 'mobile', 'This inputmode is not a recognized keyboard hint.', 'Use numeric, decimal, tel, email, url, search, text, or none.'],
  'hover-only-disclosure': ['P1', 'a11y', 'A tooltip is exposed on hover without a matching keyboard selector.', 'Expose the same tooltip via :focus-visible or :focus-within.'],
  'clipped-overflow': ['P2', 'layout', 'A fixed-height prose box hides overflow.', 'Remove the fixed height and let the box grow with the text.'],
  'fixed-mobile-columns': ['P2', 'mobile', 'A small-screen grid has three or more fixed pixel tracks.', 'Use minmax(0, 1fr) and reduce column count at narrow widths.'],
  'nowrap-prose': ['P2', 'layout', 'A prose rule explicitly suppresses wrapping.', 'Use white-space: normal and overflow-wrap: anywhere for long tokens.'],
  'no-scrollbar-affordance': ['P3', 'layout', 'A scroll container hides its scrollbar.', 'Keep the native scrollbar or add an obvious overflow affordance.'],
  'body-text-zoom': ['P1', 'mobile', 'The root text-size adjustment has been disabled.', 'Remove text-size-adjust: none from the document root.'],
} as const satisfies Record<string, Rule>;

export type CraftRuleId = keyof typeof craftRules;
type Mark = (id: CraftRuleId, index: number) => void;
type CssBlock = { selector: string; path: readonly string[]; declarations: ReturnType<typeof cssDeclarations> };
const has = (attrs: string, key: string) => new RegExp('\\s' + key + '(?=\\s*[=/>]|\\s|$)', 'i').test(attrs);
const val = (attrs: string, key: string) => {
  const match = new RegExp('\\s' + key + '\\s*=\\s*(?:\\{\\s*)?(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>{}]+))', 'i').exec(attrs);
  return match && (match[1] ?? match[2] ?? match[3]);
};
const number = (value?: string | null) => /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value ?? '') ? Number(value) : NaN;
const control = /^(button|a|input|select|textarea)$/;
const heading = /^h[1-6]$/;
const physical = /^(?:margin|padding|border|scroll-margin|scroll-padding)-(?:left|right)(?:-|$)|^(?:left|right)$/;
const layout = /\b(?:top|right|bottom|left|(?:min-|max-)?(?:width|height)|margin(?:-[\w-]+)?|padding(?:-[\w-]+)?|gap|grid-template-(?:rows|columns))\b/;
const focus = /:focus(?:-visible|-within)?\b/;
const visibleFocus = /(?:outline|box-shadow|border(?:-color)?)\s*:\s*(?!none\b|0(?:px)?\b|transparent\b)\S/i;
const root = /^(?:html|body|:root)$/;
const prose = /(?:^|[\s,.#>])(?:body|p|prose|article|body-copy)(?![\w-])/i;
const named = (attrs: string) => ['aria-label', 'aria-labelledby', 'title'].some((key) => has(attrs, key) && val(attrs, key)?.trim() !== '');

export function auditCssBlocks(source: string, markup: boolean) {
  const styles = markup ? [...source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)].map((entry) => cssDeclarations(entry[1], entry.index! + entry[0].indexOf('>') + 1)) : [cssDeclarations(source)];
  const blocks = new Map<string, CssBlock>();
  for (const entry of styles.flat()) {
    const id = JSON.stringify(entry.scope);
    if (!blocks.has(id)) blocks.set(id, { selector: entry.scope.at(-1) ?? '', path: entry.scope, declarations: [] });
    blocks.get(id)!.declarations.push(entry);
  }
  return [...blocks.values()];
}

function matches(selector: string, name: string, attrs: string) {
  const classes = (val(attrs, 'class(?:Name)?') ?? '').split(/\s+/);
  return selector.split(',').some((part) => {
    const target = part.trim().split(/[\s>+~]+/).at(-1) ?? '';
    const match = /^([\w-]+|\*)?((?:[.#][\w-]+)*)$/.exec(target);
    return match && (!match[1] || match[1] === '*' || match[1] === name)
      && [...match[2].matchAll(/([.#])([\w-]+)/g)].every(([, type, token]) =>
        type === '.' ? classes.includes(token) : val(attrs, 'id') === token);
  });
}

export function auditCraft(source: string, markup: boolean, blocks: CssBlock[], options: AuditOptions, add: Mark) {
  for (const { selector, path, declarations } of blocks) {
    const get = (property: string) => declarations.findLast((entry) => entry.property === property)?.value ?? '';
    const mark = (id: CraftRuleId, property: string) => add(id, declarations.findLast((entry) => entry.property === property)!.index);
    const interaction = /:(?:hover|active|focus-visible)\b/.test(selector) || /(?:^|[ .])(?:button|btn)(?:$|[ :.#-])/i.test(selector);
    const reduced = path.some((scope) => /prefers-reduced-motion\s*:\s*reduce/i.test(scope));
    if (/^@font-face\b/i.test(selector) && !/^(?:swap|optional)$/i.test(get('font-display'))) mark('font-display', get('font-display') ? 'font-display' : declarations[0].property);
    for (const entry of declarations) {
      const { property, value, index } = entry;
      if (path.some((scope) => /^@(?:-webkit-)?keyframes\b/i.test(scope)) && layout.test(property)) add('layout-keyframe', index);
      if (!reduced && (property === 'transition' || property === 'transition-property')) {
        const targets = value.split(/,(?![^()]*\))/).map((transition) => transition.trim().split(/\s+/)[0]);
        if (targets.includes('all') || property === 'transition' && targets.some((target) => /^(?:[\d.]+m?s|ease(?:-in|-out|-in-out)?|linear)$/.test(target))) add('transition-all', index);
        if (targets.some((target) => layout.test(target))) add('layout-transition', index);
      }
      if (interaction && /^(?:transition|transition-duration)$/.test(property) && [...value.matchAll(/([\d.]+)(ms|s)\b/g)].some(([, n, unit]) => Number(n) * (unit === 's' ? 1000 : 1) > 500)) add('slow-interaction', index);
      if (/^animation(?:-timing-function)?$/.test(property) && /\bease-in\b(?!-out)/.test(value) && /enter|appear|reveal|fade-in/i.test(selector + ' ' + value)) add('ease-in-enter', index);
      if (/^outline(?:-style|-width)?$/.test(property) && /^(?:none|0(?:px)?)$/.test(value) && !focus.test(selector)) {
        const replacement = blocks.some((block) => focus.test(block.selector) && block.selector.split(',').some((part) => part.replace(focus, '').trim() === selector.trim() || /^\*:focus/.test(part.trim())) && visibleFocus.test(block.declarations.map(({ property, value }) => property + ':' + value).join(';')));
        if (!replacement && !visibleFocus.test(declarations.map((part) => part.property + ':' + part.value).join(';'))) add('focus-suppressed', index);
      }
      if (/(?:color|background|shadow|border|^--)/.test(property) && /#(?:6366f1|8b5cf6)\b/i.test(value)) add('generic-accent', index);
      if (property === 'box-shadow' && /(?:[2-9]\d|\d{3,})px/.test(value) && /#(?:[fF][0-3][0-9a-f]{4}|[0-3][0-9a-f](?:[e-f][0-9a-f]){2})\b|\b(?:magenta|cyan|lime)\b/i.test(value)) add('neon-shadow', index);
      if (options.locale === 'rtl' && physical.test(property)) add('physical-direction', index);
    }
    if (/(?:^|[\s,.#>])(?:h[1-2]|hero-title|display-title)\b/.test(selector) && number(get('font-weight')) >= 800) mark('heavy-display', 'font-weight');
    if (prose.test(selector)) {
      if (/px$/.test(get('font-size')) && parseFloat(get('font-size')) < 13) mark('tiny-body', 'font-size');
      if (/ch$/.test(get('max-width')) && parseFloat(get('max-width')) > 80) mark('wide-prose', 'max-width');
      if (options.locale === 'cjk' && number(get('line-height')) < 1.5) mark('tight-cjk-leading', 'line-height');
      if (options.locale === 'cjk' && /^(?:oblique|italic)\b/.test(get('font-style'))) mark('cjk-oblique', 'font-style');
      if (get('user-select') === 'none') mark('select-text-disabled', 'user-select');
      if (get('white-space') === 'nowrap') mark('nowrap-prose', 'white-space');
      if (/^\d+(?:px|rem|em)$/.test(get('height')) && /^(?:hidden|clip)$/.test(get('overflow'))) mark('clipped-overflow', 'overflow');
    }
    if (!markup && /(?:^|[ .#])(?:button|btn)[\w-]*:hover\b/i.test(selector)
      && !blocks.some((block) => block.selector.replace(/:active\b/g, ':hover') === selector && /:active\b/.test(block.selector))) add('missing-press-state', declarations[0].index);
    if (root.test(selector) && (get('text-size-adjust') || get('-webkit-text-size-adjust')) === 'none') mark('body-text-zoom', get('text-size-adjust') ? 'text-size-adjust' : '-webkit-text-size-adjust');
    if (path.some((scope) => /max-width\s*:\s*(?:[3-7]\d{2})px/.test(scope)) && /^(?:\d+px\s+){2,}\d+px$/.test(get('grid-template-columns'))) mark('fixed-mobile-columns', 'grid-template-columns');
    if (get('scrollbar-width') === 'none' && /auto|scroll/.test(get('overflow') || get('overflow-x') || get('overflow-y'))) mark('no-scrollbar-affordance', 'scrollbar-width');
    if (/:hover.+(?:tooltip|\[role=['"]?tooltip)/i.test(selector) && !blocks.some((block) => focus.test(block.selector) && block.selector.includes('tooltip'))) add('hover-only-disclosure', declarations[0].index);
  }
  if (!markup) return;

  const elements = [...markupTags(source)];
  const ids = new Set<string>();
  const parents: { name: string; card: boolean; index: number }[] = [];
  const labels = new Set(elements.filter(({ name, closing }) => !closing && name.toLowerCase() === 'label').map(({ tag }) => val(tag, '(?:for|htmlFor)')).filter(Boolean));
  const voidTags = /^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/;
  let level = 0;
  const tiledCards = new Set<number>();
  for (const { tag, name: rawName, index, closing } of elements) {
    if (/^[A-Z]/.test(rawName) && /\b(?:className|onClick)\b/.test(tag)) continue;
    const name = rawName.toLowerCase();
    if (closing) {
      const last = parents.findLastIndex((entry) => entry.name === name);
      if (last >= 0) parents.length = last;
      continue;
    }
    const mark = (id: CraftRuleId) => add(id, index);
    const className = val(tag, 'class(?:Name)?') ?? /\bclassName\s*=\s*\{\s*['"]([^'"]+)/.exec(tag)?.[1] ?? '';
    const inline = val(tag, 'style') ?? '';
    const localBlocks = blocks.filter(({ selector, path }) => selector && !path.some((scope) => /^@media/.test(scope)) && matches(selector, name, tag));
    const style = inline + ';' + localBlocks.flatMap(({ declarations }) => declarations).map(({ property, value }) => property + ':' + value).join(';');
    const id = val(tag, 'id');
    const isInput = /^(input|select|textarea)$/.test(name) && !/^(hidden|submit|reset|button|image)$/i.test(val(tag, 'type') ?? '');
    const disabled = has(tag, 'disabled') || val(tag, 'type') === 'hidden';
    const roleButton = val(tag, 'role') === 'button';
    const interactive = !disabled && (control.test(name) && (name !== 'a' || has(tag, 'href')) || roleButton);
    const tabIndex = val(tag, 'tabindex') ?? /\stabIndex\s*=\s*\{\s*(-?\d+)\s*\}/i.exec(tag)?.[1];
    const click = has(tag, 'onclick');
    const card = /(?:^|[\s-])card(?:\s|$)/.test(className) || /\bborder\b/.test(className) && /\brounded(?:-|\b)/.test(className) && /\bshadow(?:-|\b)/.test(className);
    const specifiedSize = (key: string) => {
      const value = val(tag, key);
      return value ? parseFloat(value) > 0 : has(tag, key);
    };
    const sizedWith = (physicalName: string, logicalName: string) => new RegExp('(?:^|;)\\s*(?:' + physicalName + '|' + logicalName + ')\\s*:\\s*(?!auto\\b|normal\\b)\\S', 'i').test(style);
    const dimensions = specifiedSize('width') && specifiedSize('height') || /\baspect-(?:square|video|\[|\d)|\baspect-ratio\s*:\s*(?!auto\b)\S/.test(className + ' ' + style)
      || sizedWith('width', 'inline-size') && sizedWith('height', 'block-size')
      || /(?:^|\s)size-(?!auto\b)\S+/.test(className) || /(?:^|\s)w-(?!auto\b)\S+/.test(className) && /(?:^|\s)h-(?!auto\b)\S+/.test(className);
    if (heading.test(name)) {
      const next = Number(name[1]);
      if (level && next > level + 1) mark('skipped-heading');
      level = next;
      if (/\bfont-(?:extrabold|black)\b/.test(className)) mark('heavy-display');
    }
    if (id && ids.has(id)) mark('duplicate-id');
    if (id) ids.add(id);
    if (isInput && !named(tag) && !labels.has(id) && !parents.some((entry) => entry.name === 'label')) mark('unlabeled-field');
    if (options.locale === 'rtl' && isInput && !has(tag, 'dir')) mark('missing-dir-auto');
    if (click && /^(?:div|span)$/.test(name) && !(roleButton && /^(?:0|-1)$/.test(tabIndex ?? '') && has(tag, 'onkey(?:down|up|press)'))) mark('clickable-static');
    if (roleButton && !control.test(name) && tabIndex !== '0') mark('positive-role-button');
    if (Number(tabIndex) > 0) mark('positive-tabindex');
    if (interactive && tabIndex !== '-1' && val(tag, 'aria-hidden') === 'true') mark('hidden-focusable');
    if (options.strict && interactive && val(tag, 'aria-disabled') === 'true' && click) mark('disabled-pointer-only');
    if (/^(?:video|audio)$/.test(name) && has(tag, 'autoplay') && !has(tag, 'muted') && !has(tag, 'controls')) mark('autoplay-media');
    if (name === 'a' && val(tag, 'target') === '_blank' && (!has(tag, 'rel') || val(tag, 'rel') !== null) && !/\b(?:noopener|noreferrer)\b/i.test(val(tag, 'rel') ?? '')) mark('blank-no-noopener');
    if (name === 'meta' && val(tag, 'name') === 'viewport' && /user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0+)?(?=\s*(?:,|$))/i.test(val(tag, 'content') ?? '')) mark('viewport-zoom-disabled');
    if (name === 'iframe' && !named(tag)) mark('iframe-title');
    if (!dimensions) {
      if (name === 'img') mark('image-dimensions');
      if (name === 'iframe') mark('iframe-dimensions');
      if (name === 'video') mark('video-dimensions');
      if (/\b(?:skeleton|async-slot)\b/.test(className) && !/(?:\b(?:min-)?h-|\bmin-(?:height|block-size)\s*:)/.test(className + ' ' + style)) mark('async-slot');
    }
    if (card && parents.some((entry) => entry.card)) mark('nested-card');
    const enclosingCard = parents.findLast((entry) => entry.card);
    if (enclosingCard && parents.some((entry) => heading.test(entry.name)) && /(?:^|[-\s])icon(?:[-\s]|$)/.test(className)
      && /\brounded\b/.test(className) && /\bbg-/.test(className) && !tiledCards.has(enclosingCard.index)) {
      tiledCards.add(enclosingCard.index);
      if (tiledCards.size === 3) mark('repeated-icon-tile');
    }
    if (/\[#[\da-f]+\]/i.test(className) && /#(?:6366f1|8b5cf6)\b/i.test(className)) mark('generic-accent');
    if (/^(?:p|article)$/.test(name) && /\btext-\[(?:[1-9]|1[012])px\]/.test(className)) mark('tiny-body');
    if (options.locale === 'cjk' && /^(?:p|article|span|em|i)$/.test(name) && /(?:\bitalic\b|^(?:i|em)$)/.test(className || name)
      && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(source.slice(index + tag.length, index + tag.length + 120).split('<')[0])) mark('cjk-oblique');
    if (options.locale === 'cjk' && /^(?:p|article)$/.test(name) &&
      /(?:^|\s)leading-(?:none|tight|snug|\[(?:1(?:\.[0-4]\d*)?|0?\.\d+)\])(?=\s|$)/.test(className)) mark('tight-cjk-leading');
    if (/(?:^|[\s:])transition-all(?=\s|$)/.test(className)) mark('transition-all');
    const utilityTransition = /\btransition-\[([^\]]+)\]/.exec(className)?.[1];
    if (utilityTransition && layout.test(utilityTransition)) mark('layout-transition');
    if (interactive && /(?:^|[\s:])duration-(?:[6-9]\d{2}|\d{4,}|\[(?:[6-9]\d{2}|\d{4,})ms\])(?=\s|$)/.test(className)) mark('slow-interaction');
    if (options.locale === 'rtl' && /(?:^|[\s:])(?:ml|mr|pl|pr|left|right)-/.test(className)) mark('physical-direction');
    if (name === 'table' && /price|metric|numeric|revenue/i.test((val(tag, 'aria-label') ?? '') + ' ' + className) && !/tabular-nums/.test(style + className)
      && !/\btabular-nums\b/.test(source.slice(index, source.indexOf('</table', index) < 0 ? index + tag.length : source.indexOf('</table', index)))) mark('metric-tabular');
    const inputMode = val(tag, 'inputmode');
    if (isInput && inputMode && !/^(?:none|text|decimal|numeric|tel|search|email|url)$/i.test(inputMode)) mark('invalid-inputmode');
    if (interactive) {
      const smallDimension = (axis: 'w' | 'h', physicalName: string, logicalName: string) => {
        const pixel = new RegExp('(?:^|;)\\s*(?:' + physicalName + '|' + logicalName + ')\\s*:\\s*(\\d+(?:\\.\\d+)?)px').exec(style)?.[1]
          ?? new RegExp('(?:^|\\s)(?:' + axis + '|size)-\\[(\\d+(?:\\.\\d+)?)px\\]').exec(className)?.[1];
        const spacing = new RegExp('(?:^|\\s)(?:' + axis + '|size)-(\\d+(?:\\.\\d+)?)(?=\\s|$)').exec(className)?.[1];
        const minimum = new RegExp('(?:^|\\s)min-' + axis + '-|(?:^|;)\\s*min-(?:' + physicalName + '|' + logicalName + ')\\s*:').test(className + ';' + style);
        return !minimum && (number(pixel) < 44 || number(spacing) * 4 < 44);
      };
      if (smallDimension('w', 'width', 'inline-size') || smallDimension('h', 'height', 'block-size')) mark('small-touch-target');
      const customHover = /\bhover:/.test(className) || blocks.some((block) => /:hover\b/.test(block.selector) && matches(block.selector.replace(/:hover\b/g, ''), name, tag));
      if (name === 'button' && customHover && !/\bactive:/.test(className) && !blocks.some((block) => /:active\b/.test(block.selector) && matches(block.selector.replace(/:active\b/g, ''), name, tag))) mark('missing-press-state');
    }
    if (!voidTags.test(name) && !/\/\s*>$/.test(tag)) parents.push({ name, card, index });
  }
}
