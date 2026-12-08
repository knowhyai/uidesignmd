import { message } from './locale.js';

import { callTool, examples, protocolVersion, ToolInputError } from '../lib/mcp-tools';

const path = '/api/mcp';
const readAsset = (resource: string) => fetch(resource);
const sampleLoads = new WeakSet<HTMLElement>();
let remote: Promise<boolean> | undefined;

async function liveTransport() {
  try {
    const response = await fetch('/mcp/', { method: 'HEAD' });
    return response.ok && response.headers.get('X-UIDesignMD-MCP') === 'streamable-http';
  } catch {
    return false;
  }
}

function panelFor(tab: HTMLElement) {
  return document.getElementById(tab.getAttribute('aria-controls')!)!;
}

async function run(panel: HTMLElement, sample: boolean) {
  const name = panel.dataset.tool as keyof typeof examples;
  const form = panel.querySelector('form')!;
  const input = form.querySelector('textarea');
  const button = panel.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const requestCode = panel.querySelector<HTMLElement>('[data-request]')!;
  const responseCode = panel.querySelector<HTMLElement>('[data-response]')!;
  const rawResponse = panel.querySelector<HTMLElement>('[data-raw-response]')!;
  const status = panel.querySelector<HTMLElement>('[role=status]')!;
  const envelope = { jsonrpc: '2.0', id: 1 };
  let args: unknown;
  try {
    if (sample) args = examples[name];
    else if (form.hasAttribute('data-structured')) {
      const values: Record<string, string | boolean> = {};
      for (const [key, value] of new FormData(form)) {
        if (typeof value === 'string' && value.trim()) values[key] = key === 'largeText' || key === 'strict' ? true : value;
      }
      if (name === 'check_color_contrast' && values.css) {
        delete values.foreground;
        delete values.background;
      }
      args = values;
    } else args = JSON.parse(input!.value);
  } catch {
    input?.setAttribute('aria-invalid', 'true');
    status.textContent = message('Arguments must be valid JSON.');
    responseCode.textContent = '';
    rawResponse.textContent = '';
    input?.focus();
    return;
  }
  input?.removeAttribute('aria-invalid');
  const request = { ...envelope, method: 'tools/call', params: { name, arguments: args } };
  requestCode.textContent = JSON.stringify(request, null, 2);
  status.textContent = sample ? message('Loading sample…') : message('Running query…');
  button.disabled = true;
  try {
    const live = !sample && await (remote ??= liveTransport());
    let response;
    if (live) {
      const result = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': protocolVersion },
        body: JSON.stringify(request),
      });
      if (!result.ok) throw new Error('MCP endpoint unavailable');
      response = await result.json();
    } else {
      try {
        response = { ...envelope, result: await callTool(request.params, readAsset) };
      } catch (error) {
        if (!(error instanceof ToolInputError)) throw error;
        response = { ...envelope, error: { code: -32602, message: error.message } };
      }
    }
    rawResponse.textContent = JSON.stringify(response, null, 2);
    if (response.result?.content?.[0]?.type === 'text') {
      responseCode.textContent = response.result.content[0].text;
    } else {
      responseCode.textContent = rawResponse.textContent;
    }
    status.textContent = sample ? message('Sample response · Site data') : live ? message('Live MCP response') : message('Static preview response');
  } catch {
    status.textContent = message('Query failed. Try again.');
    responseCode.textContent = '';
    rawResponse.textContent = '';
    if (sample) sampleLoads.delete(panel);
    else remote = undefined;
  } finally {
    button.disabled = false;
  }
}

function showSample(panel: HTMLElement) {
  if (sampleLoads.has(panel)) return;
  sampleLoads.add(panel);
  void run(panel, true);
}

const groups = document.querySelector<HTMLElement>('#inspector-groups')!;
groups.addEventListener('tab-selected', (event) => {
  const group = panelFor((event as CustomEvent<HTMLButtonElement>).detail);
  showSample(panelFor(group.querySelector('[aria-selected=true]')!));
});
for (const group of document.querySelectorAll<HTMLElement>('[data-tool-group]')) {
  const tablist = group.querySelector('[data-tablist]')!;
  tablist.addEventListener('tab-selected', (event) => showSample(panelFor((event as CustomEvent<HTMLButtonElement>).detail)));
  if (!group.hidden) showSample(panelFor(tablist.querySelector('[aria-selected=true]')!));
}

for (const panel of document.querySelectorAll<HTMLElement>('[data-tool]')) {
  panel.querySelector('form')!.addEventListener('submit', (event) => {
    event.preventDefault();
    void run(panel, false);
  });
}
