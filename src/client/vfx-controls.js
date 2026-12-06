const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/* sample: impact */
const impact = document.querySelector('.impact-cta');
let lastImpact = -Infinity;
impact.addEventListener('click', () => {
  const status = document.querySelector('#impact-status');
  status.textContent = 'Impact registered';
  if (reduced.matches || performance.now() - lastImpact < 400) return;
  lastImpact = performance.now();
  impact.dataset.burst = '';
  impact.dataset.frame = '';
  requestAnimationFrame(() => requestAnimationFrame(() => { delete impact.dataset.frame; }));
  setTimeout(() => { delete impact.dataset.burst; }, 260);
});
/* end sample */

/* sample: slash */
const slash = document.querySelector('.slash-card');
const slashStatus = document.querySelector('#slash-status');
let sweepTimer;
slash.addEventListener('click', () => {
  clearTimeout(sweepTimer);
  delete slash.dataset.sweep;
  requestAnimationFrame(() => {
    if (!reduced.matches) slash.dataset.sweep = '';
    slashStatus.textContent = 'Sweep activated';
    sweepTimer = setTimeout(() => { delete slash.dataset.sweep; }, 450);
  });
});
/* end sample */

/* sample: speedlines */
const speed = document.querySelector('.speed-badge');
speed.addEventListener('click', () => {
  const engaged = speed.getAttribute('aria-pressed') !== 'true';
  speed.setAttribute('aria-pressed', String(engaged));
  document.querySelector('#speed-status').textContent = engaged ? 'Focus mode on' : 'Focus mode off';
});
/* end sample */

/* sample: hitstop */
const form = document.querySelector('.hit-form');
const input = form.querySelector('input');
const message = form.querySelector('p');
let hitFrame = 0;
function clearHit() {
  cancelAnimationFrame(hitFrame);
  delete form.dataset.hitStop;
  delete form.dataset.shake;
}
input.addEventListener('input', () => {
  clearHit();
  input.removeAttribute('aria-invalid');
  delete form.dataset.error;
  message.textContent = 'Use a valid email address.';
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearHit();
  if (input.validity.valid) {
    input.removeAttribute('aria-invalid');
    delete form.dataset.error;
    message.textContent = 'Email accepted for this demo.';
    return;
  }
  form.dataset.error = '';
  input.setAttribute('aria-invalid', 'true');
  message.textContent = 'Enter a valid email address.';
  input.focus({ preventScroll: true });
  if (reduced.matches) return;
  form.dataset.hitStop = '';
  let frames = 0;
  function step() {
    if (++frames <= 3) {
      hitFrame = requestAnimationFrame(step);
      return;
    }
    delete form.dataset.hitStop;
    form.dataset.shake = '';
  }
  hitFrame = requestAnimationFrame(step);
});
form.addEventListener('animationend', () => { delete form.dataset.shake; });
/* end sample */

/* sample: spark */
const spark = document.querySelector('.spark-toggle');
let sparkTimer;
spark.addEventListener('click', () => {
  const saved = spark.getAttribute('aria-pressed') !== 'true';
  spark.setAttribute('aria-pressed', String(saved));
  spark.querySelector('span').textContent = saved ? 'Bookmarked' : 'Bookmark';
  document.querySelector('#spark-status').textContent = saved ? 'Added to bookmarks' : 'Bookmark removed';
  clearTimeout(sparkTimer);
  delete spark.dataset.spark;
  if (reduced.matches) return;
  requestAnimationFrame(() => {
    if (spark.getAttribute('aria-pressed') !== String(saved)) return;
    spark.dataset.spark = '';
    sparkTimer = setTimeout(() => { delete spark.dataset.spark; }, 330);
  });
});
/* end sample */

/* sample: chromatic */
const cyber = document.querySelector('.cyber-card');
cyber.addEventListener('pointermove', (event) => {
  if (reduced.matches || event.pointerType !== 'mouse' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const { left, top, width, height } = cyber.getBoundingClientRect();
  cyber.style.setProperty('--split-x', ((event.clientX - left) / width - .5) * 6 + 'px');
  cyber.style.setProperty('--split-y', ((event.clientY - top) / height - .5) * 4 + 'px');
  cyber.dataset.split = '';
});
cyber.addEventListener('pointerleave', () => {
  if (cyber.getAttribute('aria-pressed') !== 'true') delete cyber.dataset.split;
});
cyber.addEventListener('click', () => {
  const active = cyber.getAttribute('aria-pressed') !== 'true';
  cyber.setAttribute('aria-pressed', String(active));
  if (active && !reduced.matches) cyber.dataset.split = '';
  else delete cyber.dataset.split;
  document.querySelector('#cyber-status').textContent = active ? 'Chromatic split on' : 'Chromatic split off';
});
/* end sample */
