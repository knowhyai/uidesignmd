import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { parse, serialize, serializeOuter } from 'parse5';
import { categories, techniques } from '../src/data/techniques.ts';
import { antiSlopRules } from '../src/data/anti-slop.ts';
import { registryCommand, registryUrl, labPaths } from '../src/lib/mcp-tools.ts';
import { SITE_URL } from '../src/config/site.ts';

const brands = JSON.parse(await readFile('src/data/design-md/index.json', 'utf8'));
const json = (path, value) => writeFile(`dist/${path}`, JSON.stringify(value, null, 2) + '\n');
const source = (path) => readFile(path, 'utf8');
const registrySchema = 'https://ui.shadcn.com/schema/registry.json';
const registryItemSchema = 'https://ui.shadcn.com/schema/registry-item.json';
const readText = (node) => node?.value ?? (node?.childNodes ?? []).map(readText).join('');
const attr = (node, name) => node.attrs?.find((entry) => entry.name === name)?.value;
const hasClass = (node, name) => attr(node, 'class')?.split(/\s+/).includes(name);
function* elements(node, test) {
  if (test(node)) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child, test);
}
function first(node, test) {
  return elements(node, test).next().value;
}

// Export from the rendered lab cards so the installed specimens keep the same
// controls, code, and prompt as the demos visitors use on the site.
async function labItems(lab, path, baseCSS) {
  const document = parse(await source(`dist${path}index.html`));
  return [...elements(document, (node) => hasClass(node, 'lab-card'))].map((card) => {
    const id = attr(card, 'id');
    const title = readText(first(card, (node) => node.tagName === 'h2'));
    const description = readText(first(card, (node) => node.tagName === 'p'));
    const [styles, script, prompt] = [...elements(card, (node) => node.tagName === 'code')].map(readText);
    const demo = first(card, (node) => hasClass(node, 'lab-demo'));
    const html = serializeOuter(demo);
    if (!id || !title || !description || !styles || !script || !prompt || !serialize(demo)) {
      throw new Error(`Incomplete lab export in ${path}: ${id}`);
    }
    const css = `${baseCSS}\n\n${styles}`;
    const js = lab === 'motion' ? stripTypeScriptTypes(script) : script;
    return { id, lab, title, description, url: `${SITE_URL}${path}#${id}`, registryUrl: registryUrl(id),
      html, css, js, prompt, install: registryCommand(id) };
  });
}

function registryItem({ id, lab, title, description, html, css, js }) {
  const srcDoc = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
${css}
</style>
<main>${html}</main>
<script>
${js}
</script>
</html>`;
  const component = id.split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join('') + 'Demo';
  return {
    name: id,
    type: 'registry:component',
    title,
    description,
    files: [{
      path: `components/uidesignmd/${id}.tsx`,
      type: 'registry:component',
      content: `const specimen = ${JSON.stringify(srcDoc)}

export function ${component}() {
  return (
    <iframe
      title={${JSON.stringify(title)}}
      sandbox="allow-scripts"
      srcDoc={specimen}
      style={{ width: "100%", height: ${lab === 'scroll' ? 270 : id === 'spring' ? 280 : 225}, border: 0 }}
    />
  )
}
`,
    }],
  };
}

// Keep the standalone scaffolding aligned with the site tokens without
// depending on its compiled assets, fonts, or a host application's CSS.
const siteCSS = await source('src/styles/site.css');
const tokens = siteCSS.match(/:root \{[\s\S]*?\n\}/)?.[0];
if (!tokens) throw new Error('Missing global CSS tokens');
const baseCSS = `${tokens}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 12px; color: var(--ink); font: 16px/1.5 var(--font); }
h2, h3, p { margin: 0; }
button, input { font: inherit; }
button { cursor: pointer; }
:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
.button { min-height: 44px; padding: 6px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--canvas); color: var(--ink); }
.button.primary { background: var(--ink); color: var(--canvas); }
.button.compact { min-height: 36px; font-size: .78rem; }
.lab-demo { min-width: 0; border: 1px solid var(--line); border-radius: 8px; }
.lab-stage { min-height: 158px; display: grid; place-items: center; padding: 12px; position: relative; isolation: isolate; }
.lab-stage-dark { background: var(--ink); color: var(--canvas); border-radius: 7px; }
.lab-control-row, .lab-controls { display: flex; flex-wrap: wrap; gap: 8px; }
.lab-controls label { display: grid; flex: 1 1 90px; font-size: .75rem; }
.lab-controls input { width: 100%; accent-color: var(--ink); }
.mono, output { font-family: var(--mono); }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }`;

const labs = (await Promise.all(Object.entries(labPaths).map(([lab, path]) => labItems(lab, path, baseCSS)))).flat();
if (labs.length !== 20 || new Set(labs.map(({ id }) => id)).size !== labs.length) {
  throw new Error('Expected 20 unique lab patterns');
}
const systems = brands.map(({ slug, name, category, description, palette, fonts, colors, radius, prompt }) =>
  ({ slug, name, category, summary: description, swatches: palette, fonts, colors, radius, prompt,
    url: `${SITE_URL}/design-md/${slug}/` }));
const guides = techniques.map(({ id, nameEn, cat, descEn, prompt }) =>
  ({ slug: id, title: nameEn, category: categories.find(({ id }) => id === cat).en, categoryId: cat,
    summary: descEn, brief: prompt, url: `${SITE_URL}/guides/${id}/` }));
const items = labs.map(registryItem);

await Promise.all(['dist/api/design-md', 'dist/r'].map((dir) => mkdir(dir, { recursive: true })));
await Promise.all([
  json('api/design-systems.json', systems),
  json('api/guides.json', guides),
  json('api/labs.json', labs),
  json('api/anti-slop.json', antiSlopRules),
  json('r/index.json', { $schema: registrySchema, name: 'uidesignmd', homepage: SITE_URL, items }),
  ...items.map((item) => json(`r/${item.name}.json`, { $schema: registryItemSchema, ...item })),
  ...brands.map(async ({ slug }) => writeFile(`dist/api/design-md/${slug}.md`, await source(`dist/design-md/${slug}/DESIGN.md`))),
]);
