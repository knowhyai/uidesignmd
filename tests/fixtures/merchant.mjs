import { createHash, verify } from 'node:crypto';
import { Buffer } from 'node:buffer';

// This isolate serves only local tests. Never forward a request to the network.
const store = { id: 'STO_Local', onetimeProducts: [{ id: 'PROD_pppppppppppppppppppppp' }] };
let order;
globalThis.fetch = async (url, init) => {
  const path = new URL(url).pathname;
  const headers = new Headers(init.headers);
  const digest = createHash('sha256').update(init.body).digest('base64');
  const canonical = [init.method, path, headers.get('X-Timestamp'), digest].join('\n');
  if (!verify('RSA-SHA256', Buffer.from(canonical), process.env.WAFFO_WEBHOOK_PROD_PUBLIC_KEY,
    Buffer.from(headers.get('X-Signature'), 'base64'))) throw new Error('Invalid SDK signature');
  const body = JSON.parse(init.body);
  if (path === '/v1/graphql') {
    // No byRef fallback. Download by reference requires actual D1 fulfillment.
    return Response.json({ data: { store, byId: body.variables.ref === order?.id ? order : null } });
  }
  if (path !== '/v1/actions/checkout/create-session' || body.currency !== 'USD' || body.productId !== 'PROD_pppppppppppppppppppppp') {
    throw new Error('Unexpected merchant call');
  }
  order = {
    id: 'ORD_' + body.orderMerchantExternalId.slice(4), orderMerchantExternalId: body.orderMerchantExternalId,
    buyerEmail: 'buyer@example.test', status: 'completed', testMode: false,
    onetimeProduct: { id: body.productId },
    payments: [{ status: 'succeeded', refundStatus: 'none', createdAt: new Date().toISOString(), refunds: [] }],
  };
  return Response.json({ data: {
    checkoutUrl: 'https://pancake.waffo.ai/store/synthetic/checkout/CHK_Synthetic', sessionId: 'CHK_Synthetic',
  } });
};

export async function onRequest({ next, env, request }) {
  if (!request.headers.has('X-Mock-Missing-Product')) return next();
  const product = env.WAFFO_PRODUCT_PRO;
  try {
    env.WAFFO_PRODUCT_PRO = 'PROD_Unavailable';
    return await next();
  } finally {
    env.WAFFO_PRODUCT_PRO = product;
  }
}
