import { asset, dataset, MissingEntry, resolveSystem, type AssetReader, type System } from './mcp-data.ts';
import { themeArtifacts } from './theme-export.ts';
import { ToolInputError } from './tool-input.ts';

export const resourceTemplates = [
  { uriTemplate: 'designmd://systems/{slug}', name: 'DESIGN.md', description: 'Full MIT design-system reference.', mimeType: 'text/markdown' },
  { uriTemplate: 'designmd://tokens/{slug}/tailwind-v4', name: 'Tailwind v4 tokens', description: 'Theme CSS with semantic color, type, and radius tokens.', mimeType: 'text/css' },
  { uriTemplate: 'designmd://tokens/{slug}/shadcn', name: 'shadcn/ui tokens', description: 'CSS custom properties for light and dark surfaces.', mimeType: 'text/css' },
];

const references = [
  { uri: 'designmd://catalog/index', name: 'Design-system catalog', description: 'Search metadata for the 84 MIT design systems.', mimeType: 'application/json', file: 'design-systems.json' },
  { uri: 'designmd://anti-slop/rules', name: 'Anti-Slop rules', description: 'UI review rules with before-and-after diffs.', mimeType: 'application/json', file: 'anti-slop.json' },
];

export const referenceResourceCount = references.length;

export async function listResources(read: AssetReader) {
  const systems = await dataset<System>(read, 'design-systems.json');
  return {
    resources: [
      ...systems.map(({ slug, name, category }) => ({
        uri: `designmd://systems/${slug}`, name, description: `MIT DESIGN.md · ${category}`, mimeType: 'text/markdown',
      })),
      ...references.map(({ file, ...resource }) => resource),
    ],
  };
}

export async function readResource(uri: unknown, read: AssetReader) {
  if (typeof uri !== 'string' || !uri || uri.length > 240) throw new ToolInputError('Expected a resource URI.');
  const contents = (mimeType: string, text: string) => ({ contents: [{ uri, mimeType, text }] });
  const reference = references.find((entry) => entry.uri === uri);
  if (reference) return contents(reference.mimeType, await (await asset(read, reference.file)).text());
  const system = /^designmd:\/\/systems\/([\w.-]+)$/.exec(uri);
  const tokens = /^designmd:\/\/tokens\/([\w.-]+)\/(tailwind-v4|shadcn)$/.exec(uri);
  const slug = system?.[1] ?? tokens?.[1];
  if (!slug) throw new MissingEntry('Resource not found.');
  const record = resolveSystem(await dataset<System>(read, 'design-systems.json'), slug);
  if (!tokens) return contents('text/markdown', await (await asset(read, `design-md/${record.slug}.md`)).text());
  const format = tokens[2] as 'tailwind-v4' | 'shadcn';
  return contents('text/css', themeArtifacts(record).formats[format]);
}
