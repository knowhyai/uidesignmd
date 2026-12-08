import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'vitest';

test('Published robots.txt explicitly allows wildcard and all seven AI crawlers', () => {
  assert.equal(readFileSync('dist/robots.txt', 'utf8'), `User-agent: *
Allow: /

# AI crawler guidance: https://uidesignmd.com/llms.txt
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: GPTBot
User-agent: PerplexityBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
Allow: /

Sitemap: https://uidesignmd.com/sitemap.xml
`);
});

test('Both homepages publish Organization alongside WebSite and FAQPage', () => {
  for (const file of ['dist/index.html', 'dist/zh/index.html']) {
    const html = readFileSync(file, 'utf8');
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .flatMap(([, json]) => JSON.parse(json));
    assert.deepEqual(schemas.filter((schema) => schema['@type'] === 'Organization'), [{
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'UIDesignMD',
      url: 'https://uidesignmd.com',
      sameAs: ['https://github.com/knowhyai/uidesignmd'],
    }], file);
    for (const type of ['WebSite', 'FAQPage']) {
      assert.ok(schemas.some((schema) => schema['@type'] === type), `${file}: ${type}`);
    }
  }
});

test('Published IndexNow key contains exactly the key bytes', () => {
  const key = '9c4f2e81b6a3507d8e2c1a9f4b7d6305';
  assert.deepEqual(readFileSync(`dist/${key}.txt`), Buffer.from(key));
});
