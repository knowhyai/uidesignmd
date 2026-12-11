import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const port = Number(process.env.UIDESIGNMD_ADSENSE_PORT ?? 8798);
const baseURL = `http://127.0.0.1:${port}`;
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_EXE || (existsSync(chrome) ? chrome : undefined);
const wrangler = process.env.UIDESIGNMD_USE_INSTALLED_WRANGLER ? 'wrangler' : 'npx --yes --package=wrangler@3.114.17 wrangler';

export default defineConfig({
  testMatch: 'adsense.pw.mjs',
  workers: 1,
  reporter: 'list',
  timeout: 45_000,
  outputDir: '../../playwright-report/adsense',
  use: { baseURL, launchOptions: { executablePath } },
  webServer: {
    cwd: fileURLToPath(new URL('../../', import.meta.url)),
    command: `${wrangler} pages dev dist --ip 127.0.0.1 --port ${port} --compatibility-date=2026-11-04 --compatibility-flags=nodejs_compat`,
    url: baseURL + '/api/mcp',
    env: { CI: '1', WRANGLER_SEND_METRICS: 'false' },
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 2000 },
    timeout: 60_000,
  },
});
