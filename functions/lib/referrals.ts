import { deleteReferralData } from './referral-deletion';
import { referralAction } from './referral-actions';
import { accessMode } from '../../src/config/access';
import {
  type ReferralEnv,
  ReferralError,
  requireCondition,
  referralJSON,
  checkOrigin,
  referralBody,
  principal,
  createSession,
  recoverSession,
  seconds,
  limit,
} from './referral-session';
export async function handleReferrals(request: Request, env: ReferralEnv): Promise<Response> {
  try {
    const deletionPath =
      new URL(request.url).pathname.replace(/\/$/, '') === '/api/referrals/delete';
    if (deletionPath) {
      requireCondition(env.DB, 503, 'Referral data service unavailable');
      if (request.method === 'POST') checkOrigin(request, env);
      return await deleteReferralData(request, env);
    }
    requireCondition(
      accessMode(env.ACCESS_MODE) === 'FREE_REFERRAL' && env.REFERRALS_ENABLED === 'true' && env.DB,
      503,
      'Referral access is not available. All existing free patterns remain free.',
    );
    const path = new URL(request.url).pathname.replace(/\/$/, '');
    if (request.method === 'POST') checkOrigin(request, env);
    if (path === '/api/referrals/session' && request.method === 'POST')
      return await createSession(request, env);
    if (path === '/api/referrals/recover' && request.method === 'POST')
      return await recoverSession(request, env, await referralBody(request));
    if (path === '/api/referrals/catalog' && request.method === 'GET') {
      await principal(request, env);
      await limit(request, env, 'read', 60);
      const releases = await env.DB.prepare(
        'SELECT r.pattern_id,r.version,r.title FROM referral_releases r JOIN pattern_approvals a ON a.pattern_id=r.pattern_id AND a.version=r.version WHERE r.active=1',
      ).all();
      return referralJSON({ releases: releases.results, cost: 1 });
    }
    if (path === '/api/referrals/status' && request.method === 'GET') {
      const user = await principal(request, env);
      await limit(request, env, 'read', 60);
      const balance = await env.DB.prepare(
        'SELECT (SELECT COALESCE(SUM(delta),0) FROM reward_ledger WHERE principal_id=?)+(SELECT COALESCE(SUM(amount),0) FROM referral_retained_credits WHERE principal_id=?) AS credits',
      )
        .bind(user.id, user.id)
        .first<{ credits: number }>();
      const entitlements = await env.DB.prepare(
        'SELECT pattern_id,pattern_version,created_at FROM referral_entitlements WHERE principal_id=? AND revoked=0',
      )
        .bind(user.id)
        .all();
      const invites = await env.DB.prepare(
        "SELECT i.id,i.expires_at,CASE WHEN q.id IS NOT NULL THEN 'qualified' WHEN i.retired=1 THEN 'qualified (details removed)' WHEN i.revoked=1 THEN 'rejected' WHEN i.expires_at<=? THEN 'expired' ELSE 'pending' END AS state FROM referral_invites i LEFT JOIN referral_qualifications q ON q.invite_id=i.id WHERE i.inviter_id=? ORDER BY i.created_at DESC LIMIT 50",
      )
        .bind(seconds(), user.id)
        .all();
      const qualified = await env.DB.prepare(
        'SELECT (SELECT count(*) FROM referral_qualifications q JOIN referral_invites i ON i.id=q.invite_id WHERE i.inviter_id=?)+(SELECT count(*) FROM referral_retained_qualifications WHERE principal_id=?) AS total',
      )
        .bind(user.id, user.id)
        .first<{ total: number }>();
      return referralJSON({
        policy: {
          referralsPerCredit: user.referrals_per_credit,
          dailyInvites: user.daily_invite_limit,
          dailyQualifications: user.daily_qualification_limit,
        },
        progress: {
          qualified: qualified?.total || 0,
          towardNextCredit: (qualified?.total || 0) % user.referrals_per_credit,
        },
        credits: balance?.credits || 0,
        entitlements: entitlements.results,
        invites: invites.results,
      });
    }
    return await referralAction(request, env, path);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Daily qualification limit reached'))
      return referralJSON(
        {
          error:
            'The rolling daily qualification limit was reached. No additional credit was awarded. Try again after the daily limit resets.',
        },
        429,
      );
    if (error instanceof Error && error.message.includes('Deletion ownership unavailable'))
      return referralJSON({ error: 'Ownership changed. Refresh and try again.' }, 409);
    if (error instanceof Error && error.message.includes('Guest has already qualified'))
      return referralJSON({ error: 'This guest has already qualified' }, 409);
    if (error instanceof ReferralError) return referralJSON({ error: error.message }, error.status);
    return referralJSON(
      { error: 'Referral service temporarily unavailable. Your rewards have not been discarded.' },
      503,
    );
  }
}
