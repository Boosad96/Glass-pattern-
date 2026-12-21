import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { routeB, type RouteBEnv } from '../functions/lib/route-b';
import { samples } from '../.preview-fixture/route-b.json';
import { readArchive } from '../functions/lib/route-b-storage';
import { createHash } from 'node:crypto';
import { hmac } from '../functions/lib/security';

const origin = 'https://test.example.org',
  email = 'buyer@example.org',
  paymentId = 'pay_A',
  orderId = 'order_A';
let sql: DatabaseSync,
  env: RouteBEnv,
  order: any,
  payment: any,
  messages: any[],
  tasks: Promise<void>[];
function statement(query: string, args: any[] = []): any {
  return {
    bind: (...a: any[]) => statement(query, a),
    all: async () => ({ results: sql.prepare(query).all(...args) }),
    first: async () => sql.prepare(query).get(...args) || null,
    run: async () => ({ meta: sql.prepare(query).run(...args) }),
  };
}
beforeEach(() => {
  sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync('migrations/0009_route_b.sql', 'utf8'));
  tasks = [];
  messages = [];

  env = {
    ROUTE_B_MODE: 'test',
    ROUTE_B_ORIGIN: origin,
    ROUTE_B_RAZORPAY_KEY_ID: 'rzp_test_fixture',
    ROUTE_B_RAZORPAY_KEY_SECRET: crypto.randomUUID(),
    ROUTE_B_EMAIL_HMAC_KEY: crypto.randomUUID(),
    ROUTE_B_WEBHOOK_SECRET: crypto.randomUUID(),
    ROUTE_B_FROM: 'sender@example.org',
    ROUTE_B_RESEND_API_KEY: crypto.randomUUID(),
    ROUTE_B_DB: {
      prepare: statement,
      async batch(stmts: any[]) {
        sql.exec('BEGIN');
        try {
          const results = stmts.map((s) => s.run());
          sql.exec('COMMIT');
          return Promise.all(results);
        } catch (e) {
          sql.exec('ROLLBACK');
          throw e;
        }
      },
    } as any,
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      if (url === 'https://api.resend.com/emails') {
        expect(init.redirect).toBe('manual');
        messages.push(JSON.parse(String(init.body)));
        return Response.json({});
      }
      if (url === 'https://api.razorpay.com/v1/orders') {
        const data = JSON.parse(String(init.body));
        order = { ...data, id: orderId, amount_paid: data.amount, amount_due: 0, status: 'paid' };
        payment = {
          id: paymentId,
          order_id: orderId,
          amount: data.amount,
          currency: 'INR',
          email,
          status: 'captured',
          captured: true,
          amount_refunded: 0,
        };
        return Response.json(order);
      }
      if (url.endsWith('/orders/' + orderId)) return Response.json(order);
      if (url.endsWith('/payments/' + paymentId + '/capture')) return Response.json({});
      if (url.endsWith('/payments/' + paymentId)) return Response.json(payment);
      throw Error('Unexpected request');
    }),
  );
});
afterEach(() => {
  sql.close();
  vi.unstubAllGlobals();
});
function post(action: string, data: any, signature = '') {
  return routeB(
    new Request(origin + '/api/route-b/' + action, {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { origin, 'Content-Type': 'application/json', 'X-Razorpay-Signature': signature },
    }),
    env,
    (job) => tasks.push(job),
  );
}
async function create(sku = 'peacock') {
  return post('create', { sku, email, amount: 1, currency: 'USD' });
}
async function verify() {
  return post('verify', {
    orderId,
    paymentId,
    signature: await hmac(env.ROUTE_B_RAZORPAY_KEY_SECRET, orderId + '|' + paymentId),
  });
}
async function ticket() {
  const r = await verify();
  expect(r.status).toBe(200);
  return (await r.json()).token;
}
async function hook(event = 'payment.captured', bad = false) {
  const data = {
    event,
    payload: { payment: { entity: payment }, refund: { entity: { payment_id: paymentId } } },
  };
  return post(
    'webhook',
    data,
    bad ? '0'.repeat(64) : await hmac(env.ROUTE_B_WEBHOOK_SECRET, JSON.stringify(data)),
  );
}
const state = () => sql.prepare('SELECT state FROM rb_orders').get()?.state;
it('rejects live keys, missing configuration and unknown products', async () => {
  expect((await create('../bundle')).status).toBe(400);
  env.ROUTE_B_RAZORPAY_KEY_ID = 'rzp_live_invalid';
  expect((await create()).status).toBe(404);
  env.ROUTE_B_MODE = 'live';
  expect((await create()).status).toBe(404);
  expect(fetch).not.toHaveBeenCalled();
});
it.each([
  ['hummingbird', 24900],
  ['peacock', 24900],
  ['lotus-koi', 24900],
  ['butterfly-garden', 24900],
  ['owl-moon', 24900],
  ['collection', 84900],
  ['bundle', 169900],
] as const)('locks %s to server price and ZIP', async (sku, amount) => {
  const response = await create(sku);
  expect((await response.json()).amount).toBe(amount);
  expect(order.currency).toBe('INR');
  const token = await ticket();
  const result = await post('download', { token, sku: 'bundle' });
  expect(result.status).toBe(200);
  expect(
    Buffer.from(await result.arrayBuffer()).equals(
      readFileSync('.preview-fixture/test/' + sku + '.zip'),
    ),
  ).toBe(true);
  expect(result.headers.get('cache-control')).toContain('no-store');
  expect((await post('download', { token })).status).toBe(403);
});
it('rejects forged callbacks, unsigned webhooks and mismatched provider data', async () => {
  await create();
  expect((await post('verify', { orderId, paymentId, signature: '0'.repeat(64) })).status).toBe(
    403,
  );
  expect((await hook('payment.captured', true)).status).toBe(401);
  for (const fields of [
    { amount: 1 },
    { email: 'other@example.org' },
    { currency: 'USD' },
    { captured: false },
    { order_id: 'order_B' },
    { status: 'failed' },
  ]) {
    const original = payment;
    payment = { ...payment, ...fields };
    expect((await verify()).status).toBe(409);
    payment = original;
  }
  order.notes.sku = 'bundle';
  expect((await hook()).status).toBe(409);
  order.notes.sku = 'peacock';
  order.amount_due = 1;
  expect((await verify()).status).toBe(409);
  expect(state()).toBe('pending');
});
it('applies duplicate captures once and prevents resurrection after refund', async () => {
  await create();
  await hook();
  await hook('order.paid');
  expect(state()).toBe('paid');
  const token = await ticket();
  await hook('refund.processed');
  await hook('refund.processed');
  await hook();
  expect(state()).toBe('revoked');
  expect((await post('download', { token })).status).toBe(403);
  expect((await verify()).status).toBe(409);
});
it('refund before capture wins', async () => {
  await create();
  await hook('refund.processed');
  await hook();
  expect(state()).toBe('revoked');
});
it('revokes on provider partial refund without webhook', async () => {
  await create();
  const token = await ticket();
  payment.amount_refunded = 1;
  expect((await post('download', { token })).status).toBe(403);
  expect(state()).toBe('revoked');
});
it('enforces expiry, cross-link quota and new bundle revisions', async () => {
  await create('bundle');
  const token = await ticket();
  expect((await verify()).status).toBe(403);
  expect((await post('download', { token: '0'.repeat(64) + token.slice(64) })).status).toBe(403);
  sql.exec('UPDATE rb_tokens SET expires=0');
  expect((await post('download', { token })).status).toBe(403);
  async function recoverLink() {
    await post('recover', { email, paymentId });
    await Promise.all(tasks);
    return messages.at(-1).text.split('#')[1];
  }
  sql.exec(
    "INSERT INTO rb_downloads SELECT 'order_A',revision,4 FROM rb_archives WHERE sku='bundle'",
  );
  expect((await post('download', { token: await recoverLink() })).status).toBe(200);
  expect((await post('download', { token: await recoverLink() })).status).toBe(403);
  const original = samples.bundle;
  const raw = Buffer.concat([
    readFileSync('.preview-fixture/test/bundle.zip'),
    Buffer.from('updated'),
  ]);
  try {
    samples.bundle = {
      revision: createHash('sha256').update(raw).digest('hex'),
      bytes: raw.length,
      parts: original.parts
        .slice(0, -1)
        .concat(raw.subarray(49152 * (original.parts.length - 1)).toString('base64')),
    };
    const response = await post('download', { token: await recoverLink() });
    expect(Buffer.from(await response.arrayBuffer()).equals(raw)).toBe(true);
  } finally {
    samples.bundle = original;
  }
});
it('allows only one simultaneous redemption and rejects recovery after refund', async () => {
  await create();
  const token = await ticket();
  const responses = await Promise.all([post('download', { token }), post('download', { token })]);
  expect(responses.map((r) => r.status).sort()).toEqual([200, 403]);
  await hook('refund.processed');
  expect((await post('recover', { email, paymentId })).status).toBe(202);
  await Promise.all(tasks);
  expect(messages).toHaveLength(0);
});
it('recovers a webhook-only purchase privately with uniform rate-limited responses', async () => {
  await create();
  await hook();
  for (const address of ['other@example.org', email, email, email, email, email]) {
    const result = await post('recover', { email: address, paymentId });
    expect(result.status).toBe(202);
    expect(await result.json()).toEqual({ accepted: true });
    await Promise.all(tasks);
  }
  expect(messages).toHaveLength(3);
  expect(messages[0].to).toEqual([email]);
  const token = messages[0].text.split('#')[1];
  expect((await post('download', { token })).status).toBe(200);
  expect(JSON.stringify(sql.prepare('SELECT * FROM rb_orders').all())).not.toContain(email);
});

it('initializes a blank preview DB and refuses corrupt data before consuming the ticket', async () => {
  sql.exec(
    'DROP TABLE rb_tokens; DROP TABLE rb_downloads; DROP TABLE rb_orders; DROP TABLE rb_limits',
  );
  await create('bundle');
  const token = await ticket();
  sql.exec("UPDATE rb_parts SET content='AAAA' WHERE seq=2");
  expect((await post('download', { token })).status).toBe(503);
  expect(sql.prepare('SELECT count(*) n FROM rb_tokens').get()?.n).toBe(1);
  expect(sql.prepare('SELECT count(*) n FROM rb_downloads').get()?.n).toBe(0);
  sql.exec('DELETE FROM rb_parts WHERE seq=1');
  await expect(readArchive(env.ROUTE_B_DB, 'bundle')).rejects.toThrow('Incomplete');
});
it('round trips a synthetic 5 MiB file larger than a D1 row', async () => {
  await create();
  const raw = Buffer.alloc(5 * 1024 * 1024, 42);
  const hash = createHash('sha256').update(raw).digest('hex');
  sql
    .prepare('INSERT INTO rb_archives VALUES(?,?,?,?)')
    .run('large', hash, raw.length, Math.ceil(raw.length / 49152));
  const insert = sql.prepare("INSERT INTO rb_parts VALUES('large',?,?)");
  for (let i = 0; i < raw.length; i += 49152)
    insert.run(i / 49152, raw.subarray(i, i + 49152).toString('base64'));
  expect((await readArchive(env.ROUTE_B_DB, 'large')).revision).toBe(hash);
});

it('withholds a ticket until capture and paid order are both confirmed', async () => {
  await create();
  payment.status = 'authorized';
  payment.captured = false;
  Object.assign(order, { status: 'attempted', amount_due: order.amount, amount_paid: 0 });
  expect((await verify()).status).toBe(202);
  expect(fetch).toHaveBeenCalledWith(
    'https://api.razorpay.com/v1/payments/' + paymentId + '/capture',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ amount: order.amount, currency: 'INR' }),
    }),
  );
  Object.assign(order, { amount_due: 0, amount_paid: order.amount });
  expect(state()).toBe('pending');
  payment.status = 'captured';
  payment.captured = true;
  order.status = 'attempted';
  expect((await verify()).status).toBe(202);
  expect(sql.prepare('SELECT count(*) n FROM rb_tokens').get()?.n).toBe(0);
  order.status = 'paid';
  await ticket();
  expect(state()).toBe('paid');
});

it('blocks disabled production, wrong key mode and preview archives before calling Razorpay', async () => {
  const production = 'https://stainora.com';
  const start = () =>
    routeB(
      new Request(production + '/api/route-b/create', {
        method: 'POST',
        headers: { origin: production, 'Content-Type': 'application/json' },
        body: JSON.stringify({ sku: 'peacock', email }),
      }),
      env,
      () => {},
    );
  await create();
  vi.mocked(fetch).mockClear();
  env.ROUTE_B_ORIGIN = production;
  env.ROUTE_B_FROM = 'downloads@stainora.com';
  env.ROUTE_B_MODE = 'disabled';
  expect((await start()).status).toBe(404);
  env.ROUTE_B_MODE = 'live';
  expect((await start()).status).toBe(404);
  env.ROUTE_B_RAZORPAY_KEY_ID = 'rzp_live_mock';
  expect((await start()).status).toBe(503);
  expect(fetch).not.toHaveBeenCalled();
});

it('delivers without Resend or webhook delivery and leaves recovery to support', async () => {
  delete env.ROUTE_B_RESEND_API_KEY;
  expect((await create()).status).toBe(200);
  const token = await ticket();
  expect((await post('recover', { email, paymentId })).status).toBe(202);
  await Promise.all(tasks);
  expect(messages).toHaveLength(0);
  expect((await post('download', { token })).status).toBe(200);
});
