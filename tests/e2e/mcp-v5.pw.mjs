import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const screenshotDir = resolve(process.env.SCREENSHOT_DIR || 'playwright-report/mcp-v5/screenshots');
const cases = [
  { route: '/mcp/', zh: false, viewport: { width: 1440, height: 900 }, screenshot: 'mcp-v5-desktop.png' },
  { route: '/mcp/', zh: false, viewport: { width: 390, height: 844 }, screenshot: 'mcp-v5-mobile.png' },
  { route: '/zh/mcp/', zh: true, viewport: { width: 1440, height: 900 }, screenshot: 'mcp-v5-zh-desktop.png' },
  { route: '/zh/mcp/', zh: true, viewport: { width: 390, height: 844 } },
];

async function sizing(page, width) {
  const widths = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth, document.body.scrollWidth]);
  expect(widths).toEqual([width, width, width]);
}

test.beforeAll(async () => mkdir(screenshotDir, { recursive: true }));

for (const { route, zh, viewport, screenshot } of cases) {
  test(`${route} ${viewport.width}×${viewport.height} renders and runs all three layers through Wrangler`, async ({ page }) => {
    const failures = [];
    page.on('pageerror', (error) => failures.push(error.message));
    page.on('console', (line) => { if (line.type() === 'error') failures.push(line.text()); });
    page.on('requestfailed', (request) => failures.push(`${request.url()} ${request.failure()?.errorText}`));
    page.on('response', (response) => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });

    await page.setViewportSize(viewport);
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('html')).toHaveAttribute('lang', zh ? 'zh-CN' : 'en');
    await expect(page.locator('.mcp-layers a')).toHaveCount(3);
    await expect(page.locator('.mcp-facts')).toContainText(/32.*109.*7/);
    await expect(page.locator('[data-brief-result] select')).toHaveCount(4);
    await sizing(page, viewport.width);
    if (screenshot) {
      await page.screenshot({ path: resolve(screenshotDir, screenshot), animations: 'disabled', fullPage: true });
    }

    const discovery = page.locator('#clarify_design_brief');
    const status = zh ? '实时 MCP 响应' : 'Live MCP response';
    const call = (name) => page.waitForResponse((response) => {
      const req = response.request();
      return req.method() === 'POST' && new URL(response.url()).pathname === '/api/mcp' && req.postDataJSON()?.params?.name === name;
    });
    const live = async (panel, name = panel) => {
      const [response] = await Promise.all([call(name), page.locator(`#${panel} .try-tool button[type=submit]`).click()]);
      expect(response.ok()).toBe(true);
      const body = await response.json();
      expect(body.error).toBeUndefined();
      expect(body.result.isError).toBeUndefined();
      await expect(page.locator(`#${panel} [role=status]`)).toHaveText(status);
      return { data: JSON.parse(body.result.content[0].text), args: response.request().postDataJSON().params.arguments };
    };

    await discovery.locator('[name=rawBrief]').fill(zh ? '做个浏览器扩展' : 'Make a Chrome extension UI');
    const first = await live('clarify_design_brief');
    expect(first.data.stage).toBe('questions');
    expect(first.args.locale).toBe(zh ? 'zh' : 'en');
    const custom = zh && viewport.width === 390;
    if (custom) await discovery.locator('select[name=vibe]').selectOption('glass');
    const answer = custom ? '根据答案生成方案' : zh ? '使用默认选项' : 'Use defaults';
    const [routed] = await Promise.all([
      call('clarify_design_brief'),
      discovery.getByRole('button', { name: answer }).click(),
    ]);
    const submitted = routed.request().postDataJSON().params.arguments;
    if (custom) expect(submitted.answers.vibe).toBe('glass');
    else expect(submitted.useDefaults).toBe(true);
    const plan = JSON.parse((await routed.json()).result.content[0].text);
    expect(plan.nextCall.name).toBe('design_browser_extension_ui');
    if (custom) expect(plan.techniques[0]).toBe('frosted-glass');
    const openSurface = discovery.getByRole('button', { name: zh ? '打开界面工具' : 'Open surface tool' });
    await expect(openSurface).toBeFocused();
    await openSurface.click();
    const popup = page.locator('#design_browser_extension_ui');
    await expect(popup).toBeVisible();
    expect(JSON.parse(await popup.locator('textarea').inputValue())).toEqual(plan.nextCall.arguments);
    expect((await live('design_browser_extension_ui')).data.architecture.canvas).toContain('560px');
    await sizing(page, viewport.width);

    await page.locator('[data-layer-link=craft-tools]').click();
    const craft = page.locator('#get_design_technique');
    await craft.locator('textarea').fill('{"category":"motion"}');
    const technique = await live('get_design_technique');
    expect(technique.data.techniques.map(({ slug }) => slug)).toEqual(['tactile-clay-press', 'origin-popover-motion']);
    await expect(craft.locator('[data-response]')).toContainText('origin-popover-motion');
    await sizing(page, viewport.width);

    await page.locator('#craft-tools-tab').press('ArrowRight');
    await expect(page.locator('#reference-tools-tab')).toHaveAttribute('aria-selected', 'true');
    const legacy = await live('search_design_systems');
    expect(legacy.data.results[0].slug).toBe('vercel');
    await sizing(page, viewport.width);
    expect(failures).toEqual([]);
  });
}

for (const [route, locale] of [['/mcp/', 'en'], ['/zh/mcp/', 'cjk']]) {
  test(`${route} earns 100/100 in strict audit for rendered markup and compiled page CSS`, async ({ page, request }) => {
    await page.goto(route);
    await expect(page.locator('[data-brief-result] select')).toHaveCount(4);
    const { cssUrl, chunks } = await page.evaluate(() => {
      const root = document.querySelector('.mcp-page');
      const inspector = root.querySelector('#inspector');
      const toolPanels = [...inspector.querySelectorAll('[data-tool]')];
      const shell = inspector.cloneNode(true);
      for (const panel of shell.querySelectorAll('[data-tool]')) panel.remove();
      const chunks = [
        ...[...root.children].filter((node) => node !== inspector).map((node) => [node.id || node.className, node.outerHTML]),
        ['inspector structure', shell.outerHTML],
        ...toolPanels.map((panel) => [panel.dataset.tool, panel.outerHTML]),
      ];
      const cssUrl = [...document.styleSheets].find(({ href }) => /\/_astro\/mcp\.[^/]+\.css$/.test(href ?? '')).href;
      return { cssUrl, chunks };
    });
    expect(chunks).toHaveLength(40);
    const cssResponse = await request.get(cssUrl);
    expect(cssResponse.ok()).toBe(true);
    const css = await cssResponse.text();
    async function audit(code, framework, name) {
      const response = await request.post('/api/mcp', { data: {
        jsonrpc: '2.0', id: 1, method: 'tools/call',
        params: { name: 'audit_ui_code', arguments: { code, framework, strict: true, locale } },
      } });
      expect(response.ok()).toBe(true);
      const { result, error } = await response.json();
      expect(error, name).toBeUndefined();
      const { score, findings } = JSON.parse(result.content[0].text);
      expect(findings, name).toEqual([]);
      expect(score, name).toBe(100);
    }
    await audit(css, 'css', 'Compiled page CSS');
    for (const [name, html] of chunks) await audit(`${html}\n<style>${css}</style>`, 'html', name);
  });
}

test('returned layout starters run in Chrome at the specified surface sizes', async ({ page, request }) => {
  async function starter(name, args) {
    const response = await request.post('/api/mcp', { data: {
      jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args },
    } });
    const { result, error } = await response.json();
    expect(error).toBeUndefined();
    expect(result.isError).toBeUndefined();
    return JSON.parse(result.content[0].text).starter;
  }
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  const viewport = await starter('design_responsive_mobile_ipad', {
    goal: 'Review active items', tabletLayout: 'master-detail',
  });
  await page.setContent(`<!doctype html><style>body { margin: 0; }${viewport.css}</style>${viewport.html}`);
  for (const [width, height, tracks] of [[390, 844, 1], [768, 1024, 2], [1024, 768, 2]]) {
    await page.setViewportSize({ width, height });
    await sizing(page, width);
    expect(await page.locator('.layout').evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length)).toBe(tracks);
    expect((await page.locator('.compact').boundingBox()).height).toBeLessThanOrEqual(56);
  }

  const extension = await starter('design_browser_extension_ui', { goal: 'Read active tab', mode: 'content-overlay' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.setContent('<!doctype html><button id="before">Open widget</button><style>body div { position: static; } section, button:not(#before) { display: none; }</style>');
  await page.locator('#before').focus();
  await page.evaluate(({ html, css, javascript }) => {
    new Function('starterHtml', 'starterCss', javascript)(html, css);
  }, extension);
  const widget = page.locator('.overlay');
  await expect(widget).toBeVisible();
  await expect(widget.locator('.craft-press')).toBeFocused();
  expect(await widget.evaluate((node) => getComputedStyle(node.getRootNode().host).position)).toBe('fixed');
  await page.keyboard.press('Escape');
  await expect(widget).toHaveCount(0);
  await expect(page.locator('#before')).toBeFocused();

  const workbench = await starter('design_tool_workbench', { goal: 'Format JSON', inputMode: 'text' });
  await page.setContent(`<!doctype html><style>${workbench.css}</style>${workbench.html}`);
  await page.addScriptTag({ content: workbench.javascript });
  await page.locator('#source').fill('{"demo":2}');
  await page.locator('button[type=submit]').click();
  expect(JSON.parse(await page.locator('#formatted-json').textContent())).toEqual({ demo: 2 });
  await page.locator('#source').fill('{');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('#source')).toHaveAttribute('aria-invalid', 'true');
  expect(errors).toEqual([]);
});

for (const { route, zh, viewport } of cases) {
  test(`edited brief and Taste search ${route} ${viewport.width}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize(viewport);
    await page.goto(route);
    const discovery = page.locator('#clarify_design_brief');
    await expect(discovery.locator('select')).toHaveCount(4);
    if (zh) {
      const samples = await page.locator('[data-tool^="design_"] textarea').evaluateAll(nodes => nodes.map(node => JSON.parse(node.value)));
      expect(samples).toHaveLength(11);
      for (const sample of samples) {
        expect(sample.locale).toBe('zh');
        expect(sample.goal).toMatch(/\p{Script=Han}/u);
      }
    }
    const goal = '设计一个手机端支付页面';
    await discovery.locator('[name=rawBrief]').fill(goal);
    await expect(discovery.locator('select')).toHaveCount(0);
    await discovery.getByRole('button', { name: zh ? '使用默认选项' : 'Use defaults' }).click();
    await discovery.getByRole('button', { name: zh ? '打开界面工具' : 'Open surface tool' }).click();
    const next = JSON.parse(await discovery.locator('[data-response]').textContent()).nextCall;
    expect(next.arguments.goal).toBe(goal);
    const panel = page.locator('#design_commerce_checkout');
    await expect(panel).toBeVisible();
    expect(JSON.parse(await panel.locator('textarea').inputValue())).toEqual(next.arguments);
    expect(JSON.parse(await panel.locator('[data-request]').textContent()).params).toEqual(next);
    await expect(panel.locator('[data-response]')).toContainText(goal);
    expect(JSON.parse(await panel.locator('[data-response]').textContent()).goal).toBe(goal);
    await sizing(page, viewport.width);
    const prefix = zh ? '/zh' : '';
    await page.goto(prefix + '/motion-lab/');
    const search = page.locator('[data-lab-search]');
    const visible = page.locator('[data-lab-group]:visible');
    await expect(visible).toHaveCount(26);
    for (const term of ['Bayer Dither Surface', '拜耳有序抖动底纹']) {
      await search.fill(term);
      await expect(visible).toHaveCount(1);
      await expect(visible).toHaveAttribute('id', 'bayer-dither-surface');
      await expect(page.locator('[data-lab-empty]')).toBeHidden();
    }
    await sizing(page, viewport.width);
    await page.screenshot({ path: resolve(screenshotDir, `taste-${zh ? 'zh' : 'en'}-${viewport.width}.png`), animations: 'disabled' });
    await search.fill('unknown-pattern-987');
    await expect(page.locator('[data-lab-empty]')).toBeVisible();
    await search.clear();
    await page.locator('[data-lab-filter=taste]').click();
    await expect(visible).toHaveCount(8);
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.goto(prefix + '/guides/');
    for (const demo of ['particles', 'starfield', 'confetti']) {
      await expect(page.locator('[data-demo="' + demo + '"]')).toContainText(zh ? '画布动画' : 'Canvas animation unavailable');
    }
    expect(errors).toEqual([]);
  });
}
