import { claudeCommand } from '../lib/mcp-tools';

export const skillCategories = ['Official', 'Design Engineering', 'Motion & Polish', 'MCP & Registries'] as const;

interface Skill {
  name: string;
  category: typeof skillCategories[number];
  description: string;
  when: string;
  install: string;
  github: string;
  setup?: string;
}

export const skills: Skill[] = [
  {
    name: 'Anthropic Frontend Design', category: 'Official',
    description: 'Defines a visual direction, typography, and composition before generating working frontend code.',
    when: 'A new site or a redesign needs an identity that fits the product.',
    install: 'npx skills@latest add anthropics/skills --skill frontend-design',
    github: 'https://github.com/anthropics/skills/tree/main/skills/frontend-design',
  },
  {
    name: 'Vercel Web Design Guidelines', category: 'Official',
    description: 'Reviews interface code against Vercel’s guidance on accessibility, interaction, forms, and performance.',
    when: 'Reviewing a pull request or preparing a page for release.',
    install: 'npx skills@latest add vercel-labs/agent-skills --skill web-design-guidelines',
    github: 'https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines',
  },
  {
    name: 'Anthropic Theme Factory', category: 'Official',
    description: 'Offers ten named palettes and font pairings for presentations, documents, and HTML artifacts.',
    when: 'Applying a consistent theme across a set of project artifacts.',
    install: 'npx skills@latest add anthropics/skills --skill theme-factory',
    github: 'https://github.com/anthropics/skills/tree/main/skills/theme-factory',
  },
  {
    name: 'Taste Skill', category: 'Design Engineering',
    description: 'Sets layout, visual density, and motion direction with a checklist for common generated patterns.',
    when: 'Reviewing the visual direction of a landing page, portfolio, or redesign.',
    install: 'npx skills@latest add Leonxlnx/taste-skill --skill design-taste-frontend',
    github: 'https://github.com/Leonxlnx/taste-skill',
  },
  {
    name: 'Impeccable', category: 'Design Engineering',
    description: 'Adds design commands and a detector for recurring visual and interaction problems.',
    when: 'Auditing and refining an existing application, landing page, or dashboard.',
    install: 'npx impeccable install',
    github: 'https://github.com/pbakaus/impeccable',
  },
  {
    name: 'UI/UX Pro Max', category: 'Design Engineering',
    description: 'Includes searchable guidance on palettes, typography, accessibility, charts, and UI implementation.',
    when: 'Planning a design system or building an interface with several kinds of screens.',
    install: '/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill\n/plugin install ui-ux-pro-max@ui-ux-pro-max-skill',
    github: 'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill',
    setup: 'Run both lines in Claude Code.',
  },
  {
    name: 'Mobile App UI Design', category: 'Design Engineering',
    description: 'Uses established mobile patterns and screenshot review to catch clipping and alignment problems.',
    when: 'Designing mobile settings, lists, or detail views.',
    install: 'git clone https://github.com/ceorkm/mobile-app-ui-design.git ~/.claude/skills/mobile-ui',
    github: 'https://github.com/ceorkm/mobile-app-ui-design',
  },
  {
    name: 'Emil’s Design Engineering', category: 'Motion & Polish',
    description: 'Reviews the details of a component, from easing and transform origin to press feedback and gesture states.',
    when: 'A working component needs a motion and interaction pass.',
    install: 'npx skills@latest add emilkowalski/skills --skill emil-design-eng',
    github: 'https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng',
  },
  {
    name: 'Better Motion', category: 'Motion & Polish',
    description: 'Supplies timing and easing recipes for menus, enter/exit transitions, drag, and shared layout.',
    when: 'Deciding which transitions need motion and implementing them.',
    install: 'npx skills@latest add jakubkrehel/skills --skill better-motion',
    github: 'https://github.com/jakubkrehel/skills/tree/main/skills/better-motion',
  },
  {
    name: 'Design MD Skill', category: 'MCP & Registries',
    description: 'Finds a brand reference and loads the matching DESIGN.md for implementation guidance.',
    when: 'Adapting a documented palette, typography scale, or component treatment.',
    install: 'mkdir -p ~/.claude/skills/design-md && curl -fsSL https://raw.githubusercontent.com/arumwu/design-md-skill/main/SKILL.md -o ~/.claude/skills/design-md/SKILL.md',
    github: 'https://github.com/arumwu/design-md-skill',
  },
  {
    name: 'Awesome DESIGN.md', category: 'MCP & Registries',
    description: 'A collection of design-system documents covering color, typography, components, and layout.',
    when: 'Keeping design references in a local project for offline use.',
    install: 'git clone --depth 1 https://github.com/VoltAgent/awesome-design-md.git',
    github: 'https://github.com/VoltAgent/awesome-design-md',
    setup: 'Clone the reference collection.',
  },
  {
    name: 'shadcn MCP', category: 'MCP & Registries',
    description: 'Lets an agent browse, search, and install components from configured shadcn registries.',
    when: 'Assembling a UI from an existing component registry.',
    install: 'npx shadcn@latest mcp init --client claude',
    github: 'https://github.com/shadcn-ui/ui',
  },
  {
    name: 'UIDesignMD MCP', category: 'MCP & Registries',
    description: 'Connects your editor to the DESIGN.md library, interaction labs, UI guides, and Anti-Slop audit.',
    when: 'Fetching documented references and runnable examples while implementing a UI.',
    install: claudeCommand,
    github: 'https://github.com/know%68yai/uidesignmd',
  },
];
