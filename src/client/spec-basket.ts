import {
  SPEC_BASKET_LIMIT, SPEC_STORAGE_KEY, SPEC_PREFS_KEY, STARTER_PACKS,
  generateSpecPack, normalizeSpecIds, mergeSpecIds, parseSpecShare, buildSpecShareUrl,
  specFileName, isSpecFormat, isSpecStack, isSpecLang, type SpecPackInput,
} from '../lib/spec-pack';
import { message } from './locale.js';

const dialog = document.querySelector<HTMLDialogElement>('[data-spec-dialog]')!;
const bar = document.querySelector<HTMLElement>('[data-spec-bar]')!;
const preview = document.querySelector<HTMLElement>('#spec-preview')!;
const selected = dialog.querySelector<HTMLUListElement>('[data-spec-list]')!;
const live = document.querySelector<HTMLElement>('[data-spec-feedback]')!;
const status = dialog.querySelector<HTMLElement>('[data-spec-status]')!;
const format = dialog.querySelector<HTMLSelectElement>('[data-spec-format]')!;
const stack = dialog.querySelector<HTMLSelectElement>('[data-spec-stack]')!;
const lang = dialog.querySelector<HTMLSelectElement>('[data-spec-lang]')!;
const project = dialog.querySelector<HTMLInputElement>('[data-spec-name]')!;
const download = dialog.querySelector<HTMLButtonElement>('[data-spec-download]')!;
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-spec-add]')];
const known = JSON.parse(document.querySelector('#spec-known')!.textContent!) as string[];
const chinese = document.documentElement.lang === 'zh-CN';

function read(key: string) {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; }
}

function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function selection(value: unknown) {
  return normalizeSpecIds(Array.isArray(value) ? value : [], known);
}

let ids = selection(read(SPEC_STORAGE_KEY));
let data: Pick<SpecPackInput, 'techniques' | 'categories'> | undefined;
let pending: Promise<void> | undefined;
const prefs = read(SPEC_PREFS_KEY);
const share = parseSpecShare(location.search);
format.value = share.format ?? (isSpecFormat(prefs?.format) ? prefs.format : 'design-spec');
stack.value = share.stack ?? (isSpecStack(prefs?.stack) ? prefs.stack : 'tailwind');
lang.value = isSpecLang(prefs?.lang) ? prefs.lang : chinese ? 'zh' : 'en';

function renderPreview() {
  const file = specFileName(format.value as SpecPackInput['format']);
  dialog.querySelector('[data-spec-filename]')!.textContent = file;
  const sharedUrl = new URL(buildSpecShareUrl(ids, location.origin, {
    format: format.value as SpecPackInput['format'],
    stack: stack.value as SpecPackInput['stack'],
  }));
  sharedUrl.pathname = chinese ? '/zh/guides/' : '/guides/';
  if (ids.length) sharedUrl.search += '&output=' + lang.value;
  document.querySelector('#spec-share')!.textContent = ids.length ? sharedUrl.href : '';
  for (const button of dialog.querySelectorAll<HTMLButtonElement>('[data-copy-id]')) {
    button.disabled = !ids.length || (button.dataset.copyId === 'spec-preview' && !data);
  }
  download.disabled = !data || !ids.length;
  if (!data) return;
  preview.textContent = generateSpecPack({
    ...data, ids, format: format.value as SpecPackInput['format'],
    stack: stack.value as SpecPackInput['stack'], lang: lang.value as SpecPackInput['lang'],
    projectName: project.value,
  });
}

function render() {
  bar.hidden = ids.length === 0;
  bar.querySelector('[data-spec-count]')!.textContent = String(ids.length);
  dialog.querySelector('[data-spec-total]')!.textContent = ids.length + ' / ' + SPEC_BASKET_LIMIT;
  for (const button of buttons) {
    const added = ids.includes(button.dataset.specAdd!);
    button.setAttribute('aria-pressed', String(added));
    button.querySelector<HTMLElement>('[data-spec-off]')!.hidden = added;
    button.querySelector<HTMLElement>('[data-spec-on]')!.hidden = !added;
  }
  if (!dialog.open) return;
  selected.replaceChildren(...ids.map((id, index) => {
    const item = document.createElement('li');
    const guide = data?.techniques.find((technique) => technique.id === id);
    const label = document.createElement('span');
    label.textContent = guide ? chinese ? guide.name : guide.nameEn : id;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'button compact';
    remove.textContent = message('Remove');
    remove.setAttribute('aria-label', message('Remove {guide}', { guide: label.textContent }));
    remove.addEventListener('click', () => {
      save(ids.filter((value) => value !== id));
      (selected.querySelectorAll('button')[Math.min(index, ids.length - 1)] ?? dialog.querySelector('button'))?.focus();
    });
    item.append(label, remove);
    return item;
  }));
  renderPreview();
}

function save(next: string[]) {
  ids = next;
  write(SPEC_STORAGE_KEY, ids);
  render();
}

let feedbackTimer: number | undefined;
function announceLimit() {
  live.textContent = message('The pack reached its 20-guide limit.');
  live.hidden = false;
  clearTimeout(feedbackTimer);
  feedbackTimer = window.setTimeout(() => { live.hidden = true; }, 3500);
}

function loadPack(pack: string) {
  const starter = STARTER_PACKS.find(({ id }) => id === pack);
  if (!starter) return;
  if (new Set([...ids, ...starter.ids]).size > SPEC_BASKET_LIMIT) {
    announceLimit();
  }
  save(mergeSpecIds(ids, starter.ids, known));
}

function open() {
  dialog.showModal();
  render();
  if (data || pending) return;
  status.textContent = message('Loading spec preview…');
  pending = fetch('/spec-data.json').then((response) => {
    if (!response.ok) throw new Error('Spec data unavailable');
    return response.json();
  }).then((result) => {
    data = result;
    status.textContent = '';
    render();
  }).catch(() => {
    status.textContent = message('Could not load the preview. Close and reopen the pack to retry.');
  }).finally(() => { pending = undefined; });
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    const id = button.dataset.specAdd!;
    if (ids.includes(id)) save(ids.filter((value) => value !== id));
    else if (ids.length < SPEC_BASKET_LIMIT) save([...ids, id]);
    else announceLimit();
  });
}
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-starter-pack]')) {
  button.addEventListener('click', () => loadPack(button.dataset.starterPack!));
}
for (const button of document.querySelectorAll('[data-spec-clear]')) {
  button.addEventListener('click', () => {
    save([]);
    live.hidden = true;
    if (!dialog.open) (document.querySelector<HTMLButtonElement>('[data-starters] summary') ?? buttons[0])?.focus();
  });
}
bar.querySelector('[data-spec-open]')!.addEventListener('click', open);
dialog.querySelector('[data-spec-close]')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
});
download.addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([preview.textContent!], { type: 'text/markdown;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: specFileName(format.value as SpecPackInput['format']) });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
for (const input of [format, stack, lang, project]) {
  input.addEventListener('input', () => {
    write(SPEC_PREFS_KEY, { format: format.value, stack: stack.value, lang: lang.value });
    renderPreview();
  });
}
window.addEventListener('storage', (event) => {
  if (event.key !== SPEC_STORAGE_KEY && event.key !== null) return;
  ids = selection(read(SPEC_STORAGE_KEY));
  render();
});
const params = new URLSearchParams(location.search);
const output = params.get('output');
if (isSpecLang(output)) lang.value = output;
if (share.ids.length) save(mergeSpecIds(selection(share.ids), ids, known));
if (share.pack) loadPack(share.pack);
if (['spec', 'pack'].some((key) => params.has(key))) {
  if (share.format || share.stack || isSpecLang(output)) write(SPEC_PREFS_KEY, { format: format.value, stack: stack.value, lang: lang.value });
  const clean = new URL(location.href);
  for (const key of ['spec', 'pack', 'format', 'stack', 'output']) clean.searchParams.delete(key);
  history.replaceState(history.state, '', clean);
}
render();
