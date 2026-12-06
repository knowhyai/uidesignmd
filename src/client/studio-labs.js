/* sample: shared */
function wireStudio(id, mount) {
  const root = document.querySelector(`[data-studio="${id}"]`);
  if (!root) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const target = root.querySelector('[data-target]');
  const range = root.querySelector('[data-range]');
  const action = root.querySelector('[data-action]');
  const scroll = root.querySelector('[data-scroll]');
  const value = () => range?.valueAsNumber;
  const clamp = (number, low = 0, high = 1) => Math.max(low, Math.min(high, number));
  const progress = () => clamp(scroll.scrollTop / Math.max(1, scroll.scrollHeight - scroll.clientHeight));
  if (range) range.addEventListener('input', () => {
    root.querySelector('.studio-controls output').textContent = range.value + range.dataset.unit;
  });
  const onRange = (callback) => {
    const update = () => callback(value());
    range.addEventListener('input', update);
    update();
  };
  const onScroll = (callback) => {
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        callback(progress());
      });
    };
    scroll.addEventListener('scroll', update, { passive: true });
    reduced.addEventListener('change', update);
    new ResizeObserver(update).observe(scroll);
    update();
  };
  const active = () => root.dataset.visible === 'true' && !reduced.matches && !document.hidden;
  const onActivity = (callback) => root.addEventListener('studioactivity', callback);
  const notify = () => root.dispatchEvent(new Event('studioactivity'));
  new IntersectionObserver(([entry]) => {
    root.dataset.visible = String(entry.isIntersecting);
    notify();
  }).observe(root);
  document.addEventListener('visibilitychange', notify);
  reduced.addEventListener('change', notify);
  mount({ root, target, range, action, scroll, value, clamp, reduced, fine, active, onActivity, onRange, onScroll });
}
/* end sample */

/* sample: magnetic-button */
function magneticButton({ target, value, fine, reduced, active, onActivity }) {
  const zone = target.parentElement;
  const status = zone.querySelector('output');
  let clearStatus;
  target.addEventListener('click', () => {
    status.textContent = status.dataset.success;
    clearTimeout(clearStatus);
    clearStatus = setTimeout(() => { status.textContent = ''; }, 1400);
  });
  const position = [0, 0];
  const velocity = [0, 0];
  let goal = [0, 0];
  let frame = 0;
  let last = 0;

  function animate(now) {
    frame = 0;
    const step = last ? Math.min(.018, (now - last) / 1000) : 1 / 60;
    last = now;
    for (let axis = 0; axis < 2; axis++) {
      velocity[axis] += ((goal[axis] - position[axis]) * 340 - velocity[axis] * 29) * step;
      position[axis] += velocity[axis] * step;
    }
    target.style.translate = `${position[0]}px ${position[1]}px`;
    if (position.some((point, axis) => Math.abs(point - goal[axis]) + Math.abs(velocity[axis]) > .1)) {
      frame = requestAnimationFrame(animate);
    } else {
      last = 0;
    }
  }

  function retarget(next) {
    goal = next;
    if (!frame) frame = requestAnimationFrame(animate);
  }
  zone.addEventListener('pointermove', (event) => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
    const bounds = zone.getBoundingClientRect();
    const pull = value();
    retarget([(2 * (event.clientX - bounds.left) / bounds.width - 1) * pull,
      (2 * (event.clientY - bounds.top) / bounds.height - 1) * pull * .75]);
  });
  zone.addEventListener('pointerleave', () => retarget([0, 0]));
  onActivity(() => {
    if (active()) return;
    cancelAnimationFrame(frame);
    frame = last = 0;
    position.fill(0);
    velocity.fill(0);
    goal = [0, 0];
    target.style.translate = '';
  });
}
/* end sample */

/* sample: macos-dock */
function magnificationDock({ root, fine, reduced, active, onActivity }) {
  const dock = root.querySelector('.studio-dock');
  const buttons = [...dock.querySelectorAll('button')];
  const icons = buttons.map((button) => button.querySelector('svg'));
  const reset = () => icons.forEach((icon) => { icon.style.transform = ''; });
  dock.addEventListener('pointermove', (event) => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
    buttons.forEach((button, index) => {
      const bounds = button.getBoundingClientRect();
      const distance = Math.min(1, Math.abs(event.clientX - bounds.left - bounds.width / 2) / 95);
      icons[index].style.transform = `scale(${1 + .6 * Math.cos(distance * Math.PI / 2) ** 2})`;
    });
  });
  dock.addEventListener('pointerleave', reset);
  onActivity(() => { if (!active()) reset(); });
  buttons.forEach((button) => button.addEventListener('click', () =>
    buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)))));
}
/* end sample */

/* sample: spotlight-card */
function spotlightCard({ target, onRange, fine }) {
  onRange((value) => target.style.setProperty('--radius', `${value}px`));
  target.addEventListener('pointermove', (event) => {
    if (!fine.matches || event.pointerType === 'touch') return;
    const box = target.getBoundingClientRect();
    target.style.setProperty('--x', `${event.clientX - box.left}px`);
    target.style.setProperty('--y', `${event.clientY - box.top}px`);
  });
}
/* end sample */

/* sample: tilt-3d-card */
function tiltCard({ target, value, fine, reduced, active, onActivity }) {
  const zone = target.parentElement;
  const reset = () => { target.style.transform = ''; };
  zone.addEventListener('pointermove', (event) => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
    const box = zone.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    target.style.transform = `perspective(580px) rotateX(${(.5 - y) * value() * 2}deg) rotateY(${(x - .5) * value() * 2}deg)`;
    target.style.setProperty('--x', `${x * 100}%`);
    target.style.setProperty('--y', `${y * 100}%`);
  });
  zone.addEventListener('pointerleave', reset);
  onActivity(() => { if (!active()) reset(); });
}
/* end sample */

/* sample: border-beam */
function borderBeam({ root, onRange }) {
  onRange((value) => root.style.setProperty('--duration', `${value}s`));
}
/* end sample */

/* sample: animated-beam */
function animatedBeam({ target, action, reduced, onActivity, active }) {
  const beam = target.querySelector('path + path');
  let travel;
  action.addEventListener('click', (event) => {
    travel?.cancel();
    if (reduced.matches || event.detail === 0) {
      beam.style.strokeDashoffset = beam.style.strokeDashoffset === '-65' ? '6' : '-65';
      return;
    }
    travel = beam.animate([{ strokeDashoffset: 6 }, { strokeDashoffset: -84 }], { duration: 650, easing: 'linear' });
  });
  onActivity(() => { if (!active()) travel?.cancel(); });
}
/* end sample */

/* sample: number-ticker */
function numberTicker({ root, target, action, value, active, onActivity, clamp }) {
  const total = 48250;
  const format = new Intl.NumberFormat(document.documentElement.lang, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const status = root.querySelector('[data-status]');
  let frame = 0;
  function finish() {
    cancelAnimationFrame(frame);
    target.textContent = status.textContent = format.format(total);
  }
  action.addEventListener('click', (event) => {
    cancelAnimationFrame(frame);
    if (!active() || event.detail === 0) return finish();
    const start = performance.now();
    const duration = value();
    status.textContent = '';
    function tick(now) {
      const progress = clamp((now - start) / duration);
      const spring = 1 - (1 + 6 * progress) * Math.exp(-6 * progress);
      target.textContent = format.format(Math.round(total * clamp(spring)));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else finish();
    }
    frame = requestAnimationFrame(tick);
  });
  onActivity(() => { if (!active()) finish(); });
}
/* end sample */

/* sample: text-scramble */
function textScramble({ target, action, active, fine, onActivity }) {
  const text = target.textContent;
  const glyphs = '01⌁×+-▓';
  let interval;
  function finish() {
    clearInterval(interval);
    target.textContent = text;
  }
  function play(event) {
    finish();
    if (!active() || (event.type === 'click' && event.detail === 0)) return;
    let step = 0;
    interval = setInterval(() => {
      target.textContent = [...text].map((letter, index) =>
        index < step || letter === ' ' ? letter : glyphs[(index * 3 + step) % glyphs.length]).join('');
      if (++step > text.length) finish();
    }, 32);
  }
  action.addEventListener('click', play);
  target.addEventListener('pointerenter', (event) => { if (fine.matches) play(event); });
  onActivity(() => { if (!active()) finish(); });
}
/* end sample */

/* sample: blur-word-stagger */
function blurStagger({ target, action, active, onActivity }) {
  let animations = [];
  const stop = () => animations.forEach((animation) => animation.cancel());
  action.addEventListener('click', (event) => {
    stop();
    if (!active() || event.detail === 0) return;
    animations = [...target.querySelectorAll('[data-word]')].map((word, index) => word.animate([
      { opacity: .16, filter: 'blur(4px)', transform: 'translateY(5px)' },
      { opacity: 1, filter: 'blur(0)', transform: 'translateY(0)' },
    ], { duration: 245, delay: index * 47, fill: 'backwards', easing: 'cubic-bezier(.23,1,.32,1)' }));
  });
  onActivity(() => { if (!active()) stop(); });
}
/* end sample */

/* sample: morphing-dialog */
function morphingDialog({ root, target, reduced }) {
  const dialog = root.querySelector('dialog');
  target.addEventListener('click', (event) => {
    const from = target.getBoundingClientRect();
    dialog.showModal();
    if (reduced.matches || event.detail === 0) return;
    const to = dialog.getBoundingClientRect();
    dialog.animate([
      { transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${Math.max(.65, from.width / to.width)})`, opacity: .4 },
      { transform: 'none', opacity: 1 },
    ], { duration: 280, easing: 'cubic-bezier(.23,1,.32,1)' });
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => target.focus());
}
/* end sample */

/* sample: spring-accordion */
function springAccordion({ target }) {
  const body = target.nextElementSibling;
  target.addEventListener('click', (event) => {
    const open = target.getAttribute('aria-expanded') === 'true';
    target.parentElement.toggleAttribute('data-instant', event.detail === 0);
    target.setAttribute('aria-expanded', String(!open));
    body.setAttribute('aria-hidden', String(open));
  });
}
/* end sample */

/* sample: copy-morph-button */
function copyMorph({ target, active }) {
  const status = target.nextElementSibling;
  let timer;
  let particle;
  target.addEventListener('click', async (event) => {
    try {
      await navigator.clipboard.writeText(target.previousElementSibling.textContent);
      status.textContent = status.dataset.success;
      target.toggleAttribute('data-instant', event.detail === 0);
      target.dataset.copied = '';
      clearTimeout(timer);
      timer = setTimeout(() => { delete target.dataset.copied; }, 1100);
      if (active() && event.detail !== 0) {
        particle?.cancel();
        particle = target.querySelector('.studio-burst').animate([
          { opacity: .9, transform: 'translate(1px, -2px) scale(.95)' },
          { opacity: 0, transform: 'translate(14px, -16px) scale(1.2)' },
        ], { duration: 230, easing: 'cubic-bezier(.23,1,.32,1)' });
      }
    } catch {
      status.textContent = status.dataset.failure;
    }
  });
}
/* end sample */

/* sample: velocity-marquee */
function velocityMarquee({ root, action, scroll, value, fine, active, onActivity, clamp }) {
  const tracks = [...root.querySelectorAll('[data-track]')];
  const wrap = (position, width) => ((position % width) + width) % width;
  let frame = 0;
  let lastFrame = 0;
  let lastScroll = scroll.scrollTop;
  let lastScrollTime = performance.now();
  let speed = 0;
  let travel = 0;
  let direction = 1;
  let hovering = false;

  function tick(now) {
    if (lastFrame) {
      const elapsed = Math.min(.05, (now - lastFrame) / 1000);
      travel += (direction * value() + speed) * elapsed;
      speed *= .94;
      tracks.forEach((track, index) => {
        const width = track.firstElementChild.offsetWidth || 1;
        track.style.transform = `translateX(${-wrap(index ? -travel : travel, width)}px)`;
      });
    }
    lastFrame = now;
    frame = requestAnimationFrame(tick);
  }
  function update() {
    if (active() && !hovering && action.getAttribute('aria-pressed') === 'false') {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = lastFrame = 0;
    }
  }
  scroll.addEventListener('scroll', () => {
    const delta = scroll.scrollTop - lastScroll;
    lastScroll = scroll.scrollTop;
    if (!delta) return;
    direction = Math.sign(delta);
    const time = performance.now();
    speed = clamp(delta / Math.max(16, time - lastScrollTime) * 330, -180, 180);
    lastScrollTime = time;
  }, { passive: true });
  scroll.addEventListener('pointerenter', () => { hovering = fine.matches; update(); });
  scroll.addEventListener('pointerleave', () => { hovering = false; update(); });
  action.addEventListener('click', () => {
    action.setAttribute('aria-pressed', String(action.getAttribute('aria-pressed') === 'false'));
    update();
  });
  onActivity(update);
}
/* end sample */

/* sample: word-highlight-scroll */
function wordHighlight({ root, reduced, onScroll }) {
  const words = [...root.querySelectorAll('[data-passage-word]')];
  onScroll((progress) => words.forEach((word, index) =>
    word.toggleAttribute('data-pending', !reduced.matches && index > Math.floor(progress * (words.length - 1)))));
}
/* end sample */

/* sample: perspective-tilt-scroll */
function perspectiveTilt({ target, reduced, onScroll }) {
  onScroll((progress) => {
    target.style.transform = reduced.matches ? '' : `perspective(420px) rotateX(${30 * (1 - progress)}deg) scale(${.9 + progress * .1})`;
  });
}
/* end sample */

/* sample: progressive-blur-edge */
function progressiveBlur({ root, onRange }) {
  onRange((value) => root.style.setProperty('--blur', `${value}px`));
}
/* end sample */

/* sample: bento-stagger-reveal */
function bentoReveal({ target, action, scroll, reduced }) {
  let animations = [];
  function replay() {
    animations.forEach((animation) => animation.cancel());
    if (reduced.matches) return;
    animations = [...target.children].map((tile, index) =>
      tile.animate([{ opacity: .12, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 230, delay: 45 * index, fill: 'backwards', easing: 'cubic-bezier(.23,1,.32,1)' }));
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    replay();
  }, { root: scroll, threshold: .7 });
  observer.observe(target);
  action.addEventListener('click', (event) => {
    observer.disconnect();
    scroll.scrollTop = scroll.scrollHeight;
    if (event.detail !== 0) replay();
  });
}
/* end sample */

/* sample: scroll-comparison-slider */
function comparisonSlider({ target, range, onRange, onScroll }) {
  const set = (value) => target.style.setProperty('--split', `${value}%`);
  onRange(set);
  let previous = 0;
  onScroll((progress) => {
    if (previous === progress) return;
    previous = progress;
    range.value = String(Math.round(progress * 100));
    range.dispatchEvent(new Event('input'));
  });
}
/* end sample */

/* sample: dot-grid-ripple */
function dotGrid({ root, target, action, active, onActivity }) {
  const context = target.getContext('2d');
  const width = target.width;
  const height = target.height;
  let frame = 0;
  let point = [width / 2, height / 2];

  function draw(elapsed = Infinity) {
    const palette = getComputedStyle(root);
    const dot = palette.getPropertyValue('--stage-muted');
    const ink = palette.getPropertyValue('--stage-accent');
    context.clearRect(0, 0, width, height);
    for (let x = 10; x < width; x += 12) {
      for (let y = 9; y < height; y += 12) {
        const distance = Math.hypot(x - point[0], y - point[1]);
        const wave = Math.max(0, 1 - Math.abs(distance - elapsed * .32) / 24) * Math.max(0, 1 - elapsed / 750);
        context.beginPath();
        context.fillStyle = wave > .16 ? ink : dot;
        context.globalAlpha = .42 + wave * .58;
        context.arc(x, y, 1.35 + wave * 2.3, 0, Math.PI * 2);
        context.fill();
      }
    }
  }
  function pulse(x, y, animate) {
    cancelAnimationFrame(frame);
    point = [x, y];
    if (!animate || !active()) return draw(0);
    const start = performance.now();
    function tick(now) {
      draw(now - start);
      if (now - start < 750) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  target.addEventListener('pointerdown', (event) => {
    const bounds = target.getBoundingClientRect();
    pulse((event.clientX - bounds.left) * width / bounds.width, (event.clientY - bounds.top) * height / bounds.height, true);
  });
  action.addEventListener('click', (event) => pulse(width / 2, height / 2, event.detail !== 0));
  onActivity(() => { if (!active()) cancelAnimationFrame(frame); draw(); });
  new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  draw();
}
/* end sample */

/* sample: aurora-mesh-card */
function auroraMesh({ root, onRange }) {
  onRange((value) => root.style.setProperty('--glow', String(value / 100)));
}
/* end sample */

/* sample: liquid-glass-surface */
function liquidGlass({ root, onRange }) {
  onRange((value) => root.style.setProperty('--frost', `${value}px`));
}
/* end sample */

/* sample: sonar-pulse-radar */
function sonarRadar({ root, action, onRange }) {
  onRange((value) => root.style.setProperty('--cadence', `${value}s`));
  action.addEventListener('click', () => action.setAttribute('aria-pressed', String(root.toggleAttribute('data-paused'))));
}
/* end sample */

const specimens = {
  'magnetic-button': magneticButton, 'macos-dock': magnificationDock, 'spotlight-card': spotlightCard,
  'tilt-3d-card': tiltCard, 'border-beam': borderBeam, 'animated-beam': animatedBeam,
  'number-ticker': numberTicker, 'text-scramble': textScramble, 'blur-word-stagger': blurStagger,
  'morphing-dialog': morphingDialog, 'spring-accordion': springAccordion, 'copy-morph-button': copyMorph,
  'velocity-marquee': velocityMarquee, 'word-highlight-scroll': wordHighlight, 'perspective-tilt-scroll': perspectiveTilt,
  'progressive-blur-edge': progressiveBlur, 'bento-stagger-reveal': bentoReveal, 'scroll-comparison-slider': comparisonSlider,
  'dot-grid-ripple': dotGrid, 'aurora-mesh-card': auroraMesh, 'liquid-glass-surface': liquidGlass, 'sonar-pulse-radar': sonarRadar,
};
for (const [id, mount] of Object.entries(specimens)) wireStudio(id, mount);
