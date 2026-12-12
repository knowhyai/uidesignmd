import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

const screenshotDir = resolve(process.env.UIDESIGNMD_DELIVERY_SCREENSHOTS ?? 'playwright-report/mcp-v5/delivery');
const names = { review: 'review_ux_copy_and_a11y', handoff: 'generate_design_handoff_spec' };
const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const sampleResult = (panel) => panel.locator('[data-response]').textContent().then(JSON.parse);
const resultStatus = (panel) => panel.getByRole('status');

test.beforeAll(async () => mkdir(screenshotDir, { recursive: true }));

for (const locale of ['en', 'zh']) {
  for (const theme of ['light', 'dark']) {
    for (const [device, viewport] of Object.entries(viewports)) {
      test(`${locale} ${theme} ${device} runs design review and handoff through Wrangler 4`, async ({ browser, baseURL }, testInfo) => {
        const context = await browser.newContext({ baseURL, viewport, colorScheme: theme, reducedMotion: 'reduce',
          deviceScaleFactor: 1, isMobile: device === 'mobile', hasTouch: device === 'mobile' });
        try {
          const page = await context.newPage();
          const faults = [];
          page.on('pageerror', (error) => faults.push(error.message));
          page.on('console', (message) => { if (message.type() === 'error') faults.push(message.text()); });
          page.on('requestfailed', (request) => faults.push(`${request.url()} ${request.failure()?.errorText}`));
          page.on('response', (response) => { if (response.status() >= 400) faults.push(`${response.status()} ${response.url()}`); });
          const zh = locale === 'zh';
          const route = zh ? '/zh/mcp/' : '/mcp/';
          const liveStatus = zh ? '实时 MCP 响应' : 'Live MCP response';
          const sampleStatus = zh ? '示例响应 · 站点数据' : 'Sample response · Site data';
          await page.goto(route);
          await page.evaluate(() => document.fonts.ready);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await expect(page.locator('html')).toHaveAttribute('lang', zh ? 'zh-CN' : 'en');
          await expect(page.locator('#delivery-tools-tab')).toHaveText(zh ? '评审与交接' : 'Review & handoff');
          await page.locator('#delivery-tools-tab').click();

          const live = async (panel, name) => {
            const [response] = await Promise.all([
              page.waitForResponse((item) => {
                const request = item.request();
                return request.method() === 'POST' && new URL(item.url()).pathname === '/api/mcp'
                  && request.postDataJSON()?.params?.name === name;
              }),
              panel.locator('button[type=submit]').click(),
            ]);
            expect(response.ok()).toBe(true);
            const payload = await response.json();
            expect(payload.error).toBeUndefined();
            expect(payload.result.isError).toBeUndefined();
            await expect(resultStatus(panel)).toHaveText(liveStatus);
            return { data: JSON.parse(payload.result.content[0].text), args: response.request().postDataJSON().params.arguments };
          };
          const screenshot = async (panel, tool) => {
            expect(await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth, document.body.scrollWidth]))
              .toEqual([viewport.width, viewport.width, viewport.width]);
            const anchor = device === 'mobile' ? panel.locator('h3') : page.locator('#inspector-heading');
            await anchor.evaluate((element) => {
              element.scrollIntoView({ block: 'start' });
              window.scrollBy(0, -78);
            });
            await page.screenshot({ path: resolve(screenshotDir, `${locale}-${theme}-${device}-${tool}.png`), animations: 'disabled' });
            if (device === 'mobile') {
              await resultStatus(panel).evaluate((element) => {
                element.scrollIntoView({ block: 'start' });
                window.scrollBy(0, -32);
              });
              await page.screenshot({ path: resolve(screenshotDir, `${locale}-${theme}-${device}-${tool}-response.png`), animations: 'disabled' });
            }
          };

          const review = page.locator('#' + names.review);
          await expect(resultStatus(review)).toHaveText(sampleStatus);
          expect((await sampleResult(review)).locale).toBe(locale);
          await review.locator('[name=format]').selectOption('jsx');
          await review.locator('[name=code]').fill(zh ? '<button>提交</button>\n<input type="email" />' : '<button>Click here</button>\n<input type="email" />');
          const reviewCall = await live(review, names.review);
          expect(reviewCall.args).toMatchObject({ locale, format: 'jsx' });
          expect(reviewCall.data.findings.map(({ ruleId }) => ruleId)).toEqual(['unlabeled-field', 'vague-cta']);
          await screenshot(review, 'review');

          await page.locator('#' + names.handoff + '-tab').click();
          const handoff = page.locator('#' + names.handoff);
          await expect(resultStatus(handoff)).toHaveText(sampleStatus);
          expect((await sampleResult(handoff)).playground.controls).toHaveLength(3);
          await handoff.locator('[name=target]').selectOption('data-table');
          expect((await live(handoff, names.handoff)).data).toMatchObject({ target: 'data-table', locale });
          await expect(handoff.locator('[data-handoff-preview]')).toBeHidden();
          await handoff.locator('[name=target]').selectOption('interactive-playground');
          const handoffCall = await live(handoff, names.handoff);
          expect(handoffCall.data.designSystem).toMatchObject({ slug: 'linear.app', license: 'MIT' });
          expect(handoffCall.data.states).toHaveLength(8);
          await screenshot(handoff, 'handoff');

          const preview = handoff.locator('[data-handoff-preview]');
          await preview.locator('summary').click();
          const frame = preview.frameLocator('iframe');
          await expect(frame.locator('#specimen')).toHaveCSS('border-radius', '12px');
          await frame.locator('#radius').press('ArrowRight');
          await expect(frame.locator('#specimen')).toHaveCSS('border-radius', '13px');
          await expect(frame.locator('#prompt')).toHaveValue(/13px/);
          await frame.locator('#select').click();
          await expect(frame.locator('#prompt')).toBeFocused();
          expect(await frame.locator('#prompt').evaluate((element) => element.selectionEnd - element.selectionStart)).toBeGreaterThan(30);
          if (locale === 'en' && theme === 'light' && device === 'desktop') {
            const [download] = await Promise.all([page.waitForEvent('download'), preview.locator('[data-playground-download]').click()]);
            expect(download.suggestedFilename()).toBe('design-playground.html');
            const offlineFile = testInfo.outputPath(download.suggestedFilename());
            await download.saveAs(offlineFile);
            expect(await readFile(offlineFile, 'utf8')).toBe(handoffCall.data.playground.html);
            // Reload the actual local file with network disabled, outside the Inspector.
            await context.setOffline(true);
            const offline = await context.newPage();
            await offline.goto(pathToFileURL(offlineFile).href);
            await expect(offline.locator('#specimen')).toHaveCSS('padding', '16px');
            await offline.locator('#padding').press('ArrowRight');
            await expect(offline.locator('#prompt')).toHaveValue(/17px/);
          }
          expect(faults).toEqual([]);
        } finally {
          await context.close();
        }
      });
    }
  }
}
