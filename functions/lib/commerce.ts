import { accessMode } from '../../src/config/access';
import { hmac, verifySignature, sha256, randomToken, paymentMatches } from './security';
export interface Env {
  DB: D1Database;
  ACCESS_MODE?: string;
  PAYMENTS_MODE?: string;
  PUBLIC_CHECKOUT_ENABLED?: string;
  LIVE_CHECKOUT_ENABLED?: string;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  RAZORPAY_WEBHOOK_SECRET?: string;
  SANDBOX_ACCESS_TOKEN?: string;
  SITE_URL?: string;
}
type Order = {
  id: string;
  product_id: string;
  provider_order_id: string;
  amount: number;
  currency: string;
  status: string;
  recovery_hash: string;
  payment_id: string | null;
  created_at: number;
};
const now = () => Math.floor(Date.now() / 1000);
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    },
  });
class APIError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
function assert(condition: unknown, status: number, message: string): asserts condition {
  if (!condition) throw new APIError(status, message);
}
export async function body(request: Request, max = 4096) {
  const declared = Number(request.headers.get('content-length') || 0);
  assert(declared <= max, 413, 'Request too large');
  const reader = request.body?.getReader();
  let size = 0;
  const chunks: Uint8Array[] = [];
  if (reader) {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.length;
      if (size > max) {
        await reader.cancel();
        throw new APIError(413, 'Request too large');
      }
      chunks.push(part.value);
    }
  }
  const buffer = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    buffer.set(c, offset);
    offset += c.length;
  }
  return new TextDecoder().decode(buffer);
}
export async function provider(
  env: Pick<Env, 'RAZORPAY_KEY_ID' | 'RAZORPAY_KEY_SECRET'>,
  path: string,
  init?: RequestInit,
) {
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    ...init,
    headers: {
      Authorization: `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(10000),
  });
  assert(
    response.ok,
    502,
    'Payment provider unavailable. Keep your recovery information and retry later.',
  );
  return (await response.json()) as Record<string, any>;
}
async function authorizeOperator(request: Request, env: Env) {
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '') || '';
  assert(
    !!env.SANDBOX_ACCESS_TOKEN &&
      token.length <= 200 &&
      (await sha256(token)) === (await sha256(env.SANDBOX_ACCESS_TOKEN!)),
    401,
    'Sandbox access required',
  );
}
async function rateLimit(request: Request, env: Env) {
  const identity = request.headers.get('CF-Connecting-IP') || 'local-sandbox';
  const key = await sha256(identity + Math.floor(now() / 60));
  await env.DB.prepare('DELETE FROM api_limits WHERE expires_at < ?').bind(now()).run();
  const row = await env.DB.prepare(
    'INSERT INTO api_limits(key,count,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count',
  )
    .bind(key, now() + 120)
    .first<{ count: number }>();
  assert(row && row.count <= 30, 429, 'Too many requests. Try again in a minute.');
}
async function ownedOrder(request: Request, env: Env, id: string) {
  const token = request.headers.get('x-recovery-token') || '';
  assert(/^[a-f0-9]{64}$/.test(token), 401, 'Recovery token required');
  const order = await env.DB.prepare('SELECT * FROM orders WHERE id=? AND recovery_hash=?')
    .bind(id, await sha256(token))
    .first<Order>();
  assert(order, 404, 'Order unavailable');
  assert(
    order.created_at > now() - 30 * 86400,
    410,
    'Recovery window expired. Contact the operator.',
  );
  return order;
}
export async function fulfill(
  env: Env,
  order: Order,
  payment: Record<string, any>,
  eventId: string,
) {
  assert(paymentMatches(payment, order), 409, 'Payment is not a matching captured payment');
  assert(/^pay_[a-zA-Z0-9]+$/.test(payment.id), 400, 'Invalid payment reference');
  const time = now();
  await env.DB.batch([
    env.DB.prepare(
      'INSERT OR IGNORE INTO payment_events(id,order_id,event_type,created_at) VALUES(?,?,?,?)',
    ).bind(eventId, order.id, 'capture', time),
    env.DB.prepare(
      "UPDATE orders SET status='captured',payment_id=?,updated_at=? WHERE id=? AND status!='refunded' AND (payment_id IS NULL OR payment_id=?)",
    ).bind(payment.id, time, order.id, payment.id),
    env.DB.prepare(
      "INSERT OR IGNORE INTO entitlements(id,order_id,pattern_id,created_at) SELECT ?,o.id,p.pattern_id,? FROM orders o JOIN products p ON p.id=o.product_id WHERE o.id=? AND o.status='captured' AND o.payment_id=?",
    ).bind(crypto.randomUUID(), time, order.id, payment.id),
  ]);
}
async function refund(
  env: Env,
  order: Order,
  payment: Record<string, any>,
  refundId: string,
  amount: number,
) {
  assert(
    payment.order_id === order.provider_order_id &&
      payment.amount === order.amount &&
      payment.currency === order.currency &&
      (!order.payment_id || payment.id === order.payment_id),
    409,
    'Refund payment mismatch',
  );
  assert(Number(payment.amount_refunded) > 0, 409, 'Refund not confirmed');
  await env.DB.batch([
    env.DB.prepare(
      'INSERT OR IGNORE INTO refunds(id,order_id,amount,status,created_at) VALUES(?,?,?,?,?)',
    ).bind(refundId, order.id, amount, 'processed', now()),
    env.DB.prepare("UPDATE orders SET status='refunded',payment_id=?,updated_at=? WHERE id=?").bind(
      payment.id,
      now(),
      order.id,
    ),
    env.DB.prepare('UPDATE entitlements SET revoked=1 WHERE order_id=?').bind(order.id),
  ]);
}
export async function handleAPI(request: Request, env: Env): Promise<Response> {
  try {
    const acquisitionPath = new URL(request.url).pathname.replace(/\/$/, '');
    if (
      accessMode(env.ACCESS_MODE) !== 'PAID' &&
      (acquisitionPath === '/api/orders' || acquisitionPath === '/api/products')
    )
      return json(
        { error: 'New purchases are suspended. Existing purchase recovery remains available.' },
        503,
      );
    assert(
      ((env.PAYMENTS_MODE === 'test' && env.RAZORPAY_KEY_ID?.startsWith('rzp_test_')) ||
        (env.PAYMENTS_MODE === 'live' &&
          env.LIVE_CHECKOUT_ENABLED === 'true' &&
          env.PUBLIC_CHECKOUT_ENABLED === 'true' &&
          env.RAZORPAY_KEY_ID?.startsWith('rzp_live_') &&
          env.SITE_URL?.startsWith('https://'))) &&
        env.RAZORPAY_KEY_SECRET &&
        env.RAZORPAY_WEBHOOK_SECRET &&
        env.DB,
      503,
      'Payments are disabled. The free studio remains available.',
    );
    const path = new URL(request.url).pathname.replace(/\/$/, '');
    assert(request.method === 'POST' || request.method === 'GET', 405, 'Method not allowed');
    if (path === '/api/webhook') {
      assert(request.method === 'POST', 405, 'POST required');
      const raw = await body(request, 65536);
      assert(
        await verifySignature(
          env.RAZORPAY_WEBHOOK_SECRET!,
          raw,
          request.headers.get('x-razorpay-signature'),
        ),
        401,
        'Invalid webhook signature',
      );
      let event: Record<string, any>;
      try {
        event = JSON.parse(raw);
      } catch {
        throw new APIError(400, 'Invalid JSON');
      }
      const eventId = request.headers.get('x-razorpay-event-id');
      assert(eventId && eventId.length <= 150, 400, 'Event ID required');
      const entity = event.payload?.payment?.entity,
        refundEntity = event.payload?.refund?.entity;
      const paymentId = entity?.id || refundEntity?.payment_id;
      if (!/^pay_[a-zA-Z0-9]+$/.test(paymentId || '')) return json({ ignored: true });
      const payment = await provider(env, `payments/${paymentId}`);
      const order = await env.DB.prepare('SELECT * FROM orders WHERE provider_order_id=?')
        .bind(payment.order_id)
        .first<Order>();
      assert(order, 409, 'Order not yet available; retry delivery');
      if (event.event === 'refund.processed' || Number(payment.amount_refunded) > 0) {
        assert(payment.order_id === order.provider_order_id, 409, 'Payment mismatch');
        await refund(
          env,
          order,
          payment,
          refundEntity?.id || `reconciled-${paymentId}`,
          Number(payment.amount_refunded),
        );
      } else if (event.event === 'payment.captured' || event.event === 'order.paid')
        await fulfill(env, order, payment, eventId!);
      else if (event.event === 'payment.failed')
        await env.DB.prepare(
          "UPDATE orders SET status='failed',updated_at=? WHERE id=? AND status IN ('creating','pending')",
        )
          .bind(now(), order.id)
          .run();
      return json({ received: true });
    }
    if (env.PUBLIC_CHECKOUT_ENABLED !== 'true') await authorizeOperator(request, env);
    if (request.method === 'POST') {
      const origin = request.headers.get('origin');
      assert(origin === env.SITE_URL, 403, 'Origin not allowed');
    }
    await rateLimit(request, env);
    if (path === '/api/products' && request.method === 'GET') {
      const products = await env.DB.prepare(
        'SELECT p.id,p.title,p.amount,p.currency FROM products p JOIN premium_patterns g ON g.id=p.pattern_id JOIN pattern_approvals a ON a.pattern_id=g.id AND a.version=g.version WHERE p.active=1 AND length(trim(g.reviewed_at)) >= 10',
      ).all();
      return json({ mode: env.PAYMENTS_MODE, products: products.results });
    }
    if (path === '/api/orders' && request.method === 'POST') {
      let data: Record<string, unknown>;
      const raw = await body(request);
      try {
        data = JSON.parse(raw);
      } catch {
        throw new APIError(400, 'Invalid JSON');
      }
      assert(
        typeof data.productId === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(data.productId),
        400,
        'Invalid product',
      );
      assert(
        typeof data.requestKey === 'string' && /^[a-f0-9-]{36}$/.test(data.requestKey),
        400,
        'A UUID request key is required',
      );
      assert(
        typeof data.recoveryToken === 'string' && /^[a-f0-9]{64}$/.test(data.recoveryToken),
        400,
        'A secure recovery token is required',
      );
      const hash = await sha256(data.recoveryToken);
      const existing = await env.DB.prepare('SELECT * FROM orders WHERE request_key=?')
        .bind(data.requestKey)
        .first<Order>();
      if (existing) {
        assert(existing.recovery_hash === hash, 409, 'Request conflict');
        assert(
          existing.status === 'pending' && existing.provider_order_id,
          409,
          'Order is not ready for checkout. Use order recovery.',
        );
        return json({
          orderId: existing.id,
          providerOrderId: existing.provider_order_id,
          keyId: env.RAZORPAY_KEY_ID,
          amount: existing.amount,
          currency: existing.currency,
        });
      }
      const product = await env.DB.prepare(
        'SELECT p.id,p.amount,p.currency FROM products p JOIN premium_patterns g ON g.id=p.pattern_id JOIN pattern_approvals a ON a.pattern_id=g.id AND a.version=g.version WHERE p.id=? AND p.active=1 AND length(trim(g.reviewed_at)) >= 10',
      )
        .bind(data.productId)
        .first<{ id: string; amount: number; currency: string }>();
      assert(product, 404, 'Product unavailable');
      const id = crypto.randomUUID();
      await env.DB.batch([
        env.DB.prepare(
          "INSERT INTO orders(id,request_key,product_id,amount,currency,status,recovery_hash,created_at,updated_at) VALUES(?,?,?,?,?,'creating',?,?,?)",
        ).bind(
          id,
          data.requestKey,
          product.id,
          product.amount,
          product.currency,
          hash,
          now(),
          now(),
        ),
        env.DB.prepare('INSERT INTO order_items(order_id,product_id,amount) VALUES(?,?,?)').bind(
          id,
          product.id,
          product.amount,
        ),
      ]);
      const remote = await provider(env, 'orders', {
        method: 'POST',
        body: JSON.stringify({
          amount: product.amount,
          currency: product.currency,
          receipt: id,
          notes: { product_id: product.id },
        }),
      });
      assert(
        /^order_[a-zA-Z0-9]+$/.test(remote.id) &&
          remote.amount === product.amount &&
          remote.currency === product.currency,
        502,
        'Provider order mismatch',
      );
      await env.DB.prepare(
        "UPDATE orders SET provider_order_id=?,status='pending',updated_at=? WHERE id=? AND status='creating'",
      )
        .bind(remote.id, now(), id)
        .run();
      return json(
        {
          orderId: id,
          providerOrderId: remote.id,
          keyId: env.RAZORPAY_KEY_ID,
          amount: product.amount,
          currency: product.currency,
        },
        201,
      );
    }
    const match = path.match(
      /^\/api\/orders\/([a-f0-9-]{36})(?:\/(verify|reconcile|download-token))?$/,
    );
    if (match) {
      const order = await ownedOrder(request, env, match[1]);
      if (!match[2] && request.method === 'GET')
        return json({
          id: order.id,
          status: order.status,
          amount: order.amount,
          currency: order.currency,
        });
      assert(request.method === 'POST', 405, 'POST required');
      if (match[2] === 'verify') {
        const data = JSON.parse(await body(request));
        assert(/^pay_[a-zA-Z0-9]+$/.test(data.paymentId || ''), 400, 'Invalid payment');
        assert(
          await verifySignature(
            env.RAZORPAY_KEY_SECRET!,
            `${order.provider_order_id}|${data.paymentId}`,
            data.signature,
          ),
          401,
          'Invalid checkout signature',
        );
        const payment = await provider(env, `payments/${data.paymentId}`);
        if (Number(payment.amount_refunded) > 0)
          await refund(env, order, payment, `reconciled-${payment.id}`, payment.amount_refunded);
        else await fulfill(env, order, payment, `verify-${data.paymentId}`);
        return json({ verified: true });
      }
      if (match[2] === 'reconcile') {
        assert(
          order.provider_order_id,
          409,
          'Provider order was not persisted. Operator review required.',
        );
        const result = await provider(env, `orders/${order.provider_order_id}/payments`);
        const payment = result.items?.find(
          (p: Record<string, any>) =>
            p.status === 'captured' || Number(p.amount_refunded) > 0 || p.status === 'refunded',
        );
        if (payment) {
          if (Number(payment.amount_refunded) > 0)
            await refund(env, order, payment, `reconciled-${payment.id}`, payment.amount_refunded);
          else await fulfill(env, order, payment, `reconcile-${payment.id}`);
        }
        const updated = await env.DB.prepare('SELECT status FROM orders WHERE id=?')
          .bind(order.id)
          .first();
        return json(updated);
      }
      if (match[2] === 'download-token') {
        assert(order.status === 'captured', 403, 'No active purchase');
        const entitlement = await env.DB.prepare(
          'SELECT id FROM entitlements WHERE order_id=? AND revoked=0',
        )
          .bind(order.id)
          .first();
        assert(entitlement, 403, 'No active entitlement');
        const token = randomToken();
        await env.DB.prepare('DELETE FROM recovery_tokens WHERE expires_at<?').bind(now()).run();
        await env.DB.prepare(
          'INSERT INTO recovery_tokens(hash,order_id,expires_at,created_at) VALUES(?,?,?,?)',
        )
          .bind(await sha256(token), order.id, now() + 600, now())
          .run();
        return json({ token, expiresIn: 600 });
      }
    }
    if (path === '/api/download' && request.method === 'GET') {
      const token = request.headers.get('x-download-token') || '';
      assert(/^[a-f0-9]{64}$/.test(token), 401, 'Download token required');
      const record = await env.DB.prepare(
        "SELECT p.definition FROM recovery_tokens t JOIN orders o ON o.id=t.order_id JOIN entitlements e ON e.order_id=o.id JOIN premium_patterns p ON p.id=e.pattern_id JOIN pattern_approvals a ON a.pattern_id=p.id AND a.version=p.version WHERE t.hash=? AND t.expires_at>? AND e.revoked=0 AND o.status='captured'",
      )
        .bind(await sha256(token), now())
        .first<{ definition: string }>();
      assert(record, 403, 'Download expired or unavailable');
      return new Response(record.definition, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': 'attachment; filename="purchased-pattern.json"',
          'Cache-Control': 'private, no-store',
          'X-Robots-Tag': 'noindex, nofollow',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
    return json({ error: 'Not found' }, 404);
  } catch (error) {
    if (error instanceof APIError) return json({ error: error.message }, error.status);
    if (error instanceof SyntaxError) return json({ error: 'Invalid JSON' }, 400);
    return json(
      {
        error:
          'Service temporarily unavailable. Your order may still be pending; keep recovery information and retry.',
      },
      503,
    );
  }
}
