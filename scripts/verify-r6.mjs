import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { chromium } from 'playwright';
import { examples, legacyTools } from '../src/lib/mcp-tools.ts';

const host = '127.0.0.1';
const screenshots = process.env.SCREENSHOT_DIR;
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_EXE || (existsSync(chrome) ? chrome : undefined);
const errors = [];
const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
const toolNames = legacyTools.map(({ name }) => name);
const engineering = {
  audit_ui_code: { framework: 'html', locale: 'rtl', strict: true, code: '<button class="animate-bounce outline-none">🚀</button>\n<img src="chart.svg" class="w-[620px]">' },
  check_color_contrast: { foreground: '#888888', background: '#FFFFFF', largeText: true },
  generate_section_layout: { designSystem: 'Linear', section: 'hero', stack: 'html-css', appearance: 'dark' },
  generate_design_md: { brandName: 'Release Studio', primaryColor: '#2563EB', mood: 'developer', surface: 'dark', fontStyle: 'mono' },
};

const probe = createServer();
probe.listen(0, host);
await once(probe, 'listening');
const port = probe.address().port;
await new Promise((done) => probe.close(done));
const base = `http://${host}:${port}`;
const wrangler = process.env.WRANGLER_BIN;
const previewArgs = ['pages', 'dev', 'dist', '--ip', host, '--port', String(port), '--compatibility-date', '2025-03-26'];
const preview = spawn(wrangler || 'npm', wrangler ? previewArgs : ['exec', '--yes', '--package=wrangler@3.114.17', '--', 'wrangler', ...previewArgs], {
  detached: true, stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' },
});
let diagnostics = '';
let spawnError;
preview.on('error', (error) => { spawnError = error; });
const closed = once(preview, 'close').catch(() => {});
for (const stream of [preview.stdout, preview.stderr]) {
  stream.on('data', (chunk) => { diagnostics = (diagnostics + chunk).slice(-6000); });
}
let browser;
let queries = 0;
let pageChecks = 0;

async function readiness() {
  for (let i = 0; i < 120; i++) {
    if (spawnError || preview.exitCode !== null) break;
    try {
      const response = await fetch(base + '/api/mcp', { signal: AbortSignal.timeout(500) });
      if (response.ok && (await response.json()).version === '5.0.0') return;
    } catch {
      // Wrangler is compiling the Pages worker.
    }
    await wait(250);
  }
  throw new Error(`Pages Function did not start. ${spawnError ?? ''}\n${diagnostics}`);
}

function track(page) {
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(base + '/')) errors.push(`${request.url()} ${request.failure()?.errorText}`);
  });
  page.on('response', (response) => {
    if (response.url().startsWith(base + '/') && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
}

async function viewportCheck(page) {
  const measure = await page.evaluate(() => ({
    viewport: innerWidth,
    content: document.documentElement.scrollWidth,
    headerHeight: document.querySelector('.header-inner').getBoundingClientRect().height,
    horizontalRow: Array.from(document.querySelectorAll('.site-navigation > *'), (node) => Math.round(node.getBoundingClientRect().top)),
  }));
  const location = `${new URL(page.url()).pathname} at ${measure.viewport}px`;
  assert.equal(measure.content, measure.viewport, `Horizontal overflow on ${location}`);
  if (measure.viewport >= 1280) {
    assert.equal(new Set(measure.horizontalRow).size, 1, `Navigation wraps on ${location}`);
    assert.ok(measure.headerHeight <= 80, `Header is taller than one row on ${location}`);
  }
  pageChecks++;
}

async function open(page, locale, path, theme) {
  const response = await page.goto(base + locale + path, { waitUntil: 'networkidle' });
  assert.equal(response.status(), 200);
  await page.evaluate(() => document.fonts.ready);
  const html = page.locator('html');
  assert.equal(await html.getAttribute('lang'), locale ? 'zh-CN' : 'en');
  assert.equal(await html.getAttribute('data-theme'), theme);
  const opposite = locale ? '' : '/zh';
  const alternate = await page.locator('.language-switch').getAttribute('href');
  assert.equal(new URL(alternate, base).href, base + opposite + path);
  await viewportCheck(page);
}

async function capture(page, filename) {
  if (!screenshots) return;
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: resolve(screenshots, filename + '.png'), animations: 'disabled' });
}

async function runTool(page, name, locale, supplied) {
  await page.locator(`#${name}-tab`).click();
  const panel = page.locator(`[data-tool="${name}"]`);
  if (supplied) {
    for (const [key, value] of Object.entries(supplied)) {
      const field = panel.locator(`[name="${key}"]`);
      if (typeof value === 'boolean') await field.setChecked(value);
      else if (await field.evaluate((node) => node.tagName === 'SELECT')) await field.selectOption(value);
      else await field.fill(value);
    }
  }
  const response = page.waitForResponse((item) => item.url() === base + '/api/mcp' && item.request().method() === 'POST');
  await panel.locator('button[type=submit]').click();
  const remote = await response;
  const posted = remote.request().postDataJSON().params;
  assert.equal(posted.name, name);
  for (const [key, value] of Object.entries(supplied ?? examples[name])) assert.equal(posted.arguments[key], value);
  const wire = await remote.json();
  assert.equal(wire.error, undefined, JSON.stringify(wire));
  assert.equal(wire.result.isError, undefined, JSON.stringify(wire));
  const status = locale ? '实时 MCP 响应' : 'Live MCP response';
  await panel.locator('[role=status]').filter({ hasText: status }).waitFor();
  assert.equal(await panel.locator('[data-response]').textContent(), wire.result.content[0].text);
  queries++;
  return JSON.parse(wire.result.content[0].text);
}

function checkEngineering(name, result) {
  if (name === 'audit_ui_code') {
    assert.ok(result.findings.some((finding) => finding.ruleId === 'missing-alt' && finding.line === 2));
    assert.ok(result.findings.some((finding) => finding.ruleId === 'unnamed-button'));
  }
  if (name === 'check_color_contrast') {
    assert.equal(result.largeText, true);
    assert.equal(result.passes.aaNormal, false);
    assert.ok(result.fixes.aaNormal.ratio >= 4.5);
  }
  if (name === 'generate_section_layout') {
    assert.equal(result.designSystem.slug, 'linear.app');
    assert.equal(result.section, 'hero');
    assert.match(result.code, /<h1>Release notes for your team<\/h1>/);
  }
  if (name === 'generate_design_md') {
    assert.match(result.markdown, /^---\nname: Release Studio/m);
    assert.match(result.tailwindV4, /@theme inline/);
    assert.match(result.shadcn, /:root/);
    assert.ok(result.contrastChecks.every(({ ratio }) => ratio >= 4.5));
  }
}

try {
  await readiness();
  browser = await chromium.launch({ executablePath });
  for (const viewport of viewports) {
    for (const locale of ['', '/zh']) {
      for (const theme of ['dark', 'light']) {
        const context = await browser.newContext({ viewport, colorScheme: theme, reducedMotion: 'reduce' });
        try {
          const page = await context.newPage();
          page.setDefaultTimeout(9000);
          track(page);
          await open(page, locale, '/', theme);
          await open(page, locale, '/mcp/', theme);
          assert.equal(await page.locator('main [role=tab][aria-controls]:not(#inspector-groups *)').count(), 33);
          assert.match(await page.locator('.mcp-facts').textContent(), /29.*109.*7/);
          assert.equal(await page.locator('.prompt-list li').count(), 7);
          assert.match(await page.locator('.resource-example code').first().textContent(), /designmd:\/\/systems\/linear/);

          if (theme === 'dark' && viewport.width === 1440) {
            await capture(page, locale ? 'zh-mcp-v4-dark-desktop' : 'mcp-v4-dark-desktop');
          }
          if (theme === 'dark' && viewport.width === 390 && !locale) await capture(page, 'mcp-v4-mobile');
          if (viewport.width === 1440) {
            await page.setViewportSize({ width: 1280, height: 900 });
            await viewportCheck(page);
            await open(page, locale, '/', theme);
            await page.setViewportSize(viewport);
            await open(page, locale, '/mcp/', theme);
          }

          await page.locator('#reference-tools-tab').click();
          for (const [index, name] of toolNames.entries()) {
            if (index === 8) {
              const category = page.locator('#reference-tools-tab');
              await category.focus();
              await category.press('ArrowRight');
              assert.equal(await page.locator('#engineering-tools-tab').getAttribute('aria-selected'), 'true');
            }
            const result = await runTool(page, name, locale, engineering[name]);
            checkEngineering(name, result);
            if (name === 'audit_ui_code' && theme === 'dark' && viewport.width === 1440 && !locale) {
              await page.locator('#inspector').evaluate((node) => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
              await capture(page, 'mcp-v4-audit-tool-desktop');
            }
          }
          if (viewport.width === 1440 && !locale && theme === 'light') {
            const css = ':root { --foreground: #888; --background: #fff; }';
            const result = await runTool(page, 'check_color_contrast', locale, { css });
            assert.equal(result.pairs[0].fixes.aaNormal.hex, '#767676');
          }
          await viewportCheck(page);
          console.log(`Verified ${locale || '/en'} ${theme} ${viewport.width}×${viewport.height}: home, MCP, all 16 live tool forms`);
        } finally {
          await context.close();
        }
      }
    }
  }

  const rpc = async (method, params) => {
    const response = await fetch(base + '/api/mcp', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    });
    assert.equal(response.status, 200);
    const { result, error } = await response.json();
    assert.equal(error, undefined);
    return result;
  };
  const { resources } = await rpc('resources/list');
  assert.equal(resources.filter(({ uri }) => uri.startsWith('designmd://systems/')).length, 84);
  assert.equal((await rpc('resources/templates/list')).resourceTemplates.length, 5);
  assert.match((await rpc('resources/read', { uri: 'designmd://systems/linear' })).contents[0].text, /Linear/);
  assert.match((await rpc('resources/read', { uri: 'designmd://tokens/claude/tailwind-v4' })).contents[0].text, /@theme inline/);
  assert.equal((await rpc('prompts/list')).prompts.length, 7);
  assert.deepEqual(errors, []);
  console.log(`${pageChecks} viewport checks, ${queries} live Inspector calls, no console errors or failed same-origin requests`);
} finally {
  await browser?.close();
  if (preview.pid && preview.exitCode === null && preview.signalCode === null) {
    try { process.kill(-preview.pid, 'SIGTERM'); } catch (error) { if (error.code !== 'ESRCH') throw error; }
  }
  const timeout = AbortSignal.timeout(5000);
  await Promise.race([closed, once(timeout, 'abort')]);
  if (preview.pid && preview.exitCode === null && preview.signalCode === null) {
    try { process.kill(-preview.pid, 'SIGKILL'); } catch (error) { if (error.code !== 'ESRCH') throw error; }
    await closed;
  }
}
