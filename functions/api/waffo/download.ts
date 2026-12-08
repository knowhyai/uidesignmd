import { Buffer } from 'node:buffer';
import {
  emailAddress, isOrderId, isCheckoutRef, json, privateHeaders, readJson, readOrder, unavailable,
  type PaymentContext,
} from '../../lib/payments.ts';
import { proPackBase64 } from '../../lib/pro-pack-blob.generated.ts';
import { confirmedPaidAt, findProOrder, productId, storeId } from '../../lib/waffo.ts';

export async function onRequestPost({ request, env }: PaymentContext) {
  const body = await readJson(request);
  if (body instanceof Response) return body;

  const email = emailAddress(body.email);
  const reference = typeof body.orderId === 'string' ? body.orderId.trim() : '';
  if (!email || (!isOrderId(reference) && !isCheckoutRef(reference))) {
    return json({ error: 'invalid_request' }, 400);
  }

  const db = env.PAYMENTS_DB;
  const product = productId(env);
  const store = storeId(env);
  if (!db || !product || !store) return unavailable();

  const denied = () => json({ error: 'order_not_available' }, 403);
  try {
    let local = await readOrder(db, reference);
    if (!local) {
      const remote = await findProOrder(env, reference, store, product);
      if (!remote || !isOrderId(remote.id) || emailAddress(remote.buyerEmail) !== email) return denied();
      const paidAt = confirmedPaidAt(remote);
      if (paidAt === null) return denied();
      const ref = remote.orderMerchantExternalId;
      const result = await db.prepare(`
        INSERT INTO orders (order_id, checkout_ref, email, product_id, status, paid_at, updated_at)
        VALUES (?, ?, ?, ?, 'paid', ?, ?) ON CONFLICT(order_id) DO NOTHING
      `).bind(remote.id, isCheckoutRef(ref) ? ref : null, email, product, paidAt, paidAt).run();
      if (!result.success) return unavailable();

      // A concurrently delivered refund may have written a tombstone during the Waffo lookup.
      local = await readOrder(db, remote.id);
    }

    if (local?.status !== 'paid' || local.email !== email || local.product_id !== product) return denied();

    const bytes = Buffer.from(proPackBase64, 'base64');
    return new Response(bytes, { headers: {
      ...privateHeaders,
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="uidesignmd-pro-engineering-pack.zip"',
    } });
  } catch {
    return unavailable();
  }
}
