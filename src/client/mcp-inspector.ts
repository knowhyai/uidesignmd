import { message } from './locale.js';

import type { clarifyDesignBrief } from '../lib/mcp-brief';
import { callTool, examples, protocolVersion, ToolInputError } from '../lib/mcp-tools';

const path = '/api/mcp';
const readAsset = (resource: string) => fetch(resource);
const sampleLoads = new WeakSet<HTMLElement>();
let remote: Promise<boolean> | undefined;
const deliveryTools = new Set(['review_ux_copy_and_a11y', 'generate_design_handoff_spec']);
const reviewSampleZh = '<form>\n  <input type="email" placeholder="邮箱">\n  <button>提交</button>\n  <p role="alert">提交失败。</p>\n</form>';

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

type BriefResponse = ReturnType<typeof clarifyDesignBrief>;
const language = () => document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';

const explorerZh: Record<string, string> = {
  'Design questions': '设计问题',
  '{label} (recommended)': '{label}（推荐）',
  'Route with answers': '根据答案生成方案',
  'Use defaults': '使用默认选项',
  'Recommended next call': '建议调用',
  'Open surface tool': '打开界面工具',
  'Tool returned an error': '工具返回错误',
};
const explorerMessage = (key: string, options: Record<string, string> = {}) =>
  (language() === 'zh' ? explorerZh[key] : key).replace(/\{(\w+)\}/g, (_, name) => options[name]);

const revisions = new WeakMap<HTMLElement, number>();
function invalidate(panel: HTMLElement) {
  revisions.set(panel, (revisions.get(panel) ?? 0) + 1);
  for (const node of panel.querySelectorAll('[data-request],[data-response],[data-raw-response],[role=status],[data-brief-result]')) node.replaceChildren();
  panel.querySelector<HTMLButtonElement>('form.try-tool button[type=submit]')!.disabled = false;
}

function openTool(name: string, args: unknown) {
  const tab = document.getElementById(`${name}-tab`);
  const group = tab?.closest<HTMLElement>('[data-tool-group]');
  if (!group || !tab) return;
  const panel = panelFor(tab);
  sampleLoads.add(panel);
  invalidate(panel);
  document.getElementById(`${group.id}-tab`)?.click();
  tab.click();
  const fields = document.querySelector<HTMLTextAreaElement>(`#${name}-args`);
  if (fields) fields.value = JSON.stringify(args, null, 2);
  void run(panel, false, args);
  tab.focus();
}

function currentBrief(panel: HTMLElement) {
  return { rawBrief: panel.querySelector<HTMLTextAreaElement>('[name=rawBrief]')!.value, locale: language() };
}

function showBrief(panel: HTMLElement, data: BriefResponse, restoreFocus: boolean) {
  const output = panel.querySelector<HTMLElement>('[data-brief-result]')!;
  output.replaceChildren();
  output.hidden = false;
  const makeButton = (text: string, primary = false) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = primary ? 'button primary' : 'button';
    button.textContent = explorerMessage(text);
    return button;
  };
  if (data.stage === 'questions') {
    const form = document.createElement('form');
    form.className = 'brief-form';
    form.setAttribute('aria-label', explorerMessage('Design questions'));
    for (const question of data.questions) {
      const label = document.createElement('label');
      label.className = 'brief-answer';
      const text = document.createElement('span');
      text.textContent = question.question;
      const select = document.createElement('select');
      select.name = question.key;
      for (const { value, label } of question.options) {
        const recommended = value === question.recommendedDefault;
        select.add(new Option(recommended ? explorerMessage('{label} (recommended)', { label }) : label, value, recommended, recommended));
      }
      label.append(text, select);
      form.append(label);
    }
    const actions = document.createElement('div');
    actions.className = 'brief-actions';
    const apply = makeButton('Route with answers', true);
    apply.type = 'submit';
    const defaults = makeButton('Use defaults');
    const route = (args: unknown) => {
      apply.disabled = defaults.disabled = true;
      void run(panel, false, args).finally(() => { apply.disabled = defaults.disabled = false; });
    };
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      route({ ...currentBrief(panel), answers: Object.fromEntries(new FormData(form)) });
    });
    defaults.addEventListener('click', () => route({ ...currentBrief(panel), useDefaults: true }));
    actions.append(apply, defaults);
    form.append(actions);
    output.append(form);
  } else {
    const plan = document.createElement('p');
    plan.className = 'brief-plan';
    const title = document.createElement('strong');
    title.textContent = explorerMessage('Recommended next call');
    const tool = document.createElement('code');
    tool.textContent = data.nextCall.name;
    const refs = document.createElement('span');
    refs.textContent = [data.designSystem.slug, ...data.techniques].join(' · ');
    plan.append(title, tool, refs);
    const button = makeButton('Open surface tool', true);
    button.addEventListener('click', () => openTool(data.nextCall.name, data.nextCall.arguments));
    const actions = document.createElement('div');
    actions.className = 'brief-actions';
    actions.append(button);
    output.append(plan, actions);
    if (restoreFocus) button.focus();
  }
}

async function run(panel: HTMLElement, sample: boolean, override?: unknown) {
  const name = panel.dataset.tool as keyof typeof examples;
  const form = panel.querySelector<HTMLFormElement>('form.try-tool')!;
  const input = form.querySelector('textarea');
  const button = panel.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const requestCode = panel.querySelector<HTMLElement>('[data-request]')!;
  const responseCode = panel.querySelector<HTMLElement>('[data-response]')!;
  const rawResponse = panel.querySelector<HTMLElement>('[data-raw-response]')!;
  const status = panel.querySelector<HTMLElement>('[role=status]')!;
  const preview = panel.querySelector<HTMLDetailsElement>('[data-handoff-preview]');
  const envelope = { jsonrpc: '2.0', id: 1 };
  let args: unknown;
  if (button.disabled) return;
  try {
    if (override !== undefined) args = override;
    else if (sample && name.startsWith('design_')) args = JSON.parse(input!.value);
    else if (sample) args = name === 'clarify_design_brief' || name === 'get_browser_gate_checklist' || deliveryTools.has(name)
      ? { ...examples[name], locale: language(), ...(name === 'review_ux_copy_and_a11y' && language() === 'zh' && { code: reviewSampleZh }) }
      : examples[name];
    else if (form.hasAttribute('data-structured')) {
      const values: Record<string, string | boolean> = {};
      for (const [key, value] of new FormData(form)) {
        if (typeof value === 'string' && value.trim()) values[key] = key === 'largeText' || key === 'strict' ? true : value;
      }
      if (name === 'check_color_contrast' && values.css) {
        delete values.foreground;
        delete values.background;
      }
      if (name === 'clarify_design_brief') values.locale = language();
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
  invalidate(panel);
  const revision = revisions.get(panel);
  const request = { ...envelope, method: 'tools/call', params: { name, arguments: args } };
  requestCode.textContent = JSON.stringify(request, null, 2);
  status.textContent = sample ? message('Loading sample…') : message('Running query…');
  button.disabled = true;
  if (preview) {
    preview.hidden = true;
    preview.querySelector('iframe')!.removeAttribute('srcdoc');
  }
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
    if (revision !== revisions.get(panel)) return;
    rawResponse.textContent = JSON.stringify(response, null, 2);
    if (response.result?.content?.[0]?.type === 'text') {
      responseCode.textContent = response.result.content[0].text;
      if (name === 'clarify_design_brief' && !response.result.isError) {
        showBrief(panel, JSON.parse(response.result.content[0].text), override !== undefined);
      }
      if (preview && !response.result.isError) {
        const { playground } = JSON.parse(response.result.content[0].text);
        if (typeof playground?.html === 'string') {
          const frame = preview.querySelector('iframe')!;
          frame.srcdoc = playground.html;
          preview.querySelector<HTMLButtonElement>('[data-playground-download]')!.onclick = () => {
            const url = URL.createObjectURL(new Blob([playground.html], { type: 'text/html;charset=utf-8' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = 'design-playground.html';
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          };
          preview.hidden = false;
        }
      }
    } else {
      responseCode.textContent = rawResponse.textContent;
    }
    const state = sample ? message('Sample response · Site data') : live ? message('Live MCP response') : message('Static preview response');
    status.textContent = response.error || response.result?.isError ? explorerMessage('Tool returned an error') : state;
  } catch {
    if (revision !== revisions.get(panel)) return;
    status.textContent = message('Query failed. Try again.');
    responseCode.textContent = '';
    rawResponse.textContent = '';
    if (sample) sampleLoads.delete(panel);
    else remote = undefined;
  } finally {
    if (revision === revisions.get(panel)) button.disabled = false;
  }
}

function showSample(panel: HTMLElement) {
  if (sampleLoads.has(panel)) return;
  sampleLoads.add(panel);
  void run(panel, true);
}

const groups = document.querySelector<HTMLElement>('#inspector-groups')!;
const panelIn = (group: HTMLElement) => {
  const active = group.querySelector<HTMLElement>('[aria-selected=true]');
  return active ? panelFor(active) : group.querySelector<HTMLElement>('[data-tool]')!;
};
const layerLinks = document.querySelectorAll<HTMLAnchorElement>('[data-layer-link]');
function highlight(group: HTMLElement) {
  for (const link of layerLinks) {
    if (link.dataset.layerLink === group.id) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  showSample(panelIn(group));
}

groups.addEventListener('tab-selected', (event) => highlight(panelFor((event as CustomEvent<HTMLButtonElement>).detail)));
for (const link of layerLinks) {
  link.addEventListener('click', () => {
    const tab = document.getElementById(`${link.dataset.layerLink}-tab`);
    tab?.click();
    tab?.focus({ preventScroll: true });
  });
}
for (const group of document.querySelectorAll<HTMLElement>('[data-tool-group]')) {
  group.querySelector('[data-tablist]')?.addEventListener('tab-selected', (event) => {
    showSample(panelFor((event as CustomEvent<HTMLButtonElement>).detail));
  });
  if (!group.hidden) highlight(group);
}

for (const panel of document.querySelectorAll<HTMLElement>('[data-tool]')) {
  const surface = panel.dataset.tool!.startsWith('design_');
  if (surface || panel.dataset.tool === 'clarify_design_brief') {
    panel.querySelector('form.try-tool')!.addEventListener('input', () => {
      invalidate(panel);
      if (surface) return;
      const input = panel.querySelector<HTMLTextAreaElement>('[name=rawBrief]')!;
      // Native maxlength counts UTF-16 units, while JSON Schema counts code points.
      if (input.value.length > 600) input.value = Array.from(input.value).slice(0, 600).join('');
      const defaults = document.createElement('button');
      defaults.type = 'button';
      defaults.className = 'button';
      defaults.textContent = explorerMessage('Use defaults');
      defaults.onclick = () => void run(panel, false, { ...currentBrief(panel), useDefaults: true });
      const result = panel.querySelector<HTMLElement>('[data-brief-result]')!;
      result.hidden = false;
      result.append(defaults);
    });
  }
  if (panel.dataset.tool === 'get_browser_gate_checklist' || deliveryTools.has(panel.dataset.tool ?? '')) {
    panel.querySelector<HTMLSelectElement>('select[name="locale"]')!.value = language();
  }
  if (panel.dataset.tool === 'review_ux_copy_and_a11y' && language() === 'zh') {
    panel.querySelector<HTMLTextAreaElement>('textarea[name="code"]')!.value = reviewSampleZh;
  }
  panel.querySelector<HTMLFormElement>('form.try-tool')!.addEventListener('submit', (event) => {
    event.preventDefault();
    void run(panel, false);
  });
}
