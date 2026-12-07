import { verifyWebhook } from '@waffo/pancake-ts';
import {
  emailAddress, isCheckoutRef, isOrderId, isRecord, json, readOrder, unavailable, type PaymentContext,
} from '../../lib/payments.ts';
import { confirmedPaidAt, findProOrder, productId, storeId } from '../../lib/waffo.ts';

const statuses = new Map([
  ['order.completed', 'paid'],
  ['refund.succeeded', 'refunded'],
  ['chargeback.filed', 'chargeback'],
]);

export async function onRequestPost({ request, env }: PaymentContext) {
  const signature = request.headers.get('x-waffo-signature');
  if (!signature) return json({ error: 'invalid_signature' }, 401);

  let event: unknown;
  try {
    event = verifyWebhook(await request.text(), signature, { environment: 'prod' });
  } catch {
    return json({ error: 'invalid_signature' }, 401);
  }

  const store = storeId(env);
  const product = productId(env);
  if (!store || !product) return unavailable();
  if (!isRecord(event) || event.mode !== 'prod' || event.storeId !== store) {
    return json({ error: 'forbidden' }, 403);
  }

  const eventType = typeof event.eventType === 'string' ? event.eventType : '';
  const status = statuses.get(eventType);
  if (!status) return json({ received: true });

  const { id, data, timestamp } = event;
  const eventTime = typeof timestamp === 'string' ? Date.parse(timestamp) : NaN;
  if (typeof id !== 'string' || !id || id.length > 200 || !Number.isFinite(eventTime) ||
      !isRecord(data) || !isOrderId(data.orderId)) return json({ error: 'invalid_event' }, 400);

  const email = emailAddress(data.buyerEmail);
  if (!email || (status === 'paid' && (data.orderStatus !== 'completed' || data.paymentStatus !== 'succeeded'))) {
    return json({ error: 'invalid_event' }, 400);
  }

  const db = env.PAYMENTS_DB;
  if (!db) return unavailable();
  try {
    const seen = await db.prepare('SELECT id FROM payment_events WHERE id = ?').bind(id).first();
    if (seen) return json({ received: true });

    const existing = await readOrder(db, data.orderId);
    if (existing && existing.product_id !== product) return json({ received: true });

    // The signed raw Waffo order event includes the product name, but its ID is resolved via GraphQL.
    const remote = existing ? null : await findProOrder(env, data.orderId, store, product);
    if (!existing && remote === undefined) {
      // A completed order might not be visible to GraphQL on its first delivery.
      return unavailable();
    }
    if (!existing && remote === null) return json({ received: true });
    if (status === 'paid' && remote && confirmedPaidAt(remote) === null) return unavailable();
    const ref = remote?.orderMerchantExternalId ?? data.orderMerchantExternalId;
    const result = await db.prepare(`
      INSERT INTO payment_events (id, order_id, checkout_ref, event_type, email, product_id, status, event_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING
    `).bind(id, data.orderId, isCheckoutRef(ref) ? ref : null, eventType, email, product, status, eventTime).run();
    return result.success ? json({ received: true }) : unavailable();
  } catch {
    return unavailable();
  }
}
