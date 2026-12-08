import assert from 'node:assert/strict';
import { preview as startPreview } from 'astro';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { STARTER_PACKS } from '../src/lib/spec-pack.ts';
import { navigation, legalNavigation } from '../src/config/site.ts';

const port = Number(process.env.PREVIEW_PORT || 0);
let base;
const screenshotDir = process.env.SCREENSHOT_DIR || '.e2e-r4';
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_EXE || (existsSync(chrome) ? chrome : undefined);
const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};
const routes = ['/', ...navigation.map(({ href }) => href), ...legalNavigation.map(({ href }) => href), '/guides/tabs/', '/design-md/figma/'];
const problems = [];
let preview;
let browser;
let rendered = 0;
const shot = (page, name) => page.screenshot({ path: path.join(screenshotDir, name + '.png') });
const clipboard = (page) => page.evaluate(() => navigator.clipboard.readText());

async function visit(page, route, theme) {
  const response = await page.goto(base + route, { waitUntil: 'load' });
  assert.equal(response?.status(), 200, route);
  await page.evaluate(() => document.fonts.ready);
  if (route.endsWith('/mcp/')) {
    await page.waitForFunction(() => [...document.querySelectorAll('[data-response]')].some((response) => response.textContent.trim()));
  }
  const dimensions = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: innerWidth,
    theme: document.documentElement.dataset.theme,
  }));
  assert.ok(dimensions.width <= dimensions.viewport, `Horizontal overflow on ${route}: ${JSON.stringify(dimensions)}`);
  assert.equal(dimensions.theme, theme, route);
  rendered++;
}

async function track(page) {
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => problems.push([page.url(), error.message]));
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push([page.url(), msg.text()]);
  });
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(base)) problems.push([request.url(), request.failure()?.errorText]);
  });
  page.on('response', (response) => {
    if (response.url().startsWith(base) && response.status() >= 400) problems.push([response.url(), response.status()]);
  });
}

async function themeChecks(context, page, device) {
  await visit(page, '/', 'light');
  const toggle = page.locator('[data-theme-toggle]');
  if (device === 'desktop') {
    for (const width of [1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const rows = await page.locator('.site-navigation :is(a,button):visible').evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().y)));
      assert.equal(new Set(rows).size, 1, 'Header wraps at ' + width);
    }
  }
  if (device === 'desktop') {
    await page.waitForFunction(() => document.querySelector('[data-roll-to="22461"]').textContent === '22,461');
    await shot(page, 'home-light-desktop');
    await page.locator('[data-magnetic]').hover({ position: { x: 30, y: 31 } });
    assert.match(await page.locator('[data-magnetic]').getAttribute('style'), /--mag-x:/);
    await page.locator('.spotlight-tile').hover({ position: { x: 30, y: 25 } });
    assert.match(await page.locator('.spotlight-tile').getAttribute('style'), /--spot-x:/);
    await page.mouse.move(0, 0);
  }
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  await visit(page, '/', 'dark');
  await page.waitForFunction(() => document.querySelector('[data-roll-to="22461"]').textContent === '22,461');
  await shot(page, 'home-dark-' + device);
  // Keep only the inline head script. A saved preference must override the opposite system scheme.
  const hideScripts = (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
  await context.route('**/_astro/*.js', hideScripts);
  await visit(page, '/zh/', 'dark');
  await context.unroute('**/_astro/*.js', hideScripts);
  await visit(page, '/zh/', 'dark');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  await visit(page, '/zh/', 'light');
}

async function guideChecks(page, locale, device, theme) {
  const url = locale + '/guides/';
  await visit(page, url, theme);
  assert.equal(await page.locator('.guide-card > .guide-demo').count(), 156);
  assert.equal(await page.locator('[data-starter-pack]').count(), 4);
  const starters = page.locator('[data-starters]');
  assert.equal(await starters.evaluate((node) => node.open), device === 'desktop');
  if (device === 'desktop' && ((locale && theme === 'dark') || !locale)) {
    await shot(page, (locale ? 'zh-' : '') + 'guides-' + theme + '-desktop');
  }
  if (device === 'mobile') await starters.locator('summary').click();
  await page.locator('[data-starter-pack=saas-dashboard]').click();
  await page.locator('[data-spec-bar]').waitFor();
  assert.equal(await page.locator('[data-spec-count]').textContent(), '9');
  await page.locator('[data-spec-open]').click();
  const dialog = page.locator('[data-spec-dialog]');
  await dialog.waitFor();
  const preview = dialog.locator('#spec-preview');
  await preview.filter({ hasText: 'UIDesignMD' }).waitFor();
  for (const [format, file] of [['design-spec', 'DESIGN_SPEC.md'], ['claude', 'CLAUDE.md'], ['cursor', '.cursorrules']]) {
    await dialog.locator('[data-spec-format]').selectOption(format);
    assert.equal(await dialog.locator('[data-spec-filename]').textContent(), file);
    assert.match(await preview.textContent(), /UIDesignMD/);
  }
  await dialog.locator('[data-spec-format]').selectOption('design-spec');
  await dialog.locator('[data-spec-stack]').selectOption('css');
  await dialog.locator('[data-spec-name]').fill('Orchard');
  assert.match(await preview.textContent(), /Orchard/);
  await dialog.locator('[data-spec-lang]').selectOption('zh');
  assert.match(await preview.textContent(), /规范包/);
  await dialog.locator('[data-spec-lang]').selectOption(locale ? 'zh' : 'en');
  if (device === 'desktop' && !locale && theme === 'dark') await shot(page, 'guides-spec-pack-desktop');
  await dialog.locator('[data-copy-id=spec-preview]').click();
  await page.waitForFunction(() => navigator.clipboard.readText().then((text) => text.includes('Orchard')));
  const downloadEvent = page.waitForEvent('download');
  await dialog.locator('[data-spec-download]').click();
  const download = await downloadEvent;
  assert.equal(download.suggestedFilename(), 'DESIGN_SPEC.md');
  assert.match(await readFile(await download.path(), 'utf8'), /Orchard/);
  if (device === 'desktop' && !locale && theme === 'dark') {
    await page.evaluate(async () => {
      await navigator.clipboard.writeText('Clipboard fallback sentinel');
      Object.defineProperty(navigator.clipboard, 'writeText', {
        configurable: true, value: () => Promise.reject(new Error('Clipboard API unavailable')),
      });
    });
    await dialog.locator('[data-copy-id=spec-preview]').click();
    await page.waitForFunction(() => navigator.clipboard.readText().then((text) => text.includes('Orchard')));
    await page.evaluate(() => { delete navigator.clipboard.writeText; });
  }
  await dialog.locator('[data-copy-id=spec-share]').click();
  await page.waitForFunction(() => navigator.clipboard.readText().then((text) => text.includes('?spec=')));
  const link = await clipboard(page);
  assert.ok(link.includes(locale + '/guides/?spec='));
  await page.keyboard.press('Escape');
  await page.locator('[data-spec-bar] [data-spec-clear]').click();
  await visit(page, link.slice(base.length), theme);
  assert.equal(await page.locator('[data-spec-count]').textContent(), '9');
  assert.equal(new URL(page.url()).search, '');

  await page.locator('[data-filter-category=navigation]').click();
  assert.equal(await page.locator('.guide-card:visible').count(), 10);
  await page.locator('#guide-search').fill(locale ? '标签页' : 'tabs');
  const tabs = page.locator('[data-guide-id=tabs]');
  await tabs.locator('.dm-tabbar button').nth(1).click();
  assert.equal(await tabs.locator('.dm-tabbar button.on').getAttribute('data-tab'), '1');
  await tabs.locator('[data-spec-add]').click();
  assert.equal(await tabs.locator('[data-spec-add]').getAttribute('aria-pressed'), 'false');
  await tabs.locator('[data-spec-add]').click();
  assert.equal(await tabs.locator('[data-spec-add]').getAttribute('aria-pressed'), 'true');
  await tabs.locator('.copy-button').click();
  await tabs.locator('.copy-button [data-copy-label]').filter({ hasText: '✓' }).waitFor();
  assert.equal(await clipboard(page), await tabs.locator('.copy-button').getAttribute('data-copy'));
  await page.locator('[data-spec-bar] [data-spec-clear]').click();
  await page.locator('[data-spec-bar]').waitFor({ state: 'hidden' });
}

async function guideActivity(page) {
  await visit(page, '/guides/?category=gamefx', 'dark');
  const starfield = page.locator('[data-guide-id=starfield] .guide-demo');
  await starfield.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('[data-guide-id=starfield] .guide-demo').classList.contains('demo-active'));
  await page.locator('[data-filter-category=layout]').click();
  await page.waitForFunction(() => !document.querySelector('[data-guide-id=starfield] .guide-demo').classList.contains('demo-active'));

  await visit(page, '/zh/resources/', 'dark');
  assert.equal(await page.locator('[data-filter-item]:visible').count(), 29);
  await page.locator('[data-filter-category=glossary]').click();
  assert.equal(await page.locator('[data-filter-group]:visible').count(), 1);
  await page.locator('#resource-search').fill('no matching resource');
  await page.locator('[data-filter-empty]').waitFor();
}

async function specStorage(context, page) {
  const peer = await context.newPage();
  await track(peer);
  await visit(peer, '/zh/guides/', 'dark');
  await visit(page, '/guides/', 'dark');
  for (const pack of STARTER_PACKS) {
    await page.locator(`[data-starter-pack=${pack.id}]`).click();
    await peer.locator('[data-spec-count]').filter({ hasText: String(pack.ids.length) }).waitFor();
    await page.locator('[data-spec-bar] [data-spec-clear]').click();
    await peer.locator('[data-spec-bar]').waitFor({ state: 'hidden' });
  }
  const twentyOne = await page.locator('[data-spec-add]').evaluateAll((buttons) => buttons.slice(0, 21).map((b) => b.dataset.specAdd));
  await visit(page, '/guides/?spec=' + twentyOne.join(','), 'dark');
  assert.equal(await page.locator('[data-spec-count]').textContent(), '20');
  await page.locator('[data-spec-bar] [data-spec-clear]').click();
  await peer.close();
}

async function iconChecks(page, locale, device, theme) {
  await visit(page, locale + '/icons/', theme);
  assert.equal(await page.locator('#icon-sets button').count(), 7);
  await page.locator('#icon-q').fill('arrow');
  const cell = page.locator('.icon-cell').first();
  await cell.locator('svg').waitFor();
  if (device === 'desktop' && theme === 'dark' && !locale) await shot(page, 'icons-dark-desktop');
  await cell.click();
  const modal = page.locator('#icon-modal');
  await modal.locator('#icon-modal-preview svg').waitFor();
  await modal.locator('[data-copy-id=icon-svg-source]').click();
  await page.waitForFunction(() => navigator.clipboard.readText().then((text) => text.startsWith('<svg')));
  assert.match(await clipboard(page), /viewBox=.*<(?:path|g|line|rect|circle)/);
  await modal.locator('[data-copy-id=icon-prompt-source]').click();
  await page.waitForFunction(() => navigator.clipboard.readText().then((text) => text.includes('Lucide') && text.includes('arrow')));
  const downloadEvent = page.waitForEvent('download');
  await modal.locator('#icon-act-dl').click();
  const download = await downloadEvent;
  assert.match(download.suggestedFilename(), /arrow.*\.svg$/);
  assert.match(await readFile(await download.path(), 'utf8'), /^<svg/);
  await page.keyboard.press('Escape');
  assert.equal(await modal.isVisible(), false);
  await page.locator('#icon-sets [data-iconset=tabler]').click();
  await page.locator('.icon-cell[data-icon^="tabler:"] svg').first().waitFor();
  await page.locator('#icon-q').fill('ZZZZ no matches ZZZZ');
  await page.locator('#icons-empty').waitFor();
}

try {
  await mkdir(screenshotDir, { recursive: true });
  preview = await startPreview({ server: { host: '127.0.0.1', port }, logLevel: 'silent' });
  base = `http://127.0.0.1:${preview.port}`;
  browser = await chromium.launch({ executablePath });
  for (const [device, viewport] of Object.entries(viewports)) {
    const context = await browser.newContext({
      viewport, colorScheme: 'light', hasTouch: device === 'mobile', isMobile: device === 'mobile',
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await context.newPage();
    await track(page);
    await themeChecks(context, page, device);
    for (const theme of ['light', 'dark']) {
      await page.evaluate((theme) => localStorage.setItem('uidesignmd-theme', theme), theme);
      for (const locale of ['', '/zh']) {
        for (const route of routes) await visit(page, locale + route, theme);
        await guideChecks(page, locale, device, theme);
        await iconChecks(page, locale, device, theme);
      }
    }
    if (device === 'desktop') {
      await guideActivity(page);
      await specStorage(context, page);
    }
    await context.close();
  }
  const reducedContext = await browser.newContext({ viewport: viewports.desktop, reducedMotion: 'reduce', colorScheme: 'dark' });
  const reducedPage = await reducedContext.newPage();
  await track(reducedPage);
  await visit(reducedPage, '/', 'dark');
  assert.equal(await reducedPage.locator('[data-count-replay]').isVisible(), false);
  await visit(reducedPage, '/guides/?q=starfield', 'dark');
  await reducedPage.locator('.guide-card:visible canvas').waitFor();
  await reducedContext.close();
  assert.deepEqual(problems, []);
  console.log(`${rendered} successful route loads with zero overflow, console errors, or failed same-origin requests. Screenshots: ${path.resolve(screenshotDir)}`);
} finally {
  try {
    await browser?.close();
  } finally {
    await preview?.stop();
  }
}
