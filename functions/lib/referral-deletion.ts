import {
  type ReferralEnv,
  principal,
  limit,
  referralBody,
  referralJSON,
  requireCondition,
  seconds,
  sessionCookie,
} from './referral-session';
import { sha256 } from './security';
export async function deleteReferralData(request: Request, env: ReferralEnv) {
  const user = await principal(request, env),
    now = seconds();
  await limit(request, env, request.method === 'GET' ? 'deletion-review' : 'deletion', 5);
  if (request.method === 'GET') {
    const counts = await env.DB.prepare(
      `SELECT
   (SELECT count(*) FROM guest_sessions WHERE principal_id=?) AS sessions,
   (SELECT COALESCE(SUM(delta),0) FROM reward_ledger WHERE principal_id=?) + (SELECT COALESCE(SUM(amount),0) FROM referral_retained_credits WHERE principal_id=?) AS credits,
   (SELECT count(*) FROM referral_entitlements WHERE principal_id=?) AS entitlements,
   (SELECT count(*) FROM referral_invites WHERE inviter_id=?) AS invitations`,
    )
      .bind(user.id, user.id, user.id, user.id, user.id)
      .first();
    return referralJSON({
      counts,
      confirmation: 'DELETE',
      warning:
        'Permanently removes all your referral sessions, recovery access, credits, entitlements, invitations and associated participation records. Downloaded files and local studio projects remain on your devices. Other guests keep their earned credits; only unlinked contribution records and an anonymous daily deletion count remain.',
    });
  }
  requireCondition(request.method === 'POST', 405, 'Method not allowed');
  const data = await referralBody(request);
  requireCondition(
    data.confirmation === 'DELETE',
    400,
    'Type DELETE to confirm permanent deletion.',
  );
  const attempt = await env.DB.prepare(
    'INSERT INTO referral_deletion_attempts(principal_id,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(principal_id) DO UPDATE SET attempts=CASE WHEN expires_at<=? THEN 1 ELSE attempts+1 END,expires_at=CASE WHEN expires_at<=? THEN ? ELSE expires_at END RETURNING attempts',
  )
    .bind(user.id, now + 900, now, now, now + 900)
    .first<{ attempts: number }>();
  requireCondition(
    attempt && attempt.attempts <= 5,
    429,
    'Too many attempts. Wait 15 minutes before trying again.',
  );
  requireCondition(
    typeof data.recoveryCode === 'string' && /^[a-f0-9]{64}$/.test(data.recoveryCode),
    401,
    'Recovery code unavailable',
  );
  const hash = await sha256(data.recoveryCode);
  const owner = await env.DB.prepare(
    'SELECT id FROM referral_principals WHERE id=? AND recovery_hash=? AND revoked=0',
  )
    .bind(user.id, hash)
    .first();
  requireCondition(owner, 401, 'Recovery code unavailable');
  // Trigger rechecks ownership/session atomically with all deletes and carryovers.
  await env.DB.prepare(
    'INSERT INTO referral_deletion_requests(principal_id,recovery_hash,session_hash,requested_at) VALUES(?,?,?,?)',
  )
    .bind(user.id, hash, user.sessionHash, now)
    .run();
  return referralJSON(
    { deleted: true, message: 'Referral data deleted. Your recovery code no longer works.' },
    200,
    sessionCookie('', 0),
  );
}
