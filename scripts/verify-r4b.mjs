import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
import { onRequest } from '../functions/api/mcp.ts';
import { labCounts } from '../src/data/labs.ts';
import { examples } from '../src/lib/mcp-tools.ts';

const screenshotDir = process.env.SCREENSHOT_DIR || '.e2e-r4';
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_EXE || (existsSync(chrome) ? chrome : undefined);
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
};
const root = path.resolve('dist');
const labs = JSON.parse(await readFile(path.join(root, 'api/labs.json'), 'utf8'));
const problems = [];
const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const routes = { 'motion-lab': labCounts.motion, 'scroll-lab': labCounts.scroll, 'vfx-controls': labCounts.vfx, mcp: 0 };
let browser;
let base;
let pages = 0;
let liveQueries = 0;
let standaloneVisits = 0;

async function asset(request) {
  const pathname = decodeURIComponent(new URL(request.url).pathname);
  const resolved = path.resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
  if (!resolved.startsWith(root + path.sep)) return new Response(null, { status: 404 });
  try {
    const content = await readFile(resolved);
    const headers = { 'Content-Type': mime[path.extname(resolved)] ?? 'application/octet-stream' };
    if (pathname === '/mcp/') headers['X-UIDesignMD-MCP'] = 'streamable-http';
    return new Response(request.method === 'HEAD' ? null : content, { headers });
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') return new Response(null, { status: 404 });
    throw error;
  }
}

// Serve the actual Pages Function with production-shaped ASSETS bindings over HTTP.
const preview = createServer(async (incoming, outgoing) => {
  try {
    const body = [];
    for await (const chunk of incoming) body.push(chunk);
    const request = new Request(base + incoming.url, {
      method: incoming.method, headers: incoming.headers, body: body.length ? Buffer.concat(body) : undefined,
    });
    const response = new URL(request.url).pathname === '/api/mcp'
      ? await onRequest({ request, env: { ASSETS: { fetch: asset } } })
      : await asset(request);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    problems.push(String(error));
    outgoing.writeHead(500);
    outgoing.end();
  }
});

function track(page) {
  page.on('pageerror', (error) => problems.push(`${page.url()}: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`${page.url()}: ${message.text()}`);
  });
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(base)) problems.push(`${request.url()}: ${request.failure()?.errorText}`);
  });
  page.on('response', (response) => {
    if (response.url().startsWith(base) && response.status() >= 400) problems.push(`${response.url()}: ${response.status()}`);
  });
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(screenshotDir, name + '.png'), animations: 'disabled' });
}
async function width(page) {
  const widths = await page.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth }));
  assert.equal(widths.viewport, page.viewportSize().width, page.url());
  assert.ok(widths.content <= widths.viewport, `${page.url()} overflows: ${JSON.stringify(widths)}`);
}

async function visit(page, locale, route, theme, device) {
  const pathname = `${locale}/${route}/`;
  const response = await page.goto(base + pathname, { waitUntil: 'networkidle' });
  assert.equal(response.status(), 200, pathname);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('html').getAttribute('lang'), locale ? 'zh-CN' : 'en');
  assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
  assert.equal(await page.locator('link[hreflang="zh-Hans"]').getAttribute('href'), `https://uidesignmd.com/zh/${route}/`);
  await width(page);
  assert.equal(await page.locator('.lab-card').count(), routes[route]);
  pages++;
  if (!locale && device === 'desktop' && route === 'motion-lab') await shot(page, `${route}-${theme}-${device}`);
  if (theme === 'dark') {
    if (!locale && device === 'desktop' && route !== 'motion-lab') await shot(page, `${route}-dark-desktop`);
    if (!locale && device === 'mobile' && route === 'motion-lab') await shot(page, 'motion-lab-dark-mobile');
    if (locale && device === 'desktop' && route === 'motion-lab') await shot(page, 'zh-motion-lab-dark-desktop');
    if (!locale && device === 'desktop' && route === 'motion-lab') {
      await page.setViewportSize({ width: 1440, height: 1170 });
      const beam = page.locator('#border-beam');
      await beam.evaluate((node) => window.scrollTo({ top: node.getBoundingClientRect().top + scrollY - 8, behavior: 'instant' }));
      const bottom = await page.locator('#magnetic-button .studio-stage').boundingBox();
      assert.ok(bottom.y + bottom.height <= 1170, JSON.stringify(bottom));
      await shot(page, 'motion-lab-scrolled-new-dark');
      await page.setViewportSize(viewports.desktop);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    }
  }
}

async function range(page, id, value, unit) {
  const specimen = page.locator('#' + id);
  const control = specimen.locator('input[type=range]');
  assert.equal(await control.evaluate((node) => {
    const stage = node.closest('.lab-demo').getBoundingClientRect();
    const bounds = node.getBoundingClientRect();
    return bounds.top >= stage.top && bounds.bottom <= stage.bottom;
  }), true, id + ' control is inside the visible stage');
  await control.fill(String(value));
  assert.equal(await specimen.locator('.studio-controls output').textContent(), value + unit);
}

async function motion(page, locale, device) {
  await page.locator('[data-lab-filter=cards]').click();
  assert.equal(await page.locator('.lab-card:visible').count(), 4);
  const search = page.locator('[data-lab-search]');
  await search.fill(locale ? '边框流光' : 'border beam');
  assert.equal(await page.locator('.lab-card:visible').count(), 1);
  assert.equal(await page.locator('.lab-card:visible').getAttribute('id'), 'border-beam');
  await search.fill('missing-r4b-test');
  await page.locator('[data-lab-empty]').waitFor();
  await search.clear();
  await page.locator('[data-lab-filter=all]').click();
  await range(page, 'border-beam', 7, ' s');
  assert.equal(await page.locator('#border-beam rect').evaluate((node) => getComputedStyle(node).animationDuration), '7s');

  const dock = page.locator('#macos-dock .studio-dock button');
  await dock.nth(2).click();
  assert.equal(await dock.nth(2).getAttribute('aria-pressed'), 'true');
  assert.equal(await dock.first().getAttribute('aria-pressed'), 'false');

  if (device === 'desktop') {
    const tilt = page.locator('#tilt-3d-card [data-target]');
    await tilt.scrollIntoViewIfNeeded();
    await page.locator('#tilt-3d-card [data-visible=true]').waitFor();
    await tilt.hover({ position: { x: 20, y: 10 } });
    await page.waitForFunction(() => document.querySelector('#tilt-3d-card [data-target]').style.transform.includes('rotateX'));
    await page.locator('#tilt-3d-card h2').hover();
    assert.equal(await tilt.evaluate((node) => node.style.transform), '');
    const magnetic = page.locator('#magnetic-button [data-target]');
    await magnetic.scrollIntoViewIfNeeded();
    await page.locator('#magnetic-button [data-visible=true]').waitFor();
    await magnetic.hover({ position: { x: 5, y: 10 } });
    await page.waitForFunction(() => document.querySelector('#magnetic-button [data-target]').style.translate !== '');
  }

  await page.locator('#magnetic-button [data-target]').click();
  await page.locator('#magnetic-button [data-status]').filter({ hasText: locale ? '预览已启动' : 'Preview active' }).waitFor();
  await range(page, 'spotlight-card', 150, ' px');
  await page.locator('#animated-beam [data-action]').click();
  await range(page, 'number-ticker', 400, ' ms');
  await page.locator('#number-ticker [data-action]').click();
  await page.waitForFunction(() => document.querySelector('#number-ticker [data-target]').textContent.includes('48,250'));
  await page.locator('#text-scramble [data-action]').click();
  await page.waitForFunction((word) => document.querySelector('#text-scramble [data-target]').textContent === word, locale ? '信号就绪' : 'SIGNAL READY');
  await page.locator('#blur-word-stagger [data-action]').click();

  const trigger = page.locator('#morphing-dialog [data-target]');
  await trigger.click();
  await page.locator('dialog[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#morphing-dialog dialog').waitFor({ state: 'hidden' });
  assert.equal(await trigger.evaluate((node) => node === document.activeElement), true);
  const accordion = page.locator('#spring-accordion [data-target]');
  await accordion.press('Enter');
  assert.equal(await accordion.getAttribute('aria-expanded'), 'true');
  await accordion.press('Enter');
  assert.equal(await accordion.getAttribute('aria-expanded'), 'false');

  await page.locator('#copy-morph-button [data-target]').click();
  await page.locator('#copy-morph-button [data-status]').filter({ hasText: locale ? '已复制' : 'Copied' }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '--radius: 12px;');

  const beam = page.locator('#border-beam');
  await beam.locator('summary').click();
  await beam.locator('#border-beam-tab-2').click();
  assert.match(await beam.locator('#border-beam-code-2').textContent(), locale ? /虚线/ : /SVG rectangle/);
  await beam.locator('#border-beam-tab-3').click();
  assert.match(await beam.locator('#border-beam-code-3').textContent(), /<svg/);
  await beam.locator('[data-copy-id="border-beam-standalone"]').click();
  await page.waitForFunction(() => navigator.clipboard.readText().then((value) => value.includes('wireStudio')));
  await width(page);
}

async function scrollLab(page) {
  await range(page, 'velocity-marquee', 76, ' px/s');
  const pause = page.locator('#velocity-marquee [data-action]');
  await pause.click();
  assert.equal(await pause.getAttribute('aria-pressed'), 'true');
  const scrollEnd = (id) => page.locator(`#${id} [data-scroll]`).evaluate((node) => { node.scrollTop = node.scrollHeight; });
  await scrollEnd('word-highlight-scroll');
  await page.waitForFunction(() => !document.querySelector('#word-highlight-scroll [data-pending]'));
  await scrollEnd('perspective-tilt-scroll');
  await page.waitForFunction(() => document.querySelector('#perspective-tilt-scroll [data-target]').style.transform.includes('rotateX(0deg)'));
  await range(page, 'progressive-blur-edge', 7, ' px');
  await page.locator('#bento-stagger-reveal [data-action]').click();
  assert.ok(await page.locator('#bento-stagger-reveal [data-scroll]').evaluate((node) => node.scrollTop) > 0);
  await range(page, 'scroll-comparison-slider', 65, '%');
  await scrollEnd('scroll-comparison-slider');
  await page.waitForFunction(() => document.querySelector('#scroll-comparison-slider input').value === '100');
  await width(page);
}

async function visualEffects(page) {
  const canvas = page.locator('#dot-grid-ripple canvas');
  const before = await canvas.evaluate((node) => node.toDataURL());
  await page.locator('#dot-grid-ripple [data-action]').click();
  await page.waitForFunction((data) => document.querySelector('#dot-grid-ripple canvas').toDataURL() !== data, before);
  await range(page, 'aurora-mesh-card', 35, '%');
  await range(page, 'liquid-glass-surface', 24, ' px');
  await range(page, 'sonar-pulse-radar', 3, ' s');
  const pause = page.locator('#sonar-pulse-radar [data-action]');
  await pause.click();
  assert.equal(await pause.getAttribute('aria-pressed'), 'true');
  await width(page);
}

async function mcp(page, locale) {
  await page.locator('#setup-codex-tab').click();
  assert.match(await page.locator('#setup-codex code').textContent(), /codex mcp add uidesignmd --url https:\/\/uidesignmd\.com\/api\/mcp/);
  for (const [name, args] of Object.entries(examples).slice(0, 8)) {
    await page.locator(`#${name}-tab`).click();
    const panel = page.locator(`[data-tool="${name}"]`);
    const edit = locale && ['search_icons', 'search_ui_guides'].includes(name)
      ? { ...args, query: name === 'search_icons' ? '箭头' : '瀑布流' }
      : args;
    await panel.locator('textarea').fill(JSON.stringify(edit));
    const response = page.waitForResponse((item) => item.url() === base + '/api/mcp' && item.request().method() === 'POST');
    await panel.locator('button[type=submit]').click();
    const reply = await (await response).json();
    assert.equal(reply.result.isError, undefined);
    const text = JSON.parse(reply.result.content[0].text);
    if (name === 'search_icons') assert.match(text.results[0].svg, /^<svg/);
    if (name === 'compose_ui_blueprint') assert.ok(text.snippets[0].code.jsExcerpt);
    await panel.locator('[role=status]').filter({ hasText: locale ? /实时/ : /Live MCP response/ }).waitFor();
    liveQueries++;
  }
  await width(page);
}

async function standalone() {
  const context = await browser.newContext({ colorScheme: 'dark', viewport: viewports.mobile });
  try {
    const page = await context.newPage();
    track(page);
    let content;
    await page.route('**/verify-standalone.html', (request) => request.fulfill({ contentType: 'text/html', body: content }));
    for (const lab of labs) {
      content = lab.standaloneHtml;
      await page.goto(base + '/verify-standalone.html', { waitUntil: 'load' });
      await page.locator('.lab-demo').waitFor();
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark', lab.id);
      await width(page);
      standaloneVisits++;
    }
  } finally {
    await context.close();
  }
}

try {
  await mkdir(screenshotDir, { recursive: true });
  await new Promise((resolve) => preview.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + preview.address().port;
  browser = await chromium.launch({ executablePath, headless: true });
  for (const locale of ['', '/zh']) {
    for (const [device, viewport] of Object.entries(viewports)) {
      for (const theme of ['dark', 'light']) {
        const mobile = device === 'mobile';
        const context = await browser.newContext({ viewport, colorScheme: theme, isMobile: mobile, hasTouch: mobile,
          permissions: ['clipboard-read', 'clipboard-write'] });
        try {
          const page = await context.newPage();
          page.setDefaultTimeout(8500);
          track(page);
          for (const route of Object.keys(routes)) {
            await visit(page, locale, route, theme, device);
            if (route === 'motion-lab') await motion(page, locale, device);
            else if (route === 'scroll-lab') await scrollLab(page);
            else if (route === 'vfx-controls') await visualEffects(page);
            else await mcp(page, locale);
            console.log(`PASS ${device} ${theme} ${locale}/${route}/`);
          }
          if (!locale && theme === 'dark' && !mobile) {
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.goto(base + '/motion-lab/');
            await page.locator('#number-ticker [data-action]').click();
            assert.match(await page.locator('#number-ticker [data-target]').textContent(), /48,250/);
            assert.equal(await page.locator('#border-beam rect').evaluate((node) => getComputedStyle(node).animationName), 'none');
          }
        } finally {
          await context.close();
        }
      }
    }
  }
  await standalone();
  assert.deepEqual(problems, []);
  console.log(`Verified ${pages} page scenarios, ${liveQueries} live inspector queries and ${standaloneVisits} standalone previews`);
} finally {
  await browser?.close();
  preview.closeAllConnections();
  await new Promise((resolve) => preview.close(resolve));
}
