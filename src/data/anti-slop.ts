export const antiSlopRules = [
  {
    focus: 'hero', title: 'Hero section', summary: 'Lead with the task someone can complete.',
    diffs: [
      { before: 'Purple and magenta glow', after: 'White surface and ink headline', why: 'The content supplies the focal point.' },
      { before: '“Supercharge ✨” badge', after: 'Name the product outcome', why: 'Readers know what they can do on this page.' },
      { before: 'Decorative background blobs', after: 'Hairline preview of the workflow', why: 'The preview shows how the product works.' },
    ],
  },
  {
    focus: 'cards', title: 'Feature cards', summary: 'Give each feature a specific job and a proof point.',
    diffs: [
      { before: 'Emoji heading on every card', after: 'Short, descriptive title', why: 'Titles scan cleanly across the row.' },
      { before: 'Glow around every surface', after: '1px hairline and white canvas', why: 'Boundaries stay visible without competing with text.' },
      { before: '“Powerful” and “seamless”', after: 'Show an actual field, limit, or action', why: 'Readers can judge the capability.' },
    ],
  },
  {
    focus: 'pricing', title: 'Pricing cards', summary: 'Make plans easy to compare at a glance.',
    diffs: [
      { before: 'Flaming “MOST POPULAR” pill', after: 'Invert the featured card to #171717', why: 'One surface establishes the hierarchy.' },
      { before: 'Cramped gradients and shadows', after: 'Align prices, units, and actions', why: 'The two plans share a common reading order.' },
      { before: 'Identical glowing CTAs', after: 'Use one high-contrast featured CTA', why: 'Users see the recommended action quickly.' },
    ],
  },
  {
    focus: 'buttons', title: 'Buttons and press feel', summary: 'Make activation immediate and keep action priority clear.',
    diffs: [
      { before: 'Diffused glow on hover', after: 'Subtle fill change on fine pointers', why: 'The layout and text remain stable.' },
      { before: 'Delayed bounce', after: 'scale(0.97) on press with a 160ms release', why: 'Feedback follows the pointer.' },
      { before: 'Two equally loud actions', after: 'Ink primary and outlined secondary', why: 'Each action has a clear priority.' },
    ],
  },
  {
    focus: 'dashboard', title: 'KPI strip', summary: 'Set a stable reading order for changing metrics.',
    diffs: [
      { before: 'Pulsing green status dots', after: 'Plain signed deltas with a named period', why: 'The status is readable without color or movement.' },
      { before: 'Proportional digits in mixed weights', after: 'Mono digits with tabular-nums', why: 'Columns stay aligned as values change.' },
      { before: 'Cards with mismatched padding', after: 'Shared baseline and separators', why: 'Readers can compare values in one scan.' },
    ],
  },
  {
    focus: 'motion', title: 'Popover and menu motion', summary: 'Tie the entrance to the control that opened it.',
    diffs: [
      { before: 'Center-origin scale', after: 'Set transform-origin at the trigger corner', why: 'The menu appears attached to its source.' },
      { before: 'Slow ease-in', after: '160ms cubic-bezier(0.23,1,0.32,1)', why: 'The menu responds immediately and settles quickly.' },
      { before: 'Large scale jump', after: 'Transition opacity and scale(0.96) to 1', why: 'Labels stay legible during entry. Respect reduced motion.' },
    ],
  },
  {
    focus: 'typography', title: 'Typography and spacing', summary: 'Give the heading, supporting line, and action a consistent rhythm.',
    diffs: [
      { before: 'All-caps display at weight 900', after: 'Sentence case at weight 600', why: 'Words keep recognizable shapes.' },
      { before: 'Arbitrary margins on every block', after: 'Use a 4px spacing scale', why: 'Related elements read as a group.' },
      { before: 'Wide tracking everywhere', after: 'Tighten display tracking and retain body spacing', why: 'Display and reading text serve different jobs.' },
    ],
  },
  {
    focus: 'forms', title: 'Form validation and states', summary: 'Keep the next correction beside the field.',
    diffs: [
      { before: 'Heavy red box glow', after: 'Hairline focus ring and aria-invalid', why: 'Focus and validation are independently available.' },
      { before: '“Something went wrong”', after: 'Name the correction underneath the input', why: 'People know how to recover.' },
      { before: 'Detached alert that shifts the form', after: 'Reserve feedback space and link with aria-describedby', why: 'The error stays connected visually and programmatically.' },
    ],
  },
] as const;

export const antiSlopRulesText = antiSlopRules.map(({ title, summary, diffs }) =>
  `## ${title}\n\n${summary}\n\n${diffs.map(({ before, after, why }) => `- Replace ${before} with ${after}. ${why}`).join('\n')}`
).join('\n\n');
