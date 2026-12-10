import { defineConfig } from '@playwright/test';
import base from './mcp-v5.config.mjs';

const preview = base.webServer.command.replace('mcp-v5-e2e', 'taste-e2e');
export default defineConfig({
  ...base,
  testMatch: 'taste.pw.mjs',
  outputDir: '../../playwright-report/taste',
  webServer: {
    ...base.webServer,
    command: process.env.UIDESIGNMD_USE_INSTALLED_WRANGLER
      ? preview.replace(/^npm exec .*? -- wrangler/, 'wrangler')
      : preview,
  },
});
