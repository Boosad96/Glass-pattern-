import approved from './production-archives.json';
import { initPreview, ensureSample, readArchive } from './route-b-storage';
import { body, provider } from './commerce';
import { hmac, sha256, randomToken, verifySignature, paymentMatches } from './security';
import { editions } from '../../src/data/route-b';

export interface RouteBEnv {
  ROUTE_B_MODE: string;
  ROUTE_B_ORIGIN: string;
  ROUTE_B_DB: D1Database;
  ROUTE_B_RAZORPAY_KEY_ID: string;
  ROUTE_B_RAZORPAY_KEY_SECRET: string;
  ROUTE_B_WEBHOOK_SECRET: string;
  ROUTE_B_EMAIL_HMAC_KEY: string;
  ROUTE_B_RESEND_API_KEY?: string;
  ROUTE_B_FROM: string;
}
type Order = {
  provider_id: string;
  receipt: string;
  sku: string;
  amount: number;
  payment_id: string | null;
  state: 'pending' | 'paid' | 'revoked';
  email_hash: string;
};
type Defer = (job: Promise<void>) => void;
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
};
const json = (value: unknown, status = 200) => Response.json(value, { status, headers });
const now = () => Math.floor(Date.now() / 1000);
const paymentId = /^pay_[a-zA-Z0-9]{1,64}$/;
const orderId = /^order_[a-zA-Z0-9]{1,64}$/;
const emailValid = (s: string) => s.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s);
function requireValid(ok: unknown, status = 400): asserts ok {
  if (!ok) throw json({ error: 'Request unavailable' }, status);
}
function razor(env: RouteBEnv, path: string, init?: RequestInit) {
  return provider(
    {
      RAZORPAY_KEY_ID: env.ROUTE_B_RAZORPAY_KEY_ID,
      RAZORPAY_KEY_SECRET: env.ROUTE_B_RAZORPAY_KEY_SECRET,
    },
    path,
    init,
  );
}
function edition(id: string) {
  const item = editions.find((p) => p.id === id);
  requireValid(item);
  return item;
}
async function limit(env: RouteBEnv, key: string, max: number, period: number) {
  const db = env.ROUTE_B_DB;
  const window = Math.floor(now() / period);
  const hash = await hmac(env.ROUTE_B_EMAIL_HMAC_KEY, key + ':' + window);
  const row = await db
    .prepare(
      `INSERT INTO rb_limits VALUES (?,1,?)
 ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits`,
    )
    .bind(hash, (window + 1) * period)
    .first<{ hits: number }>();
  return !!row && row.hits <= max;
}
async function lookup(db: D1Database, id: string) {
  return db.prepare('SELECT * FROM rb_orders WHERE provider_id=?').bind(id).first<Order>();
}
async function archive(env: RouteBEnv, sku: string) {
  if (env.ROUTE_B_MODE === 'test') await ensureSample(env.ROUTE_B_DB, sku);
  const file = await readArchive(env.ROUTE_B_DB, sku);
  if (env.ROUTE_B_MODE === 'live') {
    const expected = approved[sku as keyof typeof approved];
    requireValid(
      expected && expected.revision === file.revision && expected.bytes === file.body.length,
      503,
    );
  }
  return file;
}

async function create(env: RouteBEnv, sku: string, email: string) {
  const item = edition(sku);
  requireValid(emailValid(email));
  if (env.ROUTE_B_MODE === 'live') await archive(env, sku);
  else await ensureSample(env.ROUTE_B_DB, sku);
  const receipt = crypto.randomUUID();
  const order = await razor(env, 'orders', {
    method: 'POST',
    body: JSON.stringify({ amount: item.amount, currency: 'INR', receipt, notes: { sku } }),
  });
  requireValid(
    orderId.test(order.id) &&
      order.amount === item.amount &&
      order.currency === 'INR' &&
      order.receipt === receipt,
    502,
  );
  await env.ROUTE_B_DB.prepare(
    'INSERT INTO rb_orders(provider_id,receipt,sku,amount,email_hash,created) VALUES(?,?,?,?,?,?)',
  )
    .bind(
      order.id,
      receipt,
      sku,
      item.amount,
      await hmac(env.ROUTE_B_EMAIL_HMAC_KEY, 'buyer:' + email),
      now(),
    )
    .run();
  return json({
    orderId: order.id,
    keyId: env.ROUTE_B_RAZORPAY_KEY_ID,
    amount: item.amount,
    name: item.name,
  });
}

// Both callback and webhook converge on the same conditional state transition.
// A processed refund is terminal even if it is delivered before capture.
async function reconcile(
  env: RouteBEnv,
  order: Order,
  pid: string,
  processedRefund = false,
  callback = false,
) {
  requireValid(paymentId.test(pid) && orderId.test(order.provider_id));
  if (order.state === 'revoked') return false;
  const payment = await razor(env, 'payments/' + pid);
  requireValid(
    payment.id === pid &&
      payment.order_id === order.provider_id &&
      payment.amount === order.amount &&
      order.amount === edition(order.sku).amount &&
      payment.currency === 'INR' &&
      (!order.payment_id || order.payment_id === pid),
    409,
  );
  const db = env.ROUTE_B_DB;
  if (
    processedRefund ||
    payment.status === 'refunded' ||
    Number(payment.amount_refunded) > 0 ||
    payment.refund_status === 'partial' ||
    payment.refund_status === 'full'
  ) {
    await db
      .prepare(
        "UPDATE rb_orders SET state='revoked',payment_id=? WHERE provider_id=? AND (payment_id IS NULL OR payment_id=?) AND state!='revoked'",
      )
      .bind(pid, order.provider_id, pid)
      .run();
    return false;
  }
  // The Checkout callback can precede settlement. Retry only while capture or the
  // corresponding order is pending. Never return a ticket for authorization alone.
  if (
    typeof payment.email !== 'string' ||
    order.email_hash !==
      (await hmac(env.ROUTE_B_EMAIL_HMAC_KEY, 'buyer:' + payment.email.trim().toLowerCase()))
  )
    throw json({ error: 'checkout_email_mismatch' }, 409);
  const remote = await razor(env, 'orders/' + order.provider_id);
  if (
    remote.id !== order.provider_id ||
    remote.receipt !== order.receipt ||
    remote.notes?.sku !== order.sku ||
    remote.currency !== 'INR' ||
    remote.amount !== order.amount
  )
    throw json({ error: 'order_mismatch' }, 409);
  if (callback && payment.status === 'authorized') {
    if (env.ROUTE_B_MODE === 'live') throw json({ pending: true }, 202);
    requireValid(
      env.ROUTE_B_MODE === 'test' &&
        env.ROUTE_B_RAZORPAY_KEY_ID.startsWith('rzp_test_') &&
        order.state === 'pending' &&
        payment.captured === false &&
        payment.amount_refunded === 0,
      409,
    );
    if (
      remote.status === 'attempted' &&
      remote.amount_due === order.amount &&
      remote.amount_paid === 0
    ) {
      // Automatic capture may race this test request. Only subsequent independent reads grant access.
      await razor(env, 'payments/' + pid + '/capture', {
        method: 'POST',
        body: JSON.stringify({ amount: order.amount, currency: 'INR' }),
      }).catch(() => null);
    }
    throw json({ pending: true }, 202);
  }
  if (
    payment.amount_refunded !== 0 ||
    !paymentMatches(payment, { ...order, provider_order_id: order.provider_id, currency: 'INR' })
  )
    throw json({ error: 'capture_unverified' }, 409);
  if (callback && ['created', 'attempted'].includes(remote.status))
    throw json({ pending: true }, 202);
  requireValid(
    remote.amount_paid === order.amount && remote.amount_due === 0 && remote.status === 'paid',
    409,
  );
  if (order.state === 'pending') {
    await db
      .prepare(
        "UPDATE rb_orders SET state='paid', payment_id=? WHERE provider_id=? AND state='pending'",
      )
      .bind(pid, order.provider_id)
      .run();
  }
  const current = await lookup(db, order.provider_id);
  return current?.state === 'paid' && current.payment_id === pid;
}

async function webhook(env: RouteBEnv, raw: string, signature: string | null) {
  requireValid(await verifySignature(env.ROUTE_B_WEBHOOK_SECRET, raw, signature), 401);
  const { event, payload } = JSON.parse(raw);
  const refund = event === 'refund.processed' || event === 'refund.created';
  if (!refund && !['payment.captured', 'order.paid', 'payment.refunded'].includes(event))
    return json({ ok: true });
  const entity = payload?.payment?.entity;
  const pid = refund ? payload?.refund?.entity?.payment_id : entity?.id;
  requireValid(typeof pid === 'string' && paymentId.test(pid));
  const payment = refund ? await razor(env, 'payments/' + pid) : entity;
  requireValid(payment.id === pid);
  if (!payment.order_id) return json({ ok: true });
  const order = await lookup(env.ROUTE_B_DB, payment.order_id);
  if (order) {
    requireValid(payment.amount === order.amount && payment.currency === 'INR', 409);
    await reconcile(env, order, pid, event === 'refund.processed' || event === 'payment.refunded');
  }
  return json({ ok: true });
}

async function ticket(env: RouteBEnv, order: Order, callback = false) {
  // A checkout signature authorizes only the initial link. Subsequent links require email access.
  const nonce = randomToken();
  const expires = now() + 900;
  const signature = await hmac(env.ROUTE_B_EMAIL_HMAC_KEY, 'download:' + nonce + ':' + expires);
  const token = nonce + '.' + expires + '.' + signature;
  const db = env.ROUTE_B_DB;
  const [issued] = await db.batch([
    db
      .prepare(
        `INSERT INTO rb_tokens(digest,provider_id,expires)
      SELECT ?,provider_id,? FROM rb_orders WHERE provider_id=? AND state='paid'
      AND (?=0 OR callback_used=0)`,
      )
      .bind(await sha256(token), expires, order.provider_id, Number(callback)),
    db
      .prepare("UPDATE rb_orders SET callback_used=1 WHERE provider_id=? AND state='paid' AND ?=1")
      .bind(order.provider_id, Number(callback)),
  ]);
  requireValid(issued.meta.changes === 1, 403);
  return token;
}

async function recover(env: RouteBEnv, email: string, pid: string) {
  if (!emailValid(email) || !paymentId.test(pid) || !(await limit(env, 'email:' + email, 3, 3600)))
    return;
  const order = await env.ROUTE_B_DB.prepare(
    "SELECT * FROM rb_orders WHERE payment_id=? AND email_hash=? AND state='paid'",
  )
    .bind(pid, await hmac(env.ROUTE_B_EMAIL_HMAC_KEY, 'buyer:' + email))
    .first<Order>();
  if (!order || !(await reconcile(env, order, pid))) return;
  const token = await ticket(env, order);
  const url = env.ROUTE_B_ORIGIN + '/checkout/route-b/#' + token;
  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    redirect: 'manual', // Workers supports manual redirects. Reject all non-2xx responses below.
    headers: {
      Authorization: 'Bearer ' + env.ROUTE_B_RESEND_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.ROUTE_B_FROM,
      to: [email],
      subject:
        env.ROUTE_B_MODE === 'test' ? 'Your Stainora test download' : 'Your Stainora download',
      text:
        'Download ' +
        edition(order.sku).name +
        (env.ROUTE_B_MODE === 'test' ? ' (test files only)' : '') +
        ' within 15 minutes. This link works once.\n' +
        url,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!sent.ok) throw Error('Mail failed');
}

async function download(env: RouteBEnv, token: string) {
  requireValid(
    typeof token === 'string' && /^[a-f0-9]{64}\.\d{10}\.[a-f0-9]{64}$/.test(token),
    403,
  );
  const [nonce, expires, signature] = token.split('.');
  requireValid(
    Number(expires) > now() &&
      (await verifySignature(
        env.ROUTE_B_EMAIL_HMAC_KEY,
        'download:' + nonce + ':' + expires,
        signature,
      )),
    403,
  );
  const digest = await sha256(token),
    db = env.ROUTE_B_DB;
  const order = await db
    .prepare(
      `SELECT o.* FROM rb_orders o JOIN rb_tokens t USING(provider_id)
 WHERE t.digest=? AND t.expires>? AND o.state='paid'`,
    )
    .bind(digest, now())
    .first<Order>();
  requireValid(order?.payment_id && (await reconcile(env, order, order.payment_id)), 403);
  // Always resolve the latest private ZIP, including future releases for bundle owners.
  const file = await archive(env, order.sku);
  // D1 batch serializes redemption and quota consumption with refund transitions.
  const [quota, consumed] = await db.batch([
    db
      .prepare(
        `INSERT INTO rb_downloads(provider_id,revision,uses)
 SELECT provider_id,?,1 FROM rb_tokens JOIN rb_orders USING(provider_id)
 WHERE digest=? AND expires>? AND state='paid' AND provider_id=?
 ON CONFLICT(provider_id,revision) DO UPDATE SET uses=uses+1 WHERE uses<5`,
      )
      .bind(file.revision, digest, now(), order.provider_id),
    db.prepare('DELETE FROM rb_tokens WHERE digest=?').bind(digest),
  ]);
  if (quota.meta.changes !== 1 || consumed.meta.changes !== 1) {
    return json({ error: 'Download unavailable' }, 403);
  }
  return new Response(file.body, {
    headers: {
      ...headers,
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="stainora-' + order.sku + '.zip"',
    },
  });
}

function bindingFormat(value: unknown, kind: 'id' | 'secret' | 'hmac' | 'webhook') {
  if (value == null) return 'absent';
  if (typeof value !== 'string') return 'wrong-type';
  if (!value.trim()) return 'empty';
  if (value !== value.trim()) return 'outer-whitespace';
  if (kind === 'id') {
    if (value.startsWith('rzp_test_')) return 'test-id';
    return /^rzp_live_[A-Za-z0-9]+$/.test(value) ? 'live-id' : 'invalid-id';
  }
  if (kind === 'secret' && /^rzp_(live|test)_/.test(value)) return 'looks-like-key-id';
  if (kind === 'hmac' && value.length < 32) return 'too-short';
  return 'present';
}

// Check authentication without creating a payment or retaining the orders response.
async function providerStatus(env: RouteBEnv) {
  const key = await hmac(
    env.ROUTE_B_EMAIL_HMAC_KEY,
    'provider-check:' + env.ROUTE_B_RAZORPAY_KEY_ID + ':' + env.ROUTE_B_RAZORPAY_KEY_SECRET,
  );
  const db = env.ROUTE_B_DB;
  const previous = await db
    .prepare('SELECT hits FROM rb_limits WHERE bucket=? AND expires>?')
    .bind(key, now())
    .first<{ hits: number }>();
  if (previous) return previous.hits;
  const response = await fetch('https://api.razorpay.com/v1/orders?count=1', {
    headers: {
      Authorization:
        'Basic ' + btoa(env.ROUTE_B_RAZORPAY_KEY_ID + ':' + env.ROUTE_B_RAZORPAY_KEY_SECRET),
    },
    redirect: 'manual',
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);
  const status = response?.status ?? 503;
  await response?.body?.cancel().catch(() => {});
  await db
    .prepare('INSERT OR REPLACE INTO rb_limits(bucket,hits,expires) VALUES(?,?,?)')
    .bind(key, status, now() + (status === 200 ? 600 : 90))
    .run();
  return status;
}

export async function routeB(request: Request, env: RouteBEnv, defer: Defer): Promise<Response> {
  try {
    const url = new URL(request.url);
    const db = env.ROUTE_B_DB;
    if (
      url.origin === 'https://stainora.com' &&
      url.pathname === '/api/route-b/status' &&
      request.method === 'GET'
    ) {
      const formats = {
        ROUTE_B_RAZORPAY_KEY_ID: bindingFormat(env.ROUTE_B_RAZORPAY_KEY_ID, 'id'),
        ROUTE_B_RAZORPAY_KEY_SECRET: bindingFormat(env.ROUTE_B_RAZORPAY_KEY_SECRET, 'secret'),
        ROUTE_B_EMAIL_HMAC_KEY: bindingFormat(env.ROUTE_B_EMAIL_HMAC_KEY, 'hmac'),
        ROUTE_B_WEBHOOK_SECRET: bindingFormat(env.ROUTE_B_WEBHOOK_SECRET, 'webhook'),
      };
      const checks = {
        ROUTE_B_MODE: env.ROUTE_B_MODE === 'live',
        ROUTE_B_ORIGIN: env.ROUTE_B_ORIGIN === url.origin,
        ROUTE_B_FROM: env.ROUTE_B_FROM === 'downloads@stainora.com',
        ROUTE_B_RAZORPAY_KEY_ID: formats.ROUTE_B_RAZORPAY_KEY_ID === 'live-id',
        ROUTE_B_RAZORPAY_KEY_SECRET: formats.ROUTE_B_RAZORPAY_KEY_SECRET === 'present',
        ROUTE_B_EMAIL_HMAC_KEY: formats.ROUTE_B_EMAIL_HMAC_KEY === 'present',
        ROUTE_B_DB: Boolean(db),
      };
      const missing = Object.entries(checks)
        .filter(([, v]) => !v)
        .map(([k]) => k);
      const rows = db
        ? (await db.prepare('SELECT sku,revision,bytes,parts FROM rb_archives').all()).results
        : [];
      const archives = Object.entries(approved).filter(([sku, m]) =>
        rows.some(
          (r) =>
            r.sku === sku &&
            r.revision === m.revision &&
            r.bytes === m.bytes &&
            r.parts === m.parts,
        ),
      ).length;
      const probe = request.headers.get('X-Readiness-Probe');
      const providerCode =
        !missing.length && archives === editions.length ? await providerStatus(env) : null;
      const ready = providerCode === 200;
      if (
        probe &&
        (await sha256(probe)) === 'e31ac8e0fa7f787ea61fd37a92df6ee80052eb364ec62e031dd7402eeee05bd5'
      ) {
        const sku = url.searchParams.get('sku');
        let verified = false;
        if (sku && Object.hasOwn(approved, sku)) {
          verified = await archive(env, sku).then(
            () => true,
            () => false,
          );
        }
        return json({ ready, archives, missing, formats, providerCode, verified });
      }
      return json({ ready, archives });
    }
    requireValid(
      db &&
        env.ROUTE_B_ORIGIN === url.origin &&
        ((env.ROUTE_B_MODE === 'live' &&
          url.origin === 'https://stainora.com' &&
          env.ROUTE_B_FROM === 'downloads@stainora.com' &&
          bindingFormat(env.ROUTE_B_RAZORPAY_KEY_ID, 'id') === 'live-id' &&
          bindingFormat(env.ROUTE_B_RAZORPAY_KEY_SECRET, 'secret') === 'present' &&
          bindingFormat(env.ROUTE_B_EMAIL_HMAC_KEY, 'hmac') === 'present') ||
          (env.ROUTE_B_MODE === 'test' &&
            !/(^|\.)stainora\.com$/.test(url.hostname) &&
            url.hostname !== 'stainora.pages.dev' &&
            (url.protocol === 'https:' || url.hostname === 'localhost') &&
            env.ROUTE_B_RAZORPAY_KEY_ID?.startsWith('rzp_test_'))) &&
        env.ROUTE_B_RAZORPAY_KEY_SECRET &&
        env.ROUTE_B_EMAIL_HMAC_KEY?.length >= 32 &&
        env.ROUTE_B_FROM,
      404,
    );
    requireValid(request.method === 'POST', 405);
    const action = url.pathname.slice('/api/route-b/'.length);
    if (env.ROUTE_B_MODE === 'test') await initPreview(db);
    if (action === 'webhook' && !env.ROUTE_B_WEBHOOK_SECRET) return json({}, 404);
    if (action === 'webhook')
      return await webhook(
        env,
        await body(request, 65536),
        request.headers.get('x-razorpay-signature'),
      );
    requireValid(
      request.headers.get('origin') === url.origin &&
        request.headers.get('content-type')?.split(';')[0] === 'application/json',
      403,
    );
    const input = JSON.parse(await body(request));
    const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    const pid = typeof input?.paymentId === 'string' ? input.paymentId : '';
    const ip = request.headers.get('CF-Connecting-IP') || 'local';
    const recovery = action === 'recover';
    const allowed = await limit(
      env,
      (recovery ? 'recover:' : 'guest:') + ip,
      recovery ? 5 : 30,
      600,
    );
    if (recovery) {
      if (allowed && env.ROUTE_B_RESEND_API_KEY)
        defer(recover(env, email, pid).catch(() => console.error('Route B recovery failed')));
      return json({ accepted: true }, 202);
    }
    requireValid(allowed, 429);
    if (action === 'create') {
      await db.batch([
        db.prepare('DELETE FROM rb_limits WHERE expires<=?').bind(now()),
        db.prepare('DELETE FROM rb_tokens WHERE expires<=?').bind(now()),
      ]);
      return await create(env, input.sku, email);
    }
    if (action === 'verify') {
      requireValid(
        typeof input.orderId === 'string' &&
          orderId.test(input.orderId) &&
          paymentId.test(pid) &&
          typeof input.signature === 'string',
      );
      const order = await lookup(db, input.orderId);
      requireValid(
        order &&
          (await verifySignature(
            env.ROUTE_B_RAZORPAY_KEY_SECRET,
            order.provider_id + '|' + pid,
            input.signature,
          )),
        403,
      );
      requireValid(await reconcile(env, order, pid, false, true), 409);
      return json({ token: await ticket(env, order, true) });
    }
    if (action === 'download') return await download(env, input.token);
    return json({}, 404);
  } catch (error) {
    if (error instanceof Response) return error;
    if (error instanceof SyntaxError) return json({}, 400);
    return json({ error: 'Service unavailable' }, 503);
  }
}
