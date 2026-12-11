import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const dest = resolve(process.env.SCREENSHOT_DIR || 'playwright-report/adsense/screenshots');
const modes = [
  ['desktop', { width: 1440, height: 900 }, false],
  ['mobile', { width: 375, height: 812 }, true],
];
const routes = [
  ['en-privacy', '/privacy/', '#advertising-privacy'],
  ['zh-privacy', '/zh/privacy/', '#advertising-privacy'],
  ['en-screenshake', '/guides/screenshake/', '#guide-engineering'],
  ['en-film-ink-wash', '/guides/film-ink-wash/', '#guide-engineering'],
  ['zh-toast', '/zh/guides/toast/', '#guide-engineering'],
  ['zh-mg-morph', '/zh/guides/mg-morph/', '#guide-engineering'],
];
const results = [];

test.beforeAll(() => mkdirSync(dest, { recursive: true }));
test.afterAll(async ({ browser }) => {
  await browser.close();
  writeFileSync(resolve(dest, 'browser-results.json'), JSON.stringify(results, null, 2) + '\n');
});

test('Pages runtime serves crawler directives and MCP lists', async ({ request }) => {
  const discovery = await request.get('/api/mcp');
  expect(discovery.status()).toBe(200);
  expect(discovery.headers()['x-robots-tag']).toBe('noindex, nofollow');
  const rpc = await request.post('/api/mcp', {
    data: ['tools', 'resources', 'prompts'].map((name, id) => ({
      jsonrpc: '2.0', method: `${name}/list`, id,
    })),
  });
  expect(rpc.status()).toBe(200);
  expect(rpc.headers()['x-robots-tag']).toBe('noindex, nofollow');
  const [tools, resources, prompts] = await rpc.json();
  expect(tools.result.tools).toHaveLength(32);
  expect(resources.result.resources).toHaveLength(109);
  expect(prompts.result.prompts).toHaveLength(7);
  const options = await request.fetch('/api/mcp', { method: 'OPTIONS' });
  expect(options.status()).toBe(204);
  expect(options.headers()['x-robots-tag']).toBe('noindex, nofollow');
});

for (const [name, route, heading] of routes) {
  for (const [device, viewport, mobile] of modes) {
    for (const theme of ['light', 'dark']) {
      test(`${name} ${device} ${theme}`, async ({ browser, baseURL }) => {
        const context = await browser.newContext({ viewport, colorScheme: theme, isMobile: mobile, hasTouch: mobile });
        try {
          const page = await context.newPage();
          const errors = [];
          page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
          page.on('pageerror', (error) => errors.push(error.message));
          page.on('response', (response) => {
            if (response.url().startsWith(baseURL) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
          });
          await page.addInitScript(() => {
            window.layoutShifts = [];
            window.shiftObserver = new PerformanceObserver((list) => {
              window.layoutShifts.push(...list.getEntries());
            });
            window.shiftObserver.observe({ type: 'layout-shift', buffered: true });
          });

          const response = await page.goto(baseURL + route, { waitUntil: 'load' });
          expect(response.status()).toBe(200);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await expect(page.locator(heading)).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          await page.locator(heading).scrollIntoViewIfNeeded();
          await page.evaluate(() => window.scrollTo(0, 0));
          if (name === 'en-film-ink-wash') {
            // Capture the paint after all three ink depth layers have started.
            await page.waitForFunction(() => document.querySelector('.dm-fmink .m3').getAnimations()
              .some(({ currentTime }) => currentTime > 2600));
          }
          const screenshot = `${name}-${device}-${theme}.png`;
          await page.screenshot({ path: resolve(dest, screenshot), fullPage: true });

          const layout = await page.evaluate(() => {
            const root = document.documentElement;
            const shifts = window.layoutShifts.concat(window.shiftObserver.takeRecords());
            return {
              cls: shifts.filter(({ hadRecentInput }) => !hadRecentInput).reduce((sum, { value }) => sum + value, 0),
              width: root.clientWidth,
              documentWidth: root.scrollWidth,
              height: window.innerHeight,
            };
          });
          expect(layout.cls, 'Sum of non-input layout shifts during the observation').toBe(0);
          expect(layout.width).toBe(viewport.width);
          expect(layout.height).toBe(viewport.height);
          expect(layout.documentWidth).toBe(layout.width);
          expect(errors).toEqual([]);
          results.push({ route, device, theme, screenshot, ...layout, errors });
        } finally {
          await context.close();
        }
      });
    }
  }
}
