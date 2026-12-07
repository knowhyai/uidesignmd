import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { techniques, categories } from '../src/data/techniques.ts';
import { SITE_URL } from '../src/config/site.ts';

const root = path.resolve(process.argv[2] ?? '.pro-pack');
const publicRoot = path.resolve('public');
const distRoot = path.resolve('dist');
if ([publicRoot, distRoot].some((dir) => root === dir || root.startsWith(dir + path.sep))) {
  throw new Error('Choose a private output directory outside public and dist.');
}

const refs = new URL('../src/data/design-md/', import.meta.url);
const kit = new URL('../src/pro-kit/', import.meta.url);
const brands = JSON.parse(await readFile(new URL('index.json', refs), 'utf8'));
const namespace = (token) => token.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
const allowedRadius = /^(?:0|\d+(?:\.\d+)?(?:px|rem|em|%))$/;

function onColor(hex) {
  const digits = hex.length === 4 ? [...hex.slice(1)].map((part) => part + part).join('') : hex.slice(1);
  const values = digits.match(/../g).map((part) => {
    const value = parseInt(part, 16) / 255;
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
  });
  return values[0] * .2126 + values[1] * .7152 + values[2] * .0722 > .179 ? '#000000' : '#FFFFFF';
}

for (const brand of brands) {
  const directory = path.join(root, 'systems', brand.slug);
  await mkdir(directory, { recursive: true });
  const reference = `${SITE_URL}/design-md/${brand.slug}/`;
  const radius = allowedRadius.test(brand.radius) ? brand.radius : '8px';
  const rules = [
    `Adapt the ${brand.name} reference to this project: ${reference}`,
    'Use theme.css for semantic color and radius tokens. Existing product branding, content, and component contracts take priority.',
    'Reserve space before rendering async content. Keep controls keyboard-operable and preserve reduced-motion behavior.',
    'Verify light and dark surface contrast, focus indicators, and all validation states at narrow and wide viewports.',
    'Use available, appropriately licensed fonts. Document any substitution in the PR.',
    'Include the upstream MIT notice when distributing substantial parts of the reference.',
    '',
  ];
  const roles = {
    action: brand.primary,
    'on-action': onColor(brand.primary),
    canvas: brand.canvas,
    ink: brand.ink,
    accent: brand.accent,
  };
  const variables = [
    ...Object.entries(roles).map(([role, hex]) => `  --color-uid-${role}: ${hex};`),
    ...Object.entries(brand.colors).map(([key, hex]) => `  --color-uid-source-${namespace(key)}: ${hex};`),
    `  --radius-uid-control: ${radius};`,
    `  --font-uid-system: ${brand.fonts.map((font) => JSON.stringify(font)).join(', ')}, system-ui, sans-serif;`,
  ];
  await cp(new URL(brand.slug + '.md', refs), path.join(directory, 'DESIGN.md'));
  await writeFile(path.join(directory, '.cursorrules'), rules.join('\n'));
  await writeFile(path.join(directory, 'CLAUDE.md'), `# ${brand.name} UI rules\n\n` + rules.filter(Boolean).map((rule) => '- ' + rule).join('\n') + '\n');
  await writeFile(path.join(directory, 'theme.css'), `/* Reference: ${reference}\n * Third-party token source: see ../../MIT-VoltAgent.txt. */\n@theme {\n${variables.join('\n')}\n}\n`);
}

const techniqueChecks = new Map(categories.map(({ id, en }) => [id, en]));
const checklist = techniques.map((guide, index) =>
  `${index + 1}. [ ] **${guide.nameEn}** · ${techniqueChecks.get(guide.cat)}. Inspect the corresponding UI and record browser evidence against this behavior: ${guide.prompt} [Live reference](${SITE_URL}/guides/${guide.id}/)\n`
).join('');
await writeFile(path.join(root, 'UI-AUDIT.md'), `# ${techniques.length}-point UI design audit\n\nFor each relevant pattern, inspect the running page using real content, keyboard input, and a narrow viewport. Mark each item Pass, Fail, or N/A and record evidence and the next action. Group failures by route and severity.\n\n${checklist}`);
await cp(new URL('MIT.txt', refs), path.join(root, 'MIT-VoltAgent.txt'));
await cp(new URL('README.md', kit), path.join(root, 'README.md'));
await mkdir(path.join(root, 'components'), { recursive: true });
for (const asset of ['components.css', 'react.mjs', 'tailwind.css', 'vanilla.mjs']) {
  await cp(new URL(asset, kit), path.join(root, 'components', asset));
}
console.log(`Prepared ${brands.length} system packs, ${techniques.length} audit checks, and the component kit in ${root}`);
