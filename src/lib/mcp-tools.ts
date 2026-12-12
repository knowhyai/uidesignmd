import { auditLocales, type AuditOptions } from './ui-audit-craft.ts';
import { blueprintDirection, blueprintLocales } from './blueprint-direction.ts';
import { designMoves, designStacks, designTargets, pageTypes, steerDesignMove, stressTestUiChecklist } from './design-direction.ts';
import { extractDesignTokens } from './design-token-extractor.ts';
import { getMotionRecipe, motionPatterns, motionStacks } from './motion-recipes.ts';
import { exportTheme, themeFormats, type ThemeFormat } from './theme-export.ts';
import { SITE_URL } from '../config/site.ts';
import { asset, dataset, editDistance, MissingEntry, normalize, resolveSystem, type AssetReader, type System } from './mcp-data.ts';
import { ToolInputError } from './tool-input.ts';
import { auditFrameworks, auditUiCode, type AuditFramework } from './ui-code-auditor.ts';
import { checkColorContrast } from './color-contrast.ts';
import { appearances, generateSectionLayout, sections, sectionStacks, type Appearance, type Section, type SectionStack } from './section-generator.ts';
import { fontStyles, generateDesignMd, moods, surfaces } from './custom-design-md.ts';

import { briefGoals, briefVibes, clarifyDesignBrief, devicePriorities } from './mcp-brief.ts';
import { slideTypes, surfaceSpecs } from './mcp-surface-specs.ts';
import { designSurface, surfaceLocales } from './mcp-surfaces.ts';
import { getDesignTechnique, techniqueCategories, techniqueSlugs } from './mcp-techniques.ts';
import { browserGateChecklist, gateIndustries, gateLocales } from './browser-gate.ts';
import { designLocales, reviewFormats, reviewUxCopyAndA11y } from './ux-copy-review.ts';
import { generateDesignHandoff, handoffTargets } from './design-handoff.ts';

export { ToolInputError } from './tool-input.ts';

export const endpoint = `${SITE_URL}/api/mcp`;
export const protocolVersion = '2025-03-26';
export const supportedProtocolVersions = ['2025-11-25', '2025-06-18', protocolVersion, '2024-11-05'];
export const serverInfo = { name: 'uidesignmd', version: '5.0.0' };
export const claudeCommand = `claude mcp add --transport http uidesignmd ${endpoint}`;
export const codexCommand = `codex mcp add uidesignmd --url ${endpoint}`;
export const labPaths = { motion: '/motion-lab/', scroll: '/scroll-lab/', vfx: '/vfx-controls/' };

export function registryUrl(id: string) {
  return `${SITE_URL}/r/${id}.json`;
}
export function registryCommand(id: string) {
  return `npx shadcn@latest add ${registryUrl(id)}`;
}

const focusAreas = ['all', 'hero', 'cards', 'pricing', 'buttons', 'dashboard', 'motion', 'typography', 'forms'] as const;
type Property = { type: 'string'; maxLength?: number; minLength?: number; enum?: readonly string[]; pattern?: string; default?: string }
  | { type: 'boolean'; default?: boolean }
  | { type: 'integer'; minimum: number; maximum: number }
  | { type: 'array'; minItems?: number; maxItems: number; items: Property; default?: readonly string[] }
  | { type: 'object'; properties: Record<string, Property>; additionalProperties: false }
  | { anyOf: readonly [{ type: 'string'; maxLength: number }, { type: 'array'; maxItems: number; items: { type: 'string'; maxLength: number } }] };
const iconSets = ['lucide', 'tabler', 'ph', 'heroicons', 'simple-icons', 'mdi'];
const keywords = { anyOf: [{ type: 'string', maxLength: 400 }, { type: 'array', maxItems: 8, items: { type: 'string', maxLength: 100 } }] } as const;
const text = { type: 'string', maxLength: 200 } as const;
const identifier = { type: 'string', minLength: 1, maxLength: 120 } as const;
const resultLimit = (maximum: number) => ({ type: 'integer', minimum: 1, maximum }) as const;
const choice = (values: readonly string[], defaultValue?: string): Property => ({ type: 'string', enum: values, ...(defaultValue && { default: defaultValue }) });
const tokenValues = { type: 'array', maxItems: 100, items: { type: 'string', minLength: 1, maxLength: 200 } } as const;
function schema(properties: Record<string, Property>, required: string[] = []) {
  return { type: 'object', properties, ...(required.length && { required }), additionalProperties: false };
}

export const legacyTools = [
  { name: 'search_design_systems', label: 'Design systems', description: 'Search 84 MIT design references by brand, category, swatch, or font.', inputSchema: schema({ query: text, category: text, limit: resultLimit(84) }) },
  { name: 'get_design_md', label: 'DESIGN.md', description: 'Read compact design rules and tokens or the full MIT DESIGN.md.', inputSchema: schema({ slug: identifier, mode: { type: 'string', enum: ['compact', 'full'] } }, ['slug']) },
  { name: 'get_interaction_snippet', label: 'Interactions', description: 'Find runnable Motion, Scroll, and VFX patterns with prompts and shadcn install commands.', inputSchema: schema({ query: text, lab: { type: 'string', enum: Object.keys(labPaths) }, id: identifier, limit: resultLimit(42) }) },
  { name: 'search_ui_guides', label: 'UI guides', description: 'Search 156 UI/UX patterns and retrieve their implementation briefs.', inputSchema: schema({ query: text, category: text, limit: resultLimit(156) }) },
  { name: 'audit_anti_ai_slop', label: 'Anti-Slop audit', description: 'Retrieve concrete UI audit rules and before/after engineering diffs.', inputSchema: schema({ focus: { type: 'string', enum: focusAreas } }) },
  { name: 'search_icons', label: 'SVG icons', description: 'Find licensed inline SVG icons by name in six self-hosted collections.', inputSchema: schema({ query: identifier, set: { type: 'string', enum: iconSets }, limit: resultLimit(20) }, ['query']) },
  { name: 'compose_ui_blueprint', label: 'UI blueprint', description: 'Compose a concise UI build brief with design tokens, interaction code, guide rules, and audit checks.', inputSchema: schema({ designSystem: identifier, goal: { type: 'string', minLength: 1, maxLength: 400 }, interactions: keywords, guides: keywords, stack: { type: 'string', enum: ['vanilla', 'tailwind', 'react-tailwind'] }, locale: choice(blueprintLocales, 'en'), antiTemplate: { type: 'boolean', default: true } }, ['goal']) },
  { name: 'export_theme_tokens', label: 'Theme tokens', description: 'Export contrast-safe Tailwind v4, shadcn/ui, or CSS variables for a design system.', inputSchema: schema({ slug: identifier, format: { type: 'string', enum: themeFormats } }, ['slug']) },
  { name: 'audit_ui_code', label: 'Audit code', description: 'Audit HTML, JSX, or CSS with 50+ deterministic P0–P3 rules covering accessibility, layout stability, motion, typography, and visual craft.', inputSchema: schema({ code: { type: 'string', minLength: 1, maxLength: 25000 }, framework: { type: 'string', enum: auditFrameworks }, strict: { type: 'boolean', default: false }, locale: choice([...auditLocales, 'zh'], 'en') }, ['code']) },
  { name: 'check_color_contrast', label: 'Check contrast', description: 'Test a color pair or CSS tokens and get WCAG contrast fixes.', inputSchema: schema({ foreground: text, background: text, css: { type: 'string', maxLength: 10000 }, largeText: { type: 'boolean' } }) },
  { name: 'generate_section_layout', label: 'Generate section', description: 'Generate a responsive section from a reference system’s tokens.', inputSchema: schema({ section: { type: 'string', enum: sections }, designSystem: identifier, stack: { type: 'string', enum: sectionStacks }, appearance: { type: 'string', enum: appearances } }, ['section']) },
  { name: 'generate_design_md', label: 'Create DESIGN.md', description: 'Create a brand spec and matching Tailwind v4 and shadcn/ui tokens.', inputSchema: schema({ brandName: { type: 'string', minLength: 1, maxLength: 80 }, primaryColor: { type: 'string', minLength: 4, maxLength: 7 }, mood: { type: 'string', enum: moods }, surface: { type: 'string', enum: surfaces }, fontStyle: { type: 'string', enum: fontStyles } }, ['brandName', 'primaryColor']) },
  { name: 'steer_design_move', label: 'Design moves', description: 'Apply a focused design playbook with implementation diffs and measurable checks.', inputSchema: schema({ move: choice(designMoves), target: choice(designTargets, 'page'), stack: choice(designStacks, 'css') }, ['move']) },
  { name: 'stress_test_ui_checklist', label: 'Stress-test UI', description: 'Build an edge-case checklist for narrow screens, zoom, keyboard input, slow data, and multilingual text.', inputSchema: schema({ pageType: choice(pageTypes), breakpoints: { type: 'array', minItems: 1, maxItems: 12, items: { type: 'string', pattern: '^[1-9][0-9]{0,3}px$' }, default: ['320px', '390px', '768px', '1440px'] } }, ['pageType']) },
  { name: 'extract_design_tokens', label: 'Extract tokens', description: 'Inventory tokens from CSS, generate a DESIGN.md, and check drift against an approved palette, radius scale, or font list.', inputSchema: schema({ css: { type: 'string', minLength: 1, maxLength: 25000 }, brandName: { type: 'string', minLength: 1, maxLength: 80 }, referenceTokens: { type: 'object', additionalProperties: false, properties: { colors: tokenValues, radii: tokenValues, fonts: tokenValues } } }, ['css']) },
  { name: 'get_motion_recipe', label: 'Motion recipes', description: 'Get precise timing, compositor-friendly code, and reduced-motion behavior for ten interaction patterns.', inputSchema: schema({ pattern: choice(motionPatterns), stack: choice(motionStacks, 'css') }, ['pattern']) },
] as const;

const locale = choice(surfaceLocales, 'en');
const goal = { type: 'string', minLength: 1, maxLength: 600 } as const;
const surfaceKeys = surfaceSpecs.map(({ id }) => id);
const surfaceTools = surfaceSpecs.map((spec) => ({
  name: spec.tool,
  label: spec.label,
  description: spec.description,
  inputSchema: schema({
    goal, designSystem: identifier,
    techniques: { type: 'array', items: choice(techniqueSlugs), maxItems: techniqueSlugs.length, default: spec.crafts },
    locale,
    [spec.option]: choice(Object.keys(spec.frames), Object.keys(spec.frames)[0]),
    ...(spec.id === 'slide-deck-ppt' && { slideType: choice(slideTypes, 'cover') }),
  }, ['goal']),
}));

export const discoveryTool = {
  name: 'clarify_design_brief', label: 'Clarify brief',
  description: 'Ask four design questions with defaults or route a specific brief to a surface, one design system, and reusable crafts.',
  inputSchema: schema({
    rawBrief: goal, locale, useDefaults: { type: 'boolean', default: false },
    answers: { type: 'object', additionalProperties: false, properties: {
      surface: choice(surfaceKeys), vibe: choice(briefVibes), primaryGoal: choice(briefGoals), devicePriority: choice(devicePriorities),
    } },
  }, ['rawBrief']),
} as const;
export const techniqueTool = {
  name: 'get_design_technique', label: 'Design techniques',
  description: 'Browse 12 reusable design techniques by category or get the selected craft’s tokens, CSS, and guardrails.',
  inputSchema: schema({ slug: choice(techniqueSlugs), category: choice(techniqueCategories) }),
} as const;
export const browserGateTool = {
  name: 'get_browser_gate_checklist', label: 'Browser gate',
  description: 'Get industry-specific browser checks for 1440, 1024, 768, and 390 px, with a WebGL budget and a runnable Playwright script.',
  inputSchema: schema({ industry: choice(gateIndustries), locale: choice(gateLocales, 'en') }, ['industry']),
} as const;
export const reviewTool = {
  name: 'review_ux_copy_and_a11y', label: 'UX copy & accessibility',
  description: 'Review UI copy, HTML or JSX for vague actions, missing state guidance, and detectable accessibility issues. Get prioritized fixes with English and Chinese examples.',
  inputSchema: schema({ code: { type: 'string', minLength: 1, maxLength: 25000 }, format: choice(reviewFormats, 'auto'),
    locale: choice(designLocales, 'en'), strict: { type: 'boolean', default: false } }, ['code']),
} as const;
export const handoffTool = {
  name: 'generate_design_handoff_spec', label: 'Design handoff',
  description: 'Specify component behavior, interaction states, breakpoints, and keyboard acceptance. Optionally reference MIT design tokens or generate an offline playground.',
  inputSchema: schema({ target: choice(handoffTargets), brandSlug: identifier, locale: choice(designLocales, 'en') }, ['target']),
} as const;

export { surfaceTools };
export const tools = [...legacyTools, discoveryTool, ...surfaceTools, techniqueTool, browserGateTool, reviewTool, handoffTool];
type LegacyToolName = (typeof legacyTools)[number]['name'];
type ToolName = (typeof tools)[number]['name'];
export const toolList = tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } }));
export const discovery = {
  ...serverInfo,
  protocolVersion,
  endpoint,
  install: { claudeCode: claudeCommand, codex: codexCommand },
  tools: tools.map(({ name, description }) => ({ name, description })),
};
const surfaceExamples: Record<`design_${string}`, Record<string, unknown>> = Object.fromEntries(
  surfaceSpecs.map(({ tool, goal }) => [tool, { goal }]),
);
export const examples: Record<ToolName, Record<string, unknown>> = {
  clarify_design_brief: { rawBrief: 'Make a Chrome extension UI' },
  get_design_technique: { slug: 'frosted-glass' },
  get_browser_gate_checklist: { industry: 'software' },
  review_ux_copy_and_a11y: { code: '<form>\n  <input type="email" placeholder="Email">\n  <button>Submit</button>\n  <p role="alert">Something went wrong.</p>\n</form>' },
  generate_design_handoff_spec: { target: 'interactive-playground', brandSlug: 'linear.app' },
  ...surfaceExamples,
  search_design_systems: { query: 'Vercel', limit: 1 },
  get_design_md: { slug: 'vercel' },
  get_interaction_snippet: { lab: 'motion', id: 'press' },
  search_ui_guides: { query: 'masonry', limit: 1 },
  audit_anti_ai_slop: { focus: 'hero' },
  search_icons: { query: 'arrow', set: 'lucide', limit: 3 },
  export_theme_tokens: { slug: 'linear', format: 'tailwind-v4' },
  compose_ui_blueprint: { goal: 'Dark developer SaaS landing page with bento grid and border beam', designSystem: 'linear' },
  audit_ui_code: { code: '<button class="animate-bounce outline-none">Run report</button>\n<img src="preview.png" class="w-[640px]">', framework: 'auto' },
  check_color_contrast: { foreground: '#777777', background: '#FFFFFF' },
  generate_section_layout: { section: 'hero', designSystem: 'Linear', stack: 'tailwind-react', appearance: 'original' },
  generate_design_md: { brandName: 'Release Studio', primaryColor: '#2563EB', mood: 'minimal', surface: 'light', fontStyle: 'sans' },
  steer_design_move: { move: 'typeset', target: 'pricing', stack: 'react-tailwind' },
  stress_test_ui_checklist: { pageType: 'checkout' },
  extract_design_tokens: { brandName: 'Release Studio', css: ':root { --color-action: #12473c; --radius-control: 8px; --font-ui: Inter, sans-serif; }' },
  get_motion_recipe: { pattern: 'popover-origin', stack: 'css' },
};

type Guide = {
  slug: string; title: string; category: string; categoryId: string; summary: string; titleZh: string; summaryZh: string; categoryZh: string; brief: string; url: string;
};
type Lab = {
  id: string; lab: keyof typeof labPaths; title: string; description: string; url: string;
  titleZh: string; summaryZh: string; registryUrl: string; html: string; css: string; js: string; standaloneHtml: string; prompt: string; install: string;
};
type Rule = { focus: typeof focusAreas[number]; title: string; summary: string; diffs: { after: string; why: string }[] };
type IconSet = { prefix: string; license: { spdx: string } };
type IconIndex = { sets: IconSet[]; names: Record<string, string[]> };
type IconData = { defaultWidth: number; defaultHeight: number; icons: Record<string, { body: string; width?: number; height?: number }> };

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function validProperty(property: Property, value: unknown): boolean {
  if ('anyOf' in property) return property.anyOf.some((option) => validProperty(option, value));
  switch (property.type) {
    case 'integer': return typeof value === 'number' && Number.isInteger(value) && value >= property.minimum && value <= property.maximum;
    case 'boolean': return typeof value === 'boolean';
    case 'array': return Array.isArray(value) && value.length >= (property.minItems ?? 0) && value.length <= property.maxItems
      && value.every((item) => validProperty(property.items, item));
    case 'object': return isRecord(value) && Object.entries(value).every(([key, item]) =>
      Object.hasOwn(property.properties, key) && validProperty(property.properties[key], item));
    case 'string': return typeof value === 'string' && value.trim().length >= (property.minLength ?? 0)
      && Array.from(value).length <= (property.maxLength ?? Infinity) && (!property.enum || property.enum.includes(value))
      && (!property.pattern || new RegExp(property.pattern).test(value));
  }
}

function validateArguments(name: ToolName, input: unknown) {
  const { properties, required } = tools.find((tool) => tool.name === name)!.inputSchema;
  const args = input === undefined ? {} : input;
  if (!isRecord(args)) throw new ToolInputError('arguments must be an object');
  for (const key of required ?? []) {
    if (!Object.hasOwn(args, key)) throw new ToolInputError(`Missing argument: ${key}`);
  }
  for (const [key, value] of Object.entries(args)) {
    const property = Object.hasOwn(properties, key) ? properties[key] : undefined;
    if (!property) throw new ToolInputError(`Unknown argument: ${key}`);
    if (!validProperty(property, value)) throw new ToolInputError(`Invalid value for argument: ${key}`);
  }
  return args as Record<string, string | number | boolean | string[] | Parameters<typeof extractDesignTokens>[0]['referenceTokens']>;
}

const searchable = (value: string) => normalize(value).replace(/[^\p{L}\p{N}#]+/gu, ' ').trim();
const synonyms: Record<string, string> = {
  '暗黑|深色|黑夜': 'dark', '极简|简约': 'minimal monochrome', '瀑布流': 'masonry', '便当盒|便当': 'bento',
  '弹窗|模态框': 'modal dialog popover', '轻提示|吐司': 'toast', '骨架屏|加载': 'skeleton loading shimmer',
  '导航|吸顶': 'navbar sticky navigation', '按钮|磁吸': 'button magnetic', '卡片|聚光灯': 'card spotlight tilt',
  '滚动': 'scroll', '金融|支付': 'finance fintech stripe', '电商|购物': 'ecommerce commerce shopify',
  '仪表盘|后台': 'dashboard saas linear', '玻璃|毛玻璃': 'glass glassmorphism', '边框|流光': 'border beam glow',
  '图标': 'icon', '箭头': 'arrow', '字体|排版': 'typography font', '搜索': 'search', '设置': 'settings', '用户': 'user',
  '月亮': 'moon', '太阳': 'sun', '复制': 'copy', '关闭': 'close x', '星星': 'star', '闪电': 'zap bolt',
  fintech: 'finance stripe wise coinbase', ecommerce: 'shopify commerce stripe',
  dashboard: 'linear vercel raycast supabase stripe', skeleton: 'shimmer loading placeholder',
  saas: 'linear vercel stripe notion raycast figma', dark: 'obsidian black midnight',
  hover: 'magnetic spotlight tilt press', loading: 'skeleton shimmer',
};
const chineseTerms = Object.keys(synonyms).filter((key) => /[\p{Script=Han}]/u.test(key)).join('|');
const expansion = Object.fromEntries(Object.entries(synonyms).flatMap(([key, value]) =>
  key.split('|').map((term) => [term, value.split(' ')])));

const stopWords = new Set(['a', 'an', 'the', 'for', 'to', 'and', 'with', 'on', 'of', 'in']);
function scorer(query: string) {
  const phrase = searchable(query);
  const rawTokens = phrase.replace(new RegExp(chineseTerms, 'gu'), ' $& ').split(/\s+/).filter(Boolean);
  const meaningful = rawTokens.filter((word) => !stopWords.has(word));
  const tokens = [...new Set(meaningful.length ? meaningful : rawTokens)];
  const translated = Object.hasOwn(expansion, phrase) && /[\p{Script=Han}]/u.test(phrase) ? expansion[phrase] : [];
  return (names: string[], fields: string[]) => {
    if (!tokens.length) return 1;
    const titles = names.map(searchable);
    if (titles.includes(phrase)) return 1000;
    if (titles.some((title) => title.startsWith(phrase))) return 700 - Math.min(90, titles[0].length);
    if (/\p{Script=Han}/u.test(phrase) && titles.some((title) => title.includes(phrase))) return 180;
    if (translated.some((word) => titles.includes(word))) return 80;
    if (translated.some((word) => word.length > 1 && titles.some((title) => title.startsWith(word + ' ')))) return 60;
    const titleWords = titles.flatMap((title) => title.split(' '));
    const title = titles.join(' ');
    const body = fields.map(searchable).join(' ');
    // Prefer direct coverage. Related terms and prefix matches contribute only once per token.
    const scores = tokens.map((word) => {
      if (titleWords.includes(word)) return 20;
      if (title.includes(word)) return 15;
      if (body.includes(word)) return 9;
      let relatedScore = 0;
      for (const related of Object.hasOwn(expansion, word) ? expansion[word] : []) {
        if (titleWords.includes(related)) relatedScore = Math.max(relatedScore, 8);
        else if (related.length > 1 && title.includes(related)) relatedScore = Math.max(relatedScore, 6);
        else if (related.length > 1 && body.includes(related)) relatedScore = Math.max(relatedScore, 3);
      }
      if (relatedScore) return relatedScore;
      return Number(word.length >= 5 && titleWords.some((candidate) => candidate[0] === word[0]
        && Math.abs(candidate.length - word.length) < 2 && editDistance(word, candidate) <= 1)) * 2;
    });
    return scores.reduce((sum, value) => sum + value, scores.every((value) => value >= 9) ? 100 : 0);
  };
}

function rank<T>(items: T[], score: (item: T) => number) {
  return items.map((item) => ({ item, score: score(item) })).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score).map(({ item }) => item);
}

const systemRank = (score: ReturnType<typeof scorer>, item: System) =>
  score([item.name, item.slug, item.titleZh], [item.category, item.categoryZh, item.summary, item.summaryZh, ...item.swatches, ...item.fonts]);
const labRank = (score: ReturnType<typeof scorer>, item: Lab) =>
  score([item.title, item.id, item.titleZh], [item.description, item.summaryZh, item.lab, item.prompt]);
const guideRank = (score: ReturnType<typeof scorer>, item: Guide) =>
  score([item.title, item.slug, item.titleZh], [item.category, item.categoryZh, item.summary, item.summaryZh, item.brief]);
const compactText = (value: string, max: number) => value.length <= max ? value : value.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
const asList = (value: unknown) => Array.isArray(value) ? value.map(String).map((item) => item.trim()).filter(Boolean)
  : typeof value === 'string' ? value.split(/[,，]/).map((item) => item.trim()).filter(Boolean) : [];

async function iconSearch(read: AssetReader, args: ReturnType<typeof validateArguments>) {
  const request = async (set: string) => {
    const response = await read(`/icons-data/${set}.json`);
    if (!response.ok) throw new Error(`Icon data unavailable: ${set}`);
    return response.json();
  };
  const index: IconIndex = await request('index');
  const query = args.query as string;
  const score = scorer(query);
  const found = rank(index.sets.filter(({ prefix }) => !args.set || prefix === args.set)
    .flatMap(({ prefix, license }) => index.names[prefix].map((name) => ({ set: prefix, name, license: license.spdx }))),
  ({ name }) => score([name], []));
  const shortlist = found.slice(0, Number(args.limit ?? 8));
  const sets = Object.fromEntries(await Promise.all([...new Set(shortlist.map(({ set }) => set))].map(async (set) =>
    [set, await request(set) as IconData])));
  const results = shortlist.map((item) => {
    const set = sets[item.set];
    const icon = set.icons[item.name];
    const viewBox = `0 0 ${icon.width ?? set.defaultWidth} ${icon.height ?? set.defaultHeight}`;
    return { ...item, viewBox, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${icon.body}</svg>`,
      url: `${SITE_URL}/icons/?q=${encodeURIComponent(item.name)}` };
  });
  return { total: found.length, results };
}

function designResponse(system: System) {
  const { slug, name, url, summary, swatches, colors, radius, fonts, prompt } = system;
  return { slug, name, url, license: 'MIT', summary, tokens: { swatches, colors, radius, fonts }, prompt };
}

async function blueprint(read: AssetReader, args: ReturnType<typeof validateArguments>) {
  const [systems, labs, guides, rules] = await Promise.all([
    dataset<System>(read, 'design-systems.json'), dataset<Lab>(read, 'labs.json'),
    dataset<Guide>(read, 'guides.json'), dataset<Rule>(read, 'anti-slop.json'),
  ]);
  const goal = args.goal as string;
  const score = scorer(goal);
  const system = args.designSystem ? resolveSystem(systems, args.designSystem as string)
    : rank(systems, (item) => systemRank(score, item))[0] ?? resolveSystem(systems, 'linear');
  const stack = (args.stack ?? 'tailwind') as 'vanilla' | 'tailwind' | 'react-tailwind';
  const approach = {
    vanilla: 'Put tokens in CSS custom properties and bind behavior with native DOM events.',
    tailwind: 'Map tokens to Tailwind theme variables and keep behavior in a small vanilla script.',
    'react-tailwind': 'Map tokens to Tailwind theme variables and isolate behavior in components with effect cleanup.',
  };
  const choose = <T>(items: T[], hints: unknown, measure: (score: ReturnType<typeof scorer>, item: T) => number, count: number) => {
    const criteria = asList(hints).map(scorer);
    const pinned = criteria.flatMap((criterion) => rank(items, (item) => measure(criterion, item)).slice(0, 1));
    return [...new Set([...pinned, ...rank(items, (item) => measure(score, item)), ...items])].slice(0, count);
  };
  const { slug, name, url, tokens } = designResponse(system);
  const selectedLabs = choose(labs, args.interactions, labRank, 2);
  const selectedGuides = choose(guides, args.guides, guideRank, 5);
  const relevant = rank(rules, (rule) => score([rule.focus, rule.title], []));
  return {
    goal, stack, approach: approach[stack],
    ...blueprintDirection(goal, args.locale as Parameters<typeof blueprintDirection>[1], args.antiTemplate as boolean | undefined),
    designSystem: { slug, name, url, tokens: { ...tokens, colors: Object.fromEntries(Object.entries(tokens.colors).slice(0, 10)) },
      keyGuidelines: system.keyGuidelines.slice(0, 5) },
    snippets: selectedLabs.map(({ id, title, prompt, install, url, html, css, js }) => ({
      id, title, prompt: compactText(prompt, 210), install, url,
      code: { htmlExcerpt: compactText(html, 180), cssExcerpt: compactText(css.split('/* specimen */').at(-1)!.trim(), 170),
        jsExcerpt: compactText(js.split('const mount = ')[1] ?? js, 310) },
      fullCode: { tool: 'get_interaction_snippet', arguments: { id } },
    })),
    guides: selectedGuides.map(({ title, summary, brief, url }) => ({ title, summary: compactText(summary, 130), rule: compactText(brief, 215), url })),
    antiSlopRules: [...new Set([...relevant, ...rules])].slice(0, 4)
      .map(({ focus, title, summary }) => ({ focus, title, rule: compactText(summary, 135) })),
  };
}

async function queryTool(name: LegacyToolName, args: ReturnType<typeof validateArguments>, read: AssetReader) {
  const query = (args.query ?? '') as string;
  const score = scorer(query);
  const category = normalize((args.category ?? '') as string);
  const limit = Number(args.limit ?? 12);
  switch (name) {
    case 'search_design_systems': {
      const systems = await dataset<System>(read, 'design-systems.json');
      const found = rank(systems.filter((item) => !category || [item.category, item.categoryZh].map(normalize).includes(category)),
        (item) => systemRank(score, item));
      return { total: found.length, results: found.slice(0, limit).map(({ name, slug, category, swatches, fonts, url }) =>
        ({ name, slug, category, swatches, fonts, url })) };
    }
    case 'get_design_md': {
      const system = resolveSystem(await dataset<System>(read, 'design-systems.json'), args.slug as string);
      const details = designResponse(system);
      if (args.mode === 'full') return { ...details, markdown: await (await asset(read, `design-md/${system.slug}.md`)).text() };
      return { ...details, summary: compactText(details.summary, 590), prompt: compactText(details.prompt, 450),
        tokens: { ...details.tokens, colors: Object.fromEntries(Object.entries(details.tokens.colors).slice(0, 14)) },
        keyGuidelines: system.keyGuidelines, fullMarkdownHint: "Pass mode='full' for the complete DESIGN.md document." };
    }
    case 'export_theme_tokens': {
      const system = resolveSystem(await dataset<System>(read, 'design-systems.json'), args.slug as string);
      return exportTheme(system, args.format as ThemeFormat | undefined);
    }
    case 'audit_ui_code':
      return auditUiCode(args.code as string, args.framework as AuditFramework | undefined, { strict: args.strict as boolean, locale: args.locale === 'zh' ? 'cjk' : args.locale as AuditOptions['locale'] });
    case 'steer_design_move':
      return steerDesignMove(args as Parameters<typeof steerDesignMove>[0]);
    case 'stress_test_ui_checklist':
      return stressTestUiChecklist(args as Parameters<typeof stressTestUiChecklist>[0]);
    case 'extract_design_tokens':
      return extractDesignTokens(args as Parameters<typeof extractDesignTokens>[0]);
    case 'get_motion_recipe':
      return getMotionRecipe(args as Parameters<typeof getMotionRecipe>[0]);
    case 'check_color_contrast':
      return checkColorContrast(args as Parameters<typeof checkColorContrast>[0]);
    case 'generate_section_layout': {
      const system = resolveSystem(await dataset<System>(read, 'design-systems.json'), (args.designSystem ?? 'vercel') as string);
      return generateSectionLayout(system, args.section as Section, (args.stack ?? 'tailwind-react') as SectionStack, (args.appearance ?? 'original') as Appearance);
    }
    case 'generate_design_md':
      return generateDesignMd(args as Parameters<typeof generateDesignMd>[0]);
    case 'get_interaction_snippet': {
      const labs = await dataset<Lab>(read, 'labs.json');
      const id = args.id ? normalize(args.id as string) : '';
      const found = rank(labs.filter((item) => (!args.lab || item.lab === args.lab) && (!id || item.id === id)),
        (item) => id ? 1 : labRank(score, item));
      if (id && !found.length) throw new MissingEntry(`Interaction not found: ${id}`);
      if (id) return found[0];
      const results = found.slice(0, Number(args.limit ?? (query.trim() ? 4 : 42)));
      return { total: found.length, results: results.map(({ standaloneHtml, ...item }) => item) };
    }
    case 'search_ui_guides': {
      const guides = await dataset<Guide>(read, 'guides.json');
      const found = rank(guides.filter((item) => !category || [item.category, item.categoryId, item.categoryZh].map(normalize).includes(category)),
        (item) => guideRank(score, item));
      return { total: found.length, results: found.slice(0, limit) };
    }
    case 'audit_anti_ai_slop': {
      const rules = await dataset<Rule>(read, 'anti-slop.json');
      const focus = args.focus ?? 'all';
      return { focus, url: `${SITE_URL}/anti-slop/`, rules: rules.filter((rule) => focus === 'all' || rule.focus === focus) };
    }
    case 'search_icons':
      return iconSearch(read, args);
    case 'compose_ui_blueprint':
      return blueprint(read, args);
  }
}

export async function callTool(params: unknown, read: AssetReader) {
  if (!isRecord(params) || typeof params.name !== 'string') throw new ToolInputError('Expected a tool name');
  const tool = tools.find(({ name }) => name === params.name);
  if (!tool) throw new ToolInputError(`Unknown tool: ${params.name}`);
  const args = validateArguments(tool.name, params.arguments);
  if (tool.name === discoveryTool.name && args.useDefaults && isRecord(args.answers) && Object.keys(args.answers).length) {
    throw new ToolInputError('Choose either answers or useDefaults.');
  }
  try {
    const surface = surfaceSpecs.find(({ tool: name }) => name === tool.name);
    let data;
    if (surface) data = await designSurface(surface, args, read);
    else if (tool.name === discoveryTool.name) data = clarifyDesignBrief(args as Parameters<typeof clarifyDesignBrief>[0]);
    else if (tool.name === techniqueTool.name) data = getDesignTechnique(args.slug as string | undefined, args.category as string | undefined);
    else if (tool.name === browserGateTool.name) data = browserGateChecklist(args.industry as typeof gateIndustries[number], args.locale as typeof gateLocales[number] | undefined);
    else if (tool.name === reviewTool.name) data = reviewUxCopyAndA11y(args as Parameters<typeof reviewUxCopyAndA11y>[0]);
    else if (tool.name === handoffTool.name) {
      const system = args.brandSlug ? resolveSystem(await dataset<System>(read, 'design-systems.json'), args.brandSlug as string) : undefined;
      data = generateDesignHandoff(args as Parameters<typeof generateDesignHandoff>[0], system);
    }
    else data = await queryTool(tool.name as LegacyToolName, args, read);
    const pretty = JSON.stringify(data, null, 2);
    const text = tool.name === 'compose_ui_blueprint' && pretty.length > 7000 ? JSON.stringify(data) : pretty;
    return { content: [{ type: 'text', text }] };
  } catch (error) {
    if (!(error instanceof MissingEntry)) throw error;
    return { isError: true, content: [{ type: 'text', text: error.message }] };
  }
}
