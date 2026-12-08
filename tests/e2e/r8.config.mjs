import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const root = fileURLToPath(new URL('../../', import.meta.url));
const port = Number(process.env.UIDESIGNMD_TEST_PORT ?? 8799);
const baseURL = `http://127.0.0.1:${port}`;
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_EXE || (existsSync(chrome) ? chrome : undefined);

export default defineConfig({
  testMatch: 'r8.pw.mjs',
  workers: 1,
  reporter: 'list',
  timeout: 45_000,
  outputDir: resolve(root, 'playwright-report/r8'),
  use: { baseURL, launchOptions: { executablePath } },
  webServer: {
    cwd: root,
    command: `node node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port ${port} --ignore-lock`,
    url: baseURL,
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 2000 },
  },
});
