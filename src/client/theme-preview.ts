import { message } from './locale.js';

type Mode = 'light' | 'dark';
type PreviewTheme = { mode: Mode; light: Record<string, string>; dark: Record<string, string> };

for (const root of document.querySelectorAll<HTMLElement>('[data-theme-preview]')) {
  const data = JSON.parse(root.querySelector('[data-theme-data]')!.textContent!) as Record<string, PreviewTheme>;
  const canvas = root.querySelector<HTMLElement>('[data-theme-workspace]')!;
  const select = root.querySelector<HTMLSelectElement>('[data-theme-select]');
  const appearance = root.querySelector<HTMLSelectElement>('[data-theme-appearance]');
  const presets = [...root.querySelectorAll<HTMLButtonElement>('[data-theme-preset]')];
  const files = root.querySelectorAll<HTMLAnchorElement>('[data-theme-file]');
  const copyPrompt = root.querySelector<HTMLButtonElement>('[data-theme-copy]');
  const reference = root.querySelector<HTMLAnchorElement>('[data-theme-reference]');
  const initial = canvas.dataset.brand!;
  let selected = initial;
  const locale = document.documentElement.lang === 'zh-CN' ? '/zh' : '';
  let pointerSelection = false;

  function update(slug: string, motion = false) {
    if (!Object.hasOwn(data, slug)) return;
    selected = slug;
    const theme = data[slug];
    const choice = appearance?.value;
    const mode = choice === 'light' || choice === 'dark' ? choice : theme.mode;
    canvas.toggleAttribute('data-theme-motion', motion);
    canvas.dataset.brand = slug;
    canvas.dataset.previewMode = mode;
    for (const [key, value] of Object.entries(theme[mode])) canvas.style.setProperty('--' + key, value);
    if (select) select.value = slug;
    for (const preset of presets) preset.setAttribute('aria-pressed', String(preset.dataset.themePreset === slug));
    const directory = `/design-md/${slug}/`;
    for (const file of files) {
      const prefix = file.dataset.themeFile === 'prompt.txt' ? locale : '';
      file.href = prefix + directory + file.dataset.themeFile;
    }
    if (copyPrompt) copyPrompt.dataset.copyUrl = locale + directory + 'prompt.txt';
    if (reference) reference.pathname = locale + directory;
    for (const swatch of root.querySelectorAll<HTMLElement>('[data-token-swatch]')) {
      swatch.style.backgroundColor = theme[mode][swatch.dataset.tokenSwatch!];
    }
    for (const value of root.querySelectorAll<HTMLElement>('[data-token-value]')) {
      value.textContent = theme[mode][value.dataset.tokenValue!];
    }
  }

  for (const control of [select, appearance]) {
    control?.addEventListener('pointerdown', () => { pointerSelection = true; });
    control?.addEventListener('keydown', () => { pointerSelection = false; });
    control?.addEventListener('change', () => update(control === select ? select!.value : selected, pointerSelection));
  }
  for (const preset of presets) {
    preset.addEventListener('click', (event) => update(preset.dataset.themePreset!, event.detail > 0));
  }
  // Restore the server-rendered selection after browser history or native form restoration.
  if (select) select.value = initial;
  if (appearance) appearance.value = 'reference';

  const form = root.querySelector<HTMLFormElement>('[data-workspace-invite]')!;
  const email = form.querySelector<HTMLInputElement>('input[type=email]')!;
  const toast = root.querySelector<HTMLElement>('[data-workspace-toast]')!;
  const toastText = root.querySelector<HTMLElement>('[data-workspace-toast-text]')!;
  const dismiss = root.querySelector<HTMLButtonElement>('[data-workspace-dismiss]')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const invite = root.querySelector<HTMLButtonElement>('[data-workspace-cta]')!;
  invite.disabled = false;
  submit.disabled = false;
  invite.addEventListener('click', () => email.focus());
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.reset();
    toast.toggleAttribute('data-open', true);
    dismiss.tabIndex = 0;
    toastText.textContent = message('Demo invite created.');
  });
  dismiss.addEventListener('click', () => {
    toast.removeAttribute('data-open');
    dismiss.tabIndex = -1;
    toastText.textContent = '';
    submit.focus({ preventScroll: true });
  });
}
