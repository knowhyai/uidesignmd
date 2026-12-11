import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { installCommand, recipes, recipePrompt, reviews, reviewPrompt, skillLabels } from '../../src/data/official-skill.ts';

const screenshotDir = resolve(process.env.SCREENSHOT_DIR || 'playwright-report/r7/screenshots');
const viewports = [
  { name: 'desktop', viewport: { width: 1440, height: 900 } },
  { name: 'mobile', viewport: { width: 375, height: 812 } },
];

test.beforeAll(() => mkdir(screenshotDir, { recursive: true }));

async function checkRender(page, viewport, phase) {
  const metrics = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    width: innerWidth,
    overflowingElements: [...document.querySelectorAll('body *')].filter((element) => {
      const right = element.getBoundingClientRect().right;
      return right > document.documentElement.clientWidth && !element.closest('pre');
    }).slice(0, 12).map(({ id, className, tagName }) => ({ id, className, tagName })),
    unexpectedShifts: window.layoutShifts.filter(({ hadRecentInput }) => !hadRecentInput),
  }));
  expect(metrics.width, phase + JSON.stringify(metrics.overflowingElements)).toBe(viewport.width);
  expect(metrics.overflow, phase).toBe(0);
  expect(metrics.unexpectedShifts, phase).toEqual([]);
  return { ...metrics, cls: 0 };
}

async function copyText(page, button, value) {
  await button.click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(value);
}

async function exercisePicker(page, id, entries, prompt, locale, keyboardChoice) {
  const picker = page.locator(`[data-skill-picker="${id}"]`);
  await expect(picker.locator('[data-picker-choice]')).toHaveCount(entries.length);
  const top = await picker.evaluate((element) => element.getBoundingClientRect().height);
  for (const entry of entries) {
    const choice = picker.locator(`[data-picker-choice="${entry.id}"]`);
    if (entry.id === keyboardChoice) {
      await choice.focus();
      await page.keyboard.press('Enter');
      await expect(choice).toBeFocused();
      expect(await choice.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid');
    } else {
      await choice.click();
    }
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    await expect(picker.locator('[aria-pressed="true"]')).toHaveCount(1);
    const selected = picker.locator('[data-selected="true"]');
    await expect(selected).toHaveAttribute('id', `${id}-${entry.id}`);
    await expect(selected.locator('[data-copy-id]')).toBeVisible();
    await copyText(page, selected.locator('[data-copy-id]'), prompt(entry)[locale]);
    expect(await picker.evaluate((element) => element.getBoundingClientRect().height)).toBe(top);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  }
}

for (const { name, viewport } of viewports) {
  for (const theme of ['light', 'dark']) {
    for (const [label, path, locale] of [['skills', '/skills/', 'en'], ['zh-skills', '/zh/skills/', 'zh'], ['mcp', '/mcp/', 'en']]) {
      test(`${label} ${name} ${theme}`, async ({ browser, baseURL }, testInfo) => {
        const context = await browser.newContext({
          baseURL, viewport, colorScheme: theme, reducedMotion: name === 'mobile' ? 'reduce' : 'no-preference',
          isMobile: name === 'mobile', hasTouch: name === 'mobile', permissions: ['clipboard-read', 'clipboard-write'],
        });
        try {
          const page = await context.newPage();
          const errors = [];
          page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
          page.on('pageerror', (error) => errors.push(error.message));
          page.on('requestfailed', (request) => { if (request.url().startsWith(baseURL)) errors.push(`${request.url()} ${request.failure()?.errorText}`); });
          page.on('response', (response) => { if (response.url().startsWith(baseURL) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
          await page.addInitScript(() => {
            window.layoutShifts = [];
            new PerformanceObserver((list) => {
              for (const { value, hadRecentInput, sources } of list.getEntries()) {
                window.layoutShifts.push({ value, hadRecentInput, nodes: sources.map(({ node }) => node?.nodeName) });
              }
            }).observe({ type: 'layout-shift', buffered: true });
          });
          await page.goto(path);
          await page.evaluate(() => document.fonts.ready);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await checkRender(page, viewport, 'initial');
          const screenshot = (state = '') => resolve(screenshotDir, `${label}-${name}-${theme}${state}.png`);
          if (label !== 'mcp') await page.screenshot({ path: screenshot('-install') });

          if (label === 'mcp') {
            await expect(page.locator('.mcp-facts')).toContainText(/32.*109.*7/);
            await page.locator('#setup-codex-tab').click();
            await checkRender(page, viewport, 'after setup tab');
            await expect(page.locator('#setup-codex code')).toContainText('codex mcp add');
            await page.locator('#engineering-tools-tab').click();
            await page.locator('#check_color_contrast-tab').click();
            const contrast = page.locator('#check_color_contrast');
            await expect(contrast.locator('[role=status]')).toContainText('Site data');
            await checkRender(page, viewport, 'after contrast sample');
            await contrast.locator('[name=foreground]').fill('#000000');
            await contrast.locator('[name=background]').fill('#ffffff');
            await contrast.locator('button[type=submit]').click();
            await expect(contrast.locator('[role=status]')).toHaveText('Live MCP response');
            await expect(contrast.locator('[data-response]')).toContainText(/"ratio": 21/);
          } else {
            await expect(page.locator('#official-skill')).toHaveText(skillLabels.title[locale]);
            await copyText(page, page.locator('[data-copy-id="uidesignmd-install"]'), installCommand);
            const refs = await page.locator('.install-guide a').evaluateAll((links) => links.map(({ href }) => href));
            expect(refs).toHaveLength(3);
            for (const uri of refs) {
              const response = await page.request.get(uri);
              expect(response.ok()).toBe(true);
              expect(await response.text()).toMatch(/^# /);
            }
            await exercisePicker(page, 'remix-recipes', recipes, recipePrompt, locale, 'developer-handbook');
            await exercisePicker(page, 'critique-vocabulary', reviews, reviewPrompt, locale, 'polish');
            const search = page.locator('#skill-search');
            await expect(page.locator('.skill-card:visible')).toHaveCount(13);
            await search.fill('Impeccable');
            await expect(page.locator('.skill-card:visible')).toHaveCount(1);
            await page.locator('[data-skill-filter="Official"]').click();
            await expect(page.locator('.skill-empty')).toBeVisible();
            await search.clear();
            await expect(page.locator('.skill-card:visible')).toHaveCount(3);
            await page.locator('[data-skill-filter="All"]').click();
            await expect(page.locator('.skill-card:visible')).toHaveCount(13);
            await page.locator('[data-picker-choice="developer-handbook"]').click();
            await page.locator('[data-picker-choice="polish"]').click();
            await page.mouse.move(0, 0);
            await page.locator('#remix-recipes').evaluate((element) => element.scrollIntoView({ block: 'start' }));
            await page.screenshot({ path: screenshot('-remix') });
            await page.locator('#critique-vocabulary').evaluate((element) => element.scrollIntoView({ block: 'start' }));
            await page.screenshot({ path: screenshot('-critique') });
          }

          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path: screenshot(), fullPage: true });
          const metrics = await checkRender(page, viewport, 'after interaction');
          expect(errors).toEqual([]);
          await testInfo.attach('render-metrics', { body: JSON.stringify(metrics), contentType: 'application/json' });
        } finally {
          await context.close();
        }
      });
    }
  }
}

test('local Pages Function exposes the same read-only MCP inventory', async ({ request }) => {
  async function rpc(method, params) {
    const response = await request.post('/api/mcp', {
      headers: { Accept: 'application/json, text/event-stream' },
      data: { jsonrpc: '2.0', id: 1, method, params },
    });
    expect(response.ok()).toBe(true);
    const payload = await response.json();
    expect(payload.error).toBeUndefined();
    return payload.result;
  }

  const { tools } = await rpc('tools/list');
  expect(tools).toHaveLength(32);
  expect(tools.every(({ annotations }) => annotations.readOnlyHint === true)).toBe(true);
  expect((await rpc('resources/list')).resources).toHaveLength(109);
  expect((await rpc('prompts/list')).prompts).toHaveLength(7);
  expect((await rpc('resources/read', { uri: 'designmd://systems/mintlify' })).contents[0].text).toContain('MIT License');
  for (const [name, args] of [
    ['export_theme_tokens', { slug: 'mintlify', format: 'css-vars' }],
    ['get_interaction_snippet', { id: 'copy-morph-button' }],
    ['audit_ui_code', { framework: 'html', code: '<button>Save</button>' }],
  ]) {
    const result = await rpc('tools/call', { name, arguments: args });
    expect(result.isError).not.toBe(true);
    expect(result.content[0].text).toBeTruthy();
  }
});
