import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { test } from 'vitest';
import { parse } from 'parse5';
import { categories, techniques } from '../src/data/techniques.ts';
import { demos } from '../src/data/demos.ts';
import { SPEC_FORMATS, STARTER_PACKS, generateSpecPack } from '../src/lib/spec-pack.ts';

const read = (file) => readFileSync('dist/' + file, 'utf8');
const attrs = (node, name) => node.attrs?.find((attr) => attr.name === name)?.value;
function all(node, matches) {
  return [...(matches(node) ? [node] : []), ...node.childNodes?.flatMap((child) => all(child, matches)) ?? []];
}

test('Theme bootstrap precedes styles and controls and the homepage includes all three widgets', () => {
  for (const locale of ['', 'zh/']) {
    for (const route of ['', 'guides/', 'icons/', 'motion-lab/', 'design-md/', 'pro/']) {
      const html = read(locale + route + 'index.html');
      const bootstrap = html.indexOf("localStorage.getItem('uidesignmd-theme')");
      assert.ok(bootstrap > 0 && bootstrap < html.indexOf('</head>'), route);
      assert.ok(bootstrap < html.indexOf('rel="stylesheet"'), route);
      assert.match(html, /prefers-color-scheme: dark/);
      assert.match(html, /data-theme-toggle/);
    }
    const home = read(locale + 'index.html');
    assert.match(home, /data-magnetic/);
    assert.match(home, /data-count-replay/);
    assert.match(home, /data-roll-to="84".*data-roll-to="156".*data-roll-to="22461"/s);
  }
});

test('All 156 source specimens and localized guide actions ship in the static guide index', () => {
  const en = parse(read('guides/index.html'));
  for (const locale of ['', 'zh/']) {
    const tree = locale ? parse(read(locale + 'guides/index.html')) : en;
    const cards = all(tree, (node) => node.tagName === 'article' && attrs(node, 'data-guide-id'));
    assert.equal(cards.length, techniques.length);
    for (const [index, guide] of techniques.entries()) {
      const card = cards[index];
      assert.equal(attrs(card, 'data-guide-id'), guide.id);
      assert.equal(attrs(card, 'data-category'), guide.cat);
      const box = all(card, (node) => attrs(node, 'class')?.split(' ').includes('guide-demo'))[0];
      assert.ok(box.childNodes.some(({ tagName }) => tagName) && demos[guide.demo], guide.id);
      assert.ok(all(card, (node) => attrs(node, 'data-copy') === guide.prompt).length, guide.id);
      assert.ok(all(card, (node) => attrs(node, 'data-spec-add') === guide.id).length, guide.id);
      assert.ok(all(card, (node) => attrs(node, 'href') === '/' + locale + 'guides/' + guide.id + '/').length, guide.id);
    }
    const source = read(locale + 'guides/index.html');
    for (const [id, count] of [['', 156], ...categories.map(({ id }) => [id, techniques.filter((guide) => guide.cat === id).length])]) {
      assert.match(source, new RegExp(`data-filter-category="${id}"[^>]*><span>[^<]+</span><span>\\(${count}\\)</span>`));
    }
  }
});

test('All four real starter packs ship and produce previews for every export format', () => {
  assert.equal(STARTER_PACKS.length, 4);
  const payload = JSON.parse(read('spec-data.json'));
  assert.deepEqual(payload, { techniques, categories });
  for (const locale of ['', 'zh/']) {
    const html = read(locale + 'guides/index.html');
    assert.match(html, /<dialog[^>]*data-spec-dialog/);
    for (const pack of STARTER_PACKS) {
      assert.ok(html.includes(`data-starter-pack="${pack.id}"`));
      assert.ok(html.includes(locale ? pack.name.zh : pack.name.en));
      for (const format of SPEC_FORMATS) {
        assert.ok(html.includes(format.file));
        const text = generateSpecPack({ ...payload, ids: pack.ids, format: format.id, stack: 'react', lang: locale ? 'zh' : 'en' });
        assert.match(text, /UIDesignMD/);
        assert.ok(text.includes(pack.ids[0]));
      }
    }
  }
});

test('Icon routes have reciprocal alternates and all 22,461 indexed SVGs are bundled', () => {
  const index = JSON.parse(read('icons-data/index.json'));
  assert.equal(index.sets.length, 6);
  assert.equal(index.sets.reduce((total, { count }) => total + count, 0), 22461);
  for (const locale of ['', 'zh/']) {
    const html = read(locale + 'icons/index.html');
    assert.match(html, /id="icon-q"/);
    assert.match(html, /<dialog[^>]*id="icon-modal"/);
    assert.match(html, /hreflang="en" href="https:\/\/uidesignmd\.com\/icons\/"/);
    assert.match(html, /hreflang="zh-Hans" href="https:\/\/uidesignmd\.com\/zh\/icons\/"/);
    assert.ok(read('sitemap.xml').includes(`https://uidesignmd.com/${locale}icons/`));
    assert.ok(read('llms.txt').includes(`https://uidesignmd.com/${locale}icons/`));
  }
  for (const { prefix, count } of index.sets) {
    const file = `icons-data/${prefix}.json`;
    assert.ok(statSync('dist/' + file).size < 25_000_000);
    const { icons } = JSON.parse(read(file));
    assert.equal(Object.keys(icons).length, count);
    assert.deepEqual(new Set(Object.keys(icons)), new Set(index.names[prefix]));
    for (const { body } of Object.values(icons)) {
      assert.match(body, /^</);
      assert.doesNotMatch(body, /<(?:script|foreignObject)|\bon\w+=|(?:href|src)=["']https?:/i);
    }
  }
});
