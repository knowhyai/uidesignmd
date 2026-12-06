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
  test('GET returns endpoint, protocol, install command, and all five tools', async () => {
    const response = await handle();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
    const value = await response.json();
    expect(value).toMatchObject({
      name: 'uidesignmd', version: '2.0.0', protocolVersion, endpoint, transport: 'streamable-http',
      install: { claudeCode: `claude mcp add --transport http uidesignmd ${endpoint}` },
    });
    expect(value.tools).toHaveLength(5);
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

  test('initialize negotiates the supported protocol and tools capability', async () => {
    const response = await post(rpc('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'Vitest', version: '1.0' } }, 'init'));
    expect(await response.json()).toEqual({
      jsonrpc: '2.0', id: 'init', result: { protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'uidesignmd', version: '2.0.0' } },
    });
    expect(await (await post(rpc('initialize'))).json()).toMatchObject({ error: { code: -32602 } });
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
    ]);
    expect(result.tools.every(({ inputSchema }) => inputSchema.type === 'object' && inputSchema.additionalProperties === false)).toBe(true);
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
    expect(found).toMatchObject({ total: 1, results: [{ name: 'Vercel', slug: 'vercel', url: 'https://uidesignmd.com/design-md/vercel/' }] });
    expect(found.results[0].swatches).toContain('#171717');
    expect(found.results[0].fonts).toContain('Geist');
    expect((await data('search_design_systems', { query: 'Stripe', limit: 1 })).results[0].slug).toBe('stripe');
  });

  test('gets full licensed Markdown, tokens, and AI prompt by slug', async () => {
    const result = await data('get_design_md', { slug: 'linear.app' });
    expect(result.markdown).toBe(await readFile('dist/design-md/linear.app/DESIGN.md', 'utf8'));
    expect(result).toMatchObject({ slug: 'linear.app', license: 'MIT', tokens: { fonts: expect.any(Array), colors: expect.any(Object), radius: expect.any(String) }, prompt: expect.stringContaining('DESIGN.md') });
  });

  test('retrieves runnable lab snippets, all lab groups, and CLI install command', async () => {
    expect((await data('get_interaction_snippet')).total).toBe(20);
    expect((await data('get_interaction_snippet', { lab: 'scroll' })).total).toBe(8);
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

  test('returns all eight anti-slop audit rules and a single focus', async () => {
    const audit = await data('audit_anti_ai_slop');
    expect(audit.rules).toHaveLength(8);
    expect(audit.rules.every(({ diffs }) => diffs.length === 3 && diffs.every(({ before, after, why }) => before && after && why))).toBe(true);
    expect((await data('audit_anti_ai_slop', { focus: 'motion' })).rules).toEqual([audit.rules.find(({ focus }) => focus === 'motion')]);
  });

  test.each([
    ['search_design_systems', { query: 4 }],
    ['search_design_systems', { limit: 1.2 }],
    ['get_design_md', {}],
    ['get_design_md', { slug: ' ' }],
    ['get_interaction_snippet', { lab: 'other' }],
    ['get_interaction_snippet', { id: false }],
    ['search_ui_guides', { limit: 0 }],
    ['search_ui_guides', { limit: 157 }],
    ['audit_anti_ai_slop', { focus: 'animation' }],
    ['audit_anti_ai_slop', { unexpected: true }],
    ['audit_anti_ai_slop', null],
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
