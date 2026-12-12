import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parse, serialize } from 'parse5';
import { test } from 'vitest';
import { installCommand } from '../src/data/official-skill.ts';
import { techniques } from '../src/data/techniques.ts';
import { SITE_URL, navigation, legalNavigation } from '../src/config/site.ts';

const brands = JSON.parse(readFileSync(new URL('../src/data/design-md/index.json', import.meta.url), 'utf8'));
const publicRoutes = [
  '/', '/theme-studio/', ...navigation.map(({ href }) => href), ...legalNavigation.map(({ href }) => href),
  ...brands.map(({ slug }) => `/design-md/${slug}/`),
  ...techniques.map(({ id }) => `/guides/${id}/`),
];
const read = (file) => readFileSync(path.join('dist', file), 'utf8');
const readRoute = (route) => read(`${route}index.html`);
const allFiles = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));

test('Static build covers the 84 MIT references and 156 authentic guides', () => {
  assert.equal(brands.length, 84);
  assert.equal(techniques.length, 156);
  const sitemap = read('sitemap.xml');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  assert.deepEqual(urls, [...publicRoutes, ...publicRoutes.map((route) => '/zh' + route)].map((route) => SITE_URL + route));
  assert.equal(new Set(urls).size, 518);
  assert.equal(allFiles.filter((file) => file.endsWith('.html')).length, 520);

  for (const route of publicRoutes) {
    const html = readRoute(route);
    assert.ok(html.includes('<html lang="en">'), route);
    const canonical = SITE_URL + route;
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), route);
    assert.ok(html.includes(`property="og:url" content="${canonical}"`), route);
    for (const [, raw] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(() => JSON.parse(raw));
    }
  }
});
test('All published Markdown retains the full source and the MIT notice', () => {
  const mit = read('design-md-license.txt');
  for (const { slug, palette, fonts } of brands) {
    const source = readFileSync(`src/data/design-md/${slug}.md`, 'utf8');
    const published = read(`design-md/${slug}/DESIGN.md`);
    assert.equal(published, source.trimEnd() + '\n\n---\n\n' + mit);
    assert.ok(palette.length >= 5 && palette.length <= 6, slug);
    assert.ok(palette.every((hex) => source.toLowerCase().includes(hex.toLowerCase())), slug);
    assert.ok(fonts.length > 0, slug);
  }
});
test('Published files have zero legacy network footprint and valid local URLs', () => {
  const forbidden = /knowhy|pixelartvfx\.com|noaitell\.com|getdesign\.md/iu;
  const broken = [];
  for (const file of allFiles.filter((name) => /\.(html|js|css|md|svg|txt|xml|json)$/.test(name))) {
    const content = readFileSync(file, 'utf8');
    let networkContent = ['dist/skills/index.html', 'dist/zh/skills/index.html'].includes(file)
      ? content.replace(installCommand, '')
      : content;
    if (['dist/index.html', 'dist/zh/index.html'].includes(file)) {
      networkContent = networkContent.replace('"sameAs":["https://github.com/knowhyai/uidesignmd"]', '');
    }
    assert.equal(networkContent.match(forbidden)?.[0], undefined, file);
    if (!file.endsWith('.html')) continue;
    for (const [, reference] of content.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const target = path.join('dist', decodeURIComponent(reference));
      if (!(reference.endsWith('/') ? existsSync(path.join(target, 'index.html')) : existsSync(target))) broken.push([file, reference]);
    }
  }
  assert.deepEqual(broken, []);
  assert.ok(read('robots.txt').includes(`${SITE_URL}/sitemap.xml`));
  assert.equal(read('ads.txt').trim(), 'google.com, pub-6985995128507886, DIRECT, f08c47fec0942fa0');
  assert.match(readRoute('/pro/'), /data-pro-download/);
});

test('Every static page has symmetric English and Chinese alternates', () => {
  for (const route of [...publicRoutes, '/404.html']) {
    for (const [prefix, language] of [['', 'en'], ['/zh', 'zh-CN']]) {
      const html = route === '/404.html' ? read(prefix + route) : readRoute(prefix + route);
      assert.ok(html.includes(`<html lang="${language}">`), route);
      assert.ok(html.includes(`rel="canonical" href="${SITE_URL}${prefix}${route}"`), route);
      for (const [hreflang, alternate] of [['en', route], ['zh-Hans', '/zh' + route], ['x-default', route]]) {
        assert.ok(html.includes(`rel="alternate" hreflang="${hreflang}" href="${SITE_URL}${alternate}"`), route);
      }
    }
  }
});

test('Chinese static pages include localized copy and preserve English specifications', () => {
  for (const route of ['/', '/theme-studio/', '/mcp/', '/anti-slop/', '/skills/', '/design-md/figma/', '/guides/', '/pro/']) {
    const html = readRoute('/zh' + route);
    assert.match(html.match(/<main[^>]*>([\s\S]+)<\/main>/)[1], /\p{Script=Han}/u, route);
    assert.ok(html.includes('href="/zh/guides/"'), route);
  }
  for (const guide of techniques) {
    assert.ok(readRoute(`/zh/guides/${guide.id}/`).includes(guide.name), guide.id);
  }
  const figma = readRoute('/zh/design-md/figma/');
  assert.ok(figma.includes('href="/design-md/figma/DESIGN.md"'));
  assert.ok(figma.includes('data-copy-url="/design-md/figma/DESIGN.md"'));
});

test('Localized brand specifications retain the source and only surface examples use Chinese goals', () => {
  function elements(node, predicate) {
    return [node, ...(node.childNodes ?? []).flatMap((child) => elements(child, predicate))].filter(predicate);
  }
  const rawSpec = (route) => {
    const article = elements(parse(readRoute(route)), (node) => node.attrs?.some(({ value }) => value === 'prose spec-prose'))[0];
    return article.childNodes.filter((node) => !node.attrs?.some(({ value }) => value === 'eyebrow')).map((node) => serialize({ childNodes: [node] })).join('');
  };
  assert.equal(rawSpec('/zh/design-md/figma/'), rawSpec('/design-md/figma/'));
  const inputs = (route) => elements(parse(readRoute(route)), (node) => node.tagName === 'textarea').map((node) => {
    const id = node.attrs.find(({ name }) => name === 'id')?.value;
    const sample = node.childNodes[0]?.value ?? '';
    return [id, id?.endsWith('-args') ? JSON.parse(sample) : sample];
  });
  const zh = inputs('/zh/mcp/');
  const surface = ([id]) => /^design_.*-args$/.test(id);
  assert.deepEqual(zh.filter(item => !surface(item)), inputs('/mcp/').filter(item => !surface(item)));
  assert.equal(zh.filter(surface).length, 11);
  const requests = elements(parse(readRoute('/zh/mcp/')), node => node.attrs?.some(attr => attr.name === 'data-request'))
    .map(node => JSON.parse(node.childNodes[0].value).params);
  for (const [id, sample] of zh.filter(surface)) {
    assert.equal(sample.locale, 'zh');
    assert.match(sample.goal, /\p{Script=Han}/u);
    assert.deepEqual(requests.find(request => request.name + '-args' === id).arguments, sample);
  }
});

test('Pricing is discoverable and states availability and purchase terms in both locales', () => {
  const en = readRoute('/pricing/');
  const zh = readRoute('/zh/pricing/');
  for (const html of [en, zh]) {
    assert.match(html, /\$0/); assert.match(html, /\$12/);
    for (const path of ['/pro/', '/terms/', '/refund/', '/privacy/', '/contact/']) assert.ok(html.includes(`href="${html === zh ? '/zh' : ''}${path}"`), path);
  }
  assert.match(en, /one-time · USD/); assert.match(en, /Buy Pro Pack — \$12/); assert.match(en, /no auto-renewal/);
  assert.match(zh, /立即购买 Pro 工程包 — \$12/); assert.match(zh, /无自动续费/);
  for (const [prefix, label] of [['', 'Pricing'], ['/zh', '定价']]) {
    const home = readRoute(prefix + '/');
    assert.match(home, /\$0/); assert.match(home, /\$12/);
    assert.ok(home.includes(`href="${prefix}/pricing/"`));
    assert.match(home, new RegExp(`<a href="${prefix}/pricing/">${label}</a>`));
  }
});

test('Terms explain breach consequences and appeal, and every locale exposes footer support', () => {
  const en = readRoute('/terms/');
  const zh = readRoute('/zh/terms/');
  for (const phrase of ['Breach, Suspension, and Termination', 'reselling or sublicensing', 'bypassing technical limits', 'disrupting site availability', 'infringing third-party rights', 'issue a warning', 'suspend or terminate', 'revoke your Pro commercial project license', 'remove related infringing content', 'review or appeal']) assert.ok(en.includes(phrase), phrase);
  for (const phrase of ['用户违约与终止', '转售或再授权', '绕过技术限制', '干扰网站可用性', '侵犯第三方权利', '发出警告', '暂停或终止', '撤销您的 Pro 商业项目许可', '删除相关侵权内容', '复核或提出申诉']) assert.ok(zh.includes(phrase), phrase);
  for (const html of [en, zh]) assert.match(html.match(/<main[\s\S]*?<\/main>/)[0], /href="mailto:support@uidesignmd\.com"/);
  for (const route of ['/', '/zh/', '/terms/', '/zh/terms/', '/pricing/', '/zh/pricing/']) {
    const footer = readRoute(route).match(/<footer[\s\S]*?<\/footer>/)[0];
    assert.match(footer, /href="mailto:support@uidesignmd\.com"[^>]*>[\s\S]*?support@uidesignmd\.com<\/a>/);
    assert.match(footer, route.startsWith('/zh/') ? /支持：/ : /Support:/);
  }
});
