import { SITE_URL } from '../config/site.ts';

export const endpoint = `${SITE_URL}/api/mcp`;
export const protocolVersion = '2025-03-26';
export const serverInfo = { name: 'uidesignmd', version: '2.0.0' };
export const claudeCommand = `claude mcp add --transport http uidesignmd ${endpoint}`;
export const labPaths = { motion: '/motion-lab/', scroll: '/scroll-lab/', vfx: '/vfx-controls/' };

export function registryUrl(id: string) {
  return `${SITE_URL}/r/${id}.json`;
}
export function registryCommand(id: string) {
  return `npx shadcn@latest add ${registryUrl(id)}`;
}

const focusAreas = ['all', 'hero', 'cards', 'pricing', 'buttons', 'dashboard', 'motion', 'typography', 'forms'] as const;
type Property = { type: 'string'; maxLength?: number; minLength?: number; enum?: readonly string[] }
  | { type: 'integer'; minimum: number; maximum: number };
const text = { type: 'string', maxLength: 200 } as const;
const identifier = { type: 'string', minLength: 1, maxLength: 120 } as const;
const resultLimit = (maximum: number) => ({ type: 'integer', minimum: 1, maximum }) as const;
function schema(properties: Record<string, Property>, required: string[] = []) {
  return { type: 'object', properties, ...(required.length && { required }), additionalProperties: false };
}

export const tools = [
  { name: 'search_design_systems', label: 'Design systems', description: 'Search 84 MIT design references by brand, category, swatch, or font.', inputSchema: schema({ query: text, category: text, limit: resultLimit(84) }) },
  { name: 'get_design_md', label: 'DESIGN.md', description: 'Read a full MIT DESIGN.md with extracted tokens and an implementation prompt.', inputSchema: schema({ slug: identifier }, ['slug']) },
  { name: 'get_interaction_snippet', label: 'Interactions', description: 'Find runnable Motion, Scroll, and VFX patterns with prompts and shadcn install commands.', inputSchema: schema({ query: text, lab: { type: 'string', enum: Object.keys(labPaths) }, id: identifier }) },
  { name: 'search_ui_guides', label: 'UI guides', description: 'Search 156 UI/UX patterns and retrieve their implementation briefs.', inputSchema: schema({ query: text, category: text, limit: resultLimit(156) }) },
  { name: 'audit_anti_ai_slop', label: 'Anti-Slop audit', description: 'Retrieve concrete UI audit rules and before/after engineering diffs.', inputSchema: schema({ focus: { type: 'string', enum: focusAreas } }) },
] as const;

type ToolName = (typeof tools)[number]['name'];
export const toolList = tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema }));
export const discovery = {
  ...serverInfo,
  protocolVersion,
  endpoint,
  install: { claudeCode: claudeCommand },
  tools: tools.map(({ name, description }) => ({ name, description })),
};
export const examples: Record<ToolName, Record<string, string | number>> = {
  search_design_systems: { query: 'Vercel', limit: 1 },
  get_design_md: { slug: 'vercel' },
  get_interaction_snippet: { lab: 'motion', id: 'press' },
  search_ui_guides: { query: 'masonry', limit: 1 },
  audit_anti_ai_slop: { focus: 'hero' },
};

type AssetReader = (pathname: string) => Promise<Response>;
type System = {
  name: string; slug: string; category: string; swatches: string[]; fonts: string[];
  summary: string; colors: Record<string, string>; radius: string; prompt: string; url: string;
};
type Guide = {
  slug: string; title: string; category: string; categoryId: string; summary: string; brief: string; url: string;
};
type Lab = {
  id: string; lab: keyof typeof labPaths; title: string; description: string; url: string;
  registryUrl: string; html: string; css: string; js: string; standaloneHtml: string; prompt: string; install: string;
};
type Rule = { focus: typeof focusAreas[number] };

export class ToolInputError extends Error {}
class MissingEntry extends Error {}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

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
    const valid = property.type === 'integer'
      ? typeof value === 'number' && Number.isInteger(value) && value >= property.minimum && value <= property.maximum
      : typeof value === 'string'
        && value.trim().length >= (property.minLength ?? 0)
        && value.length <= (property.maxLength ?? Infinity)
        && (!property.enum || property.enum.includes(value));
    if (!valid) throw new ToolInputError(`Invalid value for argument: ${key}`);
  }
  return args as Record<string, string | number | undefined>;
}

const normalize = (value: string) => value.trim().toLowerCase();
const matches = (query: string, ...parts: string[]) =>
  normalize(query).split(/\s+/).every((word) => normalize(parts.join(' ')).includes(word));

function nameRank(query: string, ...names: string[]) {
  const term = normalize(query);
  if (!term) return 0;
  if (names.some((name) => normalize(name) === term)) return 2;
  return Number(matches(term, ...names));
}

async function asset(read: AssetReader, path: string) {
  const response = await read(`/api/${path}`);
  if (!response.ok) throw new Error(`Asset unavailable: ${path}`);
  return response;
}
async function dataset<T>(read: AssetReader, filename: string): Promise<T[]> {
  return (await asset(read, filename)).json();
}

async function queryTool(name: ToolName, args: ReturnType<typeof validateArguments>, read: AssetReader) {
  const query = (args.query ?? '') as string;
  const category = normalize((args.category ?? '') as string);
  const limit = (args.limit ?? 12) as number;
  switch (name) {
    case 'search_design_systems': {
      const systems = await dataset<System>(read, 'design-systems.json');
      const found = systems.filter((system) => (!category || normalize(system.category) === category)
        && matches(query, system.name, system.slug, system.category, system.summary, ...system.swatches, ...system.fonts))
        .sort((left, right) => nameRank(query, right.name, right.slug) - nameRank(query, left.name, left.slug));
      return { total: found.length, results: found.slice(0, limit).map(({ name, slug, category, swatches, fonts, url }) =>
        ({ name, slug, category, swatches, fonts, url })) };
    }
    case 'get_design_md': {
      const systems = await dataset<System>(read, 'design-systems.json');
      const slug = normalize(args.slug as string);
      const system = systems.find((entry) => entry.slug === slug);
      if (!system) throw new MissingEntry(`Unknown design system: ${slug}`);
      const markdown = await (await asset(read, `design-md/${system.slug}.md`)).text();
      const { name, url, summary, swatches, colors, radius, fonts, prompt } = system;
      return { slug, name, url, license: 'MIT', markdown, summary, tokens: { swatches, colors, radius, fonts }, prompt };
    }
    case 'get_interaction_snippet': {
      const labs = await dataset<Lab>(read, 'labs.json');
      const id = args.id ? normalize(args.id as string) : '';
      const found = labs.filter((item) => (!args.lab || item.lab === args.lab) && (!id || item.id === id)
        && matches(query, item.title, item.description, item.id, item.lab, item.prompt));
      if (id && !found.length) throw new MissingEntry(`Interaction not found: ${id}`);
      return id ? found[0] : { total: found.length, results: found };
    }
    case 'search_ui_guides': {
      const guides = await dataset<Guide>(read, 'guides.json');
      const found = guides.filter((guide) => (!category || [normalize(guide.category), guide.categoryId].includes(category))
        && matches(query, guide.slug, guide.title, guide.category, guide.summary, guide.brief))
        .sort((left, right) => nameRank(query, right.title, right.slug) - nameRank(query, left.title, left.slug));
      return { total: found.length, results: found.slice(0, limit) };
    }
    case 'audit_anti_ai_slop': {
      const rules = await dataset<Rule>(read, 'anti-slop.json');
      const focus = args.focus ?? 'all';
      return { focus, url: `${SITE_URL}/anti-slop/`, rules: rules.filter((rule) => focus === 'all' || rule.focus === focus) };
    }
  }
}

export async function callTool(params: unknown, read: AssetReader) {
  if (!isRecord(params) || typeof params.name !== 'string') throw new ToolInputError('Expected a tool name');
  const tool = tools.find(({ name }) => name === params.name);
  if (!tool) throw new ToolInputError(`Unknown tool: ${params.name}`);
  const args = validateArguments(tool.name, params.arguments);
  try {
    const data = await queryTool(tool.name, args, read);
    return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
  } catch (error) {
    if (!(error instanceof MissingEntry)) throw error;
    return { isError: true, content: [{ type: 'text', text: error.message }] };
  }
}
