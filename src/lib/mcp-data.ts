export class MissingEntry extends Error {}

export type AssetReader = (pathname: string) => Promise<Response>;
export type System = {
  name: string; slug: string; category: string; swatches: string[]; fonts: string[];
  canvas: string; ink: string; primary: string; accent: string;
  summary: string; titleZh: string; summaryZh: string; categoryZh: string; keyGuidelines: string[]; colors: Record<string, string>; radius: string; prompt: string; url: string;
};
const alias = (value: string) => normalize(value).replace(/\.(app|com|io|dev|ai)$/, '');
export function editDistance(left: string, right: string) {
  let row = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (const [index, letter] of Array.from(left).entries()) {
    const next = [index + 1];
    for (let column = 1; column <= right.length; column++) {
      next[column] = Math.min(next[column - 1] + 1, row[column] + 1, row[column - 1] + Number(letter !== right[column - 1]));
    }
    row = next;
  }
  return row.at(-1)!;
}

export function resolveSystem(systems: System[], input: string) {
  const slug = normalize(input);
  const system = systems.find((entry) => entry.slug === slug)
    ?? systems.find((entry) => normalize(entry.name) === slug)
    ?? systems.find((entry) => alias(entry.slug) === alias(slug));
  if (system) return system;
  const suggestions = systems.map((entry) => ({ slug: entry.slug, distance: editDistance(alias(slug), alias(entry.slug)) }))
    .sort((a, b) => a.distance - b.distance).slice(0, 3).map((entry) => entry.slug);
  throw new MissingEntry(`Unknown design system: ${slug}. Try ${suggestions.join(', ')}.`);
}

export async function asset(read: AssetReader, path: string) {
  const response = await read(`/api/${path}`);
  if (!response.ok) throw new Error(`Asset unavailable: ${path}`);
  return response;
}
export async function dataset<T>(read: AssetReader, filename: string): Promise<T[]> {
  return (await asset(read, filename)).json();
}

export const normalize = (value: string) => value.normalize('NFKC').trim().toLowerCase();
