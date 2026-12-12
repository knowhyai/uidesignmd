import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const root = fileURLToPath(new URL('../../', import.meta.url));
const port = Number(process.env.UIDESIGNMD_TEST_PORT ?? 8798);
const baseURL = `http://127.0.0.1:${port}`;
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_EXE || (existsSync(chrome) ? chrome : undefined);
const wrangler = process.env.UIDESIGNMD_USE_INSTALLED_WRANGLER ? 'wrangler' : 'npm exec --yes --package=wrangler@4.172.1 -- wrangler';
const database = 'uidesignmd-payments-live --local --persist-to .state';

export default defineConfig({
  testMatch: 'waffo.pw.mjs',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  outputDir: resolve(root, 'playwright-report/waffo'),
  use: { baseURL, launchOptions: { executablePath } },
  webServer: {
    cwd: root,
    command: [
      'mock=$(node tests/e2e/prepare-waffo.mjs) && cd "$mock"',
      `${wrangler} d1 migrations apply ${database}`,
      `${wrangler} d1 execute ${database} --file ../../../tests/fixtures/waffo-local-orders.sql`,
      `exec ${wrangler} pages dev dist --ip 127.0.0.1 --port ${port} --persist-to .state`,
    ].join(' && '),
    url: baseURL + '/pricing/',
    env: { CI: '1', WRANGLER_SEND_METRICS: 'false' },
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 2000 },
    timeout: 120_000,
  },
});
