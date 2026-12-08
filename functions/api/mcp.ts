import { callTool, discovery, isRecord, protocolVersion, supportedProtocolVersions, serverInfo, ToolInputError, toolList } from '../../src/lib/mcp-tools.ts';
import { MissingEntry } from '../../src/lib/mcp-data.ts';
import { getPrompt, promptList } from '../../src/lib/mcp-prompts.ts';
import { listResources, readResource, resourceTemplates } from '../../src/lib/mcp-resources.ts';

type Context = {
  request: Request;
  env: { ASSETS?: { fetch: (request: Request) => Promise<Response> } };
};

const responseHeaders = {
  'X-Robots-Tag': 'noindex, nofollow',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version',
};
const json = (value: unknown) => Response.json(value, { headers: responseHeaders });
const empty = (status: number, headers = {}) => new Response(null, { status, headers: { ...responseHeaders, ...headers } });
const error = (id: string | number | null, code: number, message: string) => ({ jsonrpc: '2.0', id, error: { code, message } });

function acceptsOrigin(request: Request, url: URL) {
  const origin = request.headers.get('Origin');
  if (!origin || origin === url.origin) return true;
  // The HTTPS service serves public, read-only data and accepts no credentials.
  // A local or custom host only accepts its own browser origin.
  const publicHost = url.hostname === 'uidesignmd.com' || url.hostname.endsWith('.pages.dev');
  try {
    return url.protocol === 'https:' && publicHost && new URL(origin).origin === origin && origin.startsWith('https://');
  } catch {
    return false;
  }
}

export async function onRequest({ request, env }: Context) {
  const url = new URL(request.url);
  if (!acceptsOrigin(request, url)) return empty(403);
  if (request.method === 'OPTIONS') return empty(204);
  const protocol = request.headers.get('MCP-Protocol-Version');
  if (protocol !== null && !supportedProtocolVersions.includes(protocol)) return empty(400);
  if (request.method === 'GET') {
    if ((request.headers.get('Accept') ?? '').split(',').some((type) => type.split(';')[0].trim() === 'text/event-stream')) {
      return empty(405, { Allow: 'POST, OPTIONS' });
    }
    return json({ ...discovery, transport: 'streamable-http' });
  }
  if (request.method !== 'POST') return empty(405, { Allow: 'GET, POST, OPTIONS' });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(error(null, -32700, 'Parse error'));
  }

  function readAsset(path: string) {
    const assetRequest = new Request(new URL(path, url));
    if (env.ASSETS) return env.ASSETS.fetch(assetRequest);
    if (['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return fetch(assetRequest);
    return Promise.resolve(new Response(null, { status: 503 }));
  }

  async function dispatch(message: unknown) {
    if (!isRecord(message) || message.jsonrpc !== '2.0') return error(null, -32600, 'Invalid Request');
    const id = message.id;
    if (id !== undefined && typeof id !== 'string' && typeof id !== 'number' && id !== null) {
      return error(null, -32600, 'Invalid Request');
    }
    if (typeof message.method !== 'string') {
      if (id !== undefined && (Object.hasOwn(message, 'result') || isRecord(message.error))) return null;
      return error(id ?? null, -32600, 'Invalid Request');
    }
    if (id === undefined) return null;
    const reply = (result: unknown) => ({ jsonrpc: '2.0', id, result });
    try {
      if (message.params !== undefined && !isRecord(message.params)) throw new ToolInputError('params must be an object');
      switch (message.method) {
        case 'initialize':
          if (!isRecord(message.params) || typeof message.params.protocolVersion !== 'string') {
            throw new ToolInputError('Expected initialize params with a protocolVersion');
          }
          return reply({ protocolVersion: supportedProtocolVersions.includes(message.params.protocolVersion) ? message.params.protocolVersion : protocolVersion, capabilities: { tools: {}, resources: {}, prompts: {} }, serverInfo });
        case 'ping':
          return reply({});
        case 'resources/list':
          return reply(await listResources(readAsset));
        case 'resources/templates/list':
          return reply({ resourceTemplates });
        case 'resources/read':
          return reply(await readResource(message.params?.uri, readAsset));
        case 'prompts/list':
          return reply({ prompts: promptList });
        case 'prompts/get':
          return reply(getPrompt(message.params?.name, message.params?.arguments));
        case 'tools/list':
          return reply({ tools: toolList });
        case 'tools/call':
          return reply(await callTool(message.params, readAsset));
        default:
          return error(id, -32601, 'Method not found');
      }
    } catch (exception) {
      if (exception instanceof MissingEntry) return error(id, -32002, exception.message);
      if (exception instanceof ToolInputError) return error(id, -32602, exception.message);
      return error(id, -32603, 'Unable to read tool data');
    }
  }

  if (Array.isArray(body)) {
    if (!body.length) return json(error(null, -32600, 'Invalid Request'));
    const replies = (await Promise.all(body.map(dispatch))).filter((reply) => reply !== null);
    return replies.length ? json(replies) : empty(202);
  }
  const reply = await dispatch(body);
  return reply ? json(reply) : empty(202);
}
