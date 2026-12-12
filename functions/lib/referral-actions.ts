import { patterns } from '../../src/data/patterns';
import { randomToken, sha256, hmac, verifySignature } from './security';
import {
  type ReferralEnv,
  requireCondition,
  referralJSON,
  referralBody,
  principal,
  limit,
  seconds,
} from './referral-session';
type ActionEnv = ReferralEnv & { REFERRAL_SIGNING_SECRET?: string };
const opaque = (x: unknown): x is string => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
export async function referralAction(request: Request, env: ActionEnv, path: string) {
  const user = await principal(request, env),
    now = seconds();
  await limit(request, env, 'action', 30);
  const data = request.method === 'POST' ? await referralBody(request) : {};
  if (path === '/api/referrals/invites' && request.method === 'POST') {
    const id = randomToken();
    const result = await env.DB.prepare(
      'INSERT INTO referral_invites(id,inviter_id,created_at,expires_at) SELECT ?,?,?,? WHERE (SELECT count(*) FROM referral_invites WHERE inviter_id=? AND created_at>?)<?',
    )
      .bind(id, user.id, now, now + 604800, user.id, now - 86400, user.daily_invite_limit)
      .run();
    requireCondition(
      result.meta.changes === 1,
      429,
      'Invite limit reached. Reuse an existing link or try tomorrow.',
    );
    return referralJSON(
      {
        inviteId: id,
        url: env.SITE_URL + '/invite/#' + id,
        expiresAt: now + 604800,
        qualifyingAction:
          'A new guest must request a free pattern download using the invite flow. This confirms a request, not a saved file or a distinct human.',
      },
      201,
    );
  }
  if (path === '/api/referrals/action' && request.method === 'POST') {
    requireCondition(
      env.REFERRAL_SIGNING_SECRET && env.REFERRAL_SIGNING_SECRET.length >= 32,
      503,
      'Referral qualification unavailable',
    );
    requireCondition(
      opaque(data.inviteId) &&
        typeof data.patternId === 'string' &&
        patterns.some((p) => p.id === data.patternId && p.free),
      400,
      'Invalid invite or free pattern',
    );
    const invite = await env.DB.prepare(
      'SELECT inviter_id,created_at FROM referral_invites WHERE id=? AND expires_at>? AND revoked=0',
    )
      .bind(data.inviteId, now)
      .first<{ inviter_id: string; created_at: number }>();
    requireCondition(
      invite && invite.inviter_id !== user.id && user.created_at >= invite.created_at,
      409,
      'This session cannot qualify for this invitation. Free downloads remain available.',
    );
    const token = randomToken(),
      hash = await sha256(token);
    await env.DB.prepare(
      'INSERT INTO referral_actions(token_hash,invite_id,invitee_id,session_hash,pattern_id,created_at,expires_at) VALUES(?,?,?,?,?,?,?)',
    )
      .bind(hash, data.inviteId, user.id, user.sessionHash, data.patternId, now, now + 300)
      .run();
    const signature = await hmac(env.REFERRAL_SIGNING_SECRET, token + '|' + user.sessionHash);
    return referralJSON({ actionToken: token + '.' + signature, expiresAt: now + 300 }, 201);
  }
  if (path === '/api/referrals/qualify' && request.method === 'POST') {
    requireCondition(
      typeof data.actionToken === 'string' && data.actionToken.length === 129,
      400,
      'Invalid action',
    );
    const [token, signature] = data.actionToken.split('.');
    requireCondition(
      opaque(token) &&
        env.REFERRAL_SIGNING_SECRET &&
        (await verifySignature(
          env.REFERRAL_SIGNING_SECRET,
          token + '|' + user.sessionHash,
          signature,
        )),
      401,
      'Invalid action signature',
    );
    const hash = await sha256(token);
    const action = await env.DB.prepare(
      'SELECT invite_id,pattern_id,consumed_at FROM referral_actions WHERE token_hash=? AND session_hash=? AND invitee_id=? AND expires_at>?',
    )
      .bind(hash, user.sessionHash, user.id, now)
      .first<{ invite_id: string; pattern_id: string; consumed_at: number | null }>();
    requireCondition(action, 409, 'Action expired or unavailable');
    requireCondition(action.consumed_at === null, 409, 'This action was already used');
    const prior = await env.DB.prepare(
      'SELECT id FROM referral_qualifications WHERE invitee_id=? OR invite_id=?',
    )
      .bind(user.id, action.invite_id)
      .first();
    requireCondition(!prior, 409, 'This invitation or guest has already qualified');
    const qualificationId = crypto.randomUUID();
    await env.DB.prepare(
      'INSERT INTO referral_qualifications(id,invite_id,invitee_id,action_hash,qualified_at) VALUES(?,?,?,?,?)',
    )
      .bind(qualificationId, action.invite_id, user.id, hash, now)
      .run();
    const award = await env.DB.prepare(
      'SELECT id FROM reward_ledger WHERE qualification_id=? AND delta=1',
    )
      .bind(qualificationId)
      .first();
    return referralJSON({
      qualified: true,
      creditAwarded: Boolean(award),
      downloadRequested: true,
      editorUrl: '/editor/?pattern=' + encodeURIComponent(action.pattern_id),
    });
  }
  if (path === '/api/referrals/redeem' && request.method === 'POST') {
    requireCondition(
      typeof data.patternId === 'string' &&
        /^[a-z0-9-]{1,80}$/.test(data.patternId) &&
        Number.isSafeInteger(data.version) &&
        typeof data.requestKey === 'string' &&
        /^[a-f0-9-]{36}$/.test(data.requestKey),
      400,
      'Invalid redemption',
    );
    const existing = await env.DB.prepare(
      'SELECT principal_id,pattern_id,pattern_version FROM reward_ledger WHERE request_key=?',
    )
      .bind(data.requestKey)
      .first<{ principal_id: string; pattern_id: string; pattern_version: number }>();
    if (existing) {
      requireCondition(
        existing.principal_id === user.id &&
          existing.pattern_id === data.patternId &&
          existing.pattern_version === data.version,
        409,
        'Request conflict',
      );
      const entitlement = await env.DB.prepare(
        'SELECT revoked FROM referral_entitlements WHERE principal_id=? AND pattern_id=? AND pattern_version=?',
      )
        .bind(user.id, data.patternId, data.version)
        .first<{ revoked: number }>();
      requireCondition(
        entitlement && !entitlement.revoked,
        403,
        'Access has been revoked; contact support',
      );
      return referralJSON({ unlocked: true, redeemed: false });
    }
    const owned = await env.DB.prepare(
      'SELECT revoked FROM referral_entitlements WHERE principal_id=? AND pattern_id=? AND pattern_version=?',
    )
      .bind(user.id, data.patternId, data.version)
      .first<{ revoked: number }>();
    if (owned) {
      requireCondition(!owned.revoked, 403, 'Access has been revoked; contact support');
      return referralJSON({ unlocked: true, redeemed: false });
    }
    const balance = await env.DB.prepare(
      'SELECT (SELECT COALESCE(SUM(delta),0) FROM reward_ledger WHERE principal_id=?)+(SELECT COALESCE(SUM(amount),0) FROM referral_retained_credits WHERE principal_id=?) AS credits',
    )
      .bind(user.id, user.id)
      .first<{ credits: number }>();
    requireCondition(
      balance && balance.credits > 0,
      409,
      'One qualifying referral credit is required',
    );
    await env.DB.prepare(
      'INSERT INTO reward_ledger(id,principal_id,delta,pattern_id,pattern_version,request_key,created_at) VALUES(?,?,-1,?,?,?,?)',
    )
      .bind(crypto.randomUUID(), user.id, data.patternId, data.version, data.requestKey, now)
      .run();
    return referralJSON({ unlocked: true, redeemed: true }, 201);
  }
  if (path === '/api/referrals/download' && request.method === 'POST') {
    requireCondition(
      typeof data.patternId === 'string' && Number.isSafeInteger(data.version),
      400,
      'Invalid pattern',
    );
    const release = await env.DB.prepare(
      'SELECT r.definition FROM referral_releases r JOIN pattern_approvals a ON a.pattern_id=r.pattern_id AND a.version=r.version JOIN referral_entitlements e ON e.pattern_id=r.pattern_id AND e.pattern_version=r.version WHERE e.principal_id=? AND e.pattern_id=? AND e.pattern_version=? AND e.revoked=0 AND r.active=1',
    )
      .bind(user.id, data.patternId, data.version)
      .first<{ definition: string }>();
    requireCondition(release, 403, 'No active entitlement for this release');
    return referralJSON(JSON.parse(release.definition));
  }
  return referralJSON({ error: 'Not found' }, 404);
}
