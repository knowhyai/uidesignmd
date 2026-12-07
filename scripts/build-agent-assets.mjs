import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { standaloneCSS, standaloneDocument } from '../src/lib/lab-samples.ts';
import { labCounts, labTotal } from '../src/data/labs.ts';

import { parse, serialize, serializeOuter } from 'parse5';
import { categories, techniques } from '../src/data/techniques.ts';
import { antiSlopRules } from '../src/data/anti-slop.ts';
import { registryCommand, registryUrl, labPaths } from '../src/lib/mcp-tools.ts';
import { themeArtifacts, themePrompt } from '../src/lib/theme-export.ts';
import { SITE_URL } from '../src/config/site.ts';

const brandCategoriesZh = {
  'Developer & AI': '开发者与AI', 'Editorial & Docs': '编辑与文档', 'Consumer & Creative': '消费与创意',
  'Finance & Data': '金融与数据', 'Hardware & Auto': '硬件与汽车',
};
const brands = JSON.parse(await readFile('src/data/design-md/index.json', 'utf8'));
const brandZH = JSON.parse(await readFile('src/i18n/brands-zh.json', 'utf8'));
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
  const localized = parse(await source(`dist/zh${path}index.html`));
  const localizedCards = new Map([...elements(localized, (node) => hasClass(node, 'lab-card'))].map((node) => [attr(node, 'id'), node]));
  return [...elements(document, (node) => hasClass(node, 'lab-card'))].map((card) => {
    const id = attr(card, 'id');
    const title = readText(first(card, (node) => node.tagName === 'h2'));
    const description = readText(first(card, (node) => node.tagName === 'p'));
    const samples = first(card, (node) => hasClass(node, 'lab-code'));
    const [styles, script, prompt] = [...elements(samples, (node) => node.tagName === 'code')].map(readText);
    const demo = first(card, (node) => hasClass(node, 'lab-demo'));
    const html = serializeOuter(demo);
    if (!id || !title || !description || !styles || !script || !prompt || !serialize(demo)) {
      throw new Error(`Incomplete lab export in ${path}: ${id}`);
    }
    const css = `${baseCSS}\n\n${styles}`;
    const localizedCard = localizedCards.get(id);
    const titleZh = readText(first(localizedCard, (node) => node.tagName === 'h2'));
    const summaryZh = readText(first(localizedCard, (node) => node.tagName === 'p'));
    const js = script;
    return { id, lab, title, description, titleZh, summaryZh, url: `${SITE_URL}${path}#${id}`, registryUrl: registryUrl(id),
      html, css, js, standaloneHtml: standaloneDocument(title, html, css, js), prompt, install: registryCommand(id) };
  });
}

function registryItem({ id, lab, title, description, standaloneHtml }) {
  const component = id.split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join('') + 'Demo';
  return {
    name: id,
    type: 'registry:component',
    title,
    description,
    files: [{
      path: `components/uidesignmd/${id}.tsx`,
      type: 'registry:component',
      content: `const specimen = ${JSON.stringify(standaloneHtml)}

export function ${component}() {
  return (
    <iframe
      title={${JSON.stringify(title)}}
      sandbox="allow-scripts"
      allow="clipboard-write"
      srcDoc={specimen}
      style={{ width: "100%", height: ${lab === 'scroll' ? 270 : id === 'spring' ? 280 : 260}, border: 0 }}
    />
  )
}
`,
    }],
  };
}

// Keep the standalone scaffolding aligned with the site tokens without
// depending on its compiled assets, fonts, or a host application's CSS.
const baseCSS = standaloneCSS(await source('src/styles/site.css'));
const labs = (await Promise.all(Object.entries(labPaths).map(([lab, path]) => labItems(lab, path, baseCSS)))).flat();
if (labs.length !== labTotal || new Set(labs.map(({ id }) => id)).size !== labTotal ||
    Object.entries(labCounts).some(([lab, count]) => labs.filter((item) => item.lab === lab).length !== count)) {
  throw new Error(`Expected ${labTotal} unique lab patterns split across Motion, Scroll and VFX`);
}
const systems = await Promise.all(brands.map(async ({ slug, name, category, description, palette, fonts, colors, radius, prompt, canvas, ink, primary, accent }) => {
  const markdown = await source(`src/data/design-md/${slug}.md`);
  const sections = [...markdown.matchAll(/^#{2,4} (.+)\n([\s\S]*?)(?=^#{2,4} |$(?![\s\S]))/gm)];
  const rules = sections.filter(([, heading]) => /^(do|don.t|rules|guidelines|key characteristics)\b/i.test(heading));
  const bullets = (rules.length ? rules : sections).flatMap(([, , body]) =>
    [...body.matchAll(/^(?:[-*] |\d+\. )(.+)$/gm)].map(([, line]) => line.replaceAll('**', '').trim()));
  const keyGuidelines = [...new Set(bullets)].slice(0, 5)
    .map((line) => line.length > 140 ? line.slice(0, 139).replace(/\s+\S*$/, '') + '…' : line);
  return { slug, name, titleZh: name, category, categoryZh: brandCategoriesZh[category] ?? category,
    summary: description, summaryZh: brandZH[slug.replaceAll('.', '_')], swatches: palette, fonts, colors, radius, keyGuidelines, prompt, canvas, ink, primary, accent,
    url: `${SITE_URL}/design-md/${slug}/` };
}));
const guides = techniques.map(({ id, nameEn, name, cat, descEn, desc, prompt }) => {
  const category = categories.find(({ id }) => id === cat);
  return { slug: id, title: nameEn, titleZh: name, category: category.en, categoryZh: category.name, categoryId: cat,
    summary: descEn, summaryZh: desc, brief: prompt, url: `${SITE_URL}/guides/${id}/` };
});
const items = labs.map(registryItem);

await Promise.all(['dist/api/design-md', 'dist/r', 'dist/skills/references'].map((dir) => mkdir(dir, { recursive: true })));
await Promise.all([
  ...['design-critique', 'designmd-remix', 'taste-direction'].map((file) =>
    copyFile(`skills/uidesignmd/references/${file}.md`, `dist/skills/references/${file}.md`)),
  json('api/design-systems.json', systems),
  json('api/guides.json', guides),
  json('api/labs.json', labs),
  json('api/anti-slop.json', antiSlopRules),
  json('r/index.json', { $schema: registrySchema, name: 'uidesignmd', homepage: SITE_URL, items }),
  ...items.map((item) => json(`r/${item.name}.json`, { $schema: registryItemSchema, ...item })),
  ...brands.map(async (brand) => {
    const root = `dist/design-md/${brand.slug}`;
    const { formats, referenceMode } = themeArtifacts(brand);
    await Promise.all([
      writeFile(`dist/api/design-md/${brand.slug}.md`, await source(`${root}/DESIGN.md`)),
      writeFile(`${root}/globals.css`, formats['tailwind-v4']),
      writeFile(`${root}/shadcn.css`, formats.shadcn),
      writeFile(`${root}/prompt.txt`, themePrompt(brand, referenceMode)),
      writeFile(`dist/zh/design-md/${brand.slug}/prompt.txt`, themePrompt(brand, referenceMode, 'zh')),
    ]);
  }),
]);
