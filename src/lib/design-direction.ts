export const designMoves = ['bolder', 'quieter', 'distill', 'typeset', 'layout', 'animate', 'harden', 'clarify', 'colorize', 'cjk_polish'] as const;
export const designTargets = ['hero', 'cards', 'pricing', 'dashboard', 'table', 'modal', 'form', 'navigation', 'page'] as const;
export const designStacks = ['css', 'tailwind', 'react-tailwind'] as const;
type Move = typeof designMoves[number];
type Target = typeof designTargets[number];

const targets: Record<Target, { region: string; unit: string; anchor: string; measure: string; size: number; gap: number }> = {
  hero: { region: 'hero', unit: 'headline', anchor: 'primary call to action', measure: '12ch', size: 56, gap: 24 },
  cards: { region: 'card-grid', unit: 'card title', anchor: 'card title link', measure: '28ch', size: 22, gap: 16 },
  pricing: { region: 'plan-grid', unit: 'plan price', anchor: 'plan selection button', measure: '34ch', size: 40, gap: 20 },
  dashboard: { region: 'dashboard', unit: 'primary metric', anchor: 'date range and primary metric', measure: '26ch', size: 32, gap: 16 },
  table: { region: 'data-table', unit: 'column header', anchor: 'primary sort control', measure: '22ch', size: 16, gap: 12 },
  modal: { region: 'dialog-content', unit: 'dialog title', anchor: 'primary dialog action', measure: '48ch', size: 24, gap: 16 },
  form: { region: 'form-fields', unit: 'field label', anchor: 'form submit and error summary', measure: '48ch', size: 18, gap: 16 },
  navigation: { region: 'site-navigation', unit: 'active item', anchor: 'current section and menu toggle', measure: '18ch', size: 18, gap: 12 },
  page: { region: 'page-content', unit: 'page title', anchor: 'first task action', measure: '64ch', size: 40, gap: 24 },
};
type Profile = typeof targets[Target];
type Play = { objective: string; changes: string[]; avoid: string[]; checks: string[]; css: [string, string]; tw: [string, string]; part?: 'unit' | 'anchor' };
const moves: Record<Move, (p: Profile) => Play> = {
  bolder: (p) => ({
    objective: 'Make the ' + p.unit + ' the first thing the eye settles on.',
    changes: ['Set the ' + p.unit + ' to ' + p.size + 'px at ≥768px and ' + Math.round(p.size * .78) + 'px below that.', 'Set heading weight to 700 and supporting text to 400.', 'Give the ' + p.unit + ' ' + p.gap + 'px of block-end space.', 'Keep 1 filled accent treatment for the ' + p.anchor + '.'],
    avoid: ['Two filled actions of equal weight.', 'Heavy weights on both labels and body text.', 'Low-contrast text over decorative fills.'],
    checks: ['At 320px the ' + p.unit + ' wraps without clipping.', 'Supporting text has a measured contrast of at least 4.5:1.'],
    css: ['font-size: 1rem; font-weight: 500;', 'font-size: clamp(' + Math.round(p.size * .78) + 'px, 7vw, ' + p.size + 'px); font-weight: 700; margin-block-end: ' + p.gap + 'px;'],
    tw: ['text-base font-medium', 'text-[clamp(' + Math.round(p.size * .78) + 'px,7vw,' + p.size + 'px)] font-bold [margin-block-end:' + p.gap + 'px]'], part: 'unit',
  }),
  quieter: (p) => ({
    objective: 'Reduce visual competition around the ' + p.anchor + '.',
    changes: ['Replace raised section shadows with a single 1px neutral border.', 'Use 1 accent surface for the ' + p.anchor + '.', 'Separate adjacent groups by ' + p.gap + 'px.', 'Set secondary text to a token meeting 4.5:1 contrast.'],
    avoid: ['A border around every line of content.', 'Lowering text opacity to imply hierarchy.', 'Accent fills on static labels.'],
    checks: ['At most one filled accent is visible within the ' + p.region + '.', 'Every secondary label passes 4.5:1 on its actual surface.'],
    css: ['box-shadow: 0 12px 32px #0003; border: 2px solid currentColor;', 'box-shadow: none; border: 1px solid var(--border, #b9bcc2); gap: ' + p.gap + 'px;'],
    tw: ['shadow-xl border-2', 'shadow-none border border-[var(--border,#b9bcc2)] gap-[' + p.gap + 'px]'],
  }),
  distill: (p) => ({
    objective: 'Let the user complete the main action inside the ' + p.region + ' without scanning duplicates.',
    changes: ['Keep 1 primary instance of the ' + p.anchor + '.', 'Limit each ' + p.unit + ' to 2 lines at 390px through copy editing.', 'Group supporting material behind 1 descriptive disclosure when optional.', 'Keep ' + p.gap + 'px between the primary and optional groups.'],
    avoid: ['Repeated section headings with identical meanings.', 'Ellipses on the only description of an action.', 'Hiding required terms or form fields in a disclosure.'],
    checks: ['At 390px every required action still has a visible label.', 'Tab order reaches the primary action before optional disclosure content.'],
    css: ['display: flex; gap: 4px; flex-wrap: nowrap;', 'display: flex; flex-wrap: wrap; gap: ' + p.gap + 'px; min-inline-size: 0;'],
    tw: ['flex flex-nowrap gap-1', 'flex flex-wrap gap-[' + p.gap + 'px] [min-inline-size:0]'],
  }),
  typeset: (p) => ({
    objective: 'Set a readable measure and a consistent vertical rhythm for the ' + p.unit + '.',
    changes: ['Limit the text to ' + p.measure + ' of inline measure.', 'Use line-height 1.2 for the ' + p.unit + ' and 1.6 for explanatory copy.', 'Use 16px body type and at least 13px secondary type.', 'Add 8px between the title and its supporting line.'],
    avoid: ['Using tracking to stretch copy across the whole grid.', 'Forcing line breaks for one screen size.', 'Using font weights that are absent from the loaded face.'],
    checks: ['At 200% zoom, the ' + p.unit + ' wraps inside its container.', 'The primary reading measure stays at or below ' + p.measure + '.'],
    css: ['line-height: 1; white-space: nowrap;', 'max-inline-size: ' + p.measure + '; line-height: 1.2; overflow-wrap: anywhere;'],
    tw: ['leading-none whitespace-nowrap', '[max-inline-size:' + p.measure + '] leading-[1.2] [overflow-wrap:anywhere]'], part: 'unit',
  }),
  layout: (p) => ({
    objective: 'Align the ' + p.region + ' with stable spacing as available width changes.',
    changes: ['Set grid tracks to shrink with minmax(0, 1fr).', 'Use ' + p.gap + 'px between sibling groups.', 'Keep a single column below 640px for paired subgroups.', 'Give nested flex and grid children min-inline-size: 0 and test an 80-character token.'],
    avoid: ['Fixed pixel widths on both columns.', 'A negative margin used to fake alignment.', 'Changing DOM reading order with grid placement.'],
    checks: ['Page scrollWidth equals clientWidth at 320px and 390px.', 'Above 640px paired groups share aligned edges.'],
    css: ['display: grid; grid-template-columns: 320px 320px;', 'display: grid; grid-template-columns: minmax(0, 1fr); gap: ' + p.gap + 'px;'],
    tw: ['grid grid-cols-[320px_320px]', 'grid grid-cols-1 sm:grid-cols-2 gap-[' + p.gap + 'px]'],
  }),
  animate: (p) => ({
    objective: 'Use a brief press response to confirm activation of the ' + p.anchor + '.',
    changes: ['Translate the action 1px on press.', 'Return to rest with a 140ms decelerating transform transition.', 'Keep the hit area at least 44 × 44px.', 'With reduced motion, replace travel with a 2px inset press outline.'],
    avoid: ['Animation that delays the click handler.', 'Transitioning width, height, or all properties.', 'An infinite accent pulse on the main action.'],
    checks: ['Press feedback starts in the first rendered frame.', 'Reduced-motion mode applies zero translation.'],
    css: ['transition: all 600ms ease-in;', 'transition: transform 140ms cubic-bezier(.2,.75,.25,1);'],
    tw: ['transition-all duration-[600ms] ease-in', 'min-h-11 min-w-11 motion-safe:transition-transform motion-safe:duration-[140ms] motion-safe:ease-[cubic-bezier(.2,.75,.25,1)] motion-safe:active:[transform:translateY(1px)] motion-reduce:active:outline-2'],
    part: 'anchor',
  }),
  harden: (p) => ({
    objective: 'Keep the ' + p.anchor + ' usable under keyboard input, zoom, and long content.',
    changes: ['Set the interactive target to at least 44 × 44px.', 'Paint a 2px focus outline with a 3px offset.', 'Test at 200% zoom with an 80-character unbroken string.', 'Reserve a 1-line status slot for success and failure messages.'],
    avoid: ['Outline resets without a replacement.', 'Clipped focus rings in tight wrappers.', 'Pointer-only actions implemented on static elements.'],
    checks: ['Keyboard focus is visible against adjacent colors at 3:1 or better.', 'Tab, Enter, and Space reach and activate the intended controls.'],
    css: ['outline: none; min-height: 28px;', 'min-block-size: 44px; min-inline-size: 44px;'],
    tw: ['outline-none min-h-7', 'min-h-11 min-w-11 focus-visible:outline-2 focus-visible:outline-offset-[3px]'], part: 'anchor',
  }),
  clarify: (p) => ({
    objective: 'Make the relationship between the ' + p.unit + ' and the ' + p.anchor + ' legible.',
    changes: ['Put 8px between a label and its explanation.', 'Put ' + p.gap + 'px between separate groups.', 'Use 1 action verb in the primary action label.', 'Keep status and error copy within 1 element of the affected control.'],
    avoid: ['Tooltips as the only source of instructions.', 'Generic action labels repeated for different outcomes.', 'Errors expressed by color alone.'],
    checks: ['Every action has a unique name in its group.', 'At 320px, the label remains directly adjacent to the control.'],
    css: ['display: grid; gap: 2px;', 'display: grid; gap: ' + p.gap + 'px;'],
    tw: ['grid gap-0.5', 'grid gap-[' + p.gap + 'px]'],
  }),
  colorize: (p) => ({
    objective: 'Use a coherent palette with one clear role for color around the ' + p.anchor + '.',
    changes: ['Define 3 semantic tokens for surface, ink, and accent.', 'Use the accent on 1 main action in the region.', 'Meet 4.5:1 for text and 3:1 for control boundaries.', 'Pair each of the 3 status roles with explicit text or an icon.'],
    avoid: ['Unlabeled colored dots as status indicators.', 'New hex values added inside individual components.', 'A gradient behind small body text.'],
    checks: ['Default and hover combinations both pass contrast.', 'All statuses remain distinguishable in grayscale.'],
    css: ['background: #6366f1; color: #fff;', 'background: var(--action, #12473c); color: var(--on-action, #fff);'],
    tw: ['bg-[#6366f1] text-white', 'bg-[var(--action,#12473c)] text-[color:var(--on-action,#fff)]'], part: 'anchor',
  }),
  cjk_polish: (p) => ({
    objective: 'Set the ' + p.unit + ' and supporting copy for readable Chinese and Japanese text.',
    changes: ['Use a locale-appropriate CJK face after the primary Latin face.', 'Use 1.7 line height on body copy and 1.5 on the ' + p.unit + '.', 'Cap long CJK lines at 34 ideographs.', 'Set language on the text region and test 80 unspaced ideographs plus a long URL.'],
    avoid: ['Applying Latin uppercase tracking to Han glyphs.', 'Faux italics for CJK emphasis.', 'Using break-all on normal prose.'],
    checks: ['Closing punctuation does not start a line in the sample paragraph.', 'An 80-character CJK title wraps without horizontal scroll.'],
    css: ['word-break: break-all; letter-spacing: .14em; line-height: 1.2;', 'line-height: 1.7; line-break: strict; overflow-wrap: anywhere; max-inline-size: 34ic;'],
    tw: ['break-all tracking-[.14em] leading-tight', 'leading-[1.7] [line-break:strict] [overflow-wrap:anywhere] [max-inline-size:34ic]'],
  }),
};
export function steerDesignMove({ move, target = 'page', stack = 'css' }: { move: Move; target?: Target; stack?: typeof designStacks[number] }) {
  const profile = targets[target];
  const play = moves[move](profile);
  const selector = '.' + profile.region + (play.part ? '__' + play.part : '');
  const element = play.part === 'anchor' ? 'button' : play.part === 'unit' ? 'span' : 'div';
  const attrs = element === 'button' ? ' type="button"' : '';
  const label = play.part ? (play.part === 'unit' ? profile.unit : profile.anchor) : 'Content';
  const styled = (value: string) => selector + ' { ' + value + ' }';
  const classAttr = stack === 'react-tailwind' ? 'className' : 'class';
  const utility = (value: string) => '<' + element + attrs + ' ' + classAttr + '="' + value + '">' + label + '</' + element + '>';
  let cssAfter = styled(play.css[1]);
  if (move === 'animate') cssAfter += '\n' + selector + ':active { transform: translateY(1px); }\n@media (prefers-reduced-motion: reduce) {\n  ' + selector + ' { transition: none; }\n  ' + selector + ':active { transform: none; outline: 2px solid currentColor; outline-offset: -2px; }\n}';
  if (move === 'harden') cssAfter += '\n' + selector + ':focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }';
  if (move === 'layout') cssAfter += '\n@media (min-width: 640px) { ' + selector + ' { grid-template-columns: repeat(2, minmax(0, 1fr)); } }';
  return { move, target, stack, objective: play.objective, doList: play.changes, dontList: play.avoid,
    cssDiffExample: stack === 'css' ? { before: styled(play.css[0]), after: cssAfter } : { before: utility(play.tw[0]), after: utility(play.tw[1]) },
    verificationChecks: play.checks,
  };
}

export const pageTypes = ['landing', 'dashboard', 'catalog', 'checkout', 'docs', 'auth', 'form', 'bilingual-cjk', 'rtl'] as const;
type Page = typeof pageTypes[number];
const stressTargets: Record<Page, [string, string, string]> = {
  landing: ['hero heading', 'testimonial grid', 'primary signup action'],
  dashboard: ['saved report title', 'activity table', 'export action'],
  catalog: ['product name', 'product grid', 'add-to-list action'],
  checkout: ['shipping recipient', 'order line items', 'place-order action'],
  docs: ['API identifier', 'navigation tree', 'copy example action'],
  auth: ['account identifier', 'account selector', 'sign-in action'],
  form: ['field label', 'repeatable rows', 'submit action'],
  'bilingual-cjk': ['translated article title', 'bilingual listing', 'language selector'],
  rtl: ['Arabic display name', 'mixed-direction records', 'filter action'],
};
export const defaultBreakpoints = ['320px', '390px', '768px', '1440px'];
export function stressTestUiChecklist({ pageType, breakpoints = defaultBreakpoints }: { pageType: Page; breakpoints?: string[] }) {
  const [text, list, action] = stressTargets[pageType];
  const cases = [
    { id: 'long-string', testCase: 'Replace the ' + text + ' with 80 ASCII letters, then 80 unspaced Han glyphs. Check the container and its siblings at every width.', failureMode: 'A min-content width pushes siblings or creates page-level horizontal scroll.', defensiveCss: '.content { min-inline-size: 0; overflow-wrap: anywhere; }' },
    { id: 'empty', testCase: 'Return zero records for the ' + list + ' with filters both off and on. Check that each empty state has a usable next action.', failureMode: 'A blank region looks like a loading failure or removes recovery controls.', defensiveCss: '.empty { min-block-size: 12rem; display: grid; place-items: center; text-align: center; }' },
    { id: 'overflow', testCase: 'Seed the ' + list + ' with 125 items. Scroll to the last item, select it, then shrink to the narrowest width.', failureMode: 'The panel expands past the viewport or traps page scroll.', defensiveCss: '.results { max-block-size: 65dvh; overflow: auto; scrollbar-gutter: stable; overscroll-behavior: contain; }' },
    { id: 'failed-image', testCase: 'Delay images by 3 seconds and fail every other image request. Compare card geometry before and after the response.', failureMode: 'The text jumps when an asset arrives or the failed element collapses.', defensiveCss: '.media { aspect-ratio: 4 / 3; inline-size: 100%; object-fit: cover; background: var(--surface-muted, #eee); }' },
    { id: 'network', testCase: 'Delay the response by 5 seconds, fail once, then retry the ' + action + '. Verify progress, recovery, and status announcement.', failureMode: 'Success appears before the response or the retry action moves while loading.', defensiveCss: '.status { min-block-size: 1.6em; overflow-wrap: anywhere; }' },
    { id: 'zoom', testCase: 'Set browser zoom to 200% and scroll from first control to last at each requested width.', failureMode: 'Actions become clipped by fixed height or a sticky header.', defensiveCss: '.view { min-inline-size: 0; max-inline-size: 100%; } .view :focus-visible { scroll-margin-block: 4rem; }' },
    { id: 'keyboard', testCase: 'Use only Tab, Shift+Tab, Enter and Esc. Where a modal is present, cycle focus twice, dismiss, and confirm focus returns to its trigger.', failureMode: 'Focus escapes the modal, disappears, or returns to the document start.', defensiveCss: ':focus-visible { outline: 2px solid currentColor; outline-offset: 3px; } dialog { overscroll-behavior: contain; }' },
    { id: 'repeat-action', testCase: 'Double-click the ' + action + ' within 100ms, then retry from slow-network state. Verify one underlying action and one outcome.', failureMode: 'Duplicate submissions, downloads, or item inserts.', defensiveCss: 'button[aria-busy="true"]:disabled { cursor: progress; }', behavior: 'Guard activation in the handler during the request. For persistent writes, reuse a server-validated idempotency key.' },
    { id: 'bidi', testCase: 'Switch between Japanese, Simplified Chinese, and Arabic. Insert an English URL and a short number into each localized string.', failureMode: 'Punctuation wraps by itself, mixed-direction text reorders, or side padding flips incorrectly.', defensiveCss: ':lang(ja), :lang(zh) { line-break: strict; line-height: 1.7; } .localized { padding-inline: 1rem; overflow-wrap: anywhere; }', behavior: 'Set lang and direction at the boundary. Isolate user-provided names with bdi or dir="auto".' },
  ];
  return { pageType, breakpoints, matrix: cases.map((test) => ({ ...test, breakpoints })) };
}
