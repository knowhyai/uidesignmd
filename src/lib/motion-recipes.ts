export const motionPatterns = ['tactile-button', 'card-hover-lift', 'popover-origin', 'tab-indicator', 'modal-sheet', 'stagger-list', 'drawer-slide', 'toast-enter', 'scroll-reveal', 'skeleton-shimmer'] as const;
export const motionStacks = ['css', 'tailwind', 'framer-motion'] as const;
type Pattern = typeof motionPatterns[number];
type State = { transform: string; opacity?: number };
type Recipe = { ms: number; from: State; to: State; notes: [string, string]; origin?: string };
const ease = [.2, .75, .25, 1];
const curve = 'cubic-bezier(' + ease.join(', ') + ')';
const recipes: Record<Pattern, Recipe> = {
  'tactile-button': { ms: 140, from: { transform: 'none' }, to: { transform: 'translateY(1px) scale(.98)' },
    notes: ['Keep the button’s hit box 44 × 44px or larger.', 'Activate the action immediately and let the transition reverse on release.'] },
  'card-hover-lift': { ms: 180, from: { transform: 'none' }, to: { transform: 'translateY(-3px)' },
    notes: ['Give keyboard focus the same lift as pointer hover.', 'Keep the wrapper position fixed so neighboring cards stay still.'] },
  'popover-origin': { ms: 160, from: { transform: 'scale(.97)', opacity: 0 }, to: { transform: 'none', opacity: 1 }, origin: 'var(--trigger-origin, top left)',
    notes: ['Set --trigger-origin at the trigger-facing corner after collision positioning.', 'Focus the first intended control as soon as the panel opens.'] },
  'tab-indicator': { ms: 200, from: { transform: 'translateX(0px)' }, to: { transform: 'translateX(var(--tab-x, 0px))' },
    notes: ['Set --tab-x to the selected tab offset from the track origin.', 'Give the indicator a fixed width and keep it out of the accessibility tree.'] },
  'modal-sheet': { ms: 260, from: { transform: 'translateY(18px)', opacity: 0 }, to: { transform: 'none', opacity: 1 },
    notes: ['Open a native dialog with showModal() or use full modal focus management.', 'Keep focus return and Escape independent of animation timing.'] },
  'stagger-list': { ms: 220, from: { transform: 'translateY(6px)', opacity: 0 }, to: { transform: 'none', opacity: 1 },
    notes: ['Stagger by 28ms and cap delay at 140ms.', 'Apply to the first visible items and keep navigation available during entrance.'] },
  'drawer-slide': { ms: 250, from: { transform: 'translateX(var(--drawer-edge, 100%))' }, to: { transform: 'none' },
    notes: ['Set --drawer-edge: -100% when the panel opens from the left.', 'Hide and restore focus using the drawer’s open state and trap focus for modal drawers.'] },
  'toast-enter': { ms: 200, from: { transform: 'translateY(8px)', opacity: 0 }, to: { transform: 'none', opacity: 1 },
    notes: ['Keep the live region mounted and avoid moving focus to a routine status.', 'Reserve enough reading time for the longest localized message.'] },
  'scroll-reveal': { ms: 240, from: { transform: 'translateY(10px)', opacity: 0 }, to: { transform: 'none', opacity: 1 },
    notes: ['Start with visible content and observe it once at 20% intersection.', 'Skip the reveal for any section already in the first viewport.'] },
  'skeleton-shimmer': { ms: 900, from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(100%)' },
    notes: ['Match the final content’s size and set aria-busy on its containing region.', 'Stop at three cycles and keep the placeholder static for reduced motion.'] },
};
const stateCss = ({ transform, opacity }: State) => 'transform: ' + transform + ';' + (opacity === undefined ? '' : ' opacity: ' + opacity + ';');
const animatedInput = (state: State) => JSON.stringify(state);
const markup = (pattern: Pattern, classes: string) => {
  if (pattern === 'tactile-button') return '<button type="button" class="' + classes + '">Save draft</button>';
  if (pattern === 'card-hover-lift') return '<a class="' + classes + '" href="/details">View details</a>';
  if (pattern === 'skeleton-shimmer') return '<div class="skeleton" aria-hidden="true"><span class="' + classes + '"></span></div>';
  if (pattern === 'tab-indicator') return '<span class="' + classes + '" aria-hidden="true"></span>';
  if (pattern === 'modal-sheet' || pattern === 'drawer-slide') return '<button type="button" data-open="' + pattern + '">Open details</button>\n'
    + '<dialog id="' + pattern + '" aria-label="Details"><section class="' + classes + '">\n'
    + '  <form method="dialog"><button>Close details</button></form>\n</section></dialog>';
  if (pattern === 'stagger-list') return '<ul>\n  <li class="' + classes + '" style="--item-index: 0">First item</li>\n  <li class="' + classes + '" style="--item-index: 1">Second item</li>\n</ul>';
  if (pattern === 'scroll-reveal') return '<section class="' + classes + '" data-reveal>Section content</section>';
  if (pattern === 'popover-origin') return '<button type="button" popovertarget="details-popover">Show details</button>\n'
    + '<div id="details-popover" popover class="' + classes + '">Popover content</div>';
  if (pattern === 'toast-enter') return '<div role="status"><span class="' + classes + '">Draft saved</span></div>';
  return '<aside class="' + classes + '">Drawer content</aside>';
};

export function getMotionRecipe({ pattern, stack = 'css' }: { pattern: Pattern; stack?: typeof motionStacks[number] }) {
  const recipe = recipes[pattern];
  const { ms, from, to, notes, origin } = recipe;
  const properties = from.opacity === undefined ? ['transform'] : ['transform', 'opacity'];
  const linear = pattern === 'skeleton-shimmer';
  const easing = linear ? 'cubic-bezier(0, 0, 1, 1)' : curve;
  const transition = properties.map((property) => property + ' ' + ms + 'ms ' + easing).join(', ');
  const cls = '.' + pattern;
  const stagger = pattern === 'stagger-list';
  const scroll = pattern === 'scroll-reveal';
  const dialog = pattern === 'modal-sheet' || pattern === 'drawer-slide';
  const popover = pattern === 'popover-origin';
  const toast = pattern === 'toast-enter';
  const toggle = ['tab-indicator', 'tactile-button', 'card-hover-lift'].includes(pattern);
  const frames = '@keyframes ' + pattern + ' {\n  from { ' + stateCss(from) + ' }\n  to { ' + stateCss(to) + ' }\n}';
  const skeleton = '.skeleton { position: relative; overflow: hidden; min-block-size: 4rem; background: #e5e7eb; }\n' +
    cls + ' { position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, #ffffffb3, transparent); }\n';
  const trigger = dialog ? 'dialog[open] ' + cls : popover ? cls + ':popover-open'
    : scroll ? cls + '[data-visible]' : cls;
  const variants = pattern === 'tactile-button' ? ':active' : pattern === 'card-hover-lift' ? ':focus-visible' : '';
  const lift = pattern === 'card-hover-lift' ? '\n@media (hover: hover) and (pointer: fine) { ' + cls + ':hover { ' + stateCss(to) + ' } }' : '';
  const delay = stagger ? ' animation-delay: min(calc(var(--item-index, 0) * 28ms), 140ms);' : '';
  let css = toggle
    ? cls + ' { ' + stateCss(variants ? from : to) + ' transition: ' + transition + '; }\n' + (variants ? cls + variants + ' { ' + stateCss(to) + ' }' : '') + lift
    : (linear ? skeleton : '') + frames + '\n' + trigger + ' { animation: ' + pattern + ' ' + ms + 'ms ' + easing + (linear ? ' 3;' : ' both;') +
      (origin ? ' transform-origin: ' + origin + ';' : '') + delay + ' }';
  const reducedMotion = linear ? 'animation: none; opacity: 0;' : pattern === 'tab-indicator' ? 'transition: none;' : 'animation: none; transition: none; transform: none; opacity: 1;';
  css += '\n@media (prefers-reduced-motion: reduce) {\n  ' + trigger + ' { ' + reducedMotion + ' }\n' +
    (variants ? '  ' + cls + variants + (lift ? ', ' + cls + ':hover' : '') + ' { transform: none; }\n' : '') + '}';
  const behavior = scroll ? "const observer = new IntersectionObserver((entries) => {\n  for (const entry of entries) if (entry.isIntersecting) {\n    entry.target.setAttribute('data-visible', '');\n    observer.unobserve(entry.target);\n  }\n}, { threshold: .2 });\nfor (const node of document.querySelectorAll('[data-reveal]')) {\n  if (node.getBoundingClientRect().top >= innerHeight) observer.observe(node);\n}" : dialog ? "const panel = document.getElementById('" + pattern + "');\n"
    + "document.querySelector('[data-open=" + pattern + "]').addEventListener('click', () => panel.showModal());" : undefined;
  const state = (value: string) => '[transform:' + value.replace(/ /g, '_') + ']';
  const twTransition = 'motion-safe:transition-[transform] motion-safe:duration-[' + ms + 'ms] motion-safe:ease-[cubic-bezier(' + ease.join(',') + ')]';
  let utilities = pattern === 'tactile-button' ? 'min-h-11 min-w-11 ' + twTransition + ' motion-safe:active:' + state(to.transform)
    : pattern === 'card-hover-lift' ? twTransition + ' motion-safe:hover:' + state(to.transform) + ' motion-safe:focus-visible:' + state(to.transform)
    : pattern === 'tab-indicator' ? twTransition + ' ' + state(to.transform)
    : (pattern === 'popover-origin' ? 'open:' : scroll ? 'data-[visible]:' : '') + 'motion-safe:animate-[' + pattern + '_' + ms +
      'ms_' + easing.replaceAll(' ', '') + (linear ? '_3]' : '_both]') + (stagger ? ' [animation-delay:min(calc(var(--item-index,0)*28ms),140ms)]' : '') +
      (origin ? ' [transform-origin:var(--trigger-origin,top_left)]' : '');
  if (linear) utilities = 'motion-safe:absolute motion-safe:inset-0 motion-safe:[transform:translateX(-100%)] motion-safe:bg-[linear-gradient(90deg,transparent,#ffffffb3,transparent)] ' + utilities;
  const twMarkup = markup(pattern, utilities);
  const tailwind = linear ? twMarkup.replace('class="skeleton"', 'class="relative min-h-16 overflow-hidden bg-gray-200"') : twMarkup;
  const hooks = [dialog ? 'useEffect' : '', scroll || dialog ? 'useRef' : '', dialog || popover ? 'useState' : ''].filter(Boolean);
  const reactStart = (hooks.length ? "import { " + hooks.join(', ') + " } from 'react';\n" : '') +
    "import { motion, useReducedMotion" + (scroll ? ', useInView' : '') + " } from 'motion/react';";
  const reactTransition = JSON.stringify({ duration: ms / 1000, ease: linear ? [0, 0, 1, 1] : ease, ...(linear ? { repeat: 2 } : {}) });
  const reactFinal = animatedInput(to);
  const reactFrom = animatedInput(from);
  const reactScroll = JSON.stringify({ transform: [from.transform, to.transform], opacity: [0, 1] });
  const component = pattern === 'card-hover-lift' ? 'a' : pattern === 'tactile-button' ? 'button'
    : stagger ? 'li' : linear || pattern === 'tab-indicator' || toast ? 'span' : 'div';
  const reactAttrs = [
    component === 'a' ? 'href="/details"' : component === 'button' ? 'type="button" style={{ minHeight: 44, minWidth: 44 }}' : '',
    scroll ? 'ref={ref}' : '',
    linear || pattern === 'tab-indicator' ? 'aria-hidden="true"' : '',
    pattern === 'tactile-button' ? 'whileTap={reduce ? undefined : ' + reactFinal + '}' : '',
    pattern === 'card-hover-lift' ? 'whileHover={reduce ? undefined : ' + reactFinal + '} whileFocus={reduce ? undefined : ' + reactFinal + '}' : '',
    pattern === 'tab-indicator' ? 'initial={false} animate={{ x: offset }}' : '',
    !toggle ? 'initial={' + (scroll ? 'false' : 'reduce ? false : ' + reactFrom) + '} animate={' +
      (scroll ? 'reduce || !visible ? ' + reactFinal + ' : ' + reactScroll : reactFinal) + '}' : '',
    origin ? 'style={{ transformOrigin: "var(--trigger-origin, top left)" }}' : '',
    linear ? 'style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, #ffffffb3, transparent)" }}' : '',
    'transition={reduce ? { duration: 0 } : ' + (stagger ? '{ ...' + reactTransition + ', delay: Math.min(index * .028, .14) }' : reactTransition) + '}',
  ].filter(Boolean).join('\n    ');
  const params = pattern === 'tab-indicator' ? '{ offset = 0 }' : stagger ? '{ index = 0, children }' : toast ? '{ message }' : '';
  const label = linear || pattern === 'tab-indicator' ? '' : stagger ? '{children}'
    : toast ? '{message}' : dialog ? '<form method="dialog"><button>Close details</button></form>'
    : pattern === 'tactile-button' ? 'Save draft' : pattern === 'card-hover-lift' ? 'View details' : 'Content';
  const motionTag = '<motion.' + component + '\n    ' + reactAttrs + '\n  >' + label + '</motion.' + component + '>';
  const byPattern = {
    'skeleton-shimmer': '<div aria-hidden="true" style={{ position: "relative", overflow: "hidden", minHeight: 64, background: "#e5e7eb" }}>{!reduce && ' + motionTag + '}</div>',
    'toast-enter': '<div role="status">{message && <span key={message}>' + motionTag + '</span>}</div>',
    'popover-origin': '<>\n    <button type="button" popoverTarget="recipe-popover">Show details</button>\n    <div id="recipe-popover" popover="auto" onToggle={(event) => setOpen(event.newState === "open")}>\n      {open && ' + motionTag + '}\n    </div>\n  </>',
  } as const;
  const dialogMarkup = '<>\n    <button type="button" onClick={() => setOpen(true)}>Open details</button>\n'
    + '    <dialog ref={ref} aria-label="Details" onClose={() => setOpen(false)}>{open && ' + motionTag + '}</dialog>\n  </>';
  const reactInner = dialog ? dialogMarkup : pattern in byPattern ? byPattern[pattern as keyof typeof byPattern] : motionTag;
  const react = reactStart + '\n\nexport function MotionRecipe(' + params + ') {\n  const reduce = useReducedMotion();\n' +
    (scroll ? '  const ref = useRef(null);\n  const visible = useInView(ref, { amount: .2, once: true });\n' : '') +
    (dialog ? '  const ref = useRef(null);\n' : '') +
    (dialog || popover ? '  const [open, setOpen] = useState(false);\n' : '') +
    (dialog ? '  useEffect(() => { if (open && !ref.current.open) ref.current.showModal(); }, [open]);\n' : '') +
    '  return (\n  ' + reactInner + '\n  );\n}';
  return { pattern, stack, easing, durationMs: ms, properties,
    ...(stagger ? { staggerMs: 28, maxStaggerDelayMs: 140 } : {}),
    ...(linear ? { iterations: 3 } : {}),
    reducedMotion: stack === 'framer-motion' ? 'useReducedMotion() applies the settled state with duration: 0 and skips repeated shimmer.' : '@media (prefers-reduced-motion: reduce) applies the settled state immediately.',
    code: stack === 'css' ? { html: markup(pattern, pattern), css, ...(behavior ? { js: behavior } : {}) }
      : stack === 'tailwind' ? { html: tailwind, ...(!toggle ? { css: frames } : {}), ...(behavior ? { js: behavior } : {}) }
      : { jsx: react },
    craftNotes: [...notes, ...(toggle ? ['Change the underlying application state independently of the visual transition.'] : [])],
  };
}
