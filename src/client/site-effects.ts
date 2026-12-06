const root = document.documentElement;
const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const themeKey = 'uidesignmd-theme';

function setTheme(dark: boolean) {
  root.dataset.theme = dark ? 'dark' : 'light';
  button?.setAttribute('aria-pressed', String(dark));
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = dark ? '#09090b' : '#fafafa';
}

setTheme(root.dataset.theme === 'dark');
button?.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'dark');
  try { localStorage.setItem(themeKey, root.dataset.theme!); } catch {}
});
window.addEventListener('storage', (event) => {
  if (event.key === themeKey || event.key === null) setTheme(event.newValue === 'dark' || (event.newValue !== 'light' && systemTheme.matches));
});
systemTheme.addEventListener('change', () => {
  try {
    if (['dark', 'light'].includes(localStorage.getItem(themeKey) ?? '')) return;
  } catch {}
  setTheme(systemTheme.matches);
});

const fineMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
for (const card of document.querySelectorAll<HTMLElement>('[data-spotlight], [data-magnetic]')) {
  card.addEventListener('pointermove', (event) => {
    if (!fineMotion.matches || event.pointerType === 'touch') return;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    card.style.setProperty('--spot-x', x + 'px');
    card.style.setProperty('--spot-y', y + 'px');
    if (card.hasAttribute('data-magnetic')) {
      card.style.setProperty('--mag-x', (x - rect.width / 2) * .18 + 'px');
      card.style.setProperty('--mag-y', (y - rect.height / 2) * .28 + 'px');
    }
  }, { passive: true });
  if (card.hasAttribute('data-magnetic')) card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--mag-x');
    card.style.removeProperty('--mag-y');
  });
}

if (fineMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('craft-enter');
      observer.unobserve(entry.target);
    }
  });
  for (const card of document.querySelectorAll('[data-reveal]')) {
    if (card.getBoundingClientRect().top >= innerHeight) observer.observe(card);
  }
}
