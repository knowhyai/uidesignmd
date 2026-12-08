import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { chromium } from 'playwright';
import { themePresets, themeTokens } from '../src/lib/theme-export.ts';

const brands = JSON.parse(await readFile('src/data/design-md/index.json', 'utf8'));
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_EXE || (existsSync(chrome) ? chrome : undefined);
const screenshotDir = process.env.SCREENSHOT_DIR;
const host = '127.0.0.1';
const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const issues = [];
const workspace = (page) => page.locator('[data-theme-workspace]');
const scenarios = [];
let preview;
let exitPreview;
let browser;
let base;
let pageCount = 0;
let downloadCount = 0;

async function open(page, locale, route, theme) {
  const response = await page.goto(base + locale + route, { waitUntil: 'load' });
  assert.equal(response?.status(), 200, locale + route);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const html = page.locator('html');
  assert.equal(await html.getAttribute('lang'), locale ? 'zh-CN' : 'en');
  assert.equal(await html.getAttribute('data-theme'), theme);
  for (const [hreflang, prefix] of [['en', ''], ['zh-Hans', '/zh'], ['x-default', '']]) {
    assert.equal(await page.locator(`link[hreflang="${hreflang}"]`).getAttribute('href'), 'https://uidesignmd.com' + prefix + route);
  }
  await width(page);
  const shifts = await page.evaluate(() => window.loadShifts());
  assert.equal(shifts.reduce((total, shift) => total + shift.value, 0), 0,
    `${locale}${route} ${theme} ${page.viewportSize().width}px load CLS ${JSON.stringify(shifts)}`);
  pageCount++;
}

async function width(page) {
  const overflow = await page.evaluate(() => {
    const canvas = document.querySelector('[data-theme-workspace]');
    return Math.max(document.documentElement.scrollWidth - innerWidth,
      (canvas?.scrollWidth ?? 0) - (canvas?.clientWidth ?? 0));
  });
  assert.ok(overflow <= 0, `${page.url()} overflowed by ${overflow}px at ${page.viewportSize().width}px`);
}

async function headerRow(page) {
  const rows = await page.locator('.site-navigation > *').evaluateAll((nodes) =>
    nodes.map((node) => Math.round(node.getBoundingClientRect().top)));
  assert.equal(new Set(rows).size, 1, `Navigation wraps at ${page.viewportSize().width}px`);
}

async function setup(context) {
  await context.addInitScript(() => {
    const shifts = [];
    const record = (entries) => {
      for (const entry of entries) {
        if (entry.hadRecentInput) continue;
        shifts.push({ value: entry.value, nodes: entry.sources.map(({ node, previousRect, currentRect }) =>
          ({ node: node?.parentElement?.outerHTML.slice(0, 180), previousRect, currentRect })) });
      }
    };
    const observer = new PerformanceObserver((list) => record(list.getEntries()));
    observer.observe({ type: 'layout-shift', buffered: true });
    window.loadShifts = () => {
      record(observer.takeRecords());
      return shifts;
    };
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6500);
  page.on('pageerror', (error) => issues.push(`${page.url()}: ${error.message}`));
  page.on('console', (event) => { if (event.type() === 'error') issues.push(`${page.url()}: ${event.text()}`); });
  page.on('response', (response) => {
    if (response.url().startsWith(base) && response.status() >= 400) issues.push(`${response.url()}: ${response.status()}`);
  });
  page.on('requestfailed', (request) => {
    const failure = request.failure()?.errorText;
    if (request.url().startsWith(base) && failure !== 'net::ERR_ABORTED') issues.push(`${request.url()}: ${failure}`);
  });
  return page;
}

async function shot(page, name, fullPage = false) {
  if (!screenshotDir) return;
  await page.screenshot({ path: path.join(screenshotDir, name + '.png'), animations: 'disabled', fullPage });
}

async function checkBrand(page, slug, appearance) {
  const theme = themeTokens(brands.find((brand) => brand.slug === slug));
  const mode = appearance ?? theme.mode;
  assert.equal(await workspace(page).getAttribute('data-brand'), slug);
  assert.equal(await workspace(page).getAttribute('data-preview-mode'), mode);
  const css = await workspace(page).evaluate((node) => Object.fromEntries(
    ['background', 'foreground', 'primary', 'card', 'font-heading', 'radius'].map((key) => [key, getComputedStyle(node).getPropertyValue('--' + key).trim()])));
  for (const [key, value] of Object.entries(css)) assert.equal(value, theme[mode][key], `${slug} ${mode} ${key}`);
}

async function invite(page, locale) {
  await page.locator('[data-workspace-cta]').click();
  const input = page.locator('#orbit-email');
  assert.equal(await input.evaluate((node) => document.activeElement === node), true);
  await input.fill('bad-email');
  await page.locator('#orbit-invite button[type=submit]').click();
  assert.equal(await input.evaluate((node) => node.validity.typeMismatch), true);
  assert.equal(await page.locator('[data-workspace-toast]').getAttribute('data-open'), null);
  await input.fill('alex@example.com');
  await page.locator('#orbit-invite button[type=submit]').click();
  assert.equal(await page.locator('[data-workspace-toast-text]').textContent(), locale ? '已创建演示邀请。' : 'Demo invite created.');
  await page.locator('[data-workspace-dismiss]').click();
  assert.equal(await page.locator('[data-workspace-toast]').getAttribute('data-open'), null);
}

async function downloads(page, locale, slug) {
  const artifacts = [
    ['DESIGN.md', /MIT License/], ['globals.css', /@theme inline/],
    ['shadcn.css', /--primary-foreground:/], ['prompt.txt', locale ? /检查响应式布局/ : /Check responsive layout/],
  ];
  for (const [file, content] of artifacts) {
    const link = page.locator(`[data-theme-file="${file}"]`);
    const prefix = file === 'prompt.txt' ? locale : '';
    assert.equal(await link.evaluate((node) => new URL(node.href).pathname), `${prefix}/design-md/${slug}/${file}`);
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
    assert.equal(download.suggestedFilename(), file);
    assert.match(await readFile(await download.path(), 'utf8'), content);
    downloadCount++;
  }
  await page.locator('[data-theme-copy]').click();
  await page.locator('[data-theme-copy] [data-copy-label]').filter({ hasText: '✓' }).waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), artifacts.at(-1)[1]);
}

async function studio(page, locale, theme, device) {
  const select = page.locator('[data-theme-select]');
  const appearance = page.locator('[data-theme-appearance]');
  assert.equal(await select.locator('option').count(), 84);
  assert.equal(await page.locator('[data-theme-reference]').getAttribute('href'), `${locale}/design-md/linear.app/`);
  await checkBrand(page, 'linear.app');
  if (device === 'desktop' && theme === 'dark') {
    await shot(page, locale ? 'zh-theme-studio-desktop' : 'theme-studio-linear-desktop');
  }
  if (device === 'mobile' && theme === 'light' && !locale) await shot(page, 'theme-studio-mobile', true);
  if (device === 'desktop' && theme === 'dark' && !locale) {
    for (const slug of ['stripe', 'claude']) {
      await page.locator(`[data-theme-preset="${slug}"]`).click();
      await checkBrand(page, slug);
      assert.equal(await workspace(page).evaluate((node) => getComputedStyle(node).transitionDuration.split(', ')[0]), '0.2s');
      await page.waitForFunction(() => document.querySelector('[data-theme-workspace]').getAnimations({ subtree: true }).every((animation) => animation.playState !== 'running'));
      await shot(page, `theme-studio-${slug}-desktop`);
    }
    for (const { slug } of brands) {
      await select.selectOption(slug);
      await checkBrand(page, slug);
      await width(page);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('[data-theme-preset="vercel"]').click();
    assert.ok(await workspace(page).evaluate((node) =>
      getComputedStyle(node).transitionDuration.split(',').every((duration) => parseFloat(duration) < .001)));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
  const stripe = page.locator('[data-theme-preset="stripe"]');
  await stripe.press('Enter');
  await checkBrand(page, 'stripe');
  assert.equal(await stripe.getAttribute('aria-pressed'), 'true');
  assert.equal(await workspace(page).getAttribute('data-theme-motion'), null);
  await appearance.selectOption('dark');
  await checkBrand(page, 'stripe', 'dark');
  await appearance.selectOption('light');
  await checkBrand(page, 'stripe', 'light');
  await invite(page, locale);
  await downloads(page, locale, 'stripe');
  assert.equal(await page.locator('[data-theme-reference]').evaluate((link) => link.pathname), `${locale}/design-md/stripe/`);
  await width(page);
}

try {
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });
  const probe = createServer();
  await new Promise((resolve, reject) => probe.once('error', reject).listen(0, host, resolve));
  const { port } = probe.address();
  await new Promise((resolve) => probe.close(resolve));
  base = `http://${host}:${port}`;
  preview = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--host', host, '--port', String(port), '--ignore-lock'], { stdio: 'pipe' });
  exitPreview = once(preview, 'exit');
  let log = '';
  preview.stdout.on('data', (chunk) => { log += chunk; });
  preview.stderr.on('data', (chunk) => { log += chunk; });
  for (let attempt = 0; !log.includes(base); attempt++) {
    if (attempt >= 80 || preview.exitCode !== null) throw new Error('Preview startup failed. ' + log);
    await wait(100);
  }
  browser = await chromium.launch({ executablePath });
  for (const locale of ['', '/zh']) {
    for (const theme of ['dark', 'light']) {
      for (const [device, viewport] of Object.entries(viewports)) {
        const mobile = device === 'mobile';
        const context = await browser.newContext({ viewport, colorScheme: theme, isMobile: mobile, hasTouch: mobile,
          permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
        try {
          const page = await setup(context);
          await open(page, locale, '/', theme);
          if (!mobile) await headerRow(page);
          const presets = page.locator('[data-theme-preset]');
          assert.equal(await presets.count(), 6);
          assert.ok((await presets.first().boundingBox()).y < viewport.height);
          for (const slug of themePresets) {
            const preset = page.locator(`[data-theme-preset="${slug}"]`);
            await (mobile ? preset.tap() : preset.click());
            await checkBrand(page, slug);
            await width(page);
          }
          assert.equal(await page.locator('.theme-studio-link').getAttribute('href'), locale + '/theme-studio/');
          await open(page, locale, '/theme-studio/', theme);
          await studio(page, locale, theme, device);
          await open(page, locale, '/design-md/linear.app/', theme);
          await checkBrand(page, 'linear.app');
          assert.equal(await page.locator('#live-preview-tab').getAttribute('aria-selected'), 'true');
          if (device === 'desktop' && theme === 'dark' && !locale) await shot(page, 'brand-detail-live-preview-desktop');
          await page.locator('#live-preview-tab').press('ArrowRight');
          assert.equal(await page.locator('#brand-palette-tab').getAttribute('aria-selected'), 'true');
          assert.equal(await page.locator('.spec-swatches button:visible').count(), 6);
          await page.locator('#brand-palette-tab').press('Home');
          assert.equal(await page.locator('#live-preview-tab').getAttribute('aria-selected'), 'true');
          await invite(page, locale);
          if (!mobile) {
            await page.setViewportSize({ width: 1280, height: 900 });
            await open(page, locale, '/theme-studio/', theme);
            await headerRow(page);
          } else if (theme === 'light') {
            for (const size of [{ width: 375, height: 812 }, { width: 844, height: 390 }]) {
              await page.setViewportSize(size);
              await open(page, locale, '/theme-studio/', theme);
            }
          }
          scenarios.push(`${locale || '/en'} ${theme} ${device}`);
        } finally {
          await context.close();
        }
      }
    }
  }
  assert.deepEqual(issues, []);
  console.log(`Verified ${scenarios.length} scenarios, ${pageCount} page loads, ${downloadCount} downloads and 84 studio themes.`);
  console.log(scenarios.join('\n'));
} finally {
  try {
    await browser?.close();
  } finally {
    if (preview) {
      if (preview.exitCode === null) preview.kill('SIGTERM');
      await exitPreview;
    }
  }
  console.log('Closed Playwright and stopped the local preview.');
}
