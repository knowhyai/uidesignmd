import { ToolInputError } from './tool-input.ts';

type Arguments = Record<string, string>;
type Prompt = {
  name: string;
  description: string;
  arguments: { name: string; description: string; required: false }[];
  text: (args: Arguments) => string;
};
const argument = (name: string, description: string) => ({ name, description, required: false as const });
const quote = (value: string) => JSON.stringify(value);

const prompts: Prompt[] = [
  {
    name: 'apply-design-md', description: 'Apply a reference design system to an existing interface.',
    arguments: [argument('slug', 'Design system name or slug. Defaults to Vercel.')],
    text: ({ slug = 'vercel' }) => `Use get_design_md with slug ${quote(slug)} and mode "full", then export_theme_tokens for the project’s stack. Apply the design hierarchy, spacing, and interaction states to my interface while preserving its product content and behavior. Verify responsive layouts, visible keyboard focus, and contrast.`,
  },
  {
    name: 'audit-ui-code', description: 'Review HTML, JSX, or CSS for concrete implementation issues.',
    arguments: [argument('framework', 'auto, html, react-tailwind, or css. Defaults to auto.')],
    text: ({ framework = 'auto' }) => `Use audit_ui_code with framework ${quote(framework)} on the UI code I provide or the selected component. If you have neither, ask me for the code. Report the highest-impact findings with line references and propose fixes that preserve behavior. Verify any proposed changes in the browser.`,
  },
  {
    name: 'redesign-anti-slop', description: 'Replace common visual clichés with deliberate UI choices.',
    arguments: [argument('focus', 'Audit focus, such as hero, motion, or forms. Defaults to all.')],
    text: ({ focus = 'all' }) => `Read designmd://anti-slop/rules and use audit_anti_ai_slop with focus ${quote(focus)}. Audit my current code with audit_ui_code when available. Redesign the affected components with clearer hierarchy, restrained color and motion, and accessible states. Preserve the content and primary user flows.`,
  },
  {
    name: 'scaffold-saas-page', description: 'Compose responsive sections with a shared token set.',
    arguments: [argument('designSystem', 'Reference name or slug. Defaults to Linear.'), argument('sections', 'Comma-separated section types. Defaults to hero, bento, pricing.')],
    text: ({ designSystem = 'linear', sections = 'hero, bento, pricing' }) => `Use generate_section_layout with designSystem ${quote(designSystem)} for each of these sections: ${quote(sections)}. Supported section types are hero, bento, pricing, dashboard, auth, and docs. Use a common token set and heading hierarchy, replace sample copy and routes with product content, and verify the assembled page on desktop and mobile.`,
  },
  {
    name: 'create-custom-design-md', description: 'Generate a custom design spec and its implementation tokens.',
    arguments: [argument('brandName', 'Name of your product or brand.'), argument('primaryColor', 'Primary brand color in hex.')],
    text: ({ brandName, primaryColor }) => {
      const given = JSON.stringify({ brandName, primaryColor });
      return `Create a custom DESIGN.md with generate_design_md. Use these provided arguments: ${given}. Ask for any missing brand name or primary hex color before calling the tool. Return the generated spec and Tailwind v4 and shadcn/ui CSS. Report where the output adjusts the brand color to meet AA.`;
    },
  },
  {
    name: 'socratic_design_kickoff', description: 'Turn a rough design brief into a surface and craft plan.',
    arguments: [argument('rawBrief', 'The initial design brief.'), argument('locale', 'en, zh, ja, or ar. Defaults to en.')],
    text: ({ rawBrief = 'Build me a website', locale = 'en' }) => `Call clarify_design_brief with ${JSON.stringify({ rawBrief, locale })}. If it returns questions, show the choices and defaults. If I say “use defaults”, send the returned useDefaults call. Otherwise send my selected answers. Follow nextCall exactly and use the returned DESIGN.md resource and craft tokens.`,
  },
  {
    name: 'design_chrome_extension', description: 'Plan a Chrome or Edge extension interface and its sizing.',
    arguments: [argument('goal', 'What the extension should do.'), argument('mode', 'popup, side-panel, options, or content-overlay. Defaults to popup.')],
    text: ({ goal = 'Capture the current tab title and copy it', mode = 'popup' }) => `Call design_browser_extension_ui with ${JSON.stringify({ goal, mode })}. Apply its canvas and safe zones, then test the specified surface at its narrowest width with keyboard interaction. For content-overlay, mount the isolated Shadow DOM starter.`,
  },
];

export const promptList = prompts.map(({ text, ...metadata }) => metadata);

export function getPrompt(name: unknown, args: unknown) {
  const prompt = prompts.find((item) => item.name === name);
  if (!prompt) throw new ToolInputError('Unknown prompt.');
  const input = args === undefined ? {} : args;
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new ToolInputError('Prompt arguments must be an object.');
  const checked: Arguments = Object.create(null);
  for (const [key, value] of Object.entries(input)) {
    if (!prompt.arguments.some((arg) => arg.name === key) || typeof value !== 'string' || !value.trim() || value.length > 400) {
      throw new ToolInputError(`Invalid prompt argument: ${key}`);
    }
    checked[key] = value.trim();
  }
  return { description: prompt.description, messages: [{ role: 'user', content: { type: 'text', text: prompt.text(checked) } }] };
}
