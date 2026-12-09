import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { installCommand } from '../src/data/official-skill.ts';

const read = (path) => readFileSync(`dist/${path}`, 'utf8');
const json = (path) => JSON.parse(read(path));
const labs = json('api/labs.json');
const registry = json('r/index.json');

test('Pages invokes the Function for MCP and Waffo API routes', () => {
  expect(json('_routes.json')).toEqual({ version: 1, include: ['/api/mcp', '/api/waffo/*'], exclude: [] });
  expect(read('_headers')).toBe('/mcp/\n  X-UIDesignMD-MCP: streamable-http\n');
});

test('registry index contains every lab exactly once', () => {
  expect(registry).toMatchObject({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'uidesignmd', homepage: 'https://uidesignmd.com' });
  expect(labs).toHaveLength(42);
  expect(registry.items.map(({ name }) => name)).toEqual(labs.map(({ id }) => id));
  expect(new Set(labs.map(({ id }) => id)).size).toBe(42);
});

test.each(labs)('$lab/$id ships installable code and matches the public card', (lab) => {
  const { $schema, ...item } = json(`r/${lab.id}.json`);
  expect($schema).toBe('https://ui.shadcn.com/schema/registry-item.json');
  expect(item).toEqual(registry.items.find(({ name }) => name === lab.id));
  expect(item).toMatchObject({ name: lab.id, type: 'registry:component', title: lab.title, description: lab.description });
  expect(item.files).toHaveLength(1);
  const [file] = item.files;
  expect(file).toMatchObject({ path: `components/uidesignmd/${lab.id}.tsx`, type: 'registry:component' });
  expect(file.content).toContain('sandbox="allow-scripts"');
  const document = JSON.parse(file.content.match(/^const specimen = (.+)$/m)[1]);
  expect(document).toBe(lab.standaloneHtml);
  expect(lab.titleZh).toMatch(/\p{Script=Han}/u);
  expect(lab.summaryZh).toMatch(/\p{Script=Han}/u);
  expect(document).toContain(lab.html);
  expect(document).toContain(lab.css);
  expect(document).toContain(lab.js);
  expect(() => new Function(lab.js)).not.toThrow();
  const path = new URL(lab.url).pathname;
  expect(read(`${path.slice(1)}index.html`)).toContain(`data-copy="${lab.install}"`);
});

test('exported references match the same canonical pages and licensed source', () => {
  const systems = json('api/design-systems.json');
  const guides = json('api/guides.json');
  expect(systems).toHaveLength(84);
  expect(guides).toHaveLength(156);
  for (const { slug, url } of systems) {
    expect(url).toBe(`https://uidesignmd.com/design-md/${slug}/`);
    expect(read(`api/design-md/${slug}.md`)).toBe(read(`design-md/${slug}/DESIGN.md`));
  }
  expect(json('api/anti-slop.json')).toHaveLength(8);
});

test('ships the public MCP registry manifest', () => {
  expect(json('server.json')).toMatchObject({
    $schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
    name: 'com.uidesignmd/uidesignmd',
    version: '5.0.0',
    remotes: [{ type: 'streamable-http', url: 'https://uidesignmd.com/api/mcp' }],
  });
});

test('validates the registry manifest against the pinned official MCP schema', () => {
  const schema = JSON.parse(readFileSync(new URL('./fixtures/mcp-server-2025-12-11.schema.json', import.meta.url), 'utf8'));
  const validator = addFormats(new Ajv({ strict: false, allErrors: true })).compile(schema);
  expect(validator(json('server.json')), JSON.stringify(validator.errors)).toBe(true);
});

test('keeps Pages Function sources free of JSON import attributes', () => {
  for (const dir of ['functions', 'src/lib']) {
    for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
      if (entry.isFile() && /\.[cm]?[jt]sx?$/.test(entry.name)) {
        expect(readFileSync(`${entry.parentPath}/${entry.name}`, 'utf8'), entry.name)
          .not.toMatch(/\bwith\s*\{\s*(?:type|["']type["'])\s*:\s*["']json["']/);
      }
    }
  }
});

test('keeps 84 licensed references with correct brand names and no retired branding', () => {
  const files = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(?:astro|ts|m?js|css|js|svg|md|txt|json|xml|html)$/i.test(entry.name))
    .map((entry) => `${entry.parentPath}/${entry.name}`);
  expect(files('src/data/design-md').filter((file) => file.endsWith('.md'))).toHaveLength(84);
  expect(allBrandSpecs()).toHaveLength(84);
  for (const folder of ['src', 'public', 'functions', 'dist']) {
    for (const file of files(folder)) {
      const source = readFileSync(file, 'utf8');
      let content = ['src/data/official-skill.ts', 'dist/skills/index.html', 'dist/zh/skills/index.html'].includes(file)
        ? source.replace(installCommand, '')
        : source;
      if (file === 'src/pages/index.astro') {
        content = content.replace("sameAs: ['https://github.com/knowhyai/uidesignmd']", '');
      }
      if (['dist/index.html', 'dist/zh/index.html'].includes(file)) {
        content = content.replace('"sameAs":["https://github.com/knowhyai/uidesignmd"]', '');
      }
      expect(content, file).not.toMatch(/knowhy|stripi|sentri-inspired|shopifi-inspired|slacc-inspired|superhumon-inspired|supabaze-inspired/i);
    }
  }
});

function allBrandSpecs() {
  const systems = json('api/design-systems.json');
  for (const system of systems) {
    expect(system.summaryZh).toMatch(/\p{Script=Han}/u);
    expect(system.categoryZh).toMatch(/\p{Script=Han}/u);
    expect(system.keyGuidelines.length).toBeGreaterThan(0);
  }
  return systems;
}
