import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const sizes = [[1440, 900], [1024, 768], [768, 1024], [390, 844]];
const screenshotDir = process.env.SCREENSHOT_DIR;
const labels = {
  en: { heading: 'Taste Primitives & Moments', firstLine: 'Review the diff.', note: 'Usage & debug checklist' },
  zh: { heading: '视觉原语与交互时刻', firstLine: '检查变更。', note: '适用边界与排错清单' },
};

test('checks the four viewport widths in both themes and locales and saves eight collection screenshots', async ({ browser, baseURL }) => {
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });
  for (const [width, height] of sizes) {
    for (const colorScheme of ['light', 'dark']) {
      const touch = width <= 768;
      const context = await browser.newContext({
        viewport: { width, height }, colorScheme, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(() => {
          const getContext = HTMLCanvasElement.prototype.getContext;
          window.tasteWebGL = 0;
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            if (/webgl/i.test(type)) window.tasteWebGL += 1;
            return getContext.call(this, type, ...args);
          };
        });
        const errors = [];
        const external = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
        page.on('request', (request) => { if (!request.url().startsWith(baseURL + '/')) external.push(request.url()); });
        for (const lang of ['en', 'zh']) {
          const prefix = lang === 'zh' ? '/zh' : '';
          await page.goto(baseURL + prefix + '/motion-lab/#taste');
          await page.evaluate(() => document.fonts.ready);
          const collection = page.locator('#taste');
          await expect(collection.getByRole('heading', { level: 2 })).toHaveText(labels[lang].heading);
          await expect(collection.locator('.taste-card')).toHaveCount(8);
          await expect(collection.locator('.taste-notes summary').first()).toHaveText(labels[lang].note);
          await expect(collection.locator('.taste-hero strong span').first()).toHaveText(labels[lang].firstLine);
          await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
          expect(await page.evaluate(() => window.tasteWebGL)).toBe(0);

          if (touch) {
            await expect(collection.locator('.taste-motion-only').first()).toBeHidden();
            await expect(collection.locator('.taste-reader')).not.toHaveAttribute('data-scroll-ready');
          }
          if (screenshotDir && (width === 1440 || width === 390)) {
            await collection.screenshot({
              path: join(screenshotDir, 'motion-' + lang + '-' + width + '-' + colorScheme + '.png'),
              animations: 'disabled',
            });
          }
          if (screenshotDir && ((width === 1440 && lang === 'en' && colorScheme === 'light')
            || (width === 390 && lang === 'zh' && colorScheme === 'dark'))) {
            await page.goto(baseURL + prefix + '/mcp/#inspector');
            await page.locator('#engineering-tools-tab').click();
            await page.locator('#get_browser_gate_checklist-tab').click();
            const tool = page.locator('[data-tool="get_browser_gate_checklist"]');
            await expect(tool.locator('[data-response]')).toContainText('not_run');
            await tool.screenshot({ path: join(screenshotDir, 'mcp-' + lang + '-' + width + '-' + colorScheme + '.png'), animations: 'disabled' });
          }
        }
        expect(errors).toEqual([]);
        expect(external).toEqual([]);
      } finally {
        await context.close();
      }
    }
  }
});

test('exercises eight interactions, keyboard copy, and the live Chinese MCP tool', async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/motion-lab/#taste');
  const bayer = page.locator('#bayer-dither-surface');
  const pixels = () => bayer.locator('canvas').evaluate((canvas) => {
    const bytes = canvas.getContext('2d').getImageData(0, 0, canvas.width, 1).data;
    return bytes.reduce((sum, value) => sum + value, 0);
  });
  const startingPixels = await pixels();
  await bayer.getByRole('slider').press('End');
  await expect.poll(pixels).not.toBe(startingPixels);
  const glass = page.locator('#fluted-glass-refraction');
  await glass.getByRole('slider').press('End');
  await expect(glass.locator('.taste-glass')).toHaveCSS('--refraction', '22px');

  const terrain = page.locator('#contour-terrain-lines');
  const pulse = page.locator('#dot-matrix-pulse-grid');
  const hero = page.locator('#hero-line-entrance');
  const iris = page.locator('#iris-clip-reveal');
  for (const [card, target, count] of [
    [terrain, '.taste-terrain svg', 1], [pulse, '.taste-matrix-wave', 1],
    [hero, 'strong', 2], [iris, '.taste-iris-frame', 1],
  ]) {
    await card.locator('.taste-bar button').press('Enter');
    expect(await card.locator(target).evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(count);
  }
  await expect(pulse.locator('output')).toBeVisible();
  await expect(pulse.locator('output')).toHaveText('Route ready');
  const spotlight = page.locator('.taste-spotlight');
  await spotlight.hover({ position: { x: 14, y: 14 } });
  await expect(spotlight).toHaveAttribute('data-tracking', '');
  await page.locator('#cursor-spotlight-surface .taste-bar button').hover();
  await expect(spotlight).not.toHaveAttribute('data-tracking');
  const border = page.locator('#cursor-spotlight-surface .taste-bar button');
  await border.press('Enter');
  await expect(border).toHaveAttribute('aria-pressed', 'true');
  const reader = page.locator('.taste-reader');
  await reader.focus();
  await reader.press('End');
  await expect(reader.locator('[data-lit]')).toHaveCount(9);
  await reader.press('Home');
  await expect(reader.locator('[data-lit]')).toHaveCount(0);

  await bayer.getByRole('button', { name: 'Copy code', exact: true }).press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('<!DOCTYPE html>');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('<!DOCTYPE html>');
  expect(copied).toContain('data-taste="bayer-dither-surface"');
  expect(copied).toContain("canvas.getContext('2d')");
  await bayer.locator('.lab-code summary').press('Enter');
  await bayer.getByRole('tab', { name: 'CSS' }).press('End');
  await expect(bayer.getByRole('tab', { name: 'HTML' })).toHaveAttribute('aria-selected', 'true');
  await bayer.locator('.taste-notes summary').press('Enter');
  await expect(bayer.getByText(/moiré/)).toBeVisible();

  await page.goto('/zh/mcp/#inspector');
  await page.locator('#engineering-tools-tab').click();
  await page.locator('#get_browser_gate_checklist-tab').click();
  const tool = page.locator('[data-tool="get_browser_gate_checklist"]');
  await expect(tool.locator('select[name="locale"]')).toHaveValue('zh');
  await tool.locator('select[name="industry"]').selectOption('place');
  const result = page.waitForResponse((response) => response.url() === baseURL + '/api/mcp'
    && response.request().method() === 'POST'
    && response.request().postDataJSON()?.params?.name === 'get_browser_gate_checklist');
  await tool.locator('button[type="submit"]').click();
  const rpc = await (await result).json();
  const json = JSON.parse(rpc.result.content[0].text);
  expect(json).toMatchObject({ industry: 'place', locale: 'zh', status: 'not_run' });
  expect(json.viewports.map(({ width }) => width)).toEqual([1440, 1024, 768, 390]);
  await expect(tool.locator('[data-response]')).toContainText('营业时间');
});

test('standalone copies work and essential content remains visible without motion or JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(baseURL + '/motion-lab/#taste');
    const taste = page.locator('#taste');
    const snippets = await taste.locator('.lab-quick pre').allTextContents();
    await expect(taste.locator('.taste-hero strong')).toBeVisible();
    await expect(taste.locator('.taste-iris-frame')).toHaveCSS('clip-path', 'none');
    await expect(taste.locator('.taste-reader [data-lit]')).toHaveCount(0);
    await taste.getByRole('button', { name: 'Send a pulse' }).click();
    await expect(taste.locator('output')).toHaveText('Route ready');
    expect(await taste.evaluate((section) => section.getAnimations({ subtree: true }).length)).toBe(0);
    for (const snippet of snippets) {
      await page.goto('about:blank');
      await page.setContent(snippet);
      await expect(page.locator('.taste-window')).toBeVisible();
    }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }

  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const page = await noJs.newPage();
    await page.goto(baseURL + '/zh/motion-lab/#taste');
    await expect(page.getByText('检查变更。', { exact: true })).toBeVisible();
    await expect(page.getByText('批准发布。', { exact: true })).toBeVisible();
    await expect(page.locator('.taste-iris-frame')).toHaveCSS('clip-path', 'none');
    await expect(page.locator('.taste-statement')).toHaveText('每次发布都能追溯到已审阅的变更。');
    await expect(page.locator('.taste-reader')).not.toHaveAttribute('data-scroll-ready');
  } finally {
    await noJs.close();
  }
});
