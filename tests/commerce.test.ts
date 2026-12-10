import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { handleAPI, type Env } from '../functions/lib/commerce';
import {
  hmac,
  verifySignature,
  sha256,
  transition,
  randomToken,
  paymentMatches,
} from '../functions/lib/security';
let sql: DatabaseSync, env: Env, payment: Record<string, any>, providerCalls: number;
function statement(query: string, values: unknown[] = []): any {
  return {
    bind: (...args: unknown[]) => statement(query, args),
    first: async () => sql.prepare(query).get(...(values as any[])) || null,
    run: async () => ({ success: true, meta: sql.prepare(query).run(...(values as any[])) }),
    all: async () => ({ results: sql.prepare(query).all(...(values as any[])) }),
  };
}
const origin = 'http://localhost:3000';
beforeEach(() => {
  sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync('migrations/0001_initial.sql', 'utf8'));
  sql.exec(readFileSync('migrations/0002_quality_approval.sql', 'utf8'));
  sql.exec(
    `INSERT INTO premium_patterns VALUES('fixture','{"testOnly":true}',1,'2026-12-08'); INSERT INTO products VALUES('test-product','Test fixture',29900,'INR','fixture',1); INSERT INTO pattern_approvals VALUES('fixture',1,'Test reviewer','Synthetic test evidence only','2026-12-08')`,
  );
  const db = {
    prepare: statement,
    batch: async (stmts: any[]) => {
      sql.exec('BEGIN');
      try {
        const result = [];
        for (const stmt of stmts) result.push(await stmt.run());
        sql.exec('COMMIT');
        return result;
      } catch (e) {
        sql.exec('ROLLBACK');
        throw e;
      }
    },
  };
  env = {
    DB: db as any,
    ACCESS_MODE: 'PAID',
    PAYMENTS_MODE: 'test',
    RAZORPAY_KEY_ID: 'rzp_test_fixture',
    RAZORPAY_KEY_SECRET: 'server-secret',
    RAZORPAY_WEBHOOK_SECRET: 'webhook-secret',
    SANDBOX_ACCESS_TOKEN: 'operator-secret',
    SITE_URL: origin,
  };
  providerCalls = 0;
  payment = {
    id: 'pay_123',
    order_id: 'order_123',
    amount: 29900,
    currency: 'INR',
    status: 'captured',
    captured: true,
    amount_refunded: 0,
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      providerCalls++;
      if (url.endsWith('/orders'))
        return Response.json({ id: 'order_123', amount: 29900, currency: 'INR' });
      if (url.endsWith('/payments') && !url.includes('/payments/'))
        return Response.json({ items: [payment] });
      return Response.json(payment);
    }),
  );
});
afterEach(() => {
  sql.close();
  vi.unstubAllGlobals();
});
function req(path: string, method = 'GET', data?: unknown, headers: Record<string, string> = {}) {
  return new Request(origin + path, {
    method,
    headers: { Authorization: 'Bearer operator-secret', Origin: origin, ...headers },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
}
async function order() {
  const token = randomToken(),
    key = crypto.randomUUID();
  const response = await handleAPI(
    req('/api/orders', 'POST', {
      productId: 'test-product',
      requestKey: key,
      recoveryToken: token,
      amount: 1,
    }),
    env,
  );
  expect(response.status).toBe(201);
  return { ...((await response.json()) as any), token, key };
}
async function verify(o: any) {
  return handleAPI(
    req(
      `/api/orders/${o.orderId}/verify`,
      'POST',
      {
        paymentId: payment.id,
        signature: await hmac(env.RAZORPAY_KEY_SECRET!, `order_123|${payment.id}`),
      },
      { 'x-recovery-token': o.token },
    ),
    env,
  );
}
async function webhook(type: string, id = 'event-1') {
  const event = {
      event: type,
      payload: {
        payment: { entity: payment },
        refund: { entity: { id: 'rfnd_1', payment_id: payment.id } },
      },
    },
    raw = JSON.stringify(event);
  return handleAPI(
    new Request(origin + '/api/webhook', {
      method: 'POST',
      headers: {
        'x-razorpay-signature': await hmac(env.RAZORPAY_WEBHOOK_SECRET!, raw),
        'x-razorpay-event-id': id,
      },
      body: raw,
    }),
    env,
  );
}
describe('payment signatures and states', () => {
  it('verifies exact raw body and rejects tampering', async () => {
    const sig = await hmac('secret', 'body');
    expect(await verifySignature('secret', 'body', sig)).toBe(true);
    expect(await verifySignature('secret', 'body ', sig)).toBe(false);
    expect(await verifySignature('secret', 'body', 'bad')).toBe(false);
  });
  it('never reactivates a refunded order', () => {
    expect(transition('refunded', 'capture')).toBe('refunded');
    expect(transition('captured', 'fail')).toBe('captured');
    expect(transition('failed', 'capture')).toBe('captured');
  });
  it('requires server amount, currency, capture and provider order', () => {
    const o = { provider_order_id: 'order_123', amount: 29900, currency: 'INR' };
    expect(paymentMatches(payment, o)).toBe(true);
    for (const change of [
      { amount: 1 },
      { currency: 'USD' },
      { order_id: 'order_other' },
      { status: 'authorized' },
      { captured: false },
      { amount_refunded: 1 },
    ])
      expect(paymentMatches({ ...payment, ...change }, o)).toBe(false);
  });
});
describe('server commerce integration with real SQLite', () => {
  it('keeps production and missing credentials disabled', async () => {
    expect((await handleAPI(req('/api/products'), { ...env, PAYMENTS_MODE: 'live' })).status).toBe(
      503,
    );
    expect(
      (await handleAPI(req('/api/products'), { ...env, RAZORPAY_KEY_SECRET: '' })).status,
    ).toBe(503);
  });
  it('blocks unauthorized operator and cross-site requests', async () => {
    expect(
      (
        await handleAPI(
          req('/api/products', 'GET', undefined, { Authorization: 'Bearer wrong' }),
          env,
        )
      ).status,
    ).toBe(401);
    expect(
      (await handleAPI(req('/api/orders', 'POST', {}, { Origin: 'https://evil.test' }), env))
        .status,
    ).toBe(403);
  });
  it('uses database price and creates only one provider order for retries', async () => {
    const o = await order();
    expect(o.amount).toBe(29900);
    const retry = await handleAPI(
      req('/api/orders', 'POST', {
        productId: 'test-product',
        requestKey: o.key,
        recoveryToken: o.token,
      }),
      env,
    );
    expect(retry.status).toBe(200);
    expect(providerCalls).toBe(1);
  });
  it('does not expose order or download without recovery authorization', async () => {
    const o = await order();
    expect((await handleAPI(req(`/api/orders/${o.orderId}`), env)).status).toBe(401);
    expect(
      (
        await handleAPI(
          req(`/api/orders/${o.orderId}`, 'GET', undefined, { 'x-recovery-token': randomToken() }),
          env,
        )
      ).status,
    ).toBe(404);
    expect((await handleAPI(req('/api/download'), env)).status).toBe(401);
  });
  it('fulfills captured payment exactly once across verification and duplicate webhooks', async () => {
    const o = await order();
    expect((await verify(o)).status).toBe(200);
    expect((await webhook('payment.captured')).status).toBe(200);
    expect((await webhook('payment.captured')).status).toBe(200);
    expect(sql.prepare('SELECT count(*) n FROM entitlements').get()!.n).toBe(1);
    expect(sql.prepare('SELECT status FROM orders').get()!.status).toBe('captured');
  });
  it('rejects client success for a mismatched or merely authorized payment', async () => {
    const o = await order();
    payment.amount = 1;
    expect((await verify(o)).status).toBe(409);
    payment.amount = 29900;
    payment.status = 'authorized';
    payment.captured = false;
    expect((await verify(o)).status).toBe(409);
    expect(sql.prepare('SELECT count(*) n FROM entitlements').get()!.n).toBe(0);
  });
  it('rejects forged signatures', async () => {
    const o = await order();
    expect(
      (
        await handleAPI(
          req(
            `/api/orders/${o.orderId}/verify`,
            'POST',
            { paymentId: 'pay_123', signature: 'a'.repeat(64) },
            { 'x-recovery-token': o.token },
          ),
          env,
        )
      ).status,
    ).toBe(401);
    expect(
      (await handleAPI(new Request(origin + '/api/webhook', { method: 'POST', body: '{}' }), env))
        .status,
    ).toBe(401);
  });
  it('reconciles a missed webhook, issues expiring download, and revokes after refund', async () => {
    const o = await order(),
      headers = { 'x-recovery-token': o.token };
    expect(
      (await handleAPI(req(`/api/orders/${o.orderId}/reconcile`, 'POST', {}, headers), env)).status,
    ).toBe(200);
    const res = await handleAPI(
      req(`/api/orders/${o.orderId}/download-token`, 'POST', {}, headers),
      env,
    );
    const data = (await res.json()) as any;
    expect(data.expiresIn).toBe(600);
    const download = await handleAPI(
      req('/api/download', 'GET', undefined, { 'x-download-token': data.token }),
      env,
    );
    expect(download.status).toBe(200);
    expect(download.headers.get('cache-control')).toBe('private, no-store');
    expect(await download.json()).toEqual({ testOnly: true });
    payment.amount_refunded = 29900;
    payment.status = 'refunded';
    expect((await webhook('refund.processed')).status).toBe(200);
    expect(
      (
        await handleAPI(
          req('/api/download', 'GET', undefined, { 'x-download-token': data.token }),
          env,
        )
      ).status,
    ).toBe(403);
    payment.amount_refunded = 0;
    payment.status = 'captured';
    await webhook('payment.captured', 'late-capture');
    expect(sql.prepare('SELECT status FROM orders').get()!.status).toBe('refunded');
    expect(sql.prepare('SELECT revoked FROM entitlements').get()!.revoked).toBe(1);
  });
  it('rejects expired download and recovery tokens', async () => {
    const o = await order();
    await verify(o);
    sql
      .prepare('INSERT INTO recovery_tokens VALUES(?,?,?,?)')
      .run(await sha256('a'.repeat(64)), o.orderId, 1, 1);
    expect(
      (
        await handleAPI(
          req('/api/download', 'GET', undefined, { 'x-download-token': 'a'.repeat(64) }),
          env,
        )
      ).status,
    ).toBe(403);
    sql.prepare('UPDATE orders SET created_at=1').run();
    expect(
      (
        await handleAPI(
          req(`/api/orders/${o.orderId}`, 'GET', undefined, { 'x-recovery-token': o.token }),
          env,
        )
      ).status,
    ).toBe(410);
  });
  it('recovers safely after quota failure without false fulfillment', async () => {
    const o = await order();
    const failing = {
      ...env,
      DB: {
        ...env.DB,
        batch: async () => {
          throw Error('quota');
        },
      } as Env,
    };
    const request = req(
      `/api/orders/${o.orderId}/verify`,
      'POST',
      {
        paymentId: payment.id,
        signature: await hmac(env.RAZORPAY_KEY_SECRET!, 'order_123|pay_123'),
      },
      { 'x-recovery-token': o.token },
    );
    expect((await handleAPI(request, failing)).status).toBe(503);
    expect(sql.prepare('SELECT count(*) n FROM entitlements').get()!.n).toBe(0);
    expect((await verify(o)).status).toBe(200);
  });
  it('limits abuse and oversized request bodies', async () => {
    for (let i = 0; i < 30; i++)
      expect((await handleAPI(req('/api/products'), env)).status).toBe(200);
    expect((await handleAPI(req('/api/products'), env)).status).toBe(429);
    sql.exec('DELETE FROM api_limits');
    expect(
      (await handleAPI(req('/api/orders', 'POST', { junk: 'x'.repeat(5000) }), env)).status,
    ).toBe(413);
  });
  it('migrations can be safely reapplied', () => {
    expect(() => sql.exec(readFileSync('migrations/0001_initial.sql', 'utf8'))).not.toThrow();
  });
});

describe('public guest checkout gates', () => {
  it('allows configured guests but keeps recovery and downloads authenticated', async () => {
    env.PUBLIC_CHECKOUT_ENABLED = 'true';
    const token = randomToken(),
      requestKey = crypto.randomUUID();
    const response = await handleAPI(
      req(
        '/api/orders',
        'POST',
        { productId: 'test-product', requestKey, recoveryToken: token },
        { Authorization: '' },
      ),
      env,
    );
    expect(response.status).toBe(201);
    const o = (await response.json()) as any;
    expect(
      (
        await handleAPI(
          req(`/api/orders/${o.orderId}`, 'GET', undefined, { Authorization: '' }),
          env,
        )
      ).status,
    ).toBe(401);
    expect(
      (
        await handleAPI(
          req(
            `/api/orders/${o.orderId}/verify`,
            'POST',
            {
              paymentId: payment.id,
              signature: await hmac(env.RAZORPAY_KEY_SECRET!, 'order_123|pay_123'),
            },
            { Authorization: '', 'x-recovery-token': token },
          ),
          env,
        )
      ).status,
    ).toBe(200);
    const grant = await handleAPI(
      req(
        `/api/orders/${o.orderId}/download-token`,
        'POST',
        {},
        { Authorization: '', 'x-recovery-token': token },
      ),
      env,
    );
    const { token: downloadToken } = (await grant.json()) as any;
    expect(
      (
        await handleAPI(
          req('/api/download', 'GET', undefined, {
            Authorization: '',
            'x-download-token': downloadToken,
          }),
          env,
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await handleAPI(
          req('/api/download', 'GET', undefined, {
            Authorization: '',
            'x-download-token': randomToken(),
          }),
          env,
        )
      ).status,
    ).toBe(403);
  });
  it('requires explicit live activation, matching key type and HTTPS', async () => {
    env.PUBLIC_CHECKOUT_ENABLED = 'true';
    env.PAYMENTS_MODE = 'live';
    env.RAZORPAY_KEY_ID = 'rzp_live_fixture';
    expect((await handleAPI(req('/api/products'), env)).status).toBe(503);
    env.LIVE_CHECKOUT_ENABLED = 'true';
    expect((await handleAPI(req('/api/products'), env)).status).toBe(503);
    env.SITE_URL = 'https://studio.example';
    expect(
      (await handleAPI(req('/api/products', 'GET', undefined, { Authorization: '' }), env)).status,
    ).toBe(200);
    env.RAZORPAY_KEY_ID = 'rzp_test_fixture';
    expect((await handleAPI(req('/api/products'), env)).status).toBe(503);
  });
});

it('hides unapproved products and refuses purchase before provider calls', async () => {
  sql.exec('DELETE FROM pattern_approvals');
  const listing = await handleAPI(req('/api/products'), env);
  expect(JSON.stringify(await listing.json())).not.toContain('test-product');
  const response = await handleAPI(
    req('/api/orders', 'POST', {
      productId: 'test-product',
      requestKey: crypto.randomUUID(),
      recoveryToken: randomToken(),
    }),
    env,
  );
  expect(response.status).toBe(404);
  expect(providerCalls).toBe(0);
});
it('requires renewed approval after a premium geometry version changes', async () => {
  sql.exec('UPDATE premium_patterns SET version=2');
  const response = await handleAPI(
    req('/api/orders', 'POST', {
      productId: 'test-product',
      requestKey: crypto.randomUUID(),
      recoveryToken: randomToken(),
    }),
    env,
  );
  expect(response.status).toBe(404);
  expect(providerCalls).toBe(0);
});

it('revokes access to newly unapproved geometry even with an unexpired download token', async () => {
  const o = await order();
  expect((await verify(o)).status).toBe(200);
  const response = await handleAPI(
    req(`/api/orders/${o.orderId}/download-token`, 'POST', {}, { 'x-recovery-token': o.token }),
    env,
  );
  const { token } = (await response.json()) as { token: string };
  sql.exec('UPDATE premium_patterns SET version=2');
  const download = await handleAPI(
    req('/api/download', 'GET', undefined, { 'x-download-token': token }),
    env,
  );
  expect(download.status).toBe(403);
});

for (const mode of ['FREE_ONLY','FREE_REFERRAL','invalid',undefined]) {
  it(`suspends acquisition in ${mode} without destroying existing purchases`, async () => {
    const existing = await order();
    await verify(existing);
    env.ACCESS_MODE = mode;
    expect((await handleAPI(req('/api/products'),env)).status).toBe(503);
    expect((await handleAPI(req('/api/orders','POST',{}),env)).status).toBe(503);
    expect((await handleAPI(req(`/api/orders/${existing.orderId}`,'GET',undefined,{'x-recovery-token':existing.token}),env)).status).toBe(200);
    expect(sql.prepare('SELECT count(*) AS n FROM entitlements').get()!.n).toBe(1);
  });
}
