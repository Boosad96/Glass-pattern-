import { it, expect, vi, afterEach } from 'vitest';
import { handleSubscribe, beginnerLinks } from '../functions/lib/newsletter';
import { patterns } from '../src/data/patterns';
const env = {
  SITE_URL: 'https://stainora.com',
  NEWSLETTER_WEBHOOK_URL: 'https://provider.example/secret',
  DB: {
    prepare: () => ({ bind: () => ({ run: async () => ({}), first: async () => ({ count: 1 }) }) }),
  },
} as any;
const call = (data: unknown, options = env) =>
  handleSubscribe(
    new Request('https://stainora.com/api/subscribe', {
      method: 'POST',
      headers: { Origin: env.SITE_URL, 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
    options,
  );
const valid = { email: 'maker@example.com', website: '', consent: true };
afterEach(() => vi.unstubAllGlobals());
it('hides unconfigured signup and rejects submissions without leaking configuration', async () => {
  expect(
    await (await handleSubscribe(new Request('https://stainora.com/api/subscribe'), {})).json(),
  ).toEqual({ configured: false });
  expect((await call(valid, {})).status).toBe(503);
  expect((await call(valid, { ...env, DB: undefined })).status).toBe(503);
});
it('rejects invalid email, consent and honeypot before forwarding', async () => {
  const forward = vi.fn();
  vi.stubGlobal('fetch', forward);
  for (const data of [
    { ...valid, email: 'x\ny@example.com' },
    { ...valid, email: 'bad' },
    { ...valid, email: 'a..b@example.com' },
    { ...valid, email: 'name@example..com' },
    { ...valid, consent: false },
    { ...valid, website: 'spam' },
  ])
    expect((await call(data)).status).toBe(400);
  expect(forward).not.toHaveBeenCalled();
});
it('forwards only consented fields and five existing free beginner links for double opt-in', async () => {
  const forward = vi.fn().mockResolvedValue(new Response(null, { status: 202 }));
  vi.stubGlobal('fetch', forward);
  expect((await call({ ...valid, secret: 'discard' })).status).toBe(202);
  const payload = JSON.parse(forward.mock.calls[0][1].body);
  expect(payload).toMatchObject({ email: valid.email, doubleOptIn: true, consent: true });
  expect(payload.secret).toBeUndefined();
  expect(beginnerLinks).toHaveLength(5);
  for (const id of beginnerLinks)
    expect(patterns.find((p) => p.id === id)).toMatchObject({ free: true, difficulty: 'Beginner' });
});
it('fails closed on rate limit and provider failure without exposing provider messages', async () => {
  const limited = {
    ...env,
    DB: {
      prepare: () => ({
        bind: () => ({ run: async () => ({}), first: async () => ({ count: 6 }) }),
      }),
    },
  };
  expect((await call(valid, limited)).status).toBe(429);
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(new Response('private-provider-details', { status: 500 })),
  );
  const response = await call(valid);
  expect(response.status).toBe(502);
  expect(await response.text()).not.toContain('private-provider');
});
it('rejects cross-origin, oversized requests and insecure webhook configuration', async () => {
  const r = await handleSubscribe(
    new Request('https://stainora.com/api/subscribe', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    }),
    env,
  );
  expect(r.status).toBe(403);
  expect((await call({ ...valid, email: 'x'.repeat(5000) })).status).toBe(413);
  expect(
    (await call(valid, { ...env, NEWSLETTER_WEBHOOK_URL: 'http://provider.example' })).status,
  ).toBe(503);
});
it('enforces transient limits with the real SQLite schema and stores no email', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { readFileSync } = await import('node:fs');
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('migrations/0001_initial.sql', 'utf8'));
  db.exec(readFileSync('migrations/0006_rate_observability.sql', 'utf8'));
  const prepare = (query: string, values: any[] = []): any => ({
    bind: (...args: any[]) => prepare(query, args),
    run: async () => db.prepare(query).run(...values),
    first: async () => db.prepare(query).get(...values),
  });
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 202 })));
  try {
    for (let i = 0; i < 5; i++)
      expect((await call(valid, { ...env, DB: { prepare } })).status).toBe(202);
    expect((await call(valid, { ...env, DB: { prepare } })).status).toBe(429);
    const stored = JSON.stringify(db.prepare('SELECT * FROM api_limits').all());
    expect(stored).not.toContain(valid.email);
    expect(stored).not.toContain('local');
    expect(stored).not.toContain('secret');
  } finally {
    db.close();
  }
});
