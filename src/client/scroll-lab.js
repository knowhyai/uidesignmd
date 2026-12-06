/* sample: driver */
for (const frame of document.querySelectorAll('.scroll-frame')) {
  const viewport = frame.closest('.lab-demo');
  const button = viewport.querySelector('[data-auto-scroll]');
  const output = viewport.querySelector('.scroll-progress');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const horizontal = frame.classList.contains('snap-frame');
  const axis = horizontal ? 'scrollLeft' : 'scrollTop';
  const max = () => horizontal ? frame.scrollWidth - frame.clientWidth : frame.scrollHeight - frame.clientHeight;
  const track = frame.querySelector('.horizontal-track');
  const chapter = frame.querySelector('[data-chapter]');
  const captions = ['Introduction', 'Structure', 'Conclusion'];
  let animation = 0;
  let lastProgress = -1;

  function update() {
    const progress = Math.max(0, Math.min(1, frame[axis] / Math.max(1, max())));
    frame.style.setProperty('--p', progress.toFixed(4));
    if (track) {
      const travel = Math.max(0, track.scrollWidth - frame.clientWidth);
      frame.style.setProperty('--track-travel', travel + 'px');
    }
    const percent = Math.round(progress * 100);
    if (percent !== lastProgress) {
      output.textContent = percent + '%';
      lastProgress = percent;
    }
    if (chapter) chapter.textContent = captions[Math.min(2, Math.floor(progress * 3))];
  }

  function stop() {
    cancelAnimationFrame(animation);
    animation = 0;
    delete frame.dataset.playing;
    button.textContent = 'Auto-scroll demo';
    button.setAttribute('aria-pressed', 'false');
  }

  button.addEventListener('click', () => {
    if (animation) {
      stop();
      return;
    }
    if (reduced.matches) {
      frame[axis] = frame[axis] >= max() - 1 ? 0 : max();
      update();
      return;
    }
    frame.dataset.playing = '';
    frame[axis] = 0;
    const start = performance.now();
    const duration = 3000;
    button.textContent = 'Pause demo';
    button.setAttribute('aria-pressed', 'true');
    const tick = (time) => {
      const elapsed = Math.min(1, (time - start) / duration);
      frame[axis] = Math.round(max() * elapsed);
      if (elapsed < 1) animation = requestAnimationFrame(tick);
      else stop();
    };
    animation = requestAnimationFrame(tick);
  });
  frame.addEventListener('scroll', update, { passive: true });
  frame.addEventListener('wheel', stop, { passive: true });
  frame.addEventListener('pointerdown', stop);
  frame.addEventListener('focus', stop);
  frame.addEventListener('keydown', stop);
  reduced.addEventListener('change', stop);
  new ResizeObserver(update).observe(frame);
  update();
}
/* end sample */
