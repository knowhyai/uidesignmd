import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { zipSync } from 'fflate';

const staging = await mkdtemp(join(tmpdir(), 'uidesignmd-pro-'));
try {
  execFileSync(process.execPath, ['scripts/build-pro-pack.mjs', staging], { stdio: 'inherit' });
  const entries = {};
  const mtime = new Date(2000, 0, 1);
  const files = await readdir(staging, { recursive: true, withFileTypes: true });
  const paths = files.filter((entry) => entry.isFile()).map(({ parentPath, name }) =>
    join(parentPath, name).slice(staging.length + 1)
  ).sort();
  for (const path of paths) {
    entries[path.split(/[/\\]/).join('/')] = [await readFile(join(staging, path)), { mtime }];
  }
  const zip = Buffer.from(zipSync(entries, { level: 9 }));
  const destination = new URL('../functions/lib/pro-pack-blob.generated.ts', import.meta.url);
  await writeFile(destination, `// Build output. Import only in the authorized Pages Function.\nexport const proPackBase64 = ${JSON.stringify(zip.toString('base64'))};\n`);
  console.log(`Prepared private Pro ZIP (${zip.length} bytes, ${paths.length} files)`);
} finally {
  await rm(staging, { recursive: true, force: true });
}
