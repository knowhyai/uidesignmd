type Statement = {
  bind(...values: (string | number | null)[]): Statement;
  first<Row>(): Promise<Row | null>;
  run(): Promise<{ success: boolean }>;
};

export type PaymentEnv = {
  PAYMENTS_DB?: { prepare(sql: string): Statement };
  WAFFO_MERCHANT_ID?: string;
  WAFFO_PRIVATE_KEY?: string;
  WAFFO_STORE_ID?: string;
  WAFFO_PRODUCT_PRO?: string;
};

export type PaymentContext = { request: Request; env: PaymentEnv };
export type Database = NonNullable<PaymentEnv['PAYMENTS_DB']>;
export type Order = { email: string; product_id: string; status: 'paid' | 'revoked' };

export const privateHeaders = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: privateHeaders });
export const unavailable = () => json({ error: 'unavailable' }, 503);

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function emailAddress(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@\u0000-\u001f\u007f]+@[^\s@\u0000-\u001f\u007f]+\.[^\s@\u0000-\u001f\u007f]+$/u.test(email) ? email : null;
}

export function isOrderId(value: unknown): value is string {
  return typeof value === 'string' && /^ORD_[a-zA-Z0-9]{1,80}$/.test(value);
}

export function isCheckoutRef(value: unknown): value is string {
  return typeof value === 'string' && /^UID_[a-f0-9]{32}$/.test(value);
}

export async function readJson(request: Request): Promise<Record<string, unknown> | Response> {
  const origin = request.headers.get('Origin');
  if (origin !== new URL(request.url).origin) return json({ error: 'forbidden' }, 403);
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
    return json({ error: 'invalid_request' }, 415);
  }
  if (Number(request.headers.get('Content-Length')) > 4096) return json({ error: 'invalid_request' }, 413);
  try {
    const text = await request.text();
    if (text.length > 4096) return json({ error: 'invalid_request' }, 413);
    const data: unknown = JSON.parse(text);
    if (isRecord(data)) return data;
  } catch {
    // Return the same error for malformed and missing JSON.
  }
  return json({ error: 'invalid_request' }, 400);
}

export function readOrder(db: Database, reference: string) {
  const column = isOrderId(reference) ? 'order_id' : 'checkout_ref';
  return db.prepare(`SELECT email, product_id, status FROM orders WHERE ${column} = ?`)
    .bind(reference).first<Order>();
}
