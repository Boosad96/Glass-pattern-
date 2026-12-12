import { referralPolicy, type PolicyEnv } from './referral-policy';
import { randomToken, sha256 } from './security';
export const SESSION_COOKIE = '__Host-stainora-session';
export interface ReferralEnv extends PolicyEnv {
  DB: D1Database;
  ACCESS_MODE?: string;
  REFERRALS_ENABLED?: string;
  REFERRAL_SIGNING_SECRET?: string;
  SITE_URL?: string;
}
export class ReferralError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function requireCondition(value: unknown, status: number, message: string): asserts value {
  if (!value) throw new ReferralError(status, message);
}
export const seconds = () => Math.floor(Date.now() / 1000);
export function sessionCookie(token: string, expires = 2592000) {
  return `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${expires}; Secure; HttpOnly; SameSite=Strict`;
}
export function referralJSON(value: unknown, status = 200, cookie?: string) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      ...(cookie ? { 'Set-Cookie': cookie } : {}),
    },
  });
}
export function checkOrigin(request: Request, env: ReferralEnv) {
  requireCondition(
    request.headers.get('origin') === env.SITE_URL,
    403,
    'Request origin not allowed',
  );
  requireCondition(
    !['prefetch', 'prerender'].some((x) =>
      (request.headers.get('purpose') || request.headers.get('sec-purpose') || '').includes(x),
    ),
    400,
    'An explicit action is required',
  );
  requireCondition(
    request.headers.get('sec-fetch-site') !== 'cross-site',
    403,
    'Cross-site request rejected',
  );
}
export async function referralBody(request: Request) {
  requireCondition(
    request.headers.get('content-type')?.split(';')[0] === 'application/json',
    415,
    'JSON required',
  );
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (reader)
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.length;
      if (size > 4096) {
        await reader.cancel();
        throw new ReferralError(413, 'Request too large');
      }
      chunks.push(part.value);
    }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.length;
  }
  let value: unknown;
  try {
    value = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new ReferralError(400, 'Invalid JSON');
  }
  requireCondition(
    value && typeof value === 'object' && !Array.isArray(value),
    400,
    'Invalid request',
  );
  return value as Record<string, unknown>;
}
export async function limit(request: Request, env: ReferralEnv, scope: string, maximum = 20) {
  const now = seconds();
  const key = await sha256(
    scope + ':' + (request.headers.get('CF-Connecting-IP') || 'local') + ':' + Math.floor(now / 60),
  );
  await env.DB.prepare('DELETE FROM api_limits WHERE expires_at<?').bind(now).run();
  const row = await env.DB.prepare(
    'INSERT INTO api_limits(key,count,expires_at,max_allowed,scope) VALUES(?,1,?,?,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count',
  )
    .bind(
      key,
      now + 120,
      maximum,
      ['session', 'recovery', 'read', 'action'].includes(scope) ? scope : null,
    )
    .first<{ count: number }>();
  requireCondition(row && row.count <= maximum, 429, 'Please wait a minute before trying again.');
}
export async function principal(request: Request, env: ReferralEnv) {
  const cookie = request.headers.get('cookie') || '';
  const token =
    cookie
      .split(';')
      .map((x) => x.trim())
      .find((x) => x.startsWith(SESSION_COOKIE + '='))
      ?.slice(SESSION_COOKIE.length + 1) || '';
  requireCondition(/^[a-f0-9]{64}$/.test(token), 401, 'Create or recover a guest session');
  const hash = await sha256(token);
  const row = await env.DB.prepare(
    'SELECT p.id,p.created_at,p.referrals_per_credit,p.daily_invite_limit,p.daily_qualification_limit FROM guest_sessions s JOIN referral_principals p ON p.id=s.principal_id WHERE s.token_hash=? AND s.expires_at>? AND s.revoked=0 AND p.revoked=0',
  )
    .bind(hash, seconds())
    .first<{
      id: string;
      created_at: number;
      referrals_per_credit: number;
      daily_invite_limit: number;
      daily_qualification_limit: number;
    }>();
  requireCondition(row, 401, 'Session expired. Recover using your private recovery code.');
  return { ...row, sessionHash: hash };
}
export async function createSession(request: Request, env: ReferralEnv) {
  // A live session must not be replaced simply to manufacture a second principal.
  try {
    const current = await principal(request, env);
    return referralJSON({ existing: true, principalId: current.id });
  } catch (error) {
    if (!(error instanceof ReferralError) || error.status !== 401) throw error;
  }
  const policy = referralPolicy(env);
  await limit(request, env, 'session', 5);
  const id = crypto.randomUUID(),
    token = randomToken(),
    recovery = randomToken(),
    now = seconds();
  await env.DB.batch([
    env.DB.prepare(
      'INSERT INTO referral_principals(id,recovery_hash,created_at,referrals_per_credit,daily_invite_limit,daily_qualification_limit) VALUES(?,?,?,?,?,?)',
    ).bind(
      id,
      await sha256(recovery),
      now,
      policy.referrals_per_credit,
      policy.daily_invite_limit,
      policy.daily_qualification_limit,
    ),
    env.DB.prepare(
      'INSERT INTO guest_sessions(token_hash,principal_id,created_at,expires_at) VALUES(?,?,?,?)',
    ).bind(await sha256(token), id, now, now + 2592000),
  ]);
  return referralJSON({ principalId: id, recoveryCode: recovery }, 201, sessionCookie(token));
}
export async function recoverSession(
  request: Request,
  env: ReferralEnv,
  data: Record<string, unknown>,
) {
  await limit(request, env, 'recovery', 5);
  requireCondition(
    typeof data.recoveryCode === 'string' && /^[a-f0-9]{64}$/.test(data.recoveryCode),
    400,
    'Invalid recovery code',
  );
  requireCondition(
    typeof data.newRecoveryCode === 'string' &&
      /^[a-f0-9]{64}$/.test(data.newRecoveryCode) &&
      data.newRecoveryCode !== data.recoveryCode,
    400,
    'A new recovery code is required',
  );
  const previous = await sha256(data.recoveryCode),
    replacement = data.newRecoveryCode,
    replacementHash = await sha256(replacement),
    token = randomToken(),
    now = seconds();
  const row = await env.DB.prepare(
    'SELECT id FROM referral_principals WHERE recovery_hash=? AND revoked=0',
  )
    .bind(previous)
    .first<{ id: string }>();
  requireCondition(row, 401, 'Recovery code unavailable');
  const results = await env.DB.batch([
    env.DB.prepare(
      'UPDATE referral_principals SET recovery_hash=? WHERE id=? AND recovery_hash=? AND revoked=0',
    ).bind(replacementHash, row.id, previous),
    // changes() ties issuance to THIS compare-and-swap, even when a concurrent
    // request proposes the same replacement secret. D1.batch is transactional.
    env.DB.prepare(
      'INSERT INTO guest_sessions(token_hash,principal_id,created_at,expires_at) SELECT ?,id,?,? FROM referral_principals WHERE id=? AND recovery_hash=? AND changes()=1',
    ).bind(await sha256(token), now, now + 2592000, row.id, replacementHash),
    env.DB.prepare(
      'UPDATE guest_sessions SET revoked=1 WHERE principal_id=? AND token_hash<>? AND EXISTS(SELECT 1 FROM guest_sessions WHERE token_hash=? AND principal_id=? AND revoked=0)',
    ).bind(row.id, await sha256(token), await sha256(token), row.id),
  ]);
  requireCondition(results[1].meta.changes === 1, 409, 'Recovery code was already used');
  return referralJSON(
    { principalId: row.id, recoveryCode: replacement },
    200,
    sessionCookie(token),
  );
}
