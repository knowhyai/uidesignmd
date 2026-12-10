import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { onRequest } from '../functions/api/mcp.ts';
import { techniques } from '../src/data/techniques.ts';
import { attr, countWords, inspect, originalBodyHash, sha256, walk } from './helpers/adsense-html.mjs';

const baseline = JSON.parse(readFileSync(new URL('./fixtures/adsense-baseline-a78e262.json', import.meta.url), 'utf8'));
const read = (path) => readFileSync(join('dist', path), 'utf8');
const locales = [['en', ''], ['zh', 'zh/']];
// The Waffo branch intentionally revises the payment pages and existing payment policy.
// Historical byte and privacy pinning is an explicit check for the AdSense release branch.
const compareReleaseBaseline = process.env.UIDESIGNMD_ADSENSE_BASELINE === baseline.commit;
const assets = { ASSETS: { fetch: async (request) => new Response(read(new URL(request.url).pathname)) } };
const mcp = (init) => onRequest({ request: new Request('https://uidesignmd.com/api/mcp', init), env: assets });

test('Every sitemap excludes API paths while both human MCP guides stay indexed', () => {
  const maps = readdirSync('dist', { recursive: true }).filter((path) => /(?:^|\/)sitemap[^/]*\.xml$/.test(path));
  expect(maps).toContain('sitemap.xml');
  const urls = maps.flatMap((path) => [...read(path).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname));
  expect(urls).toContain('/mcp/');
  expect(urls).toContain('/zh/mcp/');
  expect(urls.filter((url) => /(?:^|\/)api(?:\/|$)/.test(url))).toEqual([]);
});

test('The HTTP endpoint is noindex for discovery, RPC, and empty responses', async () => {
  const post = (method, id) => ({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id, method }),
  });
  const discovery = await mcp();
  expect(discovery.status).toBe(200);
  expect(discovery.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  for (const [name, size] of [['tools', 30], ['resources', 109], ['prompts', 7]]) {
    const response = await mcp(post(`${name}/list`, 1));
    expect(response.status).toBe(200);
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    const payload = await response.json();
    expect(payload).toMatchObject({ jsonrpc: '2.0', id: 1 });
    expect(payload.result[name]).toHaveLength(size);
  }
  for (const [init, status] of [[{ method: 'OPTIONS' }, 204], [post('notifications/initialized'), 202], [{ method: 'PUT' }, 405]]) {
    const response = await mcp(init);
    expect(response.status).toBe(status);
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(await response.text()).toBe('');
  }
});

test.each(locales)('%s privacy disclosure is present at the end of the policy', (language, prefix) => {
  const path = `${prefix}privacy/index.html`;
  const { article } = inspect(read(path));
  const disclosure = article.childNodes.filter(({ tagName }) => tagName).at(-1);
  expect(attr(disclosure, 'aria-labelledby')).toBe('advertising-privacy');
  const nodes = [...walk(disclosure)];
  const copy = nodes.filter(({ nodeName }) => nodeName === '#text').map(({ value }) => value).join(' ');
  expect(copy).toMatch(language === 'zh' ? /第三方广告 Cookie.*撤回同意.*Google.*网络信标.*基于兴趣.*PII/s : /third-party.*consent withdrawal.*google.*web beacons.*interest-based.*PII/is);
  const links = nodes.filter(({ tagName }) => tagName === 'a').map((node) => attr(node, 'href'));
  expect(links).toEqual(['https://adssettings.google.com', 'https://www.aboutads.info/choices/', 'mailto:support@uidesignmd.com']);
});

test.each(locales)('%s guides retain original TDH and body and render substantive localized content', (language, prefix) => {
  const checks = new Set();
  for (const { id } of techniques) {
    const path = `${prefix}guides/${id}/index.html`;
    const { main, tdh } = inspect(read(path));
    const section = [...walk(main)].find((node) => attr(node, 'aria-labelledby') === 'guide-engineering');
    expect(section, path).toBeDefined();
    const check = section.childNodes.find((node) => attr(node, 'data-guide-check') !== undefined).childNodes[0].value;
    expect(checks.has(check), path).toBe(false);
    checks.add(check);
    if (language === 'zh') expect(check, path).toMatch(/\p{Script=Han}/u);
    const [metadataHash, bodyHash, originalWords] = baseline.guides[path];
    expect(sha256(JSON.stringify(tdh)), path).toBe(metadataHash);
    expect(originalBodyHash(main, 'guide-engineering'), path).toBe(bodyHash);
    const words = countWords(main, language);
    expect(words, path).toBeGreaterThanOrEqual(800);
    expect(words, path).toBeLessThanOrEqual(1150);
    expect(words - originalWords, path).toBeGreaterThanOrEqual(475);
  }
});

test.runIf(compareReleaseBaseline)('Existing privacy policy and protected Waffo pages match the AdSense release baseline', () => {
  for (const [path, [metadataHash, bodyHash]] of Object.entries(baseline.privacy)) {
    const { article, tdh } = inspect(read(path));
    expect(sha256(JSON.stringify(tdh)), path).toBe(metadataHash);
    expect(originalBodyHash(article, 'advertising-privacy'), path).toBe(bodyHash);
  }
  for (const [path, digest] of Object.entries(baseline.protectedFiles)) {
    expect(sha256(readFileSync(path)), path).toBe(digest);
  }
});
