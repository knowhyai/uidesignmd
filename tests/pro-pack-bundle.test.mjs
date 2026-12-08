import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { test } from 'vitest';
import { proPackBase64 } from '../functions/lib/pro-pack-blob.generated.ts';

test('private ZIP passes unzip CRC, contains precisely the 84 vendored MIT systems, and matches the expected component manifest', () => {
  const bytes = Buffer.from(proPackBase64, 'base64');
  const staging = mkdtempSync(join(tmpdir(), 'uidesignmd-test-zip-'));
  try {
    const path = join(staging, 'uidesignmd-pro-engineering-pack.zip');
    writeFileSync(path, bytes);
    execFileSync('unzip', ['-tq', path]);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }

  const entries = unzipSync(bytes);
  const source = 'src/data/design-md';
  const brands = JSON.parse(readFileSync(join(source, 'index.json'), 'utf8'));
  assert.equal(brands.length, 84);
  const expected = ['README.md', 'UI-AUDIT.md', 'MIT-VoltAgent.txt', 'components/components.css',
    'components/react.mjs', 'components/tailwind.css', 'components/vanilla.mjs'];
  for (const { slug } of brands) {
    const dir = 'systems/' + slug;
    const markdown = readFileSync(join(source, slug + '.md'), 'utf8');
    const frontmatter = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
    const license = frontmatter?.match(/^license:\s*(.+)$/m)?.[1].replace(/['"]/g, '').trim();
    assert.ok(!license || license === 'MIT', slug);
    assert.equal(Buffer.from(entries[dir + '/DESIGN.md']).toString(), markdown);
    expected.push(...['.cursorrules', 'CLAUDE.md', 'DESIGN.md', 'theme.css'].map((file) => dir + '/' + file));
  }
  assert.deepEqual(Object.keys(entries).sort(), expected.sort());
  assert.deepEqual(Buffer.from(entries['MIT-VoltAgent.txt']), readFileSync(join(source, 'MIT.txt')));
  assert.equal(Buffer.from(entries['UI-AUDIT.md']).toString().match(/^\d+\. \[ \]/gm).length, 156);
});

test('static output contains neither a Pro ZIP nor its private encoded bytes', () => {
  for (const root of ['dist', 'public']) {
    for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
      if (!file.isFile()) continue;
      assert.doesNotMatch(file.name, /pro-pack-blob|\.zip$/i);
      if (/\.(?:js|css|html|json|txt|map)$/i.test(file.name)) {
        assert.equal(readFileSync(join(file.parentPath, file.name)).includes(proPackBase64.slice(0, 256)), false,
          join(file.parentPath, file.name));
      }
    }
  }
});
