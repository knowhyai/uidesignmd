/** Attach to a scroll container and a labeled native progress element. */
export function observeReadingProgress(viewport, progress) {
  function update() {
    const total = viewport.scrollHeight - viewport.clientHeight;
    progress.value = total > 0 ? Math.max(0, Math.min(100, 100 * viewport.scrollTop / total)) : 100;
  }
  const observer = new ResizeObserver(update);
  observer.observe(viewport);
  const content = viewport.firstElementChild;
  if (content) observer.observe(content);
  viewport.addEventListener('scroll', update, { passive: true });
  update();
  return () => {
    observer.disconnect();
    viewport.removeEventListener('scroll', update);
  };
}

/** Animate an already-applied state change without changing the selection. */
export function playBookmarkBurst(button) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  button.dataset.burst = '';
  const timer = setTimeout(() => { delete button.dataset.burst; }, 275);
  return () => {
    clearTimeout(timer);
    delete button.dataset.burst;
  };
}

/** A controlled bookmark. Wire onChange to the state owner. Call setPressed on readback. */
export function bindBookmark(button, onChange) {
  let clearBurst = () => {};
  function setPressed(pressed, animate = false) {
    const before = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(pressed));
    if (before === pressed) return;
    clearBurst();
    if (pressed && animate) clearBurst = playBookmarkBurst(button);
  }
  function activate() {
    onChange(button.getAttribute('aria-pressed') !== 'true');
  }
  button.addEventListener('click', activate);
  return {
    setPressed,
    destroy() {
      clearBurst();
      button.removeEventListener('click', activate);
    },
  };
}
