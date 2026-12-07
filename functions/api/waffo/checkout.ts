import { json, readJson, unavailable, type PaymentContext } from '../../lib/payments.ts';
import { productBelongsToStore, productId, storeId, waffoClient } from '../../lib/waffo.ts';

const successUrl = 'https://uidesignmd.com/pro/?checkout=success';

export async function onRequestPost({ request, env }: PaymentContext) {
  const body = await readJson(request);
  if (body instanceof Response) return body;
  if (Object.keys(body).some((key) => key !== 'locale') ||
      (body.locale !== undefined && body.locale !== 'en' && body.locale !== 'zh')) {
    return json({ error: 'invalid_request' }, 400);
  }

  const product = productId(env);
  const store = storeId(env);
  const db = env.PAYMENTS_DB;
  if (!product || !store || !db) return unavailable();

  try {
    await db.prepare('SELECT 1 FROM orders LIMIT 1').first();
    const client = waffoClient(env);
    if (!await productBelongsToStore(client, store, product)) return unavailable();

    const orderRef = 'UID_' + crypto.randomUUID().replaceAll('-', '');
    const { checkoutUrl } = await client.checkout.anonymous.create({
      productId: product,
      currency: 'USD',
      successUrl,
      language: body.locale === 'zh' ? 'zh-Hans' : 'en',
      orderMerchantExternalId: orderRef,
    });
    const url = new URL(checkoutUrl);
    if (url.protocol !== 'https:' || url.port || url.username || url.password ||
        !['pancake.waffo.ai', 'checkout.waffo.ai'].includes(url.hostname) ||
        url.searchParams.get('test') === 'true') return unavailable();

    return json({ checkoutUrl, orderRef });
  } catch {
    return unavailable();
  }
}
