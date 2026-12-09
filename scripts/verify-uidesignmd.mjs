import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { chromium } from 'playwright';
import { techniques } from '../src/data/techniques.ts';

const screenshotDirectory = process.env.SCREENSHOT_DIR || '.e2e-r1';
const host = '127.0.0.1';
const port = Number(process.env.PREVIEW_PORT || 4397);
const base = `http://${host}:${port}`;
const browserPath = process.env.CHROME_EXE ||
  (existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ?
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined);
const problems = new Set();
const screenshots = [
  ['/', 'home'],
  ['/design-md/', 'design-md'],
  ['/design-md/figma/', 'design-md-detail'],
  ['/motion-lab/', 'motion-lab'],
  ['/scroll-lab/', 'scroll-lab'],
  ['/vfx-controls/', 'vfx-controls'],
  ['/guides/', 'guides'],
  ['/pro/', 'pro'],
  ['/mcp/', 'mcp'],
  ['/anti-slop/', 'anti-slop'],
  ['/skills/', 'skills'],
];
const r2Shots = {
  desktop: new Set(['home', 'mcp', 'anti-slop', 'skills', 'motion-lab']),
  mobile: new Set(['home', 'mcp', 'anti-slop']),
};
const extraRoutes = [
  '/guides/tabs/', '/about/', '/terms/', '/privacy/', '/refund/', '/contact/',
];
let preview;
let browser;
let exitPreview;
const label = (page, message) => `${new URL(page.url()).pathname}: ${message}`;
const waitForText = (locator, text) => locator.filter({ hasText: text }).waitFor();
const expectText = async (locator, text) => assert.ok((await locator.textContent()).includes(text));

async function open(page, route) {
  const response = await page.goto(base + route, { waitUntil: 'load' });
  assert.equal(response?.status(), 200, route);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const width = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: innerWidth }));
  const expectedWidth = page.viewportSize().width;
  assert.ok(width.viewport === expectedWidth && width.content <= expectedWidth, `Horizontal overflow on ${route}: ${JSON.stringify(width)} vs ${expectedWidth}`);
  const cls = await page.evaluate(() => window.measuredCLS);
  assert.equal(cls, 0, `Load CLS on ${route}`);
}

async function setup(page) {
  page.setDefaultTimeout(6500);
  page.on('pageerror', (error) => problems.add(label(page, error.message)));
  page.on('console', (msg) => { if (msg.type() === 'error') problems.add(label(page, msg.text())); });
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(base)) problems.add(label(page, `${request.url()} ${request.failure()?.errorText}`));
  });
  page.on('response', (response) => {
    if (response.url().startsWith(base) && response.status() >= 400) problems.add(label(page, `${response.status()} ${response.url()}`));
  });
  await page.addInitScript(() => {
    window.measuredCLS = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.measuredCLS += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
}

async function take(page, route, name, suffix) {
  await open(page, route);
  if (!name || (process.env.SCREENSHOT_SET === 'r2' && !r2Shots[suffix].has(name))) return;
  const filename = path.resolve(screenshotDirectory, `${name}-${suffix}.png`);
  await page.screenshot({ path: filename, fullPage: ['home', 'pro', 'motion-lab', 'scroll-lab', 'vfx-controls', 'mcp', 'anti-slop', 'skills'].includes(name), animations: 'disabled' });
  console.log(filename);
}

async function interactive(page) {
  await open(page, '/');
  assert.equal(await page.locator('.brand-card:visible').count(), 6);
  await page.getByRole('searchbox', { name: 'Search systems' }).fill('raycast');
  assert.equal(await page.locator('.brand-card:visible').count(), 1);
  await expectText(page.locator('.brand-card:visible h3'), 'Raycast');

  await open(page, '/design-md/');
  assert.equal(await page.locator('.brand-card:visible').count(), 84);
  await page.getByRole('button', { name: 'Finance & Data', exact: true }).click();
  const financeCount = await page.locator('.brand-card:visible').count();
  assert.ok(financeCount > 1 && financeCount < 84);
  await page.getByRole('searchbox').fill('stripe');
  assert.equal(await page.locator('.brand-card:visible').count(), 1);
  await page.getByRole('button', { name: 'Copy Stripe DESIGN.md' }).click();
  await waitForText(page.locator('.brand-card:visible [data-copy-label]'), 'Copied');
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /MIT License/);

  await open(page, '/design-md/figma/');
  await page.locator('#brand-palette-tab').click();
  const hex = page.locator('.spec-swatches button').first();
  const hexValue = await hex.getAttribute('data-copy');
  await hex.click();
  await waitForText(hex, 'Copied');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), hexValue);
  const download = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download DESIGN.md' }).click(),
  ]).then(([event]) => event);
  assert.equal(download.suggestedFilename(), 'DESIGN.md');
  assert.ok(readFileSync(await download.path(), 'utf8').includes('Copyright (c) 2026 VoltAgent'));
  await page.locator('#live-preview-tab').click();
  await page.locator('[data-workspace-cta]').click();
  assert.equal(await page.locator('#orbit-email').evaluate((input) => input === document.activeElement), true);
  await page.locator('#orbit-email').fill('alex@example.com');
  await page.locator('#orbit-invite button[type=submit]').click();
  await waitForText(page.locator('[data-workspace-toast-text]'), 'Demo invite created.');

  await open(page, '/guides/');
  await page.getByRole('button', { name: 'Navigation (10)', exact: true }).click();
  await page.getByRole('searchbox').fill('tabs');
  await page.locator('[data-guide-id=tabs] h2 a').click();
  assert.equal(new URL(page.url()).pathname, '/guides/tabs/');
  await page.locator('.dm-tabbar button').nth(1).click();
  assert.equal(await page.locator('.dm-tabbar button').nth(1).evaluate((button) => button.classList.contains('on')), true);

  await open(page, '/motion-lab/');
  await page.locator('#press-duration').fill('200');
  await expectText(page.locator('[for="press-duration"]'), '200 ms');
  await page.getByRole('button', { name: 'Bottom right' }).click();
  await expectText(page.locator('#corner-popover'), 'bottom right');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#corner-popover').getAttribute('aria-hidden'), 'true');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expectText(page.locator('#morph-status'), 'Saving');
  await waitForText(page.locator('#morph-status'), 'Saved');
  await page.getByRole('tab', { name: 'Activity' }).click();
  await expectText(page.locator('#segment-content'), 'Activity');
  await page.keyboard.press('ArrowRight');
  await expectText(page.locator('#segment-content'), 'Settings');
  const hold = page.getByRole('button', { name: 'Hold to delete' });
  await hold.focus();
  await page.keyboard.down('Space');
  await page.waitForTimeout(240);
  await page.keyboard.up('Space');
  assert.equal(await hold.getAttribute('data-hold'), 'false');
  await page.keyboard.down('Space');
  await page.getByRole('button', { name: 'Reset item' }).waitFor();
  await page.keyboard.up('Space');
  await page.getByRole('button', { name: 'Reset item' }).click();
  await hold.waitFor();
  for (let index = 0; index < 3; index++) await page.getByRole('button', { name: 'Spawn toast' }).click();
  assert.equal(await page.locator('.toast-item').count(), 3);
  const springInitial = await page.locator('.spring-curve path').getAttribute('d');
  await page.getByRole('slider', { name: 'Mass' }).fill('2.3');
  assert.notEqual(await page.locator('.spring-curve path').getAttribute('d'), springInitial);
  await page.getByRole('button', { name: 'Move', exact: true }).click();
  await page.waitForFunction(() => parseFloat(document.querySelector('.spring-rail').style.getPropertyValue('--spring-x')) > 4);
  assert.notEqual(await page.locator('.spring-card').evaluate((card) => getComputedStyle(card).transform), 'none');

  await open(page, '/scroll-lab/');
  assert.equal(await page.locator('.scroll-frame').count(), 8);
  for (const id of ['reading', 'curtain', 'split', 'horizontal', 'parallax', 'kinetic', 'stacking', 'snap']) {
    const lab = page.locator(`#${id}`);
    await lab.getByRole('button', { name: 'Auto-scroll demo' }).click();
    await lab.getByRole('button', { name: 'Pause demo' }).waitFor();
    await page.waitForFunction((demo) => parseInt(document.querySelector(`#${demo} .scroll-progress`).textContent, 10) > 10, id);
    await lab.getByRole('button', { name: 'Pause demo' }).click();
  }
  await page.locator('#reading summary').click();
  await page.locator('#reading').getByRole('tab', { name: 'JS / Minimal' }).click();
  await page.locator('#reading').getByRole('button', { name: 'Copy JS / Minimal', exact: true }).click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /scrollHeight/);

  await open(page, '/vfx-controls/');
  await page.getByRole('button', { name: 'Trigger impact' }).click();
  await expectText(page.locator('#impact-status'), 'Impact registered');
  await page.getByRole('button', { name: /Slash across/ }).click();
  await waitForText(page.locator('#slash-status'), 'Sweep activated');
  await page.getByRole('button', { name: 'Focus mode' }).click();
  await expectText(page.locator('#speed-status'), 'Focus mode on');
  await page.getByRole('button', { name: 'Validate' }).click();
  assert.equal(await page.locator('#hit-email').getAttribute('aria-invalid'), 'true');
  await page.getByRole('textbox', { name: 'Email address' }).fill('demo@example.com');
  await page.getByRole('button', { name: 'Validate' }).click();
  await expectText(page.locator('#hit-message'), 'Email accepted');
  await page.getByRole('button', { name: 'Bookmark', exact: true }).click();
  await expectText(page.locator('#spark-status'), 'Added to bookmarks');
  await page.getByRole('button', { name: /Channel sync/ }).click();
  await expectText(page.locator('#cyber-status'), 'Chromatic split on');

  await page.locator('#spark').getByRole('button', {name: 'Copy code', exact: true}).click();
  const standalone = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(standalone, /^<!DOCTYPE html>/);
  await page.setContent(standalone);
  await page.getByRole('button', { name: 'Bookmark', exact: true }).click();
  await expectText(page.locator('#spark-status'), 'Added to bookmarks');

  await open(page, '/vfx-controls/');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Trigger impact' }).click();
  assert.equal(await page.locator('.impact-lines').evaluate((element) => getComputedStyle(element).display), 'none');
  await open(page, '/scroll-lab/');
  await page.locator('#reading').getByRole('button', { name: 'Auto-scroll demo' }).click();
  await expectText(page.locator('#reading .scroll-progress'), '100%');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  await open(page, '/pro/');
  assert.equal(await page.getByRole('link', { name: 'Request launch notice' }).getAttribute('href'),
    'mailto:support@uidesignmd.com?subject=UIDesignMD%20Pro%20Pack');
}

async function testAgentPages(page, canReadClipboard) {
  await open(page, '/');
  const navigation = page.getByRole('navigation', { name: 'Primary' });
  for (const name of ['DESIGN.md', 'Motion', 'Scroll', 'VFX', 'Anti-Slop', 'Guides', 'Skills', 'MCP', 'Pro']) {
    await navigation.getByRole('link', { name, exact: true }).waitFor();
  }
  if (page.viewportSize().width >= 1280) {
    const rowCount = await navigation.getByRole('link').evaluateAll((links) =>
      new Set(links.map((link) => Math.round(link.getBoundingClientRect().top))).size
    );
    assert.equal(rowCount, 1, 'Desktop navigation occupies one row');
  }

  await navigation.getByRole('link', { name: 'MCP', exact: true }).click();
  await page.waitForURL(base + '/mcp/');
  const install = 'claude mcp add --transport http uidesignmd https://uidesignmd.com/api/mcp';
  const quickCopy = page.getByRole('button', { name: 'Copy command', exact: true });
  await quickCopy.click();
  await waitForText(page.locator('.terminal-foot [data-copy-label]'), 'Copied');
  if (canReadClipboard) assert.equal(await page.evaluate(() => navigator.clipboard.readText()), install);
  const setupTab = page.getByRole('tab', { name: 'Cursor', exact: true });
  await setupTab.click();
  await expectText(page.locator('#setup-cursor'), '.cursor/mcp.json');
  await setupTab.press('ArrowRight');
  await page.locator('#setup-windsurf').waitFor();
  await page.getByRole('tab', { name: 'VS Code', exact: true }).click();
  await expectText(page.locator('#setup-vscode'), '"type": "http"');
  await page.getByRole('tab', { name: 'HTTP / JSON-RPC', exact: true }).click();
  await expectText(page.locator('#setup-http'), 'curl -sS');
  await page.locator('#setup-http').getByRole('button', { name: 'Copy setup' }).click();
  await waitForText(page.locator('#setup-http [data-copy-label]'), 'Copied');

  await page.locator('#reference-tools-tab').click();
  for (const [tab, expected] of [
    ['DESIGN.md', 'MIT'],
    ['Interactions', 'press'],
    ['UI guides', 'Masonry Layout'],
    ['Anti-Slop audit', 'Hero section'],
    ['Design systems', 'Vercel'],
  ]) {
    const inspector = page.getByRole('tablist', { name: 'MCP tools' });
    await inspector.getByRole('tab', { name: tab, exact: true }).click();
    const panel = page.locator('[data-tool]:visible');
    await waitForText(panel.locator('[data-response]'), expected);
    assert.equal(JSON.parse(await panel.locator('[data-request]').textContent()).method, 'tools/call');
    await panel.getByText('Input schema').click();
    await expectText(panel.locator('details[open] pre'), 'properties');
  }
  await page.locator('#search_design_systems textarea').fill('{"query":"Stripe","limit":1}');
  await page.getByRole('button', { name: 'Try query', exact: true }).click();
  await waitForText(page.locator('#search_design_systems [role=status]'), 'Static preview response');
  await expectText(page.locator('#search_design_systems [data-response]'), 'Stripe');

  await open(page, '/anti-slop/');
  assert.equal(await page.locator('[data-anti-card][data-variant=crafted]').count(), 8);
  await page.locator('#hero').getByRole('button', { name: 'AI Slop', exact: true }).click();
  await page.getByText('Supercharge ✨', { exact: true }).waitFor();
  await page.locator('#hero').getByRole('button', { name: 'Crafted', exact: true }).click();
  await page.getByRole('button', { name: 'Flip all 8', exact: true }).click();
  assert.equal(await page.locator('[data-anti-card][data-variant=slop]').count(), 8);
  await page.getByRole('button', { name: 'Flip all 8', exact: true }).click();
  assert.equal(await page.locator('[data-anti-card][data-variant=crafted]').count(), 8);
  await page.locator('#motion').getByRole('button', { name: 'Options', exact: false }).click();
  await page.getByRole('button', { name: 'Copy release link', exact: true }).waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('[data-menu-trigger]').getAttribute('aria-expanded'), 'false');
  await page.locator('#forms input').fill('alex@example.com');
  await page.locator('#forms').getByRole('button', { name: 'Validate', exact: true }).click();
  await expectText(page.locator('#invite-feedback .crafted-only'), 'Email address looks good.');
  const antiCopy = page.locator('#hero').getByRole('button', { name: 'Copy Anti-Slop prompt', exact: true });
  await antiCopy.click();
  await waitForText(page.locator('#hero [data-copy-label]'), 'Copied');
  if (canReadClipboard) assert.match(await page.evaluate(() => navigator.clipboard.readText()), /Review hero section/);
  const fullCopy = page.getByRole('button', { name: 'Copy full SKILL.md', exact: true });
  await fullCopy.click();
  await waitForText(page.locator('#lab-controls .copy-button').last().locator('[data-copy-label]'), 'Copied');

  await open(page, '/skills/');
  await page.getByRole('button', { name: 'Motion & Polish', exact: true }).click();
  assert.equal(await page.locator('.skill-card:visible').count(), 2);
  await page.getByRole('searchbox', { name: 'Search skills' }).fill('better motion');
  assert.equal(await page.locator('.skill-card:visible').count(), 1);
  await expectText(page.locator('.skill-card:visible h2'), 'Better Motion');
  const skillCopy = page.locator('.skill-card:visible').getByRole('button', { name: 'Copy install command', exact: true });
  await skillCopy.click();
  await waitForText(page.locator('.skill-card:visible [data-copy-label]'), 'Copied');
  if (canReadClipboard) assert.match(await page.evaluate(() => navigator.clipboard.readText()), /jakubkrehel\/skills/);
  await page.getByRole('searchbox', { name: 'Search skills' }).fill('missing skill test');
  await page.getByText('No skills match.', { exact: false }).waitFor();

  await open(page, '/motion-lab/');
  const registryCopy = page.locator('#press').getByRole('button', { name: 'Copy shadcn CLI', exact: true });
  await registryCopy.click();
  await waitForText(page.locator('#press .lab-quick .copy-button').last().locator('[data-copy-label]'), 'Copied');
  if (canReadClipboard) assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'npx shadcn@latest add https://uidesignmd.com/r/press.json');
}

try {
  await mkdir(screenshotDirectory, { recursive: true });
  preview = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--host', host, '--port', String(port), '--ignore-lock'], { stdio: 'pipe' });
  exitPreview = once(preview, 'exit');
  let previewLog = '';
  preview.stdout.on('data', (data) => { previewLog += data.toString(); });
  preview.stderr.on('data', (data) => { previewLog += data.toString(); });
  for (let attempt = 0; !previewLog.includes(base); attempt++) {
    if (attempt >= 80 || preview.exitCode !== null) throw new Error('Preview failed to start. ' + previewLog);
    await wait(100);
  }
  const listening = await fetch(base);
  assert.ok(listening.ok);
  browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const desktopPage = await desktop.newPage();
  await setup(desktopPage);
  for (const [route, name] of screenshots) await take(desktopPage, route, name, 'desktop');
  await interactive(desktopPage);
  await testAgentPages(desktopPage, true);
  await desktopPage.setViewportSize({ width: 1280, height: 900 });
  await open(desktopPage, '/');
  const navTop = await desktopPage.getByRole('navigation', { name: 'Primary' }).getByRole('link').evaluateAll((links) => links.map((link) => Math.round(link.getBoundingClientRect().top)));
  assert.equal(new Set(navTop).size, 1, '1280px desktop navigation occupies one row');
  await desktop.close();

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mobilePage = await mobile.newPage();
  await setup(mobilePage);
  for (const [route, name] of screenshots) await take(mobilePage, route, ['home', 'pro', 'mcp', 'anti-slop'].includes(name) ? name : undefined, 'mobile');
  await testAgentPages(mobilePage, false);
  for (const route of extraRoutes) await open(mobilePage, route);
  await open(mobilePage, '/vfx-controls/');
  await mobilePage.getByRole('button', { name: 'Bookmark', exact: true }).tap();
  await expectText(mobilePage.locator('#spark-status'), 'Added to bookmarks');
  for (const guide of techniques) await open(mobilePage, `/guides/${guide.id}/`);
  await mobilePage.setViewportSize({ width: 320, height: 740 });
  for (const [route] of screenshots) await open(mobilePage, route);
  await mobile.close();
  assert.deepEqual([...problems], []);
  console.log('Passed desktop and mobile interaction, layout, console, and request checks.');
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
