import { message } from './locale.js';

const status = document.querySelector('#clipboard-status');
const resetTimers = new WeakMap<HTMLButtonElement, number>();

function fallbackCopy(value: string) {
  const previous = document.activeElement as HTMLElement | null;
  const field = document.createElement('textarea');
  field.value = value;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none';
  (previous?.closest('dialog[open]') ?? document.body).append(field);
  field.select();
  try {
    if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
  } finally {
    field.remove();
    previous?.focus({ preventScroll: true });
  }
}

document.addEventListener('click', async (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('button[data-copy],button[data-copy-id],button[data-copy-url]');
  if (!button || button.getAttribute('aria-busy') === 'true') return;
  const label = button.querySelector<HTMLElement>('[data-copy-label]');
  if (!label) return;

  button.setAttribute('aria-busy', 'true');
  const original = label.dataset.original ?? label.textContent ?? 'Copy';
  label.dataset.original = original;
  window.clearTimeout(resetTimers.get(button));
  try {
    let value = button.dataset.copy ?? document.getElementById(button.dataset.copyId ?? '')?.textContent;
    if (button.dataset.copyUrl) {
      const response = await fetch(button.dataset.copyUrl);
      if (!response.ok) throw new Error('Download unavailable');
      value = await response.text();
    }
    if (!value) throw new Error('Nothing to copy');
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      fallbackCopy(value);
    }
    label.textContent = message('Copied ✓');
    if (status) status.textContent = message('Copied to clipboard.');
  } catch {
    label.textContent = message('Copy failed');
    if (status) status.textContent = message('Copy failed. Select the text or use the download link.');
  } finally {
    button.removeAttribute('aria-busy');
    resetTimers.set(button, window.setTimeout(() => { label.textContent = original; }, 1800));
  }
});
