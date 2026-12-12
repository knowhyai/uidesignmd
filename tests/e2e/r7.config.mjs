import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const port = Number(process.env.UIDESIGNMD_TEST_PORT ?? 8797);
const baseURL = `http://127.0.0.1:${port}`;
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_EXE || (existsSync(chrome) ? chrome : undefined);
const root = fileURLToPath(new URL('../../', import.meta.url));
const wrangler = process.env.UIDESIGNMD_USE_INSTALLED_WRANGLER ? 'wrangler' : 'npm exec --yes --package=wrangler@3.114.17 -- wrangler';

export default defineConfig({
  testMatch: 'r7.pw.mjs',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  timeout: 60_000,
  outputDir: resolve(root, 'playwright-report/r7'),
  use: { baseURL, launchOptions: { executablePath } },
  webServer: {
    cwd: root,
    command: `${wrangler} pages dev dist --ip 127.0.0.1 --port ${port} --compatibility-date 2025-03-26`,
    url: baseURL + '/api/mcp',
    env: { CI: '1', WRANGLER_SEND_METRICS: 'false' },
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 2000 },
    timeout: 60_000,
  },
});
