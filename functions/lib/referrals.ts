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
} from './referral-session';
export async function handleReferrals(request: Request, env: ReferralEnv): Promise<Response> {
  try {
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
      const releases = await env.DB.prepare(
        'SELECT r.pattern_id,r.version,r.title FROM referral_releases r JOIN pattern_approvals a ON a.pattern_id=r.pattern_id AND a.version=r.version WHERE r.active=1',
      ).all();
      return referralJSON({ releases: releases.results, cost: 1 });
    }
    if (path === '/api/referrals/status' && request.method === 'GET') {
      const user = await principal(request, env);
      const balance = await env.DB.prepare(
        'SELECT COALESCE(SUM(delta),0) AS credits FROM reward_ledger WHERE principal_id=?',
      )
        .bind(user.id)
        .first<{ credits: number }>();
      const entitlements = await env.DB.prepare(
        'SELECT pattern_id,pattern_version,created_at FROM referral_entitlements WHERE principal_id=? AND revoked=0',
      )
        .bind(user.id)
        .all();
      const invites = await env.DB.prepare(
        "SELECT i.id,i.expires_at,CASE WHEN q.id IS NOT NULL THEN 'qualified' WHEN i.revoked=1 THEN 'rejected' WHEN i.expires_at<=? THEN 'expired' ELSE 'pending' END AS state FROM referral_invites i LEFT JOIN referral_qualifications q ON q.invite_id=i.id WHERE i.inviter_id=? ORDER BY i.created_at DESC LIMIT 50",
      )
        .bind(seconds(), user.id)
        .all();
      return referralJSON({
        credits: balance?.credits || 0,
        entitlements: entitlements.results,
        invites: invites.results,
      });
    }
    return await referralAction(request, env, path);
  } catch (error) {
    if (error instanceof ReferralError) return referralJSON({ error: error.message }, error.status);
    return referralJSON(
      { error: 'Referral service temporarily unavailable. Your rewards have not been discarded.' },
      503,
    );
  }
}
