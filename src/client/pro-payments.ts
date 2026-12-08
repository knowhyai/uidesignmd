import { message } from './locale.js';

const locale = document.documentElement.lang === 'zh-CN' ? 'zh' : 'en';
const referenceKey = 'uidesignmd-pro-checkout';
const returned = new URLSearchParams(location.search).get('checkout') === 'success';

function checkoutState() {
  try {
    const data = JSON.parse(sessionStorage.getItem(referenceKey) ?? 'null');
    if (typeof data?.orderRef === 'string' && /^UID_[a-f0-9]{32}$/.test(data.orderRef)) return data;
  } catch {
    // The receipt order ID works when browser storage is unavailable.
  }
  return null;
}

function post(action: 'checkout' | 'download', data: object) {
  return fetch('/api/waffo/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(20_000),
  });
}

const checkout = document.querySelector<HTMLFormElement>('[data-pro-checkout]');
if (checkout) {
  const button = checkout.querySelector<HTMLButtonElement>('button')!;
  const status = checkout.querySelector('[data-payment-status]')!;
  const reset = () => {
    button.disabled = false;
    status.textContent = '';
  };
  reset();
  window.addEventListener('pageshow', (event) => { if (event.persisted) reset(); });
  checkout.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = message('Opening Waffo checkout…');
    try {
      const response = await post('checkout', { locale });
      if (!response.ok) throw new Error();
      const { checkoutUrl, orderRef } = await response.json();
      if (!checkoutUrl) throw new Error();
      try { sessionStorage.setItem(referenceKey, JSON.stringify({ orderRef, locale })); } catch {}
      location.assign(checkoutUrl);
    } catch {
      reset();
      status.textContent = message('Checkout is unavailable. Please try again.');
    }
  });
}

const download = document.querySelector<HTMLElement>('[data-pro-download]');
if (download) {
  const form = download.querySelector('form')!;
  const button = form.querySelector<HTMLButtonElement>('button')!;
  const email = form.querySelector<HTMLInputElement>('[name=email]')!;
  const order = form.querySelector<HTMLInputElement>('[name=orderId]')!;
  const status = form.querySelector('[data-payment-status]')!;
  const previous = returned ? checkoutState() : null;

  if (previous?.locale === 'zh' && location.pathname === '/pro/') {
    try { sessionStorage.setItem(referenceKey, JSON.stringify({ orderRef: previous.orderRef })); } catch {}
    location.replace('/zh/pro/' + location.search);
  } else if (returned) {
    download.setAttribute('data-checkout-return', '');
    if (previous) {
      order.value = previous.orderRef;
      status.textContent = message('Enter your purchase email to download the ZIP.');
    } else {
      status.textContent = message('Enter your purchase email and Waffo order ID to download.');
    }
    email.focus();
  }

  button.disabled = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = message('Verifying your order…');
    try {
      const response = await post('download', { email: email.value.trim(), orderId: order.value.trim() });
      if (response.status === 403 || response.status === 400) {
        status.textContent = message('We couldn’t verify this order. Check the details in your Waffo confirmation or try again shortly.');
        return;
      }
      if (!response.ok || response.headers.get('Content-Type') !== 'application/zip') throw new Error();
      const url = URL.createObjectURL(await response.blob());
      const link = Object.assign(document.createElement('a'), {
        href: url, download: 'uidesignmd-pro-engineering-pack.zip',
      });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = message('Your ZIP download has started.');
    } catch {
      status.textContent = message('Download is unavailable. Please try again.');
    } finally {
      button.disabled = false;
    }
  });
}
