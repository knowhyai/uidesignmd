import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'parse5';
import { test, expect } from 'vitest';
import { parse as yaml } from 'yaml';
import { installCommand, recipePrompt, recipes, referencePath, reviewPrompt, reviews, skillLabels } from '../src/data/official-skill.ts';
import { toolList } from '../src/lib/mcp-tools.ts';

const skill = 'skills/uidesignmd';
const references = ['design-critique.md', 'designmd-remix.md', 'taste-direction.md'];
const read = (file) => readFileSync(file, 'utf8');
const json = (file) => JSON.parse(read(file));
const lines = (content) => content.trimEnd().split('\n').length;
const hash = (content) => createHash('sha256').update(content).digest('hex');
const attr = (node, key) => node.attrs?.find(({ name }) => name === key)?.value;
const text = (node) => node.value ?? (node.childNodes ?? []).map(text).join('');

function* find(node, predicate) {
  if (predicate(node)) yield node;
  for (const child of node.childNodes ?? []) yield* find(child, predicate);
}

test('one installable skill stays within its reading budget and publishes all three references', () => {
  expect(readdirSync('skills', { recursive: true }).filter((file) => file.endsWith('SKILL.md'))).toEqual(['uidesignmd/SKILL.md']);
  const entry = read(skill + '/SKILL.md');
  expect(yaml(entry.split('---')[1])).toMatchObject({ name: 'uidesignmd', description: expect.any(String) });
  expect(lines(entry)).toBeGreaterThanOrEqual(120);
  expect(lines(entry)).toBeLessThanOrEqual(160);
  expect(entry.match(/^## Step [1-4]/gm)).toHaveLength(4);
  expect(readdirSync(skill + '/references').sort()).toEqual(references);
  for (const file of references) {
    expect(entry).toContain(`](references/${file})`);
    const source = read(`${skill}/references/${file}`);
    expect(lines(source)).toBeLessThanOrEqual(45);
    expect(read('dist' + referencePath + file)).toBe(source);
  }
});

test('recipe references resolve to the curated MIT catalog and published motion IDs', () => {
  const catalog = json('src/data/design-md/index.json');
  const slugs = new Set(catalog.map(({ slug }) => slug));
  const motions = new Set(json('dist/api/labs.json').map(({ id }) => id));
  expect(slugs.size).toBe(84);
  expect(recipes).toHaveLength(8);

  const remix = read(skill + '/references/designmd-remix.md');
  const referencesInRemix = [...remix.matchAll(/\[`([a-z\d.-]+)`\]\(https:\/\/uidesignmd\.com\/design-md\/([a-z\d.-]+)\/DESIGN\.md\)/g)];
  expect(referencesInRemix.map(([, label]) => label)).toEqual(recipes.flatMap(({ base, secondary }) => [base, secondary]));
  for (const [, label, target] of referencesInRemix) {
    expect(label).toBe(target);
    expect(slugs.has(target)).toBe(true);
    expect(read(`src/data/design-md/${target}.md`)).not.toMatch(/getdesign\.md\/license/i);
  }
  for (const { title, base, secondary, motion } of recipes) {
    expect(base).not.toBe(secondary);
    expect(motions.has(motion)).toBe(true);
    expect(remix.split('\n').find((row) => row.startsWith(`| ${title.en} |`))).toContain(`| \`${motion}\``);
  }

  const textFiles = ['SKILL.md', ...references.map((file) => 'references/' + file)];
  for (const file of textFiles) {
    const source = read(`${skill}/${file}`);
    expect(source).not.toMatch(/getdesign\.md/i);
    const used = [...source.matchAll(/(?:designmd:\/\/systems\/|uidesignmd\.com\/design-md\/)([a-z\d.-]+)(?=[\s/`])(?:\/DESIGN\.md)?/g)].map(([, slug]) => slug);
    expect(used.filter((slug) => !slugs.has(slug))).toEqual([]);
  }
});

test('the prompts call the v3 read-only tools by their published names', () => {
  const entry = read(skill + '/SKILL.md');
  const handbook = read(skill + '/references/design-critique.md');
  const prompts = [...recipes.map(recipePrompt), ...reviews.map(reviewPrompt)].flatMap(({ en, zh }) => [en, zh]);
  const names = new Set([entry, handbook, ...prompts]
    .flatMap((copy) => copy.match(/\b[a-z]+(?:_[a-z]+){2,}\b/g) ?? []));
  const advertised = new Set(toolList.filter(({ annotations }) => annotations.readOnlyHint).map(({ name }) => name));
  expect(names.size).toBeGreaterThanOrEqual(9);
  expect([...names].filter((name) => !advertised.has(name))).toEqual([]);
  expect(reviews.map(({ id }) => id)).toEqual(['critique', 'audit', 'polish', 'bolder', 'quieter', 'de-slop']);
  for (const { id } of reviews) expect(handbook).toContain(`| \`${id}\` |`);
});

for (const [locale, path] of [['en', 'skills'], ['zh', 'zh/skills']]) {
  test(`serves the complete ${locale} skills page with mapped preview and copy controls`, () => {
    const page = parse(read(`dist/${path}/index.html`));
    const nodes = (key, value) => [...find(page, (node) => value === undefined ? attr(node, key) !== undefined : attr(node, key) === value)];
    expect(text(nodes('id', 'official-skill')[0])).toBe(skillLabels.title[locale]);
    expect(text(nodes('id', 'uidesignmd-install')[0])).toBe(installCommand);
    expect(nodes('data-copy-id', 'uidesignmd-install')).toHaveLength(1);
    expect(nodes('data-skill-category')).toHaveLength(13);
    expect(nodes('href', locale === 'zh' ? '/zh/mcp/' : '/mcp/').length).toBeGreaterThanOrEqual(2);
    for (const file of references) expect(nodes('href', referencePath + file)).toHaveLength(1);

    for (const [id, entries, prompt, title] of [
      ['remix-recipes', recipes, recipePrompt, skillLabels.remix],
      ['critique-vocabulary', reviews, reviewPrompt, skillLabels.critiques],
    ]) {
      expect(text(nodes('id', id)[0])).toBe(title[locale]);
      for (const [index, entry] of entries.entries()) {
        const panelId = id + '-' + entry.id;
        const [choice] = nodes('data-picker-choice', entry.id);
        expect(attr(choice, 'aria-controls')).toBe(panelId);
        expect(attr(choice, 'aria-pressed')).toBe(String(index === 0));
        expect(text(nodes('id', panelId + '-prompt')[0])).toBe(prompt(entry)[locale]);
        expect(nodes('data-copy-id', panelId + '-prompt')).toHaveLength(1);
      }
    }
  });
}

test('Waffo pages, ads.txt, shared support footer, and AdSense state match the origin/main build', () => {
  const fixture = json('tests/fixtures/r7-waffo-origin-main.json');
  for (const [file, expected] of Object.entries(fixture.files)) {
    expect(hash(readFileSync('dist/' + file)), file).toBe(expected);
  }

  for (const file of readdirSync('dist', { recursive: true }).filter((path) => path.endsWith('.html'))) {
    const html = read('dist/' + file);
    const footer = html.match(/<footer class="site-footer"[\s\S]*?<\/footer>/)?.[0];
    expect(footer, file).toContain('mailto:support@uidesignmd.com');
    expect(hash(footer), file).toBe(fixture.footer[file.startsWith('zh/') ? 'zh' : 'en']);
    // The audited baseline does not load an AdSense script.
    expect(html, file).not.toMatch(/pagead2\.googlesyndication\.com|adsbygoogle|ca-pub-/i);
  }
});
