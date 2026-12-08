export const blueprintLocales = ['en', 'zh', 'ja', 'ar'] as const;
type Locale = typeof blueprintLocales[number];
const redlineOrder = ['Spacing', 'Color', 'Icons', 'Copy', 'Type', 'Layout', 'Details', 'Visuals', 'Motion'];
const typography = {
  zh: {
    lang: 'zh-Hans', dir: 'ltr',
    fontStack: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
    lineHeight: 1.7, measure: '34ic',
    punctuation: 'Use full-width Chinese punctuation and line-break: strict. Keep URLs and long Latin tokens breakable inside the text column.',
    logicalCss: 'max-inline-size: 34ic; padding-inline: 1rem; margin-block: 0; line-break: strict; overflow-wrap: anywhere;',
  },
  ja: {
    lang: 'ja', dir: 'ltr',
    fontStack: '"Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif',
    lineHeight: 1.75, measure: '35ic',
    punctuation: 'Use line-break: strict for kinsoku shori and keep closing punctuation off the start of a line. Use weight or emphasis marks instead of faux italics.',
    logicalCss: 'max-inline-size: 35ic; padding-inline: 1rem; margin-block: 0; line-break: strict; overflow-wrap: anywhere;',
  },
  ar: {
    lang: 'ar', dir: 'rtl',
    fontStack: '"Noto Sans Arabic", "Segoe UI", Tahoma, sans-serif',
    lineHeight: 1.75, measure: '60ch',
    punctuation: 'Use Arabic punctuation in Arabic sentences. Isolate interpolated IDs and names with bdi or dir="auto", and mirror only directional icons.',
    logicalCss: 'max-inline-size: 60ch; padding-inline: 1rem; inset-inline-start: 0; text-align: start; letter-spacing: normal;',
  },
};
const directions = [
  {
    matches: /dashboard|metric|report|analysis|analytics|仪表盘|报表|لوحة/i,
    character: 'Dense enough to compare two periods. Put numbers on a common baseline and reserve weight for the leading change.',
    world: 'A monitoring console with aligned columns, quiet rules and one chart beside the selected metric.',
    signatureMoment: 'Select a date range and pin the change against the previous period beside the current value.',
    quietChromeRule: 'Leave filters as neutral controls and use filled emphasis for the leading action only.',
    bans: ['Equal-weight KPI tiles before the primary metric.', 'A second box around each value inside a table row.', 'Unlabeled colored charts and decorative sparklines.'],
  },
  {
    matches: /pricing|checkout|payment|billing|订阅|价格|دفع/i,
    character: 'Exact about amounts and commitments. Give each price and its billing interval a shared baseline.',
    world: 'A short comparison sheet with aligned costs, a plain language summary and one decisive next step.',
    signatureMoment: 'Changing the billing interval updates the total and renewal terms together in one reserved region.',
    quietChromeRule: 'Keep plan labels and footnotes on quiet surfaces with readable contrast.',
    bans: ['A decoy plan made oversized before benefits can be compared.', 'Discount badges carrying the only billing explanation.', 'A purchase button inside every feature row.'],
  },
  {
    matches: /docs|reference|documentation|文档|توثيق/i,
    character: 'Built for scanning and returning. Use recognizable section labels with stable line lengths.',
    world: 'A readable manual with one persistent navigation rail and examples beside the relevant instructions.',
    signatureMoment: 'Opening a deep link highlights the current section and places the smallest runnable example in view.',
    quietChromeRule: 'Keep code controls local to their block and reserve nav emphasis for the current location.',
    bans: ['A promotional hero before navigation.', 'A card grid duplicating the table of contents.', 'Syntax color as the sole marker of an interactive control.'],
  },
  {
    matches: /landing|homepage|hero|portfolio|marketing|首页|着陆页/i,
    character: 'Specific and deliberate. Lead with one outcome, one piece of evidence, and a visible next action.',
    world: 'An editorial spread organized around a real product specimen with room for a short caption.',
    signatureMoment: 'The first product sample responds to one input and shows the resulting change in place.',
    quietChromeRule: 'Keep secondary links in the header neutral and reserve the filled color for the main action.',
    bans: ['A centered claim over a full-viewport gradient.', 'Three identical feature cards immediately after the opening.', 'Floating glows around unsupported claims.'],
  },
];
const fallback = {
  character: 'Patient and task-oriented. Place labels next to their controls and make completion states brief and specific.',
  world: 'A working surface organized by task order, with aligned groups and a quiet secondary rail.',
  signatureMoment: 'The first completed action updates its nearby result and leaves the next action in view.',
  quietChromeRule: 'Keep persistent navigation neutral and reserve the accent for the current step and primary action.',
  bans: ['A welcome banner above the first useful control.', 'Equal prominence for optional and required actions.', 'Cards nested around simple field groups.'],
};
export function blueprintDirection(goal: string, locale: Locale = 'en', antiTemplate = true) {
  const { character, world, signatureMoment, quietChromeRule, bans } = directions.find(({ matches }) => matches.test(goal)) ?? fallback;
  return {
    artDirection: { product: goal.replace(/\s+/g, ' '), character, world, signatureMoment, quietChromeRule },
    antiTemplateBans: antiTemplate ? bans : [],
    redlineOrder,
    ...(locale === 'en' ? {} : { localeTypography: typography[locale] }),
  };
}
