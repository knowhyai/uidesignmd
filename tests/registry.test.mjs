import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const read = (path) => readFileSync(`dist/${path}`, 'utf8');
const json = (path) => JSON.parse(read(path));
const labs = json('api/labs.json');
const registry = json('r/index.json');

test('Pages invokes the Function for the MCP route only', () => {
  expect(json('_routes.json')).toEqual({ version: 1, include: ['/api/mcp'], exclude: [] });
  expect(read('_headers')).toBe('/mcp/\n  X-UIDesignMD-MCP: streamable-http\n');
});

test('registry index contains every lab exactly once', () => {
  expect(registry).toMatchObject({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'uidesignmd', homepage: 'https://uidesignmd.com' });
  expect(labs).toHaveLength(20);
  expect(registry.items.map(({ name }) => name)).toEqual(labs.map(({ id }) => id));
  expect(new Set(labs.map(({ id }) => id)).size).toBe(20);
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
