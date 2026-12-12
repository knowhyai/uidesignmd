import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import Ajv from 'ajv';
import { expect, test, vi } from 'vitest';
import { parseFragment } from 'parse5';
import { onRequest } from '../functions/api/mcp.ts';
import { examples, protocolVersion, serverInfo } from '../src/lib/mcp-tools.ts';
import legacy from './fixtures/mcp-v4-compat.json';
import pr8 from './fixtures/mcp-pr8-compat.json';

const origin = 'https://uidesignmd.com';
const assetFetch = vi.fn(async (request) => {
  const url = new URL(request.url);
  expect(url.origin).toBe(origin);
  return new Response(await readFile(new URL('../dist' + url.pathname, import.meta.url)));
});
async function rpc(method, params, env = { ASSETS: { fetch: assetFetch } }) {
  const response = await onRequest({
    request: new Request(origin + '/api/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': protocolVersion },
      body: JSON.stringify({ jsonrpc: '2.0', id: 'v5', method, params }),
    }),
    env,
  });
  expect(response.status).toBe(200);
  const payload = await response.json();
  expect(payload).toMatchObject({ jsonrpc: '2.0', id: 'v5' });
  return payload;
}
const toolCall = (name, args, env) => rpc('tools/call', { name, arguments: args }, env);
async function result(name, args, env) {
  const { error, result } = await toolCall(name, args, env);
  expect(error, name).toBeUndefined();
  expect(result.isError, name).toBeUndefined();
  expect(result.content).toHaveLength(1);
  return JSON.parse(result.content[0].text);
}
const brief = (args) => result('clarify_design_brief', args, {});
const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

const surfaces = {
  'saas-landing': ['design_saas_landing', 'conversion', ['demo', 'pricing'], /1440px/, /verifiable|verified/i],
  'tool-workbench': ['design_tool_workbench', 'inputMode', ['text', 'file'], /390px/, /three seconds/i],
  'dashboard-console': ['design_dashboard_console', 'density', ['dense', 'comfortable'], /224px/, /tabular-nums/i],
  'editorial-docs': ['design_editorial_docs', 'format', ['guide', 'article'], /68ch|1200px/, /62–72ch/],
  'directory-catalog': ['design_directory_catalog', 'view', ['grid', 'list'], /216px/, /2 visible tags/],
  'commerce-checkout': ['design_commerce_checkout', 'stage', ['checkout', 'pricing'], /1080px|1160px/, /refund/i],
  'responsive-mobile-ipad': ['design_responsive_mobile_ipad', 'tabletLayout', ['master-detail', 'content-rail'], /390×844px.*768×1024px.*1024×768px/, /≤56px/],
  'browser-extension-ui': ['design_browser_extension_ui', 'mode', ['popup', 'side-panel', 'options', 'content-overlay'], /(?:360–420px|320–400px|720px|320px)/, /permission/i],
  'desktop-app-ui': ['design_desktop_app_ui', 'panes', ['three', 'two'], /1440×900px|1280×800px/, /72px clearance/],
  'slide-deck-ppt': ['design_slide_deck_ppt', 'aspectRatio', ['16:9', '4:3'], /1600×900px|1200×900px/, /64px/],
  'social-graphic-card': ['design_social_graphic_card', 'preset', ['xiaohongshu', 'wechat', 'x-linkedin-og', 'instagram-square', 'instagram-portrait'], /1080×1440|900×383|1200×630|1080×1080|1080×1350/, /crop/i],
};
const crafts = {
  'frosted-glass': ['material', /backdrop-filter.*blur|backdrop-filter: var/, /4\.5:1/],
  'paper-grain': ['material', /feTurbulence/, /contrast/],
  'hairline-specular-border': ['material', /1px solid/, /focus/],
  'darkroom-elevation': ['color', /craft-dark-base/, /luminance/],
  'tactile-clay-press': ['motion', /prefers-reduced-motion/, /hit box/],
  'controlled-spotlight': ['material', /radial-gradient/, /one stationary/i],
  'color-60-30-10': ['color', /craft-accent/, /4\.5:1/],
  'bento-grid': ['layout', /grid-column: span 2/, /reading and keyboard order/],
  'cjk-latin-rhythm': ['typography', /tabular-nums/, /punctuation/],
  'editorial-measure': ['typography', /max-inline-size/, /62–72ch/],
  'origin-popover-motion': ['motion', /prefers-reduced-motion/, /Emil Kowalski/],
  'zero-cls-states': ['states', /min-block-size/, /aria-busy/],
};

test.each([['v4', legacy], ['PR #8', pr8]])('preserves %s contracts apart from additive audit fields', async (_, fixtures) => {
  const { result: { tools } } = await rpc('tools/list');
  expect(tools).toHaveLength(32);
  for (const [index, fixture] of fixtures.entries()) {
    const tool = tools[index];
    expect(tool.name).toBe(fixture.name);
    const { result } = await toolCall(fixture.name, fixture.arguments);
    if (tool.name === 'audit_ui_code') {
      expect(tool.inputSchema.properties.locale.enum.pop()).toBe('zh');
      const audit = JSON.parse(result.content[0].text);
      for (const finding of [...audit.issues, ...audit.findings]) {
        expect(finding.startOffset).toBeTypeOf('number');
        delete finding.startOffset;
      }
      result.content[0].text = JSON.stringify(audit, null, 2);
    }
    expect(hash(tool), fixture.name).toBe(fixture.toolHash);
    expect(hash(result), fixture.name).toBe(fixture.resultHash);
  }
});

test('all 32 schemas accept their examples and declare read-only annotations', async () => {
  const { result: { tools } } = await rpc('tools/list');
  const ajv = new Ajv({ strict: true });
  for (const { name, inputSchema, annotations } of tools) {
    const validate = ajv.compile(inputSchema);
    expect(validate(examples[name]), JSON.stringify(validate.errors)).toBe(true);
    expect(annotations).toEqual({ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
  }
});

test('asks four answerable questions on vague briefs and routes immediately with the returned defaults', async () => {
  for (const text of ['Build me a nice website', 'Make a Chrome extension UI']) {
    const response = await brief({ rawBrief: text });
    expect(response.stage).toBe('questions');
    expect(response.questions.map(({ key }) => key)).toEqual(['surface', 'vibe', 'primaryGoal', 'devicePriority']);
    for (const { key, question, options, recommendedDefault } of response.questions) {
      expect(question).toMatch(/\?$/);
      expect(options.length).toBeGreaterThan(2);
      expect(options.map(({ value }) => value)).toContain(recommendedDefault);
      expect(response.defaults[key]).toBe(recommendedDefault);
    }
    const defaultPlan = await brief(response.useDefaults.arguments);
    expect(defaultPlan.stage).toBe('routing-plan');
    expect(defaultPlan.resolved).toEqual(response.defaults);
    expect(await brief(response.answerCall.arguments)).toEqual(defaultPlan);
    const vertical = await result(defaultPlan.nextCall.name, defaultPlan.nextCall.arguments);
    expect(vertical.surface).toBe(response.defaults.surface);
  }
  expect((await brief({ rawBrief: 'use defaults' })).stage).toBe('routing-plan');
});

test.each([
  ['Build a dark Chrome extension side panel to capture the current tab', 'browser-extension-ui', { mode: 'side-panel' }, 'darkroom-elevation'],
  ['Create an editorial docs site to teach API developers', 'editorial-docs', { format: 'guide' }, 'editorial-measure'],
  ['为小红书设计竖屏图卡，分享使用技巧', 'social-graphic-card', { preset: 'xiaohongshu' }, 'cjk-latin-rhythm'],
  ['Build a 4:3 slide deck with a timeline', 'slide-deck-ppt', { aspectRatio: '4:3', slideType: 'timeline' }, 'editorial-measure'],
  ['Create a dashboard to monitor this month’s incidents', 'dashboard-console', { density: 'dense' }, 'zero-cls-states'],
])('routes a specific brief directly: %s', async (rawBrief, surface, options, craft) => {
  const plan = await brief({ rawBrief });
  expect(plan.stage).toBe('routing-plan');
  expect(plan.resolved.surface).toBe(surface);
  expect(plan.nextCall.name).toBe(surfaces[surface][0]);
  expect(plan.nextCall.arguments).toMatchObject({ goal: rawBrief, ...options });
  expect(plan.techniques.length).toBeGreaterThanOrEqual(2);
  expect(plan.techniques.length).toBeLessThanOrEqual(3);
  expect(new Set(plan.techniques).size).toBe(plan.techniques.length);
  expect(plan.techniques).toContain(craft);
  const next = await result(plan.nextCall.name, plan.nextCall.arguments);
  expect(next.designSystem).toMatchObject(plan.designSystem);
  expect(next.composition.techniques.map(({ slug }) => slug)).toEqual(plan.techniques);
});

test('answers override guesses and Chinese questions, Japanese HTML and Arabic RTL work', async () => {
  const questions = await brief({ rawBrief: '做个好看的网站', locale: 'zh' });
  expect(questions.questions[0].question).toContain('界面');
  const plan = await brief({
    rawBrief: 'SaaS landing page for a trial', locale: 'ja',
    answers: { surface: 'desktop-app-ui', primaryGoal: 'complete-a-task', vibe: 'glass', devicePriority: 'desktop-first' },
  });
  expect(plan.nextCall.name).toBe('design_desktop_app_ui');
  expect(plan.techniques).toContain('frosted-glass');
  const next = await result(plan.nextCall.name, plan.nextCall.arguments);
  expect(next.starter.html).toMatch(/lang="ja" dir="ltr".*|ナビゲーション/);
  expect(next.starter.html).toContain('ナビゲーション');
  const rtl = await result('design_commerce_checkout', { goal: 'صفحة شراء', locale: 'ar' });
  expect(rtl.starter.html).toContain('lang="ar" dir="rtl"');
  expect(rtl.starter.html).toContain('البريد الإلكتروني');
  expect(rtl.architecture.typography).toMatchObject({ direction: 'rtl', lineHeight: '1.75' });
});

test.each(Object.entries(surfaces))('validates every %s variant and composes custom craft tokens', async (id, [name, option, variants, dimension, detail]) => {
  const goal = 'Evaluate <script>alert(1)</script> & preview';
  for (const variant of variants) {
    const response = await result(name, { goal, [option]: variant, designSystem: 'vercel', techniques: ['frosted-glass', 'origin-popover-motion', 'frosted-glass'] });
    expect(response.surface).toBe(id);
    expect(response.options[option]).toBe(variant);
    expect(response.designSystem).toMatchObject({ slug: 'vercel', uri: 'designmd://systems/vercel', license: 'MIT' });
    expect(response.architecture.canvas).toMatch(dimension);
    expect(JSON.stringify(response.architecture)).toMatch(detail);
    for (const key of ['safeZones', 'spacing', 'componentHierarchy', 'antiSlop']) expect(response.architecture[key].length).toBeGreaterThan(0);
    expect(response.composition.techniques.map(({ slug }) => slug)).toEqual(['frosted-glass', 'origin-popover-motion']);
    expect(response.tokens['--craft-glass-filter']).toBe('blur(12px) saturate(125%)');
    expect(response.starter.css).toMatch(/--craft-glass-filter: blur\(12px\) saturate\(125%\)/);
    expect(response.starter.html).toContain('craft-glass');
    expect(response.starter.html).toContain('&lt;script&gt;');
    expect(response.starter.html).not.toMatch(/<script|\{\{\w+\}\}/);
    expect(parseFragment(response.starter.html).childNodes[0].tagName).toBe('main');
  }
  const plain = await result(name, { goal: 'Example without crafts', techniques: [] });
  expect(plain.composition.techniques).toEqual([]);
  expect(plain.tokens).not.toHaveProperty('--craft-glass-filter');
});

test('extension mode sizing, isolation, and slide archetypes follow the published input', async () => {
  const popup = await result('design_browser_extension_ui', { goal: 'Capture selection', mode: 'popup' });
  expect(popup.starter.css).toContain('max-block-size: 560px');
  const overlay = await result('design_browser_extension_ui', { goal: 'Show annotation', mode: 'content-overlay' });
  expect(overlay.starter.javascript).toContain('attachShadow');
  expect(overlay.starter.javascript).toContain("event.key === 'Escape'");
  expect(overlay.starter.css).toContain(':host { all: initial');
  const desktop = await result('design_desktop_app_ui', { goal: 'Edit notes' });
  expect(desktop.starter.javascript).toContain('event.metaKey');
  expect(desktop.starter.css).toContain('padding-inline-start: 72px');
  for (const [slideType, expected] of Object.entries({
    cover: '<footer>', agenda: '<ol>', 'data-chart': '<figure', 'two-column-compare': 'class="columns"',
    timeline: 'class="timeline"', 'quote-takeaway': '<blockquote>',
  })) {
    const slide = await result('design_slide_deck_ppt', { goal: 'Report results', aspectRatio: '4:3', slideType });
    expect(slide.options).toEqual({ aspectRatio: '4:3', slideType });
    expect(slide.starter.html).toContain(expected);
    expect(slide.starter.css).toContain('aspect-ratio: 1200 / 900');
  }
});

test.each(Object.entries(crafts))('serves %s by slug, category, and resource URI', async (slug, [category, css, guardrail]) => {
  const craft = await result('get_design_technique', { slug }, {});
  expect(craft).toMatchObject({ slug, category, uri: 'designmd://techniques/' + slug });
  expect(Object.keys(craft.tokens).length).toBeGreaterThan(0);
  expect(craft.css).toMatch(css);
  expect(craft.guardrails.join(' ')).toMatch(guardrail);
  const listed = await result('get_design_technique', { category }, {});
  expect(listed.techniques.map((item) => item.slug)).toContain(slug);
  expect(listed.techniques.every((item) => item.category === category)).toBe(true);
  const { result: { contents } } = await rpc('resources/read', { uri: craft.uri }, {});
  expect(contents).toHaveLength(1);
  expect(contents[0].mimeType).toBe('application/json');
  expect(JSON.parse(contents[0].text)).toEqual(craft);
});

test('resources enumerate all 11 surface specs and 12 crafts with unique URIs', async () => {
  const { result: { resources } } = await rpc('resources/list');
  const uris = resources.map(({ uri }) => uri);
  const surfaceUris = Object.keys(surfaces).map((id) => 'designmd://surfaces/' + id);
  const craftUris = Object.keys(crafts).map((slug) => 'designmd://techniques/' + slug);
  expect(uris.slice(86)).toEqual([...craftUris, ...surfaceUris]);
  expect(new Set(uris).size).toBe(109);
  expect((await result('get_design_technique', {}, {})).techniques.map(({ slug }) => slug)).toEqual(Object.keys(crafts));
  for (const [surface, [tool, option, variants]] of Object.entries(surfaces)) {
    const uri = 'designmd://surfaces/' + surface;
    const { result: { contents } } = await rpc('resources/read', { uri }, {});
    const spec = JSON.parse(contents[0].text);
    expect(spec).toMatchObject({ surface, tool, option });
    expect(Object.keys(spec.variants)).toEqual(variants);
  }
});

test('invalid discovery, surface, craft, and resource arguments return protocol errors', async () => {
  for (const [name, args] of [
    ['clarify_design_brief', { rawBrief: ' ' }],
    ['clarify_design_brief', { rawBrief: 'Plan a site', answers: { unknown: 'ok' } }],
    ['clarify_design_brief', { rawBrief: 'Plan a site', answers: { surface: 'unknown' } }],
    ['design_browser_extension_ui', { goal: 'Build', mode: 'toolbar' }],
    ['design_social_graphic_card', { goal: 'Build', techniques: ['unknown'] }],
    ['design_slide_deck_ppt', { goal: 'Build', locale: 'de' }],
    ['get_design_technique', { slug: 'unknown' }],
  ]) expect((await toolCall(name, args, {})).error).toMatchObject({ code: -32602 });
  expect((await toolCall('get_design_technique', { slug: 'bento-grid', category: 'motion' }, {})).result.isError).toBe(true);
  expect((await toolCall('design_saas_landing', { goal: 'Build', designSystem: 'unknown' })).result.isError).toBe(true);
  for (const uri of ['designmd://techniques/unknown', 'designmd://surfaces/../browser-extension-ui']) {
    expect((await rpc('resources/read', { uri }, {})).error).toMatchObject({ code: -32002 });
  }
});

test.each([
  ['做一个手机端支付页面', 'commerce-checkout', 'buy'],
  ['设计收银台', 'commerce-checkout', 'buy'],
  ['结账页', 'commerce-checkout', 'buy'],
  ['定价页', 'commerce-checkout', 'buy'],
  ['设计一个支付分析仪表盘', 'dashboard-console', 'understand-data'],
  ['支付数据看板', 'dashboard-console', 'understand-data'],
  ['后台面板', 'dashboard-console', 'understand-data'],
  ['Make a landing page for a dashboard to sign up', 'saas-landing', 'convert'],
])('routes deliverable independently of domain and device %s', async (rawBrief, surface, primaryGoal) => {
  const plan = await brief({ rawBrief });
  expect(plan.resolved).toMatchObject({ surface, primaryGoal });
  expect(plan.nextCall.name).toBe(surfaces[surface][0]);
  if (rawBrief.includes('手机')) expect(plan.resolved.devicePriority).toBe('phone-first');
});

test('empty answers, conflicting instructions and Unicode limits', async () => {
  expect((await brief({ rawBrief: '好看点', answers: {} })).questions).toHaveLength(4);
  expect((await brief({ rawBrief: 'dashboard and landing page' })).questions.map(q => q.key)).toEqual(['surface']);
  for (const args of [{ rawBrief: '好看点', answers: { primaryGoal: 'teach' }, useDefaults: true }, { rawBrief: '😀'.repeat(601) }]) {
    expect((await toolCall('clarify_design_brief', args)).error.code).toBe(-32602);
  }
  expect((await brief({ rawBrief: '😀'.repeat(600) })).stage).toBe('questions');
});

test('both reviewers flag incomplete tags and preserve repeated same-line findings', async () => {
  for (const name of ['audit_ui_code', 'review_ux_copy_and_a11y']) {
    for (const code of ['<input placeholder="Email"', '<button><svg', '<div title="x>', '<button>Save']) {
      const report = await result(name, { code });
      expect(report.incomplete).toBe(true);
      expect(report.findings.some(item => item.ruleId === 'incomplete-markup')).toBe(true);
      if (name === 'audit_ui_code') {
        expect(report.grade).not.toBe('A');
        expect(report.score).toBeLessThan(100);
        expect(report.passedChecks).toEqual([]);
      }
    }
    for (const code of ['<button onClick={() => x > 1}>Save</button>', '<input aria-label="Email" />', 'Save address']) {
      expect((await result(name, { code })).incomplete).toBeFalsy();
    }
    const findings = (await result(name, { code: '<input><input>' })).findings;
    expect(findings.filter(i => i.ruleId === 'unlabeled-field').map(i => i.startOffset)).toEqual([0, 7]);
  }
  for (const labels of [['Click here', 'Submit'], ['提交', '点击这里']]) {
    const code = labels.map(label => '<button>' + label + '</button>').join('');
    const report = await result('review_ux_copy_and_a11y', { code });
    expect(report.findings.filter(i => i.ruleId === 'vague-cta').map(i => i.evidence)).toEqual(labels);
  }
  const code = '<p class="leading-tight">打开</p>';
  expect(await result('audit_ui_code', { code, locale: 'zh' })).toEqual(await result('audit_ui_code', { code, locale: 'cjk' }));
});

test('discovery, bilingual navigation and generated lab counts match tools/list', async () => {
  const read = file => readFile(new URL('../dist/' + file, import.meta.url), 'utf8');
  const { result: { tools } } = await rpc('tools/list');
  const server = JSON.parse(await read('server.json'));
  const llms = await read('llms.txt');
  expect(server.version).toBe(serverInfo.version);
  expect(server.description).toContain(tools.length + ' read-only tools');
  expect(llms).toContain('v' + server.version + ' with ' + tools.length + ' read-only tools');
  const labs = JSON.parse(await read('api/labs.json'));
  for (const [lab, label] of [['motion', 'motion demos'], ['scroll', 'interactive scrollytelling'], ['vfx', 'tactile animation']]) {
    expect(llms).toContain(labs.filter(item => item.lab === lab).length + ' ' + label);
  }
  expect(llms).toContain(labs.length + ' installable interaction snippets');
  for (const prefix of ['', 'zh/']) {
    const html = await read(prefix + 'motion-lab/index.html');
    expect(html).toContain(prefix ? 'MCP 服务器</a>' : 'MCP Server</a>');
    expect(html).not.toContain('v4.0');
    const taste = html.match(/data-lab-group="taste"/g);
    expect(taste).toHaveLength(8);
    expect(llms).toContain(taste.length + ' Taste code-only demos');
  }
});
