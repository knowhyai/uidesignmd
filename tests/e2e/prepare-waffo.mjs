import { generateKeyPairSync } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Keep test-only middleware and synthetic bindings outside the Pages project.
const parent = resolve('.wrangler/waffo-e2e');
mkdirSync(parent, { recursive: true });
const dir = mkdtempSync(parent + '/merchant-');
cpSync('functions', dir + '/functions', { recursive: true });
cpSync('tests/fixtures/merchant.mjs', dir + '/functions/api/waffo/_middleware.js');
cpSync('package.json', dir + '/package.json');
cpSync('wrangler.toml', dir + '/wrangler.toml');
for (const name of ['dist', 'migrations', 'src']) symlinkSync(resolve(name), dir + '/' + name);
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const pem = privateKey.export({ format: 'pem', type: 'pkcs8' });
writeFileSync(dir + '/.dev.vars', [
  'WAFFO_STORE_ID=STO_Local', 'WAFFO_PRODUCT_PRO=PROD_pppppppppppppppppppppp',
  'WAFFO_MERCHANT_ID=MER_' + 'm'.repeat(22),
  'WAFFO_PRIVATE_KEY=' + JSON.stringify(pem),
  'WAFFO_WEBHOOK_PROD_PUBLIC_KEY=' + JSON.stringify(publicKey.export({ format: 'pem', type: 'spki' })),
].join('\n'), { mode: 0o600 });
writeFileSync('.wrangler/waffo-e2e/test.pem', pem, { mode: 0o600 });
console.log(dir);
