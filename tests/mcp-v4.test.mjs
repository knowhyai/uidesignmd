import { readFile } from 'node:fs/promises';
import { transformWithOxc } from 'vite';
import { expect, test, vi } from 'vitest';
import { onRequest } from '../functions/api/mcp.ts';
import { auditRuleCount, auditUiCode } from '../src/lib/ui-code-auditor.ts';
import { designMoves, designStacks, designTargets, pageTypes, steerDesignMove, stressTestUiChecklist } from '../src/lib/design-direction.ts';
import { extractDesignTokens } from '../src/lib/design-token-extractor.ts';
import { getMotionRecipe, motionPatterns, motionStacks } from '../src/lib/motion-recipes.ts';
import { examples, protocolVersion } from '../src/lib/mcp-tools.ts';

const origin = 'https://uidesignmd.com';
const assetFetch = vi.fn(async (request) => {
  const url = new URL(request.url);
  expect(url.origin).toBe(origin);
  return new Response(await readFile(new URL('../dist' + url.pathname, import.meta.url)));
});
async function rpc(method, params, id = 1, assets = { ASSETS: { fetch: assetFetch } }) {
  const response = await onRequest({
    request: new Request(origin + '/api/mcp', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': protocolVersion },
      body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
    }),
    env: assets,
  });
  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toContain('application/json');
  const body = await response.json();
  expect(body).toMatchObject({ jsonrpc: '2.0', id });
  return body;
}
async function call(name, args, assets) {
  const envelope = await rpc('tools/call', { name, arguments: args }, 2, assets);
  expect(envelope.error, name).toBeUndefined();
  expect(envelope.result.isError, name).toBeUndefined();
  expect(envelope.result.content).toHaveLength(1);
  expect(envelope.result.content[0].type).toBe('text');
  return JSON.parse(envelope.result.content[0].text);
}

test('negotiates v5 and calls all 32 published tools through the actual Pages handler', async () => {
  const initialized = await rpc('initialize', { protocolVersion, capabilities: {}, clientInfo: { name: 'Local MCP integration', version: '1.0.0' } });
  expect(initialized.result.serverInfo).toEqual({ name: 'uidesignmd', version: '5.0.0' });
  const { result: { tools } } = await rpc('tools/list');
  expect(tools).toHaveLength(32);
  expect(new Set(tools.map(({ name }) => name))).toEqual(new Set(Object.keys(examples)));
  for (const { name, annotations } of tools) {
    expect(annotations).toEqual({ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
    expect(await call(name, examples[name]), name).toBeTypeOf('object');
  }
  expect((await rpc('resources/list')).result.resources).toHaveLength(109);
  expect((await rpc('prompts/list')).result.prompts).toHaveLength(7);
});

test('new standalone tools do not need any asset or network binding and are deterministic', async () => {
  const names = ['audit_ui_code', 'steer_design_move', 'stress_test_ui_checklist', 'extract_design_tokens', 'get_motion_recipe'];
  for (const name of names) expect(await call(name, examples[name], {})).toEqual(await call(name, examples[name], {}));
});

test.each([
  ['steer_design_move', { move: 'arbitrary' }],
  ['stress_test_ui_checklist', { pageType: 'docs', breakpoints: ['25vw'] }],
  ['stress_test_ui_checklist', { pageType: 'docs', breakpoints: [] }],
  ['extract_design_tokens', { css: 'x'.repeat(25001) }],
  ['extract_design_tokens', { css: ':root {}', referenceTokens: { colors: [5] } }],
  ['extract_design_tokens', { css: ':root {}', referenceTokens: { typo: [] } }],
  ['extract_design_tokens', { css: ':root {}', referenceTokens: null }],
  ['get_motion_recipe', { pattern: 'drawer-slide', stack: 'javascript' }],
  ['audit_ui_code', { code: '<button>Save</button>', strict: 'true' }],
  ['audit_ui_code', { code: 'p{}', locale: 'unknown' }],
  ['compose_ui_blueprint', { goal: 'Docs', antiTemplate: 'false' }],
])('rejects invalid %s arguments through JSON-RPC', async (name, args) => {
  const envelope = await rpc('tools/call', { name, arguments: args });
  expect(envelope.error.code).toBe(-32602);
});

test('audits concrete P0 through P3 issues with exact lines and structured results', () => {
  const source = [
    '<h1>Usage</h1>',
    '<h3>Revolutionize invoices</h3>',
    '<div onClick={() => select(1)}>Choose</div>',
    '<input placeholder="Search">',
    '<a href="/docs" target="_blank" tabindex="2">Read docs</a>',
    '<img src="preview.webp">',
    '<iframe src="/report"></iframe>',
    '<video autoplay></video>',
    '<div class="card"><div class="card">Remainder</div></div>',
    '<button class="hover:bg-red-100 size-8">🚀</button>',
    '<table aria-label="Usage metrics"><tr><td>12</td></tr></table>',
    '<style>',
    '@font-face { font-family: Example; src: url(font.woff2); }',
    '@keyframes slide { to { height: 220px; } }',
    'button:hover { transition: all 600ms; }',
    'p { font-size: 12px; line-height: 1.3; font-style: oblique; max-width: 92ch }',
    '.caption { text-transform: uppercase; letter-spacing: .13em; font-size: 11px }',
    '.glow { background: linear-gradient(violet, blue); filter: blur(44px); box-shadow: 0 0 32px cyan; }',
    'h1 { font-weight: 900; background: linear-gradient(red, orange); background-clip: text; color: transparent; }',
    '</style>',
  ].join('\r\n');
  const audit = auditUiCode(source, 'html', { locale: 'cjk' });
  expect(auditRuleCount).toBeGreaterThanOrEqual(50);
  for (const entry of [
    ['skipped-heading', 2, 'P1'], ['placeholder-copy', 2, 'P2'], ['clickable-static', 3, 'P0'],
    ['unlabeled-field', 4, 'P0'], ['blank-no-noopener', 5, 'P1'], ['positive-tabindex', 5, 'P1'],
    ['missing-alt', 6, 'P0'], ['image-dimensions', 6, 'P1'], ['iframe-dimensions', 7, 'P1'],
    ['autoplay-media', 8, 'P1'], ['video-dimensions', 8, 'P1'], ['nested-card', 9, 'P2'],
    ['small-touch-target', 10, 'P2'], ['missing-press-state', 10, 'P3'], ['metric-tabular', 11, 'P3'],
    ['font-display', 13, 'P1'], ['layout-keyframe', 14, 'P1'], ['transition-all', 15, 'P1'],
    ['slow-interaction', 15, 'P2'], ['tiny-body', 16, 'P2'], ['tight-cjk-leading', 16, 'P2'],
    ['wide-prose', 16, 'P2'], ['micro-label', 17, 'P3'], ['generic-gradient', 18, 'P2'],
    ['blurred-glow', 18, 'P2'], ['neon-shadow', 18, 'P2'], ['gradient-text', 19, 'P2'],
  ]) {
    const [ruleId, line, priority] = entry;
    expect(audit.issues, ruleId).toContainEqual(expect.objectContaining({ ruleId, line, priority, message: expect.any(String), category: expect.any(String), fix: expect.any(String) }));
  }
  expect(audit.score).toBeLessThan(50);
  expect(audit.grade).toBe('F');
  expect(Object.values(audit.categories).reduce((sum, value) => sum + value, 0)).toBe(audit.summary.total);
  expect(audit.summary.total).toBe(audit.issues.length);
  expect(['p0', 'p1', 'p2', 'p3'].every((priority) => audit.summary[priority] > 0)).toBe(true);
  expect(audit.passedChecks).not.toContain('unlabeled-field');
  expect(audit.issues.every(({ fix }) => !fix.includes('\n'))).toBe(true);
});

test('scores a clean CJK component 100 and recognizes declared focus, sizing, and reduced motion', () => {
  const source = [
    '<section lang="ja"><h1>リリース情報</h1><h2>検索</h2>',
    '<label for="search">検索語</label><input id="search" dir="auto" class="search">',
    '<button class="action">保存</button>',
    '<a href="/docs" target="_blank" rel="noreferrer">資料</a>',
    '<img class="preview" src="/report.png" alt="進捗のグラフ">',
    '<iframe src="/demo" title="デモ" width="640" height="360"></iframe>',
    '<p>日本語の本文です。</p></section>',
    '<style>',
    '@font-face { font-family: Example; src: url(a.woff2); font-display: optional; }',
    '.preview { aspect-ratio: 16 / 9; width: 100%; }',
    '.search, .action { min-height: 44px; min-width: 44px; }',
    '.search:focus-visible, .action:focus-visible, a:focus-visible { outline: 2px solid #072a23; }',
    '.action { transition: transform 160ms ease-out; }',
    '.action:hover { transform: translateY(-1px); }',
    '.action:active { transform: translateY(1px); }',
    'p { font-size: 16px; line-height: 1.7; max-width: 35ic; }',
    '@media (prefers-reduced-motion: reduce) { .action { transition: none; transform: none; } }',
    '</style>',
  ].join('\n');
  expect(auditUiCode(source, 'html', { locale: 'cjk', strict: true })).toMatchObject({
    score: 100, grade: 'A', summary: { p0: 0, p1: 0, p2: 0, p3: 0, total: 0 }, issues: [], findings: [],
  });
});

test.each([
  ['viewport-zoom-disabled', '<meta name="viewport" content="width=device-width, maximum-scale=1">'],
  ['focus-suppressed', '<style>button { outline: 0 }</style><button>Send</button>'],
  ['duplicate-id', '<p id="same">One</p>\n<p id="same">Two</p>'],
  ['hidden-focusable', '<button aria-hidden="true">Send</button>'],
  ['disabled-pointer-only', '<button aria-disabled="true" onClick={save}>Send</button>', { strict: true }],
  ['positive-role-button', '<div role="button">Send</div>'],
  ['iframe-title', '<iframe src="/embed" width="50" height="50"></iframe>'],
  ['async-slot', '<div class="skeleton"></div>'],
  ['layout-transition', 'button { transition: opacity 200ms, margin-left 100ms }'],
  ['ease-in-enter', '.toast { animation: toast-enter 150ms ease-in; }'],
  ['repeated-icon-tile', '<article class="card"><h2><span class="icon rounded bg-red">A</span></h2></article><article class="card"><h2><span class="icon rounded bg-red">B</span></h2></article><article class="card"><h2><span class="icon rounded bg-red">C</span></h2></article>'],
  ['generic-accent', ':root { --accent: #6366f1 }'],
  ['heavy-display', 'h1 { font-weight: 900 }'],
  ['cjk-oblique', '<p><em>本文の強調</em></p>', { locale: 'cjk' }],
  ['missing-dir-auto', '<label>اسم <input></label>', { locale: 'rtl' }],
  ['physical-direction', '.article { margin-left: 1rem; padding-right: 2rem }', { locale: 'rtl' }],
  ['select-text-disabled', 'p { user-select: none }'],
  ['invalid-inputmode', '<label>Account <input inputmode="number"></label>'],
  ['hover-only-disclosure', '.help:hover .tooltip { display: block }'],
  ['clipped-overflow', 'article { height: 100px; overflow: hidden }'],
  ['fixed-mobile-columns', '@media (max-width: 400px) { .grid { grid-template-columns: 160px 160px 160px } }'],
  ['nowrap-prose', 'p { white-space: nowrap }'],
  ['no-scrollbar-affordance', '.scroll { overflow: auto; scrollbar-width: none }'],
  ['body-text-zoom', ':root { text-size-adjust: none }'],
])('runs the %s rule with positive evidence', (rule, source, options) => {
  expect(auditUiCode(source, 'auto', options).issues.map(({ ruleId }) => ruleId)).toContain(rule);
});

test('keeps native focus, zoom, authored language and asset placeholders intact', () => {
  const css = 'button { outline: none; }\nbutton:focus-visible { outline: 2px solid #555; }';
  const html = '<style>' + css + '</style><meta name="viewport" content="width=device-width, maximum-scale=1.5">' +
    '<label>رقم الطلب<input dir="auto"></label><button>Save draft</button>' +
    '<a href="/docs" target="_blank" rel="noopener">Docs</a><video autoplay muted width="800" height="450"></video>' +
    '<div class="skeleton motion-safe:animate-pulse min-h-24" aria-busy="true"></div>';
  expect(auditUiCode(html, 'html', { locale: 'rtl' }).issues).toEqual([]);
});

test('tailors every design move to target and stack, with numeric changes and acceptance checks', () => {
  for (const move of designMoves) {
    for (const target of designTargets) {
      for (const stack of designStacks) {
        const playbook = steerDesignMove({ move, target, stack });
        expect(playbook).toMatchObject({ move, target, stack });
        expect(playbook.doList.length).toBeGreaterThanOrEqual(4);
        expect(playbook.doList.length).toBeLessThanOrEqual(6);
        expect(playbook.dontList.length).toBeGreaterThanOrEqual(3);
        expect(playbook.doList.filter((change) => /\d/.test(change)).length).toBeGreaterThanOrEqual(3);
        expect(playbook.cssDiffExample.before).not.toBe(playbook.cssDiffExample.after);
        expect(playbook.verificationChecks).toHaveLength(2);
        if (stack === 'react-tailwind') expect(playbook.cssDiffExample.after).toContain('className=');
      }
    }
  }
  expect(steerDesignMove({ move: 'typeset', target: 'hero' }).cssDiffExample.after).toContain('12ch');
  expect(steerDesignMove({ move: 'typeset', target: 'table' }).cssDiffExample.after).toContain('22ch');
  expect(steerDesignMove({ move: 'animate' }).cssDiffExample.after).toContain('prefers-reduced-motion: reduce');
});

test('builds a named failure matrix for every page type and breakpoint', () => {
  for (const pageType of pageTypes) {
    const testPlan = stressTestUiChecklist({ pageType, breakpoints: ['375px', '1024px'] });
    expect(testPlan.matrix.map(({ id }) => id)).toEqual(['long-string', 'empty', 'overflow', 'failed-image', 'network', 'zoom', 'keyboard', 'repeat-action', 'bidi']);
    for (const row of testPlan.matrix) {
      expect(row.breakpoints).toEqual(['375px', '1024px']);
      expect(row.defensiveCss).toMatch(/\{.+\}/);
      expect(row.testCase.length).toBeGreaterThan(30);
      expect(row.failureMode.length).toBeGreaterThan(30);
    }
  }
  expect(stressTestUiChecklist({ pageType: 'checkout' }).matrix[7].testCase).toContain('place-order');
  expect(stressTestUiChecklist({ pageType: 'docs' }).breakpoints).toEqual(['320px', '390px', '768px', '1440px']);
});

test('inventories CSS tokens, resolves custom-property roles, and audits normalized drift with exact suggestions', () => {
  const css = [
    '/* ignored: #f0f */',
    '@theme { --color-brand: hsl(0 100% 50%); --radius-control: 6px; --spacing-2: .5rem; --font-ui: "Inter", sans-serif; }',
    ':root { --accent: var(--color-brand); --round: 7px; --round-alias: var(--round); --text-sm: 13px; --z-layer: 20; }',
    '.card { color: rgb(255 0 0); background: #0055cc; border-radius: var(--round-alias); font-family: var(--font-ui);',
    '  padding: .5rem 1rem; box-shadow: 0 2px 12px rgba(0, 0, 0, .25); z-index: 20; }',
    '.late { font: 600 14px/1.5 "Wrong Family", serif; background-image: url("photo-#f4f.png"); }',
  ].join('\n');
  const result = extractDesignTokens({ css, brandName: 'North Point', referenceTokens: { colors: ['#ff0000', '#0050c0', '#00000040'], fonts: ['Inter', 'Wrong Face'], radii: ['6px', '10px'] } });
  expect(result.tokens.colors).toContainEqual({ value: 'hsl(0 100% 50%)', count: 2, variables: ['--color-brand'] });
  expect(result.tokens.colors).toHaveLength(3);
  expect(result.tokens.fontFamilies.map(({ value }) => value)).toEqual(expect.arrayContaining(['Inter', 'Wrong Family', 'sans-serif', 'serif']));
  expect(result.tokens.fontSizes.map(({ value }) => value)).toEqual(expect.arrayContaining(['13px', '14px']));
  expect(result.tokens.radii).toContainEqual({ value: '7px', count: 1, variables: ['--round'] });
  expect(result.tokens.spacing).toContainEqual({ value: '.5rem', count: 2, variables: ['--spacing-2'] });
  expect(result.tokens.shadows).toHaveLength(1);
  expect(result.tokens.zIndex).toContainEqual({ value: '20', count: 2, variables: ['--z-layer'] });
  expect(result.variableReferences['--accent']).toEqual(['--color-brand']);
  expect(result.driftReport).toMatchObject({
    total: 3,
    colors: [{ value: '#0055cc', line: 4, nearestApprovedToken: '#0050c0' }],
    radii: [{ value: '7px', line: 3, nearestApprovedToken: '6px' }],
    fonts: [{ value: 'Wrong Family', line: 6, nearestApprovedToken: 'Wrong Face' }],
  });
  expect(result.designMd).toMatch(/^# North Point\n/);
  expect(result.designMd).toContain('## Custom properties');
  expect(extractDesignTokens({ css }).driftReport).toBeUndefined();
});

test('returns precise compositor recipes for every stack and compiles every React example', async () => {
  for (const pattern of motionPatterns) {
    for (const stack of motionStacks) {
      const recipe = getMotionRecipe({ pattern, stack });
      expect(recipe.easing).toMatch(/^cubic-bezier\(/);
      expect(recipe.durationMs).toBeGreaterThan(0);
      expect(recipe.properties.every((prop) => ['transform', 'opacity', 'clip-path'].includes(prop))).toBe(true);
      expect(recipe.craftNotes.length).toBeGreaterThanOrEqual(2);
      if (stack === 'css') expect(recipe.code.css).toContain('@media (prefers-reduced-motion: reduce)');
      if (stack === 'tailwind') expect(recipe.code.html).toContain('motion-safe:');
      if (stack === 'framer-motion') {
        expect(recipe.code.jsx).toContain('useReducedMotion()');
        expect((await transformWithOxc(recipe.code.jsx, pattern + '.jsx')).code).toContain('MotionRecipe');
      }
    }
  }
  expect(getMotionRecipe({ pattern: 'stagger-list' })).toMatchObject({ staggerMs: 28, maxStaggerDelayMs: 140 });
  expect(getMotionRecipe({ pattern: 'skeleton-shimmer' })).toMatchObject({ iterations: 3, durationMs: 900 });
  expect(getMotionRecipe({ pattern: 'scroll-reveal' }).code.js).toContain('IntersectionObserver');
});

test('adds localized typography to blueprints and honors anti-template opt-out', async () => {
  for (const [locale, dir, family] of [['zh', 'ltr', 'Noto Sans SC'], ['ja', 'ltr', 'Noto Sans JP'], ['ar', 'rtl', 'Noto Sans Arabic']]) {
    const result = await call('compose_ui_blueprint', { goal: 'A dashboard for subscription revenue', locale });
    expect(result.artDirection.product).toBe('A dashboard for subscription revenue');
    expect(Object.keys(result.artDirection)).toHaveLength(5);
    expect(result.artDirection.character).not.toMatch(/\b(clean|modern|sleek|minimal|premium)\b/i);
    expect(result.antiTemplateBans[0]).toMatch(/KPI/);
    expect(result.redlineOrder).toEqual(['Spacing', 'Color', 'Icons', 'Copy', 'Type', 'Layout', 'Details', 'Visuals', 'Motion']);
    expect(result.localeTypography).toMatchObject({ dir, fontStack: expect.stringContaining(family), logicalCss: expect.stringContaining('padding-inline') });
    expect(result.localeTypography.lineHeight).toBeGreaterThanOrEqual(1.6);
  }
  const en = await call('compose_ui_blueprint', { goal: 'Developer docs', antiTemplate: false });
  expect(en.antiTemplateBans).toEqual([]);
  expect(en.localeTypography).toBeUndefined();
});
