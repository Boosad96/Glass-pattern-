import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { handleReferrals } from '../functions/lib/referrals';
import type { ReferralEnv } from '../functions/lib/referral-session';
let sql: DatabaseSync, env: ReferralEnv & { REFERRAL_SIGNING_SECRET: string };
function stmt(query: string, values: unknown[] = []): any {
  return {
    bind: (...args: unknown[]) => stmt(query, args),
    first: async () => sql.prepare(query).get(...(values as any[])) || null,
    all: async () => ({ results: sql.prepare(query).all(...(values as any[])) }),
    run: async () => ({ success: true, meta: sql.prepare(query).run(...(values as any[])) }),
  };
}
beforeEach(() => {
  sql = new DatabaseSync(':memory:');
  sql.exec('PRAGMA foreign_keys=ON');
  for (const file of [
    '0001_initial.sql',
    '0002_quality_approval.sql',
    '0003_referral_ledger.sql',
    '0004_referral_release_controls.sql',
    '0005_referral_policy.sql',
    '0006_rate_observability.sql',
    '0008_referral_deletion.sql',
  ])
    sql.exec(readFileSync('migrations/' + file, 'utf8'));
  env = {
    ACCESS_MODE: 'FREE_REFERRAL',
    REFERRALS_ENABLED: 'true',
    SITE_URL: 'https://stainora.com',
    REFERRAL_SIGNING_SECRET: 'test-signing-secret-that-is-at-least-32-characters',
    DB: {
      prepare: stmt,
      batch: async (stmts: any[]) => {
        sql.exec('BEGIN');
        try {
          const results = [];
          for (const s of stmts) results.push(await s.run());
          sql.exec('COMMIT');
          return results;
        } catch (e) {
          sql.exec('ROLLBACK');
          throw e;
        }
      },
    } as any,
  };
  sql.exec(
    `INSERT INTO premium_patterns VALUES('private','{}',1,'2026-12-10');INSERT INTO pattern_approvals VALUES('private',1,'fixture','test only','2026-12-10');INSERT INTO referral_releases VALUES('private',1,'{"fixture":true}','Test fixture','tester','test only',1);`,
  );
});
afterEach(() => sql.close());
function call(path: string, cookie = '', data?: unknown, headers: Record<string, string> = {}) {
  return handleReferrals(
    new Request(env.SITE_URL + '/api/referrals/' + path, {
      method: data === undefined ? 'GET' : 'POST',
      headers: {
        Origin: env.SITE_URL!,
        'Content-Type': 'application/json',
        Cookie: cookie,
        ...headers,
      },
      body: data === undefined ? undefined : JSON.stringify(data),
    }),
    env,
  );
}
async function guest() {
  const r = await call('session', '', {});
  expect(r.status).toBe(201);
  return { cookie: r.headers.get('set-cookie')!.split(';')[0], ...((await r.json()) as any) };
}
async function earned() {
  const owner = await guest();
  const invitation = (await (await call('invites', owner.cookie, {})).json()) as any;
  const friend = await guest();
  const action = (await (
    await call('action', friend.cookie, {
      inviteId: invitation.inviteId,
      patternId: 'golden-bloom',
    })
  ).json()) as any;
  const response = await call('qualify', friend.cookie, { actionToken: action.actionToken });
  expect(response.status).toBe(200);
  const qualification = (await response.json()) as { qualified: boolean; creditAwarded: boolean };
  return { owner, friend, invitation, action, qualification };
}
it('qualifies, credits, redeems idempotently and authorizes a private download', async () => {
  const { owner, friend, action } = await earned();
  expect((await call('qualify', friend.cookie, { actionToken: action.actionToken })).status).toBe(
    409,
  );
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({ credits: 1 });
  const redemption = { patternId: 'private', version: 1, requestKey: crypto.randomUUID() };
  expect((await call('redeem', owner.cookie, redemption)).status).toBe(201);
  expect(await (await call('redeem', owner.cookie, redemption)).json()).toMatchObject({
    unlocked: true,
    redeemed: false,
  });
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({ credits: 0 });
  const download = await call('download', owner.cookie, { patternId: 'private', version: 1 });
  expect(await download.json()).toEqual({ fixture: true });
  expect(download.headers.get('cache-control')).toBe('private, no-store');
  expect((await call('download', friend.cookie, { patternId: 'private', version: 1 })).status).toBe(
    403,
  );
});
it('rejects CSRF, prefetch, self-referral, unknown patterns and unsigned completion', async () => {
  expect((await call('session', '', {}, { Origin: 'https://evil.example' })).status).toBe(403);
  expect((await call('session', '', {}, { Purpose: 'prefetch' })).status).toBe(400);
  const owner = await guest(),
    invite = (await (await call('invites', owner.cookie, {})).json()) as any;
  expect(
    (await call('action', owner.cookie, { inviteId: invite.inviteId, patternId: 'golden-bloom' }))
      .status,
  ).toBe(409);
  expect(
    (await call('action', owner.cookie, { inviteId: invite.inviteId, patternId: 'private' }))
      .status,
  ).toBe(400);
  expect(
    (await call('qualify', owner.cookie, { actionToken: 'a'.repeat(64) + '.' + '0'.repeat(64) }))
      .status,
  ).toBe(401);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({ credits: 0 });
});
it('recovers and rotates secrets while revoking older sessions', async () => {
  const { owner } = await earned();
  const recovered = await call('recover', '', {
    recoveryCode: owner.recoveryCode,
    newRecoveryCode: 'b'.repeat(64),
  });
  expect(recovered.status).toBe(200);
  const cookie = recovered.headers.get('set-cookie')!;
  expect(cookie).toContain('Secure; HttpOnly; SameSite=Strict');
  expect((await call('status', owner.cookie)).status).toBe(401);
  expect(await (await call('status', cookie.split(';')[0])).json()).toMatchObject({ credits: 1 });
  expect(
    (
      await call('recover', '', {
        recoveryCode: owner.recoveryCode,
        newRecoveryCode: 'b'.repeat(64),
      })
    ).status,
  ).toBe(401);
});
it('fails closed without changing rewards during quota failure', async () => {
  const { owner } = await earned();
  const old = env.DB;
  env.DB = {
    prepare: () => {
      throw Error('quota');
    },
  } as any;
  expect((await call('status', owner.cookie)).status).toBe(503);
  env.DB = old;
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({ credits: 1 });
  env.ACCESS_MODE = 'FREE_ONLY';
  expect((await call('session', '', {})).status).toBe(503);
});

it('never overspends under concurrent redemption requests', async () => {
  const { owner } = await earned();
  const results = await Promise.all(
    [1, 2].map(() =>
      call('redeem', owner.cookie, {
        patternId: 'private',
        version: 1,
        requestKey: crypto.randomUUID(),
      }),
    ),
  );
  expect(results.filter((r) => r.status === 201)).toHaveLength(1);
  expect(sql.prepare('SELECT count(*) AS n FROM referral_entitlements').get()!.n).toBe(1);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({ credits: 0 });
});
it('retains credit when referral-specific release approval is absent', async () => {
  const { owner } = await earned();
  sql.exec('UPDATE referral_releases SET active=0');
  expect(
    (
      await call('redeem', owner.cookie, {
        patternId: 'private',
        version: 1,
        requestKey: crypto.randomUUID(),
      })
    ).status,
  ).toBe(503);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({ credits: 1 });
});
it('expired invitations and unknown guests cannot expose private information', async () => {
  expect((await call('status')).status).toBe(401);
  const owner = await guest(),
    invite = (await (await call('invites', owner.cookie, {})).json()) as any,
    friend = await guest();
  sql.exec('UPDATE referral_invites SET expires_at=0');
  expect(
    (await call('action', friend.cookie, { inviteId: invite.inviteId, patternId: 'golden-bloom' }))
      .status,
  ).toBe(409);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({
    invites: [{ state: 'expired' }],
  });
});

it('revoking version approval blocks an already entitled download', async () => {
  const { owner } = await earned();
  expect(
    (
      await call('redeem', owner.cookie, {
        patternId: 'private',
        version: 1,
        requestKey: crypto.randomUUID(),
      })
    ).status,
  ).toBe(201);
  sql.exec('DELETE FROM pattern_approvals');
  expect((await call('download', owner.cookie, { patternId: 'private', version: 1 })).status).toBe(
    403,
  );
});
it('concurrent qualification cannot award duplicate credits', async () => {
  const owner = await guest();
  const invite = (await (await call('invites', owner.cookie, {})).json()) as any;
  const friend = await guest();
  const action = (await (
    await call('action', friend.cookie, { inviteId: invite.inviteId, patternId: 'golden-bloom' })
  ).json()) as any;
  const responses = await Promise.all(
    [1, 2].map(() => call('qualify', friend.cookie, { actionToken: action.actionToken })),
  );
  expect(responses.filter((r) => r.status === 200)).toHaveLength(1);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({ credits: 1 });
});
it('rejects oversized authenticated input and expired action tokens', async () => {
  const owner = await guest();
  expect((await call('invites', owner.cookie, { padding: 'x'.repeat(4096) })).status).toBe(413);
  const invite = (await (await call('invites', owner.cookie, {})).json()) as any;
  const friend = await guest();
  const action = (await (
    await call('action', friend.cookie, { inviteId: invite.inviteId, patternId: 'golden-bloom' })
  ).json()) as any;
  sql.exec('UPDATE referral_actions SET expires_at=0');
  expect((await call('qualify', friend.cookie, { actionToken: action.actionToken })).status).toBe(
    409,
  );
});

it('does not report a revoked entitlement as unlocked on an idempotent retry', async () => {
  const { owner } = await earned();
  const redemption = { patternId: 'private', version: 1, requestKey: crypto.randomUUID() };
  expect((await call('redeem', owner.cookie, redemption)).status).toBe(201);
  sql.exec('UPDATE referral_entitlements SET revoked=1');
  expect((await call('redeem', owner.cookie, redemption)).status).toBe(403);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({
    credits: 0,
    entitlements: [],
  });
});

it('snapshots configurable thresholds and preserves partial progress across config changes', async () => {
  env.REFERRALS_PER_CREDIT = '2';
  env.REFERRAL_DAILY_INVITES = '3';
  const { owner, qualification } = await earned();
  expect(qualification).toMatchObject({ qualified: true, creditAwarded: false });
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({
    credits: 0,
    policy: { referralsPerCredit: 2, dailyInvites: 3 },
    progress: { towardNextCredit: 1 },
  });
  env.REFERRALS_PER_CREDIT = '1';
  const invite = (await (await call('invites', owner.cookie, {})).json()) as any;
  const friend = await guest();
  const action = (await (
    await call('action', friend.cookie, { inviteId: invite.inviteId, patternId: 'golden-bloom' })
  ).json()) as any;
  expect((await call('qualify', friend.cookie, { actionToken: action.actionToken })).status).toBe(
    200,
  );
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({
    credits: 1,
    policy: { referralsPerCredit: 2 },
    progress: { towardNextCredit: 0 },
  });
  expect(() => sql.exec('UPDATE referral_principals SET referrals_per_credit=3')).toThrow();
});
it('enforces snapshotted invitation limits and rejects malformed policy config', async () => {
  env.REFERRAL_DAILY_INVITES = '1';
  const owner = await guest();
  expect((await call('invites', owner.cookie, {})).status).toBe(201);
  env.REFERRAL_DAILY_INVITES = '50';
  expect((await call('invites', owner.cookie, {})).status).toBe(429);
  env.REFERRALS_PER_CREDIT = '0';
  expect((await call('session', '', {})).status).toBe(503);
});
it('caps accepted qualifications without consuming a rejected action or partial progress', async () => {
  env.REFERRAL_DAILY_QUALIFICATIONS = '1';
  env.REFERRALS_PER_CREDIT = '2';
  const { owner } = await earned();
  const invite = (await (await call('invites', owner.cookie, {})).json()) as any;
  const friend = await guest();
  const action = (await (
    await call('action', friend.cookie, { inviteId: invite.inviteId, patternId: 'golden-bloom' })
  ).json()) as any;
  expect((await call('qualify', friend.cookie, { actionToken: action.actionToken })).status).toBe(
    429,
  );
  expect(sql.prepare('SELECT count(*) AS n FROM referral_qualifications').get()!.n).toBe(1);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({
    credits: 0,
    progress: { towardNextCredit: 1 },
  });
});
it('rate limits authenticated status polling without changing credits', async () => {
  const owner = await guest();
  for (let i = 0; i < 60; i++) expect((await call('status', owner.cookie)).status).toBe(200);
  expect((await call('catalog', owner.cookie)).status).toBe(429);
  expect(
    sql
      .prepare(
        "SELECT SUM(MAX(count-max_allowed,0)) AS rejected FROM api_limits WHERE scope='read'",
      )
      .get()!.rejected,
  ).toBe(1);
  expect(sql.prepare('SELECT count(*) AS n FROM reward_ledger').get()!.n).toBe(0);
});

it('deletes authenticated referral data atomically and makes recovery impossible', async () => {
  const { owner, friend } = await earned();
  await call('redeem', owner.cookie, {
    patternId: 'private',
    version: 1,
    requestKey: crypto.randomUUID(),
  });
  const overview = await call('delete', owner.cookie);
  expect(overview.status).toBe(200);
  expect(await overview.json()).toMatchObject({ counts: { entitlements: 1, invitations: 1 } });
  const result = await call('delete', owner.cookie, {
    recoveryCode: owner.recoveryCode,
    confirmation: 'DELETE',
  });
  expect(result.status).toBe(200);
  expect(result.headers.get('set-cookie')).toContain('Max-Age=0');
  expect((await call('status', owner.cookie)).status).toBe(401);
  expect(
    (
      await call('recover', '', {
        recoveryCode: owner.recoveryCode,
        newRecoveryCode: 'b'.repeat(64),
      })
    ).status,
  ).toBe(401);
  expect((await call('status', friend.cookie)).status).toBe(200);
  expect(
    sql.prepare('SELECT * FROM referral_principals WHERE id=?').get(owner.principalId),
  ).toBeUndefined();
  expect(sql.prepare('SELECT * FROM referral_deletion_requests').all()).toEqual([]);
  expect(
    sql.prepare('SELECT sum(deletions) AS n FROM referral_deletion_totals').get(),
  ).toMatchObject({ n: 1 });
  expect(sql.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
});
it('rejects wrong or missing codes, expired sessions, missing confirmation and cross-origin deletion', async () => {
  const owner = await guest();
  expect(
    (await call('delete', owner.cookie, { confirmation: 'DELETE', recoveryCode: 'a'.repeat(64) }))
      .status,
  ).toBe(401);
  expect(
    (await call('delete', owner.cookie, { confirmation: 'no', recoveryCode: owner.recoveryCode }))
      .status,
  ).toBe(400);
  expect(
    (
      await call(
        'delete',
        owner.cookie,
        { confirmation: 'DELETE', recoveryCode: owner.recoveryCode },
        { Origin: 'https://evil.example' },
      )
    ).status,
  ).toBe(403);
  sql.exec('UPDATE guest_sessions SET expires_at=0');
  expect(
    (
      await call('delete', owner.cookie, {
        confirmation: 'DELETE',
        recoveryCode: owner.recoveryCode,
      })
    ).status,
  ).toBe(401);
});
it('locks failed attempts per principal across IPs and never logs a recovery code', async () => {
  const owner = await guest();
  const log = vi.spyOn(console, 'log');
  const error = vi.spyOn(console, 'error');
  const warn = vi.spyOn(console, 'warn');
  try {
    for (let n = 0; n < 5; n++)
      expect(
        (
          await call(
            'delete',
            owner.cookie,
            { confirmation: 'DELETE', recoveryCode: 'a'.repeat(64) },
            { 'CF-Connecting-IP': `192.0.2.${n}` },
          )
        ).status,
      ).toBe(401);
    expect(
      (
        await call(
          'delete',
          owner.cookie,
          { confirmation: 'DELETE', recoveryCode: owner.recoveryCode },
          { 'CF-Connecting-IP': '192.0.2.20' },
        )
      ).status,
    ).toBe(429);
    expect(log).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    sql.exec('UPDATE referral_deletion_attempts SET expires_at=0');
    expect(
      (
        await call(
          'delete',
          owner.cookie,
          { confirmation: 'DELETE', recoveryCode: owner.recoveryCode },
          { 'CF-Connecting-IP': '192.0.2.21' },
        )
      ).status,
    ).toBe(200);
  } finally {
    log.mockRestore();
    error.mockRestore();
    warn.mockRestore();
  }
});
it('preserves another guest earned credit and qualification count when a friend deletes data', async () => {
  const { owner, friend } = await earned();
  expect(
    (
      await call('delete', friend.cookie, {
        confirmation: 'DELETE',
        recoveryCode: friend.recoveryCode,
      })
    ).status,
  ).toBe(200);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({
    credits: 1,
    progress: { qualified: 1 },
  });
  expect(
    (
      await call('redeem', owner.cookie, {
        patternId: 'private',
        version: 1,
        requestKey: crypto.randomUUID(),
      })
    ).status,
  ).toBe(201);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({ credits: 0 });
  expect(sql.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
});
it('retains qualification eligibility consumption after the inviter deletes and rolls back a failed deletion', async () => {
  const { owner, friend } = await earned();
  sql.exec(
    "CREATE TRIGGER deny_test_delete BEFORE DELETE ON referral_principals BEGIN SELECT RAISE(ABORT,'fixture failure'); END;",
  );
  expect(
    (
      await call('delete', owner.cookie, {
        confirmation: 'DELETE',
        recoveryCode: owner.recoveryCode,
      })
    ).status,
  ).toBe(503);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({ credits: 1 });
  expect(sql.prepare('SELECT * FROM referral_deletion_totals').all()).toEqual([]);
  sql.exec('DROP TRIGGER deny_test_delete');
  expect(
    (
      await call('delete', owner.cookie, {
        confirmation: 'DELETE',
        recoveryCode: owner.recoveryCode,
      })
    ).status,
  ).toBe(200);
  expect(
    sql
      .prepare('SELECT * FROM referral_participation WHERE principal_id=?')
      .get(friend.principalId),
  ).toBeTruthy();
});
it('supports authenticated deletion while new referral acquisition is disabled', async () => {
  const owner = await guest();
  env.REFERRALS_ENABLED = 'false';
  env.ACCESS_MODE = 'FREE_ONLY';
  expect(
    (
      await call('delete', owner.cookie, {
        confirmation: 'DELETE',
        recoveryCode: owner.recoveryCode,
      })
    ).status,
  ).toBe(200);
});
it('preserves partial progress and rolling caps when a qualifying guest deletes', async () => {
  env.REFERRALS_PER_CREDIT = '2';
  env.REFERRAL_DAILY_QUALIFICATIONS = '2';
  const { owner, friend } = await earned();
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({
    credits: 0,
    progress: { qualified: 1 },
  });
  expect(
    (
      await call('delete', friend.cookie, {
        confirmation: 'DELETE',
        recoveryCode: friend.recoveryCode,
      })
    ).status,
  ).toBe(200);
  const invitation = (await (await call('invites', owner.cookie, {})).json()) as any;
  const next = await guest();
  const action = (await (
    await call('action', next.cookie, { inviteId: invitation.inviteId, patternId: 'golden-bloom' })
  ).json()) as any;
  expect((await call('qualify', next.cookie, { actionToken: action.actionToken })).status).toBe(
    200,
  );
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({
    credits: 1,
    progress: { qualified: 2, towardNextCredit: 0 },
  });
  const invitation2 = (await (await call('invites', owner.cookie, {})).json()) as any;
  const next2 = await guest();
  const action2 = (await (
    await call('action', next2.cookie, {
      inviteId: invitation2.inviteId,
      patternId: 'golden-bloom',
    })
  ).json()) as any;
  expect((await call('qualify', next2.cookie, { actionToken: action2.actionToken })).status).toBe(
    429,
  );
});
it('cannot delete another guest using their code, and trigger rejects stale rotated ownership', async () => {
  const owner = await guest(),
    friend = await guest();
  expect(
    (
      await call('delete', owner.cookie, {
        confirmation: 'DELETE',
        recoveryCode: friend.recoveryCode,
      })
    ).status,
  ).toBe(401);
  const { sha256 } = await import('../functions/lib/security');
  const old = await sha256(owner.recoveryCode);
  const session = sql
    .prepare('SELECT token_hash FROM guest_sessions WHERE principal_id=?')
    .get(owner.principalId) as any;
  expect(
    (
      await call('recover', '', {
        recoveryCode: owner.recoveryCode,
        newRecoveryCode: 'c'.repeat(64),
      })
    ).status,
  ).toBe(200);
  expect(() =>
    sql
      .prepare('INSERT INTO referral_deletion_requests VALUES(?,?,?,?)')
      .run(owner.principalId, old, session.token_hash, Math.floor(Date.now() / 1000)),
  ).toThrow('Deletion ownership unavailable');
  expect(
    sql.prepare('SELECT * FROM referral_principals WHERE id=?').get(owner.principalId),
  ).toBeTruthy();
  expect(sql.prepare('SELECT * FROM referral_deletion_requests').all()).toEqual([]);
});
it('does not reopen a single-use invitation when its qualifying friend deletes', async () => {
  const { owner, friend, invitation } = await earned();
  expect(
    (
      await call('delete', friend.cookie, {
        confirmation: 'DELETE',
        recoveryCode: friend.recoveryCode,
      })
    ).status,
  ).toBe(200);
  const newcomer = await guest();
  expect(
    (
      await call('action', newcomer.cookie, {
        inviteId: invitation.inviteId,
        patternId: 'golden-bloom',
      })
    ).status,
  ).toBe(409);
  expect(await (await call('status', owner.cookie)).json()).toMatchObject({
    invites: [{ state: 'qualified (details removed)' }],
  });
});
