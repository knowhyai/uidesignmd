const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/* sample: press */
const press = document.querySelector<HTMLElement>('.press-stage')!;
const duration = press.querySelector<HTMLInputElement>('[name="duration"]')!;
const scale = press.querySelector<HTMLInputElement>('[name="scale"]')!;
press.addEventListener('input', () => {
  press.style.setProperty('--press-duration', `${duration.value}ms`);
  press.style.setProperty('--press-scale', scale.value);
  press.querySelector('output[for="press-duration"]')!.textContent = `${duration.value} ms`;
  press.querySelector('output[for="press-scale"]')!.textContent = scale.value;
});
/* end sample */

/* sample: popover */
const stage = document.querySelector<HTMLElement>('.pop-stage')!;
const popup = stage.querySelector<HTMLElement>('.pop-panel')!;
const triggers = [...stage.querySelectorAll<HTMLButtonElement>('.pop-trigger')];
let trigger: HTMLButtonElement | undefined;
function closePopover(restore = false) {
  popup.dataset.open = 'false';
  popup.setAttribute('aria-hidden', 'true');
  trigger?.setAttribute('aria-expanded', 'false');
  if (restore) trigger?.focus();
  trigger = undefined;
}
for (const button of triggers) {
  button.addEventListener('click', () => {
    const same = button === trigger;
    closePopover();
    if (same) return;
    const [vertical, horizontal] = button.dataset.corner!;
    const side = horizontal === 'l' ? 'left' : 'right';
    const edge = vertical === 't' ? 'top' : 'bottom';
    popup.dataset.side = side;
    popup.dataset.edge = edge;
    popup.style.setProperty('--anchor-origin', `${side} ${edge}`);
    popup.dataset.open = 'true';
    popup.setAttribute('aria-hidden', 'false');
    popup.textContent = `Opened from ${edge} ${side}`;
    button.setAttribute('aria-expanded', 'true');
    trigger = button;
  });
}
stage.querySelector<HTMLInputElement>('.pop-mode input')!.addEventListener('change', (event) => {
  stage.dataset.naive = String((event.target as HTMLInputElement).checked);
});
document.addEventListener('pointerdown', (event) => {
  if (!stage.contains(event.target as Node)) closePopover();
});
stage.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closePopover(true);
});
/* end sample */

/* sample: morph */
const morph = document.querySelector<HTMLButtonElement>('.morph-button')!;
const status = document.querySelector<HTMLElement>('#morph-status')!;
function setMorph(state: string, label: string) {
  morph.dataset.state = state;
  morph.setAttribute('aria-label', label);
  status.textContent = state === 'idle' ? 'Ready to save' : label;
}
morph.addEventListener('click', () => {
  if (morph.dataset.state !== 'idle') return;
  morph.setAttribute('aria-busy', 'true');
  setMorph('saving', 'Saving…');
  setTimeout(() => {
    morph.removeAttribute('aria-busy');
    setMorph('saved', 'Saved ✓');
  }, 640);
  setTimeout(() => setMorph('idle', 'Save changes'), 2000);
});
/* end sample */

/* sample: segmented */
const tabs = document.querySelector<HTMLElement>('.clip-tabs')!;
const tabButtons = [...tabs.querySelectorAll<HTMLButtonElement>('button')];
const tabPreview = document.querySelector<HTMLElement>('#segment-content')!;
function chooseTab(index: number) {
  tabButtons.forEach((button, n) => {
    button.setAttribute('aria-selected', String(n === index));
    button.tabIndex = n === index ? 0 : -1;
  });
  tabs.style.setProperty('--clip-left', `${index * 100 / 3}%`);
  tabs.style.setProperty('--clip-right', `${(2 - index) * 100 / 3}%`);
  tabPreview.setAttribute('aria-labelledby', tabButtons[index].id);
  tabPreview.textContent = `${tabButtons[index].textContent} selected`;
}
tabButtons.forEach((button, index) => {
  button.addEventListener('click', () => chooseTab(index));
  button.addEventListener('keydown', (event) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = { ArrowRight: (index + 1) % 3, ArrowLeft: (index + 2) % 3, Home: 0, End: 2 }[event.key]!;
    chooseTab(next);
    tabButtons[next].focus();
  });
});

const hold = document.querySelector<HTMLButtonElement>('.hold-delete')!;
const holdLabel = hold.querySelector('span')!;
let heldAt = 0;
let holdTimer = 0;
let holdPointer: number | undefined;
function cancelHold() {
  clearTimeout(holdTimer);
  if (heldAt) {
    const progress = Math.min((performance.now() - heldAt) / 2000, 1);
    hold.style.setProperty('--hold-progress', String(progress));
    hold.dataset.hold = 'false';
    hold.getBoundingClientRect();
    hold.style.setProperty('--hold-progress', '0');
  }
  heldAt = 0;
  holdPointer = undefined;
}
function startHold() {
  if (heldAt || hold.dataset.deleted === 'true') return;
  heldAt = performance.now();
  hold.dataset.hold = 'true';
  holdTimer = window.setTimeout(() => {
    cancelHold();
    hold.dataset.deleted = 'true';
    holdLabel.textContent = 'Reset item';
    document.querySelector('#hold-status')!.textContent = 'Demo item deleted.';
  }, 2000);
}
hold.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  if (hold.dataset.deleted === 'true') return;
  holdPointer = event.pointerId;
  hold.setPointerCapture(event.pointerId);
  startHold();
});
hold.addEventListener('pointerup', (event) => {
  if (holdPointer === event.pointerId) {
    event.preventDefault();
    cancelHold();
  }
});
let resetAllowed = false;
hold.addEventListener('pointerdown', () => { resetAllowed = hold.dataset.deleted === 'true'; });
hold.addEventListener('pointercancel', cancelHold);
hold.addEventListener('lostpointercapture', cancelHold);
hold.addEventListener('blur', cancelHold);
hold.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') cancelHold();
  if ([' ', 'Enter'].includes(event.key) && hold.dataset.deleted !== 'true') {
    event.preventDefault();
    if (!event.repeat) startHold();
  }
});
hold.addEventListener('keyup', (event) => {
  if ([' ', 'Enter'].includes(event.key) && heldAt) {
    event.preventDefault();
    cancelHold();
  }
});
hold.addEventListener('click', (event) => {
  if (hold.dataset.deleted === 'true' && (resetAllowed || event.detail === 0)) {
    hold.dataset.deleted = 'false';
    holdLabel.textContent = 'Hold to delete';
    document.querySelector('#hold-status')!.textContent = 'Demo item restored.';
  }
});
/* end sample */

/* sample: toast */
const stack = document.querySelector<HTMLElement>('.toast-stack')!;
const spawn = document.querySelector<HTMLButtonElement>('[data-spawn-toast]')!;
let toastCount = 0;
const liveToasts: HTMLElement[] = [];
function layoutToasts() {
  liveToasts.forEach((toast, i) => {
    toast.style.setProperty('--layer', String(i));
    toast.style.zIndex = String(4 - i);
  });
}
function dismissToast(toast: HTMLElement) {
  const index = liveToasts.indexOf(toast);
  if (index < 0) return;
  liveToasts.splice(index, 1);
  if (toast.contains(document.activeElement)) spawn.focus();
  toast.dataset.leaving = '';
  toast.inert = true;
  layoutToasts();
  setTimeout(() => toast.remove(), 300);
}
spawn.addEventListener('click', () => {
  const toast = document.createElement('div');
  toast.className = 'toast-item';
  const label = document.createElement('span');
  label.textContent = `Update ${++toastCount} saved`;
  label.setAttribute('role', 'status');
  const dismiss = document.createElement('button');
  dismiss.className = 'button compact';
  dismiss.type = 'button';
  dismiss.textContent = 'Dismiss';
  dismiss.setAttribute('aria-label', `Dismiss update ${toastCount}`);
  dismiss.addEventListener('click', () => dismissToast(toast));
  toast.append(label, dismiss);
  stack.prepend(toast);
  liveToasts.unshift(toast);
  if (liveToasts.length > 3) dismissToast(liveToasts.at(-1)!);
  layoutToasts();
  setTimeout(() => {
    if (!stack.matches(':hover,:focus-within')) dismissToast(toast);
  }, 6000);
});
/* end sample */

/* sample: spring */
const spring = document.querySelector<HTMLElement>('.spring-stage')!;
const rail = spring.querySelector<HTMLElement>('.spring-rail')!;
const ball = spring.querySelector<HTMLButtonElement>('.spring-ball')!;
const curve = spring.querySelector<SVGPathElement>('.spring-curve path')!;
const springOutput = spring.querySelector<HTMLOutputElement>('.spring-status output')!;
const springInputs = [...spring.querySelectorAll<HTMLInputElement>('input')];

function parameters() {
  const [stiffness, damping, mass] = springInputs.map((input) => Number(input.value));
  return { stiffness, damping, mass };
}
function drawCurve() {
  const { stiffness, damping, mass } = parameters();
  let x = 0;
  let velocity = 0;
  let d = 'M 0 48';
  for (let i = 1; i <= 150; i++) {
    const acceleration = (stiffness * (1 - x) - damping * velocity) / mass;
    velocity += acceleration * .008;
    x += velocity * .008;
    d += ` L ${i * 2} ${48 - 31 * x}`;
  }
  curve.setAttribute('d', d);
  springOutput.value = `ζ ${(damping / (2 * Math.sqrt(stiffness * mass))).toFixed(2)}`;
}
let position = 0;
let speed = 0;
let target = 0;
let frame = 0;
let dragStart: number | undefined;
let moved = false;
function renderBall() {
  rail.style.setProperty('--spring-x', `${position * Math.max(0, rail.clientWidth - 77)}px`);
}
function moveBall(next: number) {
  target = next;
  cancelAnimationFrame(frame);
  if (reduced.matches) {
    position = target;
    speed = 0;
    renderBall();
    return;
  }
  let last = performance.now();
  function tick(now: number) {
    const { stiffness, damping, mass } = parameters();
    const step = Math.min((now - last) / 1000, .032) / 4;
    last = now;
    for (let substep = 0; substep < 4; substep++) {
      speed += ((stiffness * (target - position) - damping * speed) / mass) * step;
      position += speed * step;
    }
    if (Math.abs(target - position) > .001 || Math.abs(speed) > .004) {
      frame = requestAnimationFrame(tick);
    } else {
      position = target;
      speed = 0;
    }
    renderBall();
  }
  frame = requestAnimationFrame(tick);
}
const toggleBall = () => moveBall(target > .5 ? .05 : .85);
ball.addEventListener('pointerdown', (event) => {
  ball.setPointerCapture(event.pointerId);
  dragStart = event.clientX;
  moved = false;
  cancelAnimationFrame(frame);
});
ball.addEventListener('pointermove', (event) => {
  if (dragStart === undefined || (!moved && Math.abs(event.clientX - dragStart) < 3)) return;
  moved = true;
  position = Math.max(0, Math.min(1, (event.clientX - rail.getBoundingClientRect().left - 19) / (rail.clientWidth - 77)));
  target = position;
  speed = 0;
  renderBall();
});
ball.addEventListener('lostpointercapture', () => { dragStart = undefined; });
ball.addEventListener('click', (event) => { if (!moved || event.detail === 0) toggleBall(); });
spring.querySelector('[data-move-ball]')!.addEventListener('click', toggleBall);
spring.addEventListener('input', (event) => {
  const input = event.target as HTMLInputElement;
  input.closest('label')!.querySelector('output')!.value = input.value;
  drawCurve();
  moveBall(target > .5 ? .05 : .85);
});
new ResizeObserver(renderBall).observe(rail);
drawCurve();
/* end sample */
