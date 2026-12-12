import { sign } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { expect, test } from '@playwright/test';

const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 375, height: 812 } };
const themes = ['light', 'dark'];
const locales = ['en', 'zh'];
const screenshotDir = process.env.SCREENSHOT_DIR;
const providerUrl = 'https://pancake.waffo.ai/store/synthetic/checkout/CHK_Synthetic';
const ref = 'UID_' + 'a'.repeat(32);
const buyerEmail = 'buyer@example.test';

function trackErrors(page) {
  const errors = [];
  page.on('console', (event) => { if (event.type() === 'error') errors.push(event.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

async function checkLayout(page) {
  await page.evaluate(() => document.fonts.ready);
  const metrics = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    cls: window.layoutShift,
  }));
  expect(metrics).toEqual({ overflow: 0, cls: 0 });
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.layoutShift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.layoutShift += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });

    const nativeFetch = window.fetch;
    window.fetch = async (input, init) => {
      const mock = window.mockPayment;
      if (!mock || input !== '/api/waffo/' + mock.action) return nativeFetch(input, init);
      window.paymentRequest = JSON.parse(init.body);
      await new Promise((resolve) => { window.respondToPayment = resolve; });
      return Response.json(mock.body, { status: mock.status });
    };
  });
});

test.afterEach(async ({ page }) => { await page.close(); });

for (const locale of locales) {
  for (const [device, viewport] of Object.entries(viewports)) {
    for (const theme of themes) {
      for (const name of ['pricing', 'pro']) {
        test(`${locale} ${name} ${device} ${theme}`, async ({ page }) => {
          const zh = locale === 'zh';
          const errors = trackErrors(page);
          await page.setViewportSize(viewport);
          await page.emulateMedia({ colorScheme: theme, reducedMotion: device === 'mobile' ? 'reduce' : 'no-preference' });
          await page.goto(`${zh ? '/zh' : ''}/${name}/`);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          const buy = page.locator('[data-pro-checkout] button');
          await expect(buy).toHaveText(zh ? '立即购买 Pro 工程包 — $12' : 'Buy Pro Pack — $12');
          await expect(buy).toBeEnabled();
          await expect(page.getByText(/Waffo\.com Limited/)).toBeVisible();
          await checkLayout(page);
          if (screenshotDir) await page.screenshot({
            path: join(screenshotDir, `${locale}-${name}-${device}-${theme}.png`), fullPage: true, animations: 'disabled',
          });

          const priceCard = page.locator('.featured');
          const initialHeight = (await priceCard.boundingBox()).height;
          await page.evaluate(() => { window.mockPayment = { action: 'checkout', status: 503, body: { error: 'unavailable' } }; });
          await buy.focus();
          await page.keyboard.press('Enter');
          await expect(buy).toBeDisabled();
          await expect(page.locator('[data-pro-checkout] [role=status]')).toHaveText(zh ? '正在打开 Waffo 收银台…' : 'Opening Waffo checkout…');
          expect(await page.evaluate(() => window.paymentRequest)).toEqual({ locale });
          await page.evaluate(() => window.respondToPayment());
          await expect(page.locator('[data-pro-checkout] [role=status]')).toHaveText(zh ? '暂时无法打开收银台，请重试。' : 'Checkout is unavailable. Please try again.');
          await expect(buy).toBeEnabled();
          expect((await priceCard.boundingBox()).height).toBe(initialHeight);
          if (screenshotDir && name === 'pricing' && device === 'mobile' && theme === 'dark') {
            await page.screenshot({ path: join(screenshotDir, `${locale}-pricing-checkout-error.png`), fullPage: true });
          }

          if (name === 'pro') {
            const form = page.locator('[data-pro-download]');
            const email = form.locator('input[type=email]');
            const order = form.locator('[name=orderId]');
            const send = form.getByRole('button');
            const status = form.getByRole('status');
            const initialFormHeight = (await form.boundingBox()).height;
            await email.fill(buyerEmail);
            await order.fill('ORD_LocalPaid');
            await page.evaluate(() => { window.mockPayment = { action: 'download', status: 403, body: { error: 'order_not_available' } }; });
            await send.click();
            await expect(send).toBeDisabled();
            await expect(status).toHaveText(zh ? '正在验证订单…' : 'Verifying your order…');
            await page.evaluate(() => window.respondToPayment());
            await expect(status).toContainText(zh ? '暂时无法验证订单' : 'We couldn’t verify this order.');
            expect((await form.boundingBox()).height).toBe(initialFormHeight);
            if (screenshotDir && device === 'mobile' && theme === 'dark') {
              await page.screenshot({ path: join(screenshotDir, `${locale}-pro-order-error.png`), fullPage: true });
            }
            await page.evaluate(() => { window.mockPayment = null; });
            const zip = page.waitForEvent('download');
            await send.click();
            const downloaded = await zip;
            expect(downloaded.suggestedFilename()).toBe('uidesignmd-pro-engineering-pack.zip');
            const bytes = await readFile(await downloaded.path());
            expect(Object.keys(unzipSync(bytes)).filter((file) => file.endsWith('/DESIGN.md'))).toHaveLength(84);
            await expect(status).toHaveText(zh ? 'ZIP 已开始下载。' : 'Your ZIP download has started.');
          }
          await checkLayout(page);
          expect(errors).toEqual([]);
        });
      }
    }
  }

  test(`${locale} checkout handoff and success return retain the reference and focus download`, async ({ page }) => {
    const errors = trackErrors(page);
    const zh = locale === 'zh';
    await page.setViewportSize(zh ? viewports.mobile : viewports.desktop);
    await page.emulateMedia({ colorScheme: zh ? 'dark' : 'light' });
    await page.route(providerUrl, (route) => route.fulfill({ contentType: 'text/plain', body: 'Synthetic Waffo cashier' }));
    await page.goto(zh ? '/zh/pricing/' : '/pricing/');
    await page.evaluate(({ providerUrl, ref }) => {
      window.mockPayment = { action: 'checkout', status: 200, body: { checkoutUrl: providerUrl, orderRef: ref } };
    }, { providerUrl, ref });
    await page.locator('[data-pro-checkout] button').click();
    await page.evaluate(() => window.respondToPayment());
    await expect(page).toHaveURL(providerUrl);
    await page.goto('/pro/?checkout=success');
    await expect(page).toHaveURL(zh ? /\/zh\/pro\/\?checkout=success$/ : /\/pro\/\?checkout=success$/);
    const form = page.locator('[data-pro-download]');
    await expect(form).toHaveAttribute('data-checkout-return', '');
    await expect(form.locator('[name=email]')).toBeFocused();
    await expect(form.locator('[name=orderId]')).toHaveValue(ref);
    await checkLayout(page);
    if (screenshotDir) await page.screenshot({
      path: join(screenshotDir, `${locale}-pro-checkout-return.png`), fullPage: true, animations: 'disabled',
    });
    await form.locator('[name=email]').fill(buyerEmail);
    const zip = page.waitForEvent('download');
    await form.getByRole('button').click();
    expect((await zip).suggestedFilename()).toBe('uidesignmd-pro-engineering-pack.zip');
    expect(errors).toEqual([]);
  });
}

test('Wrangler routes signed endpoints through Functions and revoked orders remain unavailable', async ({ request, baseURL }) => {
  const headers = { Origin: baseURL };
  const post = (path, data, additionalHeaders = {}) => request.post('/api/waffo/' + path, { data, headers: { ...headers, ...additionalHeaders } });
  expect((await post('checkout', {}, { Origin: 'https://foreign.example' })).status()).toBe(403);

  expect((await post('checkout', {}, { 'X-Mock-Missing-Product': '1' })).status()).toBe(503);
  expect((await post('webhook', {}, { 'x-waffo-signature': 't=' + Date.now() + ',v1=bad' })).status()).toBe(401);
  expect((await post('download', { orderId: 'ORD_LocalRevoked', email: buyerEmail })).status()).toBe(403);
  expect((await post('download', { orderId: 'ORD_LocalPaid', email: 'wrong@example.test' })).status()).toBe(403);
  expect((await request.get('/uidesignmd-pro-engineering-pack.zip')).status()).toBe(404);

  const mcp = await request.get('/api/mcp');
  expect(mcp.ok()).toBe(true);
  const discovery = await mcp.json();
  expect(JSON.stringify(discovery)).toContain('uidesignmd');
  const headersMcp = { Origin: baseURL, Accept: 'application/json, text/event-stream' };
  for (const [method, key, count] of [['tools/list', 'tools', 32], ['resources/list', 'resources', 109], ['prompts/list', 'prompts', 7]]) {
    const result = await request.post('/api/mcp', { data: { jsonrpc: '2.0', id: 1, method }, headers: headersMcp });
    expect((await result.json()).result[key]).toHaveLength(count);
  }
  for (const language of ['', '/zh']) expect((await request.get(language + '/skills/')).ok()).toBe(true);
  expect((await request.get('/ads.txt')).ok()).toBe(true);
});

test('offline merchant verifies SDK RSA checkout, fulfills via webhook and serves the ZIP', async ({ request, baseURL }) => {
  const headers = { Origin: baseURL, 'Content-Type': 'application/json' };
  const checkout = await request.post('/api/waffo/checkout', { headers, data: { locale: 'zh' } });
  expect(checkout.status()).toBe(200);
  const { orderRef, checkoutUrl } = await checkout.json();
  expect(checkoutUrl).toBe(providerUrl);
  expect(orderRef).toMatch(/^UID_[a-f0-9]{32}$/);
  const now = Date.now();
  const data = JSON.stringify({
    id: 'EVT_' + orderRef, eventType: 'order.completed', timestamp: new Date(now).toISOString(),
    mode: 'prod', storeId: 'STO_Local',
    data: { orderId: 'ORD_' + orderRef.slice(4), buyerEmail, orderStatus: 'completed', paymentStatus: 'succeeded' },
  });
  const key = await readFile('.wrangler/waffo-e2e/test.pem');
  const signature = sign('RSA-SHA256', Buffer.from(now + '.' + data), key).toString('base64');
  const webhook = await request.post('/api/waffo/webhook', {
    headers: { ...headers, 'x-waffo-signature': 't=' + now + ',v1=' + signature }, data,
  });
  expect(webhook.status()).toBe(200);
  const zip = await request.post('/api/waffo/download', { headers, data: { orderId: orderRef, email: buyerEmail } });
  expect(zip.status()).toBe(200);
  expect(Object.keys(unzipSync(await zip.body())).filter((file) => file.endsWith('/DESIGN.md'))).toHaveLength(84);
});
