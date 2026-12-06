import { themeDeclarations, themeTokens } from './theme-export.ts';

export const sections = ['hero', 'bento', 'pricing', 'dashboard', 'auth', 'docs'] as const;
export const sectionStacks = ['tailwind-react', 'html-css'] as const;
export const appearances = ['original', 'light', 'dark'] as const;

export type Section = typeof sections[number];
export type SectionStack = typeof sectionStacks[number];
export type Appearance = typeof appearances[number];

const markup: Record<Section, string> = {
  hero: `<header class="layout intro">
  <div class="pile">
    <h1>Release notes for your team</h1>
    <p>Write, review, and publish product updates from one workspace.</p>
    <div class="actions">
      <a class="action" href="/signup/">Create a workspace</a>
      <a class="secondary" href="/docs/">Read the docs</a>
    </div>
  </div>
  <article class="surface pile">
    <h2>Version 1.4</h2>
    <p>Scheduled releases are available. Set a publish date and preview the update before it goes live.</p>
    <a href="/releases/">Browse release notes</a>
  </article>
</header>`,
  bento: `<header class="pile">
  <h2>Plan your next release</h2>
  <p>Keep the brief, review, and launch checklist together.</p>
</header>
<div class="layout">
  <article class="surface pile">
    <h3>Release brief</h3>
    <p>Record the scope, owner, and target date before work starts.</p>
    <a href="/releases/">Open release briefs</a>
  </article>
  <div class="pile">
    <article class="surface pile"><h3>Review queue</h3><p>Find drafts awaiting feedback.</p></article>
    <article class="surface pile"><h3>Launch checklist</h3><p>Track sign-off and publication steps.</p></article>
  </div>
</div>`,
  pricing: `<header class="pile">
  <h2>Choose a workspace plan</h2>
  <p>Sample plans for a release-note workspace.</p>
</header>
<div class="layout">
  <article class="surface pile">
    <h3>Starter</h3>
    <p><strong>$0</strong> per month</p>
    <ul><li>One workspace</li><li>Public release notes</li></ul>
    <a class="action" href="/signup/?plan=starter">Choose Starter</a>
  </article>
  <article class="surface pile">
    <h3>Team</h3>
    <p><strong>$24</strong> per month</p>
    <ul><li>Private drafts</li><li>Scheduled publishing</li></ul>
    <a class="action" href="/signup/?plan=team">Choose Team</a>
  </article>
</div>`,
  dashboard: `<header class="actions">
  <h2>Release overview</h2>
  <a class="action" href="/releases/new/">Draft an update</a>
</header>
<div class="layout">
  <article class="surface pile"><h3>In review</h3><p><strong>3</strong> drafts</p></article>
  <article class="surface pile"><h3>Scheduled</h3><p><strong>2</strong> updates</p></article>
</div>
<article class="surface pile">
  <h3>Next release</h3>
  <p>Version 1.4 is scheduled for Tuesday.</p>
  <a href="/releases/1-4/">Review the release</a>
</article>`,
  auth: `<article class="surface narrow pile">
  <header class="pile"><h1>Sign in</h1><p>Continue to your release workspace.</p></header>
  <form class="pile" method="post" action="/session/">
    <label class="field">Email<input name="email" type="email" autocomplete="email" required /></label>
    <label class="field">Password<input name="password" type="password" autocomplete="current-password" required /></label>
    <button class="action" type="submit">Sign in</button>
  </form>
  <a href="/account/recover/">Reset your password</a>
</article>`,
  docs: `<header class="pile"><h1>Publishing guide</h1><p>Publish your first release note.</p></header>
<div class="layout">
  <nav class="surface pile" aria-label="Publishing guide">
    <h2>On this page</h2>
    <ul><li><a href="#draft">Draft an update</a></li><li><a href="#publish">Publish the update</a></li></ul>
  </nav>
  <article class="surface pile">
    <h2 id="draft">Draft an update</h2><p>Open Releases and select Draft an update. Include the scope and any steps readers need to take.</p>
    <h2 id="publish">Publish the update</h2><p>Preview the note and publish when it is ready.</p>
  </article>
</div>`,
};

const titles: Record<Section, string> = {
  hero: 'Release notes', bento: 'Release planning', pricing: 'Workspace plans',
  dashboard: 'Release dashboard', auth: 'Sign in', docs: 'Publishing guide',
};

const utility: Record<string, string> = {
  layout: 'grid items-start gap-4 md:grid-cols-2',
  pile: 'grid content-start gap-3',
  surface: 'rounded-[var(--radius)] bg-[var(--card)] p-5 text-[var(--card-foreground)] ring-1 ring-[var(--border)]',
  intro: 'items-center py-8',
  actions: 'flex flex-wrap items-center gap-3',
  action: 'inline-flex min-h-11 w-fit items-center justify-center rounded-[var(--radius)] bg-[var(--primary)] px-4 py-2 font-semibold text-[var(--primary-foreground)] no-underline',
  secondary: 'inline-flex min-h-11 items-center rounded-[var(--radius)] px-4 py-2 ring-1 ring-[var(--input)]',
  narrow: 'mx-auto w-full max-w-sm',
  field: 'grid gap-2 font-medium',
};

const sharedCss = `.ui-section, .ui-section * { box-sizing: border-box; }
.ui-section { background: var(--background); color: var(--foreground); font: 400 1rem/1.55 var(--font-body); overflow-wrap: anywhere; }
.ui-section :is(h1,h2,h3,p,ul) { margin: 0; }
.ui-section ul { padding-inline-start: 1.3em; list-style: disc; }
.ui-section :is(h1,h2,h3) { font-family: var(--font-heading); font-weight: 650; line-height: 1.15; }
.ui-section h1 { font-size: clamp(2rem, 6vw, 3.5rem); letter-spacing: -.025em; }
.ui-section h2 { font-size: 1.5rem; }
.ui-section h3 { font-size: 1.125rem; }
.ui-section a { color: inherit; text-decoration: underline; text-underline-offset: .18em; }
.ui-section a:not(.action):hover { text-decoration-thickness: 2px; }
.ui-section :is(a,button,input):focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.ui-section .action { color: var(--primary-foreground); text-decoration: none; cursor: pointer; }
.ui-section .action:active { transform: scale(.97); }
.ui-section input { width: 100%; min-height: 44px; border: 1px solid var(--input); border-radius: var(--radius); padding: .5rem .65rem; background: var(--card); color: var(--card-foreground); font: inherit; }
@media (prefers-reduced-motion: reduce) { .ui-section .action:active { transform: none; } }`;

const htmlCss = `.ui-section { padding: clamp(1.25rem, 4vw, 3rem); display: grid; gap: 1.25rem; }
.ui-section .layout { display: grid; gap: 1rem; align-items: start; }
.ui-section .intro { align-items: center; padding-block: 2rem; }
.ui-section .pile { display: grid; gap: .75rem; align-content: start; min-width: 0; }
.ui-section .surface { padding: 1.25rem; background: var(--card); color: var(--card-foreground); border: 1px solid var(--border); border-radius: var(--radius); }
.ui-section .actions { display: flex; flex-wrap: wrap; gap: .75rem; align-items: center; }
.ui-section :is(.action,.secondary) { display: inline-flex; justify-content: center; align-items: center; min-height: 44px; width: fit-content; padding: .5rem 1rem; border-radius: var(--radius); }
.ui-section .action { border: 1px solid transparent; background: var(--primary); font: inherit; font-weight: 650; }
.ui-section .secondary { border: 1px solid var(--input); }
.ui-section .narrow { width: min(100%, 24rem); margin-inline: auto; }
.ui-section .field { display: grid; gap: .5rem; font-weight: 550; }
@media (min-width: 48rem) { .ui-section .layout { grid-template-columns: repeat(2, minmax(0, 1fr)); } }`;

export function generateSectionLayout(
  source: Parameters<typeof themeTokens>[0], section: Section, stack: SectionStack, appearance: Appearance,
) {
  const themes = themeTokens(source);
  const resolvedAppearance = appearance === 'original' ? themes.mode : appearance;
  const palette = themes[resolvedAppearance];
  const keys = ['background', 'foreground', 'card', 'card-foreground', 'primary', 'primary-foreground', 'border', 'input', 'ring', 'radius', 'font-body', 'font-heading'] as const;
  const tokensUsed = Object.fromEntries(keys.map((key) => [key, palette[key]]));
  const title = titles[section];
  const css = sharedCss + (stack === 'html-css' ? '\n' + htmlCss : '');
  const body = markup[section];
  const indent = (value: string, spaces: string) => value.split('\n').map((line) => spaces + line).join('\n');
  const name = section[0].toUpperCase() + section.slice(1) + 'Section';
  const jsx = body.replace(/class="([^"]+)"/g, (_, classes: string) => {
    const names = classes.split(' ');
    return `className="${names.includes('action') ? 'action ' : ''}${names.map((key) => utility[key]).join(' ')}"`;
  }).replace(/\bautocomplete=/g, 'autoComplete=');
  const code = stack === 'html-css'
    ? `<style>\n.ui-section {\n${themeDeclarations(tokensUsed, '  ')}\n}\n${css}\n</style>\n<section class="ui-section" aria-label="${title}">\n${indent(body, '  ')}\n</section>`
    : `import React from "react";\n\nconst tokens = ${JSON.stringify(Object.fromEntries(Object.entries(tokensUsed).map(([key, value]) => ['--' + key, value])), null, 2)};\n\nconst css = \`${css}\`;\n\nexport default function ${name}() {\n  return (\n    <section className="ui-section grid gap-5 p-5 md:p-10" aria-label="${title}" style={tokens}>\n      <style>{css}</style>\n${indent(jsx, '      ')}\n    </section>\n  );\n}`;
  const notes = [
    'Adapt the sample content and route paths to your product.',
    'The font stacks include fallbacks. Load brand fonts separately under their licenses.',
    ...(stack === 'tailwind-react' ? ['Enable Tailwind CSS in the host React application.'] : []),
    ...(section === 'auth' ? ['Wire the form to your existing authentication endpoint and include its CSRF protection.'] : []),
  ];
  return { section, designSystem: { slug: source.slug, name: source.name }, stack, appearance, resolvedAppearance, tokensUsed, code, notes };
}
