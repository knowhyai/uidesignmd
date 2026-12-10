/* sample: base */
const tasteMotion = matchMedia('(min-width: 781px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const tasteAnimations = new Set();

function playTaste(element, frames, timing) {
  if (!tasteMotion.matches) return;
  for (const running of element.getAnimations()) {
    if (tasteAnimations.has(running)) running.cancel();
  }
  const animation = element.animate(frames, timing);
  tasteAnimations.add(animation);
  const clear = () => tasteAnimations.delete(animation);
  animation.finished.then(clear, clear);
}

tasteMotion.addEventListener('change', () => {
  if (!tasteMotion.matches) {
    for (const animation of tasteAnimations) animation.cancel();
  }
});
/* end sample */

/* sample: bayer-dither-surface */
{
  const stage = document.querySelector('[data-taste="bayer-dither-surface"]');
  const canvas = stage.querySelector('canvas');
  const dial = stage.querySelector('input');
  const context = canvas.getContext('2d');
  const thresholds = [
    [0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5],
  ];
  if (context) {
    function paint() {
      const { width, height } = canvas;
      const styles = getComputedStyle(canvas);
      context.fillStyle = styles.getPropertyValue('--taste-paper').trim();
      context.fillRect(0, 0, width, height);
      context.fillStyle = styles.getPropertyValue('--taste-line').trim();
      const density = Number(dial.value) / 100;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const level = (x / width * .8 + y / height * .2) * density;
          if (level > (thresholds[y % 4][x % 4] + .5) / 16) context.fillRect(x, y, 1, 1);
        }
      }
    }
    dial.closest('label').hidden = false;
    dial.addEventListener('input', paint);
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    paint();
  }
}
/* end sample */

/* sample: fluted-glass-refraction */
{
  const stage = document.querySelector('[data-taste="fluted-glass-refraction"]');
  const glass = stage.querySelector('.taste-glass');
  const dial = stage.querySelector('input');
  dial.closest('label').hidden = false;
  dial.addEventListener('input', () => glass.style.setProperty('--refraction', dial.value + 'px'));
}
/* end sample */

/* sample: contour-terrain-lines */
{
  const stage = document.querySelector('[data-taste="contour-terrain-lines"]');
  const contour = stage.querySelector('svg');
  const button = stage.querySelector('button');
  button.hidden = false;
  button.addEventListener('click', () => {
    playTaste(contour, [
      { transform: 'scale(1)' }, { transform: 'scale(1.065)' }, { transform: 'scale(1)' },
    ], { duration: 1350, easing: 'ease-in-out' });
  });
}
/* end sample */

/* sample: dot-matrix-pulse-grid */
{
  const stage = document.querySelector('[data-taste="dot-matrix-pulse-grid"]');
  const wave = stage.querySelector('.taste-matrix-wave');
  const trigger = stage.querySelector('button');
  const status = stage.querySelector('output');
  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    stage.setAttribute('data-pulse', '');
    status.hidden = false;
    playTaste(wave, [
      { opacity: .75, transform: 'scale(.1)' },
      { opacity: .25, offset: .45 },
      { opacity: 0, transform: 'scale(2.1)' },
    ], { duration: 630, easing: 'ease-out' });
  });
}
/* end sample */

/* sample: hero-line-entrance */
{
  const stage = document.querySelector('[data-taste="hero-line-entrance"]');
  const button = stage.querySelector('button');
  button.hidden = false;
  button.addEventListener('click', () => {
    stage.querySelectorAll('strong span').forEach((line, index) => {
      playTaste(line, [
        { opacity: .25, transform: 'translateY(.45em)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { delay: 95 * index, duration: 320, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
    });
  });
}
/* end sample */

/* sample: iris-clip-reveal */
{
  const stage = document.querySelector('[data-taste="iris-clip-reveal"]');
  const frame = stage.querySelector('.taste-iris-frame');
  const button = stage.querySelector('button');
  button.hidden = false;
  button.addEventListener('click', () => {
    playTaste(frame, [
      { clipPath: 'circle(7% at 52% 55%)' },
      { clipPath: 'circle(78% at 52% 55%)' },
    ], { duration: 500, easing: 'cubic-bezier(.2,.7,.3,1)' });
  });
}
/* end sample */

/* sample: cursor-spotlight-surface */
{
  const stage = document.querySelector('[data-taste="cursor-spotlight-surface"]');
  const panel = stage.querySelector('.taste-spotlight');
  const button = stage.querySelector('button');
  let frame = 0;
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    panel.removeAttribute('data-tracking');
  }
  panel.addEventListener('pointermove', (event) => {
    if (!tasteMotion.matches || event.pointerType !== 'mouse') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = panel.getBoundingClientRect();
      panel.style.setProperty('--light-x', event.clientX - bounds.left + 'px');
      panel.style.setProperty('--light-y', event.clientY - bounds.top + 'px');
      panel.setAttribute('data-tracking', '');
    });
  }, { passive: true });
  panel.addEventListener('pointerleave', reset);
  panel.addEventListener('pointercancel', reset);
  tasteMotion.addEventListener('change', reset);
  button.hidden = false;
  button.addEventListener('click', () => {
    button.setAttribute('aria-pressed', String(stage.toggleAttribute('data-outline')));
  });
}
/* end sample */

/* sample: word-scroll-highlight */
{
  const reader = document.querySelector('[data-taste="word-scroll-highlight"] .taste-reader');
  const statement = reader.querySelector('.taste-statement');
  const phrase = statement.textContent.trim();
  const words = [];
  let frame = 0;
  if (typeof Intl.Segmenter === 'function') {
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    const accessible = document.createElement('span');
    accessible.className = 'sr-only';
    accessible.textContent = phrase;
    for (const { segment, isWordLike } of new Intl.Segmenter(document.documentElement.lang, { granularity: 'word' }).segment(phrase)) {
      if (isWordLike) {
        const word = document.createElement('span');
        word.textContent = segment;
        words.push(word);
        visual.append(word);
      } else {
        visual.append(segment);
      }
    }
    statement.replaceChildren(visual, accessible);
    function highlight() {
      const distance = reader.scrollHeight - reader.clientHeight;
      const count = reader.hasAttribute('data-scroll-ready') && distance > 0
        ? Math.floor((reader.scrollTop + 1) / distance * words.length)
        : 0;
      words.forEach((word, index) => word.toggleAttribute('data-lit', index < count));
    }
    function sync() {
      reader.toggleAttribute('data-scroll-ready', tasteMotion.matches);
      reader.tabIndex = tasteMotion.matches ? 0 : -1;
      highlight();
    }
    reader.addEventListener('scroll', () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(highlight);
    }, { passive: true });
    tasteMotion.addEventListener('change', sync);
    sync();
  }
}
/* end sample */
