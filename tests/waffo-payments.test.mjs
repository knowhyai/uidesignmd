import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, sign, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, test, vi } from 'vitest';
import { onRequestPost as checkout } from '../functions/api/waffo/checkout.ts';
import { onRequestPost as webhook } from '../functions/api/waffo/webhook.ts';
import { onRequestPost as download } from '../functions/api/waffo/download.ts';
import { proPackBase64 } from '../functions/lib/pro-pack-blob.generated.ts';

const orderId = 'ORD_Synthetic';
const orderRef = 'UID_' + 'a'.repeat(32);
const buyerEmail = 'buyer@example.test';
const productId = 'PROD_' + 'p'.repeat(22);
const storeId = 'STO_Synthetic';
const checkoutUrl = 'https://pancake.waffo.ai/store/synthetic/checkout/CHK_Synthetic';
const time = '2026-11-30T00:00:00.000Z';
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const privatePem = privateKey.export({ type: 'pkcs8', format: 'pem' });
const migration = readFileSync(new URL('../migrations/0001_uidesignmd_payments.sql', import.meta.url), 'utf8');

let sqlite;
let env;
let network;
let remoteOrder;
let store;
let afterLookup;

beforeEach(() => {
  sqlite = new DatabaseSync(':memory:');
  sqlite.exec(migration);
  env = {
    WAFFO_STORE_ID: storeId,
    WAFFO_PRODUCT_PRO: productId,
    WAFFO_MERCHANT_ID: 'MER_' + 'm'.repeat(22),
    WAFFO_PRIVATE_KEY: privatePem.replaceAll('\n', '\\n'),
    PAYMENTS_DB: {
      prepare(query) {
        const stmt = sqlite.prepare(query);
        const bind = (...values) => ({
          bind,
          async first() { return stmt.get(...values) ?? null; },
          async run() { stmt.run(...values); return { success: true }; },
        });
        return bind();
      },
    },
  };
  remoteOrder = {
    id: orderId, buyerEmail, status: 'completed', testMode: false,
    orderMerchantExternalId: orderRef, onetimeProduct: { id: productId },
    payments: [{ status: 'succeeded', refundStatus: 'none', createdAt: time, refunds: [] }],
  };
  store = { id: storeId, onetimeProducts: [{ id: productId }] };
  afterLookup = undefined;
  vi.stubEnv('WAFFO_WEBHOOK_PROD_PUBLIC_KEY', publicKey.export({ type: 'spki', format: 'pem' }));
  network = vi.fn(async (url, init) => {
    const body = JSON.parse(init.body);
    const path = new URL(url).pathname;
    if (path === '/v1/graphql') {
      if (body.query.includes('byRef:') || body.query.includes('byId:')) {
        const reply = Response.json({ data: { store, byId: remoteOrder, byRef: remoteOrder ? [remoteOrder] : [] } });
        await afterLookup?.();
        return reply;
      }
      return Response.json({ data: { store } });
    }
    assert.equal(path, '/v1/actions/checkout/create-session');
    const headers = new Headers(init.headers);
    assert.equal(headers.get('X-Merchant-Id'), 'MER_' + 'm'.repeat(22));
    const digest = createHash('sha256').update(init.body).digest('base64');
    const signed = ['POST', path, headers.get('X-Timestamp'), digest].join('\n');
    assert.ok(verify('RSA-SHA256', Buffer.from(signed), publicKey, Buffer.from(headers.get('X-Signature'), 'base64')));
    assert.deepEqual(body, {
      productId, currency: 'USD', successUrl: 'https://uidesignmd.com/pro/?checkout=success',
      language: 'zh-Hans', orderMerchantExternalId: body.orderMerchantExternalId,
    });
    assert.match(body.orderMerchantExternalId, /^UID_[a-f0-9]{32}$/u);
    return Response.json({ data: { checkoutUrl, sessionId: 'CHK_Synthetic' } });
  });
  vi.stubGlobal('fetch', network);
});

afterEach(() => {
  sqlite.close();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function browserRequest(action, data, options = {}) {
  return new Request(`https://uidesignmd.com/api/waffo/${action}`, {
    method: 'POST',
    headers: { Origin: 'https://uidesignmd.com', 'Content-Type': 'application/json', ...options.headers },
    body: options.body ?? JSON.stringify(data),
  });
}

function eventRequest(eventType = 'order.completed', options = {}) {
  const {
    id = 'EVT_' + eventType, timestamp = time, mode = 'prod', store = storeId, tamper = false,
  } = options;
  const body = JSON.stringify({
    id, eventType, timestamp, mode, storeId: store,
    data: { orderId, buyerEmail: ' BUYER@Example.TEST ', orderStatus: 'completed', paymentStatus: 'succeeded' },
  }, null, 2);
  const now = Date.now();
  const signature = sign('RSA-SHA256', Buffer.from(`${now}.${body}`), privateKey).toString('base64');
  return new Request('https://uidesignmd.com/api/waffo/webhook', {
    method: 'POST',
    headers: { 'x-waffo-signature': `t=${now},v1=${signature}` },
    body: tamper ? body.trimEnd() + ' ' : body,
  });
}

const downloadRequest = (values = {}) => browserRequest('download', { email: buyerEmail, orderId, ...values });
const orders = () => sqlite.prepare('SELECT * FROM orders').all();
const eventCount = () => sqlite.prepare('SELECT count(*) AS count FROM payment_events').get().count;

test('checkout rejects missing or cross-origin Origin and malformed JSON before Waffo', async () => {
  const absent = new Request('https://uidesignmd.com/api/waffo/checkout', { method: 'POST' });
  assert.equal((await checkout({ request: absent, env })).status, 403);
  assert.equal((await checkout({ request: browserRequest('checkout', {}, { headers: { Origin: 'https://other.example' } }), env })).status, 403);
  assert.equal((await checkout({ request: browserRequest('checkout', null, { body: '{' }), env })).status, 400);
  assert.equal((await checkout({ request: browserRequest('checkout', { productId: 'other' }), env })).status, 400);
  assert.equal(network.mock.calls.length, 0);
});

test('checkout creates a live USD session for the configured store product with a private return reference', async () => {
  const res = await checkout({ request: browserRequest('checkout', { locale: 'zh' }), env });
  assert.equal(network.mock.calls.length, 2);
  for (const result of network.mock.results) await result.value;
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const data = await res.json();
  assert.equal(data.checkoutUrl, checkoutUrl);
  assert.match(data.orderRef, /^UID_[a-f0-9]{32}$/u);
});

test('the official SDK signs checkout with raw PKCS#8 Base64, escaped PEM, and multiline PEM', async () => {
  const raw = privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
  for (const key of [raw, privatePem.replaceAll('\n', '\\n'), privatePem]) {
    const res = await checkout({
      request: browserRequest('checkout', { locale: 'zh' }),
      env: { ...env, WAFFO_PRIVATE_KEY: key },
    });
    assert.equal(res.status, 200);
  }
  assert.equal(network.mock.calls.length, 6);
  for (const result of network.mock.results) await result.value;
});

test('checkout fails closed for missing config, a disconnected product, and upstream failures', async () => {
  assert.equal((await checkout({ request: browserRequest('checkout', {}), env: { ...env, WAFFO_STORE_ID: undefined } })).status, 503);
  store.onetimeProducts = [{ id: 'PROD_Other' }];
  assert.equal((await checkout({ request: browserRequest('checkout', {}), env })).status, 503);
  network.mockRejectedValueOnce(new Error('sentinel private details'));
  const res = await checkout({ request: browserRequest('checkout', {}), env });
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'unavailable' });
});

test('webhook uses SDK RSA verification on the raw body and rejects wrong mode or store', async () => {
  assert.equal((await webhook({ request: eventRequest('order.completed', { tamper: true }), env })).status, 401);
  assert.equal((await webhook({ request: eventRequest('order.completed', { mode: 'test' }), env })).status, 403);
  assert.equal((await webhook({ request: eventRequest('order.completed', { store: 'STO_Other' }), env })).status, 403);
  assert.equal(eventCount(), 0);
  assert.equal(network.mock.calls.length, 0);
});

test('concurrent identical webhook deliveries insert once and project the normalized paid order', async () => {
  const responses = await Promise.all(Array.from({ length: 12 }, () => webhook({ request: eventRequest(), env })));
  assert.ok(responses.every(({ status }) => status === 200));
  assert.equal(eventCount(), 1);
  assert.deepEqual(orders().map(({ status, email, checkout_ref }) => [status, email, checkout_ref]),
    [['paid', buyerEmail, orderRef]]);
  const duplicate = await webhook({ request: eventRequest('order.completed', { timestamp: '2026-12-02T00:00:00Z' }), env });
  assert.equal(duplicate.status, 200);
  assert.equal(orders()[0].paid_at, Date.parse(time));
});

test('signed webhook for a different product performs no writes and a D1 failure requests retry', async () => {
  remoteOrder.onetimeProduct.id = 'PROD_Other';
  assert.equal((await webhook({ request: eventRequest(), env })).status, 200);
  assert.equal(eventCount(), 0);
  const broken = { ...env, PAYMENTS_DB: { prepare() { throw new Error('DB unavailable'); } } };
  assert.equal((await webhook({ request: eventRequest(), env: broken })).status, 503);
});

test('revocation wins regardless of arrival order, and older events cannot shift an existing revocation', async () => {
  const base = Date.parse(time);
  const at = (delta) => new Date(base + delta).toISOString();
  const send = (type, id, delta) => webhook({ request: eventRequest(type, { id, timestamp: at(delta) }), env });
  assert.equal((await send('refund.succeeded', 'REF_Synthetic', 1)).status, 200);
  assert.equal((await send('order.completed', 'PAY_Delayed', 2)).status, 200);
  assert.equal((await send('chargeback.filed', 'CBK_Early', 0)).status, 200);
  assert.equal(orders()[0].status, 'revoked');
  assert.equal(orders()[0].revoked_at, base + 1);
  assert.equal((await download({ request: downloadRequest(), env })).status, 403);
  sqlite.exec('DELETE FROM payment_events; DELETE FROM orders;');
  assert.equal((await send('order.completed', 'PAY_Other', 2)).status, 200);
  assert.equal((await send('order.completed', 'PAY_Stale', 1)).status, 200);
  assert.equal(orders()[0].paid_at, base + 2);
  assert.equal((await send('chargeback.filed', 'CBK_Other', 0)).status, 200);
  assert.equal(orders()[0].status, 'revoked');
  assert.equal(orders()[0].updated_at, base + 2);
});

test('a verified matching D1 order downloads the genuine private ZIP and wrong email is denied', async () => {
  await webhook({ request: eventRequest(), env });
  assert.equal((await download({ request: downloadRequest({ email: 'wrong@example.test' }), env })).status, 403);
  const response = await download({ request: downloadRequest({ email: ' BUYER@Example.TEST ', orderId: ' ' + orderId }), env });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'application/zip');
  assert.match(response.headers.get('content-disposition'), /uidesignmd-pro-engineering-pack\.zip/);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), Buffer.from(proPackBase64, 'base64'));
  assert.equal(network.mock.calls.length, 1);
});

test('Waffo fallback recovers a delayed webhook by checkout reference and persists the canonical order', async () => {
  assert.equal((await download({ request: downloadRequest({ orderId: orderRef }), env })).status, 200);
  assert.deepEqual(orders().map(({ order_id, checkout_ref, status }) => [order_id, checkout_ref, status]),
    [[orderId, orderRef, 'paid']]);
  assert.equal((await download({ request: downloadRequest(), env })).status, 200);
  assert.equal(network.mock.calls.length, 1);
});

test('Waffo fallback denies missing, wrong-email, unpaid, refunded, test, foreign store and foreign product orders', async () => {
  const original = structuredClone(remoteOrder);
  const check = async () => assert.equal((await download({ request: downloadRequest(), env })).status, 403);
  remoteOrder = null;
  await check();
  remoteOrder = { ...original, buyerEmail: 'other@example.test' };
  await check();
  remoteOrder = { ...original, status: 'pending' };
  await check();
  remoteOrder = { ...original, payments: [{ ...original.payments[0], refundStatus: 'refunded' }] };
  await check();
  remoteOrder = { ...original, payments: [{ ...original.payments[0], refunds: [{ status: 'succeeded' }] }] };
  await check();
  remoteOrder = { ...original, testMode: true };
  await check();
  remoteOrder = { ...original, onetimeProduct: { id: 'PROD_Other' } };
  await check();
  remoteOrder = original;
  store.id = 'STO_Other';
  await check();
  assert.deepEqual(orders(), []);
});

test('a signed refund during delayed Waffo fallback cannot resurrect the refunded order', async () => {
  afterLookup = async () => {
    afterLookup = undefined;
    assert.equal((await webhook({ request: eventRequest('refund.succeeded'), env })).status, 200);
  };
  assert.equal((await download({ request: downloadRequest(), env })).status, 403);
  assert.equal(orders()[0].status, 'revoked');
});
