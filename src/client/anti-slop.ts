import { message } from './locale.js';

const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-anti-card]'));

function setVariant(card: HTMLElement, variant: string) {
  card.dataset.variant = variant;
  for (const button of card.querySelectorAll<HTMLButtonElement>('[data-variant-button]')) {
    button.setAttribute('aria-pressed', String(button.dataset.variantButton === variant));
  }
}

for (const card of cards) {
  for (const button of card.querySelectorAll<HTMLButtonElement>('[data-variant-button]')) {
    button.addEventListener('click', () => setVariant(card, button.dataset.variantButton!));
  }
}

document.querySelector('#flip-all')?.addEventListener('click', () => {
  const variant = cards.every((card) => card.dataset.variant === 'crafted') ? 'slop' : 'crafted';
  cards.forEach((card) => setVariant(card, variant));
  document.querySelector('#flip-status')!.textContent = message('All eight specimens show {variant}.', { variant: message(variant === 'crafted' ? 'Crafted' : 'AI Slop') });
});

const trigger = document.querySelector<HTMLButtonElement>('[data-menu-trigger]')!;
const menu = document.querySelector<HTMLElement>('#release-options')!;
function setMenu(open: boolean, restoreFocus = false) {
  trigger.setAttribute('aria-expanded', String(open));
  menu.inert = !open;
  if (restoreFocus) trigger.focus();
}
trigger.addEventListener('click', () => setMenu(menu.inert));
document.addEventListener('pointerdown', ({ target }) => {
  if (!menu.inert && target instanceof Node && !trigger.contains(target) && !menu.contains(target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (!menu.inert && event.key === 'Escape') setMenu(false, true);
});

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-demo-action]')) {
  button.addEventListener('click', () => {
    button.closest('[data-specimen]')!.querySelector('[data-demo-output]')!.textContent = button.dataset.demoAction!;
    if (menu.contains(button)) setMenu(false, true);
  });
}

const form = document.querySelector<HTMLFormElement>('.form-sample')!;
const email = form.querySelector<HTMLInputElement>('input')!;
const feedback = form.querySelector<HTMLElement>('#invite-feedback')!;
const slopFeedback = feedback.querySelector('.slop-only')!;
const craftedFeedback = feedback.querySelector('.crafted-only')!;
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const valid = email.validity.valid;
  email.setAttribute('aria-invalid', String(!valid));
  feedback.toggleAttribute('data-invalid', !valid);
  slopFeedback.textContent = valid ? message('Success!') : message('Something went wrong!');
  craftedFeedback.textContent = valid ? message('Email address looks good.') : message('Enter an email with a domain, like alex@example.com.');
  if (!valid) email.focus();
});
