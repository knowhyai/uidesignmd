// Usage: node scripts/ingest-design-md.mjs /path/to/brand-design-md/design-md
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseDocument } from 'yaml';

const source = process.argv[2];
if (!source) throw new Error('Pass the path to the source design-md directory.');
const destination = new URL('../src/data/design-md/', import.meta.url);

// The upstream collection groups brands by industry. These IDs adapt those groups
// to the five archetypes exposed by the browser.
const archetypes = {
  'Finance & Data': 'binance clickhouse coinbase kraken mastercard mercury mixpanel nerdwallet oracle planetscale posthog revolut snowflake stripe wise',
  'Hardware & Auto': 'apple bmw bmw-m bugatti dell-1996 dji ferrari hp lamborghini nintendo-2001 nvidia playstation renault spacex tesla',
  'Editorial & Docs': 'aljazeera intercom mintlify notion sanity theverge wired',
  'Consumer & Creative': '1win airbnb airtable cal clay dribbble figma framer loom meta miro mydealz nike oura pinterest runwayml shopify sketch spotify starbucks superhuman todoist uber vodafone webflow zapier',
};
const displayNames = {
  '1win': '1win', aljazeera: 'Al Jazeera', 'bmw-m': 'BMW M', 'dell-1996': 'Dell (1996)',
  cal: 'Cal.com', circleci: 'CircleCI', clickhouse: 'ClickHouse', databricks: 'Databricks',
  dji: 'DJI', gitbook: 'GitBook', hashicorp: 'HashiCorp', hp: 'HP', ibm: 'IBM',
  jobright: 'Jobright', 'linear.app': 'Linear', mastercard: 'Mastercard', minimax: 'MiniMax',
  'mistral.ai': 'Mistral AI', mongodb: 'MongoDB', mydealz: 'mydealz', nerdwallet: 'NerdWallet',
  'nintendo-2001': 'Nintendo (2001)', nvidia: 'NVIDIA', 'opencode.ai': 'OpenCode',
  playstation: 'PlayStation', posthog: 'PostHog', runwayml: 'Runway', sap: 'SAP',
  spacex: 'SpaceX', stripe: 'Stripe', theverge: 'The Verge', 'together.ai': 'Together AI', elevenlabs: 'ElevenLabs',
  voltagent: 'VoltAgent', webflow: 'Webflow', wired: 'WIRED', 'x.ai': 'xAI',
};
const value = /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i;
const priority = [/^(primary|action|cta)$/, /^(canvas|background|paper|bg)$/, /^(ink|foreground|text)$/, /(^|-)accent($|-)|^highlight$/, /^canvas-soft$|^surface/, /link|brand/];
const index = [];
const documents = new Map();

for (const slug of (await readdir(source)).sort()) {
  if (!/^[a-z0-9][a-z0-9.-]*$/.test(slug)) continue;
  let raw;
  try {
    raw = await readFile(path.join(source, slug, 'DESIGN.md'), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') continue;
    throw error;
  }
  const frontmatter = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const license = frontmatter?.[1].match(/^license:\s*(.+)$/m)?.[1].replace(/['"]/g, '').trim();
  if (license && license !== 'MIT') continue;
  if (/knowhy|pixelartvfx\.com|noaitell\.com/i.test(raw)) {
    throw new Error(`Unexpected site-network reference in ${slug}`);
  }

  // Correct the mistranslated field label in this upstream snapshot.
  const english = raw.replace(/^属于:/m, 'description:');
  const header = english.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  function section(key) {
    const lines = header.split('\n');
    const start = lines.findIndex((line) => line === key + ':');
    if (start < 0) return '';
    const body = lines.slice(start + 1);
    const end = body.findIndex((line) => /^\S/.test(line));
    return body.slice(0, end < 0 ? undefined : end).join('\n').trimEnd();
  }
  const fields = parseDocument(header, { uniqueKeys: false }).toJS() ?? {};
  const colorLines = [...section('colors').matchAll(/^\s+([\w-]+):\s*["']?(#[0-9a-f]{3,6})\b/gim)];
  const proseColors = [...english.matchAll(/^[-*] \*\*([^*]+)\*\*[^\n]*?\x60(#[0-9a-f]{6})\x60([^\n]*)/gim)];
  const values = [...colorLines.map(([, key, hex]) => [key, hex]), ...proseColors.map(([, label, hex]) =>
    [label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), hex])];
  const colors = new Map();
  for (const [key, hex] of values) {
    if (value.test(hex) && !colors.has(key)) colors.set(key, hex.toUpperCase());
  }
  function color(...patterns) {
    for (const pattern of patterns) {
      const match = [...colors].find(([key]) => pattern.test(key));
      if (match) return match[1];
    }
  }
  function proseRole(pattern) {
    return proseColors.find(([, , , description]) => pattern.test(description))?.[2].toUpperCase();
  }
  const typography = english.match(/^### Font Famil(?:y|ies)\s*\n([\s\S]*?)(?=\n#{2,4} |\n\n\||(?![\s\S]))/m)?.[1] ?? '';
  const fonts = [...new Set([
    ...[...header.matchAll(/^\s+fontFamily:\s*(.+)$/gm)].map(([, font]) => font),
    ...[...typography.matchAll(/^[-*] \*\*([^*]+)\*\*([^\n]*)/gm)].flatMap(([, label, detail]) => {
      if (/fallback|weight|feature|italic|open.?type/i.test(label)) return [];
      const quoted = detail.match(/\x60([^\x60]+)\x60/)?.[1];
      if (quoted) return [quoted];
      return /^\s*\(|^\s*\u2014 fallback/i.test(detail) ? [label] : [];
    }),
  ].map((font) => font.trim().replace(/^(['"])(.*)\1$/, '$2').split(',')[0].trim().replace(/^['"]|['"]$/g, '')))].slice(0, 5);
  const button = section('components').match(/^  (?:[^\n]*button[^\n]*(?:primary|solid)[^\n]*|cta-primary):\s*\n((?:    [^\n]*\n?)*)/m)?.[1] ?? '';
  const proseButton = english.match(/^\*\*(?:(?:\d+\. )?Primary|Play Button)[^\n]*\n((?:[-*][^\n]*\n?)*)/im)?.[1] ?? '';
  const buttonToken = button.match(/backgroundColor:\s*["']?\{colors\.([\w-]+)\}/)?.[1];
  const buttonHex = proseButton.match(/^[-*] (?:Background|Default):[^\n]*?(#[0-9a-f]{6})/im)?.[1]?.toUpperCase();
  const paletteFallback = (english.match(/#[0-9a-f]{6}\b/gi) ?? []).map((hex) => hex.toUpperCase());
  const primary = colors.get(buttonToken) ?? color(priority[0]) ?? buttonHex ??
    proseRole(/primary (?:cta|action button|conversion)|brand accent/i) ?? color(priority[3], priority[5], /primary/) ?? paletteFallback[0];
  const canvas = color(priority[1]) ??
    proseRole(/(?:default|primary) (?:page background|page canvas|(?:dark )?canvas|background|surface)|\bpage background|deepest background surface|default body background/i) ??
    color(/^canvas-|background|^pure-black$|^white$/, priority[4]) ?? paletteFallback[1];
  const ink = color(priority[2], /^on-canvas$|^text-primary$/) ??
    proseRole(/primary (?:headline and body|text|heading)/i) ??
    color(/near-black|text|^white$/) ?? paletteFallback[2];
  const accent = color(priority[3]) ?? proseRole(/(?:signature|brand|decorative) accent/i) ??
    color(priority[5]) ?? [...colors.values(), ...paletteFallback].find((hex) => ![primary, canvas, ink].includes(hex));
  const palette = [...new Set([primary, canvas, ink, accent, ...priority.map((pattern) => color(pattern)), ...colors.values(), ...paletteFallback].filter(Boolean))].slice(0, 6);
  if (palette.length < 5) throw new Error('Fewer than five hex tokens for ' + slug);
  const name = displayNames[slug] ?? slug[0].toUpperCase() + slug.slice(1);
  const description = String(fields.description ?? header.match(/^description:\s*(.+)$/m)?.[1] ?? english.split(/\r?\n\r?\n/)[2] ?? '').trim().replace(/^["']|["']$/g, '');
  if (!description) throw new Error(`Missing description for ${slug}`);
  const shortDescription = description.match(/^.{45,200}?[.!?](?=\s|$)/)?.[0] ??
    (description.length > 165 ? description.slice(0, 162).replace(/\s+\S*$/, '') + '…' : description);
  const category = Object.entries(archetypes).find(([, list]) => list.split(' ').includes(slug))?.[0] ?? 'Developer & AI';
  const rounded = button.match(/(?:rounded|borderRadius):\s*["']?([^"'\n]+)["']?/)?.[1];
  const radiusKey = rounded?.match(/\{(?:rounded|radius)\.([\w-]+)\}/)?.[1];
  const radii = Object.fromEntries([...section('rounded').matchAll(/^\s+([\w-]+):\s*["']?([^"'\n]+)["']?/gm)]
    .map(([, key, val]) => [key, val.trim()]));
  const radiusLabel = radiusKey ? radii[radiusKey] : rounded?.trim();
  const proseRadius = proseButton.match(/(?:^[-*] (?:Border )?Radius:|borderRadius)\s*[^\n]*?(\d+(?:\.\d+)?(?:px|%))/im)?.[1]
    ?? english.match(/(\d+px)\s+(?:border-)?radius (?:buttons|corners)/i)?.[1]
    ?? english.match(/^[-*] Radius:[^\n]*?(\d+(?:\.\d+)?px)/im)?.[1];
  const radius = radiusLabel ?? proseRadius ?? radii.md ?? radii.pill ?? radii.full ?? radii.sm ??
    (/zero border-radius on buttons/i.test(english) ? '0px' : 'See specification');
  const prompt = `Use this ${name} DESIGN.md system in Cursor, Claude Code, or Windsurf. Read DESIGN.md before editing. Translate its palette, type scale, spacing, radius, and component states into semantic tokens for my existing stack. Keep my product identity and content. Check text contrast, keyboard focus, responsive layout, and reduced motion. Show which files and tokens changed.`;
  index.push({ slug, name, category, description, shortDescription, palette, colors: Object.fromEntries(colors), primary, canvas, ink, accent, fonts, radius, prompt });
  documents.set(`${slug}.md`, english);
}

if (index.length !== 84) throw new Error(`Expected 84 eligible references, got ${index.length}`);
await mkdir(destination, { recursive: true });
for (const [filename, markdown] of documents) await writeFile(new URL(filename, destination), markdown);
for (const stale of await readdir(destination)) {
  if (/^[a-z0-9][a-z0-9.-]*\.md$/.test(stale) && !documents.has(stale)) {
    await unlink(new URL(stale, destination));
  }
}
await writeFile(new URL('index.json', destination), JSON.stringify(index, null, 2) + '\n');
console.log(`Ingested ${index.length} MIT references.`);
