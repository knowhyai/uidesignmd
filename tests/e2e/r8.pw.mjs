import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import brandIndex from '../../src/data/design-md/index.json' with { type: 'json' };
import { themePresets, themeTokens } from '../../src/lib/theme-export.ts';

const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };
const screenshots = process.env.UIDESIGNMD_R8_SCREENSHOTS;
const presetData = new Map(themePresets.map((slug) => [slug, brandIndex.find((brand) => brand.slug === slug)]));
const expectedTargets = {
  labs: ['/motion-lab/', '/scroll-lab/', '/vfx-controls/', '/theme-studio/'],
  library: ['/guides/', '/icons/', '/anti-slop/', '/resources/'],
  'ai-tools': ['/mcp/', '/skills/'],
};

async function screenshot(page, filename, options = {}) {
  if (!screenshots) return;
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: join(screenshots, filename + '.png'), animations: 'disabled', ...options });
}

function monitor(page) {
  const problems = [];
  page.on('console', (event) => { if (event.type() === 'error') problems.push(event.text()); });
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('requestfailed', (request) => problems.push(request.url() + ' ' + request.failure()?.errorText));
  page.on('response', (response) => { if (response.status() >= 400) problems.push(response.url() + ' ' + response.status()); });
  return problems;
}

async function measure(stage) {
  return stage.evaluate((node) => {
    const bounds = (element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return [x, y + scrollY, width, height];
    };
    return Object.fromEntries(
      ['.stage-main', '.stage-primary', '.stage-telemetry', '.stage-inspector', '.stage-copy']
        .map((selector) => [selector, bounds(node.querySelector(selector))]),
    );
  });
}

async function zeroOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
}

async function checkFocus(locator) {
  await expect(locator).toBeFocused();
  expect(await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return element.matches(':focus-visible') && style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2;
  })).toBe(true);
}

for (const locale of ['en', 'zh']) {
  const prefix = locale === 'zh' ? '/zh' : '';
  for (const colorScheme of ['light', 'dark']) {
    for (const [device, viewport] of Object.entries({ desktop, mobile })) {
      test.describe(`${device} ${locale} ${colorScheme}`, () => {
        test.use({ viewport, colorScheme, isMobile: device === 'mobile', hasTouch: device === 'mobile',
          permissions: ['clipboard-read', 'clipboard-write'] });

        test('switches all six systems and keeps primary navigation usable', async ({ page }) => {
          const problems = monitor(page);
          await page.addInitScript(() => {
            window.stageShifts = [];
            new PerformanceObserver((list) => {
              window.stageShifts.push(...list.getEntries().map((entry) => ({
                value: entry.value, input: entry.hadRecentInput,
                sources: entry.sources.map(({ node, previousRect, currentRect }) => ({
                  node: node?.nodeType === Node.TEXT_NODE ? node.parentElement?.outerHTML.slice(0, 180) : node?.outerHTML?.slice(0, 180),
                  before: [previousRect.x, previousRect.y, previousRect.width, previousRect.height],
                  after: [currentRect.x, currentRect.y, currentRect.width, currentRect.height],
                })),
              })));
            }).observe({ type: 'layout-shift', buffered: true });
          });
          await page.goto(prefix + '/', { waitUntil: 'networkidle' });
          await page.evaluate(() => document.fonts.ready);
          await expect(page.locator('html')).toHaveAttribute('lang', locale === 'en' ? 'en' : 'zh-CN');
          await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);

          const header = page.locator('.site-header');
          const stage = page.locator('[data-theme-workspace]');
          const copy = page.locator('[data-stage-copy]');
          const compare = page.locator('[data-stage-compare]');
          const geometry = await measure(stage);
          await zeroOverflow(page);
          expect((await header.boundingBox()).height).toBe(device === 'mobile' ? 56 : 64);
          const defaultShot = `home-${device}-${locale}-${colorScheme}`;
          await screenshot(page, defaultShot);
          if (device === 'mobile' && locale === 'en' && colorScheme === 'light') {
            await screenshot(page, 'home-mobile-en-light-full', { fullPage: true });
          }
          const variants = [];

          for (const slug of themePresets) {
            const preset = page.locator(`[data-theme-preset="${slug}"]`);
            if (device === 'mobile') await preset.tap();
            else await preset.click();
            const brand = presetData.get(slug);
            const { mode, [mode]: palette } = themeTokens(brand);
            await expect(preset).toHaveAttribute('aria-pressed', 'true');
            await expect(stage).toHaveAttribute('data-brand', slug);
            await expect(stage).toHaveAttribute('data-preview-mode', mode);
            await expect(stage.locator('[data-token-value="accent"]')).toHaveText(palette.accent);
            const fontNames = brand.fonts.length > 1 ? brand.fonts.slice(0, 2) : [...brand.fonts, 'JetBrains Mono'];
            await expect(stage.locator('[data-stage-fonts]')).toHaveText(fontNames.join(' / '));
            await page.waitForFunction(() => document.querySelector('.home-workspace').getAnimations({ subtree: true })
              .every((animation) => animation.playState !== 'running'));
            const painted = await stage.evaluate((node) => {
              const painted = (selectors, key) => [...node.querySelectorAll(selectors)].map((element) => getComputedStyle(element)[key]);
              const style = getComputedStyle(node);
              return {
                canvas: style.backgroundColor,
                surface: painted('.stage-telemetry', 'backgroundColor')[0],
                primary: painted('.stage-primary', 'backgroundColor')[0],
                buttonRadius: painted('.stage-primary', 'borderTopLeftRadius')[0],
                font: painted('.stage-heading h3', 'fontFamily')[0],
                chart: painted('.stage-bars span', 'backgroundColor'),
                chartRadius: painted('.stage-bars span', 'borderTopLeftRadius')[0],
                gridlines: painted('.stage-bars', 'borderTopColor')[0],
                hasSevenBars: node.querySelectorAll('.stage-bars span').length === 7,
              };
            });
            variants.push(painted);
            expect(painted.hasSevenBars).toBe(true);
            expect(JSON.stringify(painted)).not.toMatch(/rgba\(0, 0, 0, 0\)/);
            expect(await measure(stage)).toEqual(geometry);
            await zeroOverflow(page);
            if (slug === 'stripe' && device === 'desktop' && colorScheme === 'light' && locale === 'en') {
              await page.mouse.move(8, 80);
              await screenshot(page, 'home-desktop-en-stripe');
            }
          }
          expect(new Set(variants.map(({ canvas, surface, primary, font, chart, chartRadius, gridlines }) =>
            JSON.stringify([canvas, surface, primary, font, chart, chartRadius, gridlines]))).size).toBe(6);
          expect(new Set(variants.map(({ font }) => font)).size).toBe(6);
          expect(new Set(variants.map(({ buttonRadius }) => buttonRadius)).size).toBeGreaterThan(1);
          const shifts = await page.evaluate(() => window.stageShifts);
          expect(shifts).toEqual([]);

          await compare.click();
          await expect(compare).toHaveAttribute('aria-pressed', 'true');
          await expect(stage.locator('strong[data-stage-previous]')).toHaveText('68');
          await expect(stage.locator('strong[data-stage-previous]')).toBeVisible();
          await compare.press('Space');
          await expect(stage.locator('strong[data-stage-current]')).toBeVisible();
          await copy.click();
          await expect(copy.locator('[data-copy-label]')).toHaveText(locale === 'en' ? 'Copied ✓' : /已复制/);
          expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/--primary: #0066CC;[\s\S]*--radius: 9999px;/);
          await page.locator('[data-workspace-cta]').click();
          await expect(page.locator('#orbit-email')).toBeFocused();
          await page.locator('#orbit-email').fill('alex@example.com');
          await page.locator('#orbit-invite button').click();
          await expect(page.locator('[data-workspace-toast-text]')).toHaveText(locale === 'en' ? 'Demo invite created.' : '已创建演示邀请。');

          await page.evaluate(() => scrollTo(0, 0));
          if (device === 'desktop') {
            const navigation = page.locator('.site-navigation');
            await expect(navigation.locator(':scope > *')).toHaveCount(5);
            for (const [id, links] of Object.entries(expectedTargets)) {
              const trigger = navigation.locator(`[aria-controls="nav-${id}"]`);
              const panel = navigation.locator(`#nav-${id}`);
              await trigger.hover();
              await expect(trigger).toHaveAttribute('aria-expanded', 'true');
              const panelBounds = await panel.boundingBox();
              await page.mouse.move(panelBounds.x + 20, panelBounds.y + 20, { steps: 6 });
              await expect(panel).toBeVisible();
              expect(await panel.getByRole('link').evaluateAll((items) => items.map((link) => link.pathname))).toEqual(links.map((path) => prefix + path));
              await page.keyboard.press('Escape');
              await expect(trigger).toHaveAttribute('aria-expanded', 'false');
              await page.mouse.move(4, 84);
              await trigger.click();
              await expect(panel).toBeVisible();
              await page.mouse.click(4, 84);
              await expect(panel).toBeHidden();
              await trigger.press('Enter');
              await checkFocus(trigger);
              await page.keyboard.press('Tab');
              await checkFocus(panel.getByRole('link').first());
              await page.keyboard.press('Escape');
              await expect(panel).toBeHidden();
              await checkFocus(trigger);
            }
          } else {
            const menu = header.locator('.menu-trigger');
            const drawer = header.getByRole('dialog');
            const boxes = await header.locator('.nav-utilities > *').evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top));
            expect(new Set(boxes).size).toBe(1);
            await menu.tap();
            await expect(menu).toHaveAttribute('aria-expanded', 'true');
            await expect(drawer).toBeVisible();
            const wanted = ['/design-md/', ...Object.values(expectedTargets).flat(), '/pro/'].map((path) => prefix + path);
            expect(await drawer.getByRole('link').evaluateAll((items) => items.map((link) => link.pathname))).toEqual(wanted);
            if (locale === 'en' && colorScheme === 'light') await screenshot(page, 'home-mobile-en-menu');
            await page.keyboard.press('Tab');
            await checkFocus(drawer.getByRole('link').first());
            await page.keyboard.press('Escape');
            await expect(drawer).toBeHidden();
            await expect(menu).toHaveAttribute('aria-expanded', 'false');
            await checkFocus(menu);
            await menu.press('Enter');
            await drawer.locator('.drawer-close').click();
            await expect(drawer).toBeHidden();
            await expect(menu).toBeFocused();
          }
          const language = header.locator('.language-switch');
          expect(await language.evaluate((link) => link.pathname)).toBe(locale === 'en' ? '/zh/' : '/');
          const toggle = header.locator('[data-theme-toggle]');
          await toggle.click();
          await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme === 'light' ? 'dark' : 'light');
          await zeroOverflow(page);
          if (device === 'mobile') {
            await page.setViewportSize({ width: 320, height: 740 });
            await zeroOverflow(page);
            expect((await header.boundingBox()).height).toBe(56);
          }
          expect(problems).toEqual([]);
        });
      });
    }
  }
}

test('keeps the desktop Pro checkout and recovery controls reachable', async ({ page }) => {
  await page.setViewportSize(desktop);
  const problems = monitor(page);
  await page.goto('/pro/', { waitUntil: 'networkidle' });
  await expect(page.locator('[data-pro-download]')).toBeVisible();
  await screenshot(page, 'pro-desktop-en-light');
  await page.goto('/pricing/', { waitUntil: 'networkidle' });
  await expect(page.locator('a[href="/pro/"]').last()).toBeAttached();
  expect(problems).toEqual([]);
});
