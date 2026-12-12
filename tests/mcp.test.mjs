import { readFile } from 'node:fs/promises';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { onRequest } from '../functions/api/mcp.ts';

const endpoint = 'https://uidesignmd.com/api/mcp';
const protocolVersion = '2025-03-26';
const assetFetch = async (request) => {
  const path = new URL(request.url).pathname;
  try {
    return new Response(await readFile(new URL(`../dist${path}`, import.meta.url)));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return new Response(null, { status: 404 });
  }
};

function handle(init, env = { ASSETS: { fetch: assetFetch } }, url = endpoint) {
  return onRequest({ request: new Request(url, init), env });
}

const rpc = (method, params, id = 7) => ({ jsonrpc: '2.0', id, method, params });
const post = (message) => handle({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
  body: JSON.stringify(message),
});
const call = async (name, args) => (await post(rpc('tools/call', { name, arguments: args }))).json();
async function data(name, args) {
  const reply = await call(name, args);
  expect(reply).toMatchObject({ jsonrpc: '2.0', id: 7, result: { content: [{ type: 'text' }] } });
  expect(reply.result.isError).toBeUndefined();
  return JSON.parse(reply.result.content[0].text);
}

afterEach(() => vi.unstubAllGlobals());

describe('MCP HTTP discovery and transport', () => {
  test('GET returns endpoint, protocol, install command, and all 32 tools', async () => {
    const response = await handle();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
    const value = await response.json();
    expect(value).toMatchObject({
      name: 'uidesignmd', version: '5.0.0', protocolVersion, endpoint, transport: 'streamable-http',
      install: { claudeCode: `claude mcp add --transport http uidesignmd ${endpoint}` },
    });
    expect(value.tools).toHaveLength(32);
  });

  test('OPTIONS advertises the browser transport headers', async () => {
    const response = await handle({ method: 'OPTIONS', headers: { Origin: 'https://example.com' } });
    expect(response.status).toBe(204);
    expect(response.headers.get('access-control-allow-origin')).toBe('*');
    expect(response.headers.get('access-control-allow-methods')).toBe('GET, POST, OPTIONS');
    expect(response.headers.get('access-control-allow-headers')).toBe('Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version');
    expect(await response.text()).toBe('');
  });

  test('rejects foreign origins to local service and opaque public origins', async () => {
    expect((await handle({ headers: { Origin: 'https://example.com' } }, {}, 'http://localhost/api/mcp')).status).toBe(403);
    expect((await handle({ headers: { Origin: 'null' } })).status).toBe(403);
    expect((await handle({ headers: { Origin: 'http://localhost' } }, {}, 'http://localhost/api/mcp')).status).toBe(200);
  });

  test('GET for server streams and unsupported methods return 405', async () => {
    expect((await handle({ headers: { Accept: 'text/event-stream' } })).status).toBe(405);
    expect((await handle({ method: 'PUT' })).status).toBe(405);
  });

  test.each(['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25'])('negotiates %s in initialize and the HTTP header', async (version) => {
    const response = await handle({
      method: 'POST',
      headers: { 'MCP-Protocol-Version': version },
      body: JSON.stringify(rpc('initialize', { protocolVersion: version, capabilities: {}, clientInfo: { name: 'Vitest', version: '1.0' } }, 'init')),
    });
    expect(response.ok).toBe(true);
    expect(await response.json()).toEqual({
      jsonrpc: '2.0', id: 'init', result: { protocolVersion: version, capabilities: { tools: {}, resources: {}, prompts: {} }, serverInfo: { name: 'uidesignmd', version: '5.0.0' } },
    });
  });

  test('falls back on unknown negotiation versions and rejects unsupported headers', async () => {
    const initialize = rpc('initialize', { protocolVersion: 'future' });
    expect(await (await post(initialize)).json()).toMatchObject({ result: { protocolVersion } });
    expect(await (await post(rpc('initialize'))).json()).toMatchObject({ error: { code: -32602 } });
    const malformed = await handle({ method: 'POST', headers: { 'MCP-Protocol-Version': 'unknown' }, body: JSON.stringify(initialize) });
    expect(malformed.status).toBe(400);
  });

  test('initialized notifications return empty 202 and ping echoes numeric id 0', async () => {
    const notification = await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
    expect(notification.status).toBe(202);
    expect(await notification.text()).toBe('');
    expect(await (await post(rpc('ping', {}, 0))).json()).toEqual({ jsonrpc: '2.0', id: 0, result: {} });
  });

  test('tools/list publishes all schemas', async () => {
    const response = await post(rpc('tools/list'));
    const { result } = await response.json();
    expect(result.tools.map(({ name }) => name)).toEqual([
      'search_design_systems', 'get_design_md', 'get_interaction_snippet', 'search_ui_guides', 'audit_anti_ai_slop',
      'search_icons', 'compose_ui_blueprint', 'export_theme_tokens',
      'audit_ui_code', 'check_color_contrast', 'generate_section_layout', 'generate_design_md',
      'steer_design_move', 'stress_test_ui_checklist', 'extract_design_tokens', 'get_motion_recipe',
      'clarify_design_brief', 'design_saas_landing', 'design_tool_workbench', 'design_dashboard_console', 'design_editorial_docs',
      'design_directory_catalog', 'design_commerce_checkout', 'design_responsive_mobile_ipad', 'design_browser_extension_ui',
      'design_desktop_app_ui', 'design_slide_deck_ppt', 'design_social_graphic_card', 'get_design_technique',
      'get_browser_gate_checklist', 'review_ux_copy_and_a11y', 'generate_design_handoff_spec',
    ]);
    expect(result.tools.every(({ inputSchema }) => inputSchema.type === 'object' && inputSchema.additionalProperties === false)).toBe(true);
    for (const { annotations } of result.tools) {
      expect(annotations).toEqual({ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
    }
    expect(result.tools[1].inputSchema.required).toEqual(['slug']);
    expect(result.tools[2].inputSchema.properties.lab.enum).toEqual(['motion', 'scroll', 'vfx']);
  });

  test('reports parse, invalid request, unknown method, and invalid parameter errors', async () => {
    const invalid = await handle({ method: 'POST', body: '{' });
    expect(await invalid.json()).toMatchObject({ jsonrpc: '2.0', id: null, error: { code: -32700 } });
    expect(await (await post({ method: 'ping', id: 7 })).json()).toMatchObject({ id: null, error: { code: -32600 } });
    expect(await (await post(rpc('invalid/method'))).json()).toMatchObject({ id: 7, error: { code: -32601 } });
    expect(await (await post(rpc('tools/call', []))).json()).toMatchObject({ id: 7, error: { code: -32602 } });
  });

  test('batch responses preserve request IDs and omit notifications', async () => {
    const response = await post([rpc('ping'), { jsonrpc: '2.0', method: 'notifications/initialized' }, rpc('unknown', {}, 8)]);
    expect(await response.json()).toEqual([
      { jsonrpc: '2.0', id: 7, result: {} },
      { jsonrpc: '2.0', id: 8, error: { code: -32601, message: 'Method not found' } },
    ]);
  });

  test('local Node fallback fetches same-origin assets without a Pages binding', async () => {
    const fetch = vi.fn(assetFetch);
    vi.stubGlobal('fetch', fetch);
    const response = await handle({
      method: 'POST', body: JSON.stringify(rpc('tools/call', { name: 'search_design_systems', arguments: { limit: 1 } })),
    }, {}, 'http://localhost:9000/api/mcp');
    expect(await response.json()).toMatchObject({ result: { content: [{ type: 'text' }] } });
    expect(fetch.mock.calls[0][0].url).toBe('http://localhost:9000/api/design-systems.json');
  });
});

describe('MCP tool calls against the real build', () => {
  test('searches all 84 systems and filters Vercel by category and font', async () => {
    expect((await data('search_design_systems', { limit: 84 })).results).toHaveLength(84);
    const found = await data('search_design_systems', { query: 'vercel geist', limit: 1, category: 'developer & ai' });
    expect(found).toMatchObject({ results: [{ name: 'Vercel', slug: 'vercel', url: 'https://uidesignmd.com/design-md/vercel/' }] });
    expect(found.results[0].swatches).toContain('#171717');
    expect(found.results[0].fonts).toContain('Geist');
    expect((await data('search_design_systems', { query: 'Stripe', limit: 1 })).results[0].slug).toBe('stripe');
  });

  test('gets full licensed Markdown, tokens, and AI prompt by slug', async () => {
    const result = await data('get_design_md', { slug: 'linear.app', mode: 'full' });
    expect(result.markdown).toBe(await readFile('dist/design-md/linear.app/DESIGN.md', 'utf8'));
    expect(result).toMatchObject({ slug: 'linear.app', license: 'MIT', tokens: { fonts: expect.any(Array), colors: expect.any(Object), radius: expect.any(String) }, prompt: expect.stringContaining('DESIGN.md') });
  });

  test('retrieves runnable lab snippets, all lab groups, and CLI install command', async () => {
    expect((await data('get_interaction_snippet')).total).toBe(42);
    expect((await data('get_interaction_snippet', { lab: 'scroll' })).total).toBe(14);
    const hit = await data('get_interaction_snippet', { lab: 'vfx', id: 'hitstop' });
    expect(hit).toMatchObject({ lab: 'vfx', id: 'hitstop', registryUrl: 'https://uidesignmd.com/r/hitstop.json',
      install: 'npx shadcn@latest add https://uidesignmd.com/r/hitstop.json',
      html: expect.stringContaining('<form'), css: expect.stringContaining('.hit-form'),
      js: expect.stringContaining('addEventListener'), prompt: expect.stringContaining('validation') });
    expect((await data('get_interaction_snippet', { query: 'sticky cards', lab: 'scroll' })).results.map(({ id }) => id)).toContain('stacking');
  });

  test('searches 156 guides and returns the canonical implementation brief', async () => {
    expect((await data('search_ui_guides', { limit: 156 })).results).toHaveLength(156);
    const result = await data('search_ui_guides', { query: 'masonry', category: 'Layout', limit: 1 });
    expect(result.results[0]).toMatchObject({ title: 'Masonry Layout', slug: 'masonry', category: 'Layout', url: 'https://uidesignmd.com/guides/masonry/',
      brief: expect.stringContaining('16px'), summary: expect.stringContaining('Equal-width') });
    expect((await data('search_ui_guides', { category: 'forms' })).total).toBeGreaterThan(0);
  });

  test.each([
    ['search_design_systems', '暗黑', ['apple', '1win', 'linear.app', 'raycast']],
    ['search_design_systems', 'fintech dashboard', ['stripe', 'wise', 'coinbase']],
    ['search_design_systems', 'ecommerce', ['shopify']],
    ['search_design_systems', 'dark saas', ['linear.app', 'vercel', 'stripe']],
    ['search_ui_guides', '瀑布流', ['masonry']],
    ['search_ui_guides', '弹窗', ['modal']],
    ['search_ui_guides', 'skeleton loading', ['skeleton']],
    ['get_interaction_snippet', 'magnetic button', ['magnetic-button']],
    ['get_interaction_snippet', 'marquee', ['velocity-marquee']],
  ])('ranks relevant results for %s and %s', async (tool, query, expected) => {
    const result = await data(tool, { query, limit: 3 });
    expect(result.total).toBeGreaterThan(0);
    expect(result.results.some((item) => expected.includes(item.slug ?? item.id))).toBe(true);
  });

  test('resolves brand aliases and bounds compact reference output', async () => {
    const reply = await call('get_design_md', { slug: 'linear' });
    const compact = reply.result.content[0].text;
    expect(compact.length).toBeLessThan(4000);
    const record = JSON.parse(compact);
    expect(record.slug).toBe('linear.app');
    expect(record.markdown).toBeUndefined();
    expect(record.keyGuidelines.length).toBeGreaterThan(0);
    expect(record.fullMarkdownHint).toContain("mode='full'");
    expect((await data('get_design_md', { slug: 'Cal.com' })).slug).toBe('cal');
    expect((await data('get_design_md', { slug: 'LINEAR' })).slug).toBe('linear.app');
    expect((await call('get_design_md', { slug: 'linar' })).result.content[0].text).toContain('Try linear.app,');
  });

  test.each(['arrow', '箭头'])('returns real inline SVG by %s', async (query) => {
    const result = await data('search_icons', { query, set: 'lucide', limit: 3 });
    expect(result.results).toHaveLength(3);
    for (const icon of result.results) {
      expect(icon).toMatchObject({ set: 'lucide', name: expect.stringContaining('arrow'), license: 'ISC', viewBox: '0 0 24 24' });
      const stored = JSON.parse(await readFile('public/icons-data/lucide.json', 'utf8')).icons[icon.name];
      expect(icon.svg).toBe(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${stored.body}</svg>`);
      expect(icon.url).toBe('https://uidesignmd.com/icons/?q=' + icon.name);
    }
  });

  test('composes bounded blueprints with real code, guide rules, design tokens, and audit rules', async () => {
    const goal = 'Dark developer SaaS landing page with bento grid and border beam';
    const response = (await call('compose_ui_blueprint', { goal, designSystem: 'linear', interactions: ['border beam', 'magnetic button'], guides: 'bento, skeleton', stack: 'vanilla' })).result.content[0].text;
    expect(response.length).toBeGreaterThan(4000);
    expect(response.length).toBeLessThanOrEqual(7000);
    const generated = JSON.parse(response);
    expect(generated).toMatchObject({
      goal, stack: 'vanilla', designSystem: { slug: 'linear.app', tokens: { swatches: expect.any(Array), colors: expect.any(Object) } },
      snippets: [{ id: 'border-beam' }, { id: 'magnetic-button' }],
    });
    expect(generated.guides).toHaveLength(5);
    expect(generated.guides[0].title).toMatch(/bento/i);
    expect(generated.antiSlopRules.every(({ rule }) => rule.length > 0)).toBe(true);
    for (const snippet of generated.snippets) {
      expect(snippet.install).toContain('npx shadcn@latest add ');
      expect(snippet.code.jsExcerpt).toContain('function ');
    }
    const automatic = await data('compose_ui_blueprint', { goal });
    expect(automatic.stack).toBe('tailwind');
    expect(automatic.snippets.map(({ id }) => id)).toEqual(['border-beam', 'bento-stagger-reveal']);
  });

  test('returns all eight anti-slop audit rules and a single focus', async () => {
    const audit = await data('audit_anti_ai_slop');
    expect(audit.rules).toHaveLength(8);
    expect(audit.rules.every(({ diffs }) => diffs.length === 3 && diffs.every(({ before, after, why }) => before && after && why))).toBe(true);
    expect((await data('audit_anti_ai_slop', { focus: 'motion' })).rules).toEqual([audit.rules.find(({ focus }) => focus === 'motion')]);
  });

  test('exports the selected theme format and defaults to all, including a ready-to-use prompt', async () => {
    const all = await data('export_theme_tokens', { slug: ' LINEAR ' });
    expect(all).toMatchObject({
      slug: 'linear.app', name: 'Linear', format: 'all', referenceMode: 'dark',
      sourceUrl: 'https://uidesignmd.com/design-md/linear.app/DESIGN.md',
    });
    for (const [format, file] of [['tailwind-v4', 'globals.css'], ['shadcn', 'shadcn.css'], ['css-vars', null]]) {
      const single = await data('export_theme_tokens', { slug: 'linear.app', format });
      expect(Object.keys(single)).toEqual(['slug', 'name', 'format', 'referenceMode', 'sourceUrl', format]);
      expect(single[format]).toBe(all[format]);
      if (file) expect(single[format]).toBe(await readFile(`dist/design-md/linear.app/${file}`, 'utf8'));
    }
    expect(all.prompt).toContain(all.sourceUrl);
    expect((await call('export_theme_tokens', { slug: '../unlisted' })).result).toMatchObject({ isError: true });
  });

  test.each([
    ['search_design_systems', { query: 4 }],
    ['search_design_systems', { limit: 1.2 }],
    ['get_design_md', {}],
    ['export_theme_tokens', {}],
    ['export_theme_tokens', { slug: 'linear', format: 'json' }],
    ['get_design_md', { slug: ' ' }],
    ['get_interaction_snippet', { lab: 'other' }],
    ['get_interaction_snippet', { id: false }],
    ['search_ui_guides', { limit: 0 }],
    ['search_ui_guides', { limit: 157 }],
    ['audit_anti_ai_slop', { focus: 'animation' }],
    ['audit_anti_ai_slop', { unexpected: true }],
    ['audit_anti_ai_slop', null],
    ['search_icons', { query: 'arrow', limit: 21 }],
    ['search_icons', { query: 'arrow', set: '../lucide' }],
    ['compose_ui_blueprint', { goal: ' ', interactions: ['border-beam'] }],
    ['compose_ui_blueprint', { goal: 'test', guides: [5] }],
    ['unknown', {}],
  ])('rejects invalid arguments for %s (%j)', async (name, args) => {
    expect(await call(name, args)).toMatchObject({ jsonrpc: '2.0', id: 7, error: { code: -32602 } });
  });

  test('missing records are tool errors and an invalid slug cannot redirect asset fetch', async () => {
    const fetch = vi.fn(assetFetch);
    const response = await handle({ method: 'POST', body: JSON.stringify(rpc('tools/call', { name: 'get_design_md', arguments: { slug: '../guides.json' } })) }, { ASSETS: { fetch } });
    expect(await response.json()).toMatchObject({ result: { isError: true } });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0].url).toBe('https://uidesignmd.com/api/design-systems.json');
    expect(await call('get_interaction_snippet', { lab: 'motion', id: 'snap' })).toMatchObject({ result: { isError: true } });
  });
});

describe('Native MCP resources and prompts', () => {
  const request = async (method, params) => (await post(rpc(method, params))).json();

  test('preserves legacy resources and lists all five native templates', async () => {
    const { result: { resources } } = await request('resources/list');
    const systems = JSON.parse(await readFile('dist/api/design-systems.json', 'utf8'));
    expect(resources.slice(0, 84).map(({ uri }) => uri)).toEqual(systems.map(({ slug }) => 'designmd://systems/' + slug));
    expect(resources.slice(84, 86).map(({ uri }) => uri)).toEqual(['designmd://catalog/index', 'designmd://anti-slop/rules']);
    expect(resources.every(({ name, description, mimeType }) => name && description && mimeType)).toBe(true);
    const { result: { resourceTemplates } } = await request('resources/templates/list');
    expect(resourceTemplates.map(({ uriTemplate, mimeType }) => [uriTemplate, mimeType])).toEqual([
      ['designmd://systems/{slug}', 'text/markdown'],
      ['designmd://tokens/{slug}/tailwind-v4', 'text/css'],
      ['designmd://tokens/{slug}/shadcn', 'text/css'],
      ['designmd://techniques/{slug}', 'application/json'],
      ['designmd://surfaces/{surface}', 'application/json'],
    ]);
  });

  test.each([
    ['designmd://systems/linear', 'text/markdown', 'dist/design-md/linear.app/DESIGN.md'],
    ['designmd://tokens/claude/tailwind-v4', 'text/css', 'dist/design-md/claude/globals.css'],
    ['designmd://tokens/linear/shadcn', 'text/css', 'dist/design-md/linear.app/shadcn.css'],
    ['designmd://catalog/index', 'application/json', 'dist/api/design-systems.json'],
    ['designmd://anti-slop/rules', 'application/json', 'dist/api/anti-slop.json'],
  ])('returns real asset data for %s', async (uri, mimeType, file) => {
    const { result } = await request('resources/read', { uri });
    expect(result.contents).toEqual([{ uri, mimeType, text: await readFile(file, 'utf8') }]);
  });

  test('rejects invalid and missing resource URIs', async () => {
    expect(await request('resources/read', { uri: 0 })).toMatchObject({ error: { code: -32602 } });
    for (const uri of ['designmd://systems/unknown', 'designmd://systems/../vercel', 'https://uidesignmd.com']) {
      expect(await request('resources/read', { uri })).toMatchObject({ error: { code: -32002 } });
    }
  });

  const workflows = [
    ['apply-design-md', { slug: 'claude' }, 'get_design_md'],
    ['audit-ui-code', { framework: 'react-tailwind' }, 'audit_ui_code'],
    ['redesign-anti-slop', { focus: 'forms' }, 'audit_anti_ai_slop'],
    ['scaffold-saas-page', { designSystem: 'stripe', sections: 'hero, docs' }, 'generate_section_layout'],
    ['create-custom-design-md', { brandName: 'Release Studio', primaryColor: '#123456' }, 'generate_design_md'],
    ['socratic_design_kickoff', { rawBrief: 'Create a website', locale: 'ja' }, 'clarify_design_brief'],
    ['design_chrome_extension', { goal: 'Archive active tab', mode: 'content-overlay' }, 'design_browser_extension_ui'],
  ];
  test('lists all prompt names and optional arguments', async () => {
    const { result: { prompts } } = await request('prompts/list');
    expect(prompts.map(({ name }) => name)).toEqual(workflows.map(([name]) => name));
    for (const [name, args] of workflows) {
      const entry = prompts.find((prompt) => prompt.name === name);
      expect(entry.description).toBeTruthy();
      expect(entry.arguments.map((argument) => argument.name)).toEqual(Object.keys(args));
      expect(entry.arguments.every(({ required }) => required === false)).toBe(true);
    }
  });

  test.each(workflows)('renders %s with defaults and provided arguments', async (name, args, tool) => {
    for (const supplied of [undefined, args]) {
      const { result } = await request('prompts/get', { name, arguments: supplied });
      expect(result.messages).toHaveLength(1);
      const [{ role, content }] = result.messages;
      expect(role).toBe('user');
      expect(content.type).toBe('text');
      expect(content.text).toContain(tool);
      for (const value of Object.values(supplied ?? {})) expect(content.text).toContain(value);
    }
  });

  test('validates prompt names and arguments', async () => {
    expect(await request('prompts/get', { name: 'unknown' })).toMatchObject({ error: { code: -32602 } });
    for (const args of [{ slug: 1 }, { unknown: 'linear' }, { slug: '' }, [], null]) {
      expect(await request('prompts/get', { name: 'apply-design-md', arguments: args })).toMatchObject({ error: { code: -32602 } });
    }
  });
});

describe('Engineering tool argument validation', () => {
  test.each([
    ['audit_ui_code', { code: '' }],
    ['audit_ui_code', { code: 'x'.repeat(25001) }],
    ['audit_ui_code', { code: 'x', framework: 'vue' }],
    ['check_color_contrast', { foreground: '#fff' }],
    ['check_color_contrast', { foreground: '#xyz', background: '#000' }],
    ['check_color_contrast', { css: '--primary: #000' }],
    ['check_color_contrast', { foreground: '#fff', background: '#000', css: 'x' }],
    ['check_color_contrast', { css: 'x'.repeat(10001) }],
    ['check_color_contrast', { largeText: 'true' }],
    ['generate_section_layout', { section: 'footer' }],
    ['generate_section_layout', { section: 'hero', appearance: 'system' }],
    ['generate_design_md', { brandName: 'x'.repeat(81), primaryColor: '#123' }],
    ['generate_design_md', { brandName: 'Brand', primaryColor: 'purple' }],
  ])('rejects invalid input for %s', async (name, args) => {
    expect(await call(name, args)).toMatchObject({ error: { code: -32602 } });
  });

  test('routes all engineering tools through tools/call', async () => {
    expect(await data('audit_ui_code', { code: '<img src="chart.svg">' })).toMatchObject({ findings: expect.arrayContaining([expect.objectContaining({ ruleId: 'missing-alt' })]) });
    expect(await data('check_color_contrast', { foreground: '#fff', background: '#000', largeText: true })).toMatchObject({ ratio: 21, largeText: true });
    expect(await data('generate_section_layout', { section: 'hero' })).toMatchObject({ designSystem: { slug: 'vercel' } });
    expect(await data('generate_design_md', { brandName: 'Studio', primaryColor: '#123' })).toMatchObject({ brandName: 'Studio', markdown: expect.stringContaining('# Studio') });
  });
});
