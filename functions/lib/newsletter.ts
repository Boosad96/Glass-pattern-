import { z } from 'zod';
import { referralBody, referralJSON, ReferralError, requireCondition } from './referral-session';
import { hmac } from './security';
export interface NewsletterEnv {
  DB?: D1Database;
  NEWSLETTER_WEBHOOK_URL?: string;
  SITE_URL?: string;
}
// Public, existing free patterns only. The provider sends these after confirmation.
export const beginnerLinks = [
  'prairie-grid',
  'heart-of-light',
  'winter-fir',
  'tidal-window',
  'alpine-morning',
];
function provider(env: NewsletterEnv) {
  try {
    const url = new URL(env.NEWSLETTER_WEBHOOK_URL || '');
    return url.protocol === 'https:' && !url.username && !url.password && env.DB && env.SITE_URL
      ? url.href
      : null;
  } catch {
    return null;
  }
}
export async function handleSubscribe(request: Request, env: NewsletterEnv): Promise<Response> {
  const webhook = provider(env);
  if (request.method === 'GET') return referralJSON({ configured: Boolean(webhook) });
  if (request.method !== 'POST') return referralJSON({ error: 'Method not allowed' }, 405);
  if (!webhook) return referralJSON({ configured: false, error: 'Newsletter not configured' }, 503);
  try {
    requireCondition(
      request.headers.get('origin') === env.SITE_URL &&
        request.headers.get('sec-fetch-site') !== 'cross-site',
      403,
      'Request origin not allowed',
    );
    const now = Math.floor(Date.now() / 1000);
    // Webhook secret salts transient buckets; no raw IP, email or request body is stored.
    const key = await hmac(
      webhook,
      `newsletter:${request.headers.get('CF-Connecting-IP') || 'local'}:${Math.floor(now / 3600)}`,
    );
    await env.DB!.prepare('DELETE FROM api_limits WHERE expires_at<?').bind(now).run();
    const bucket = await env
      .DB!.prepare(
        'INSERT INTO api_limits(key,count,expires_at,max_allowed,scope) VALUES(?,1,?,5,NULL) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count',
      )
      .bind(key, now + 3600)
      .first<{ count: number }>();
    requireCondition(bucket && bucket.count <= 5, 429, 'Please try again in an hour.');
    const data = await referralBody(request);
    requireCondition(data.website === '', 400, 'Unable to accept this signup.');
    requireCondition(data.consent === true, 400, 'Please agree to receive the pattern emails.');
    requireCondition(
      typeof data.email === 'string' && data.email.length <= 254,
      400,
      'Enter a valid email address.',
    );
    const email = data.email.trim();
    requireCondition(
      z.email().safeParse(email).success && email.indexOf('@') <= 64,
      400,
      'Enter a valid email address.',
    );
    const response = await fetch(webhook, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        consent: true,
        consentVersion: '2026-12-12',
        doubleOptIn: true,
        list: 'stainora-beginners',
        patterns: beginnerLinks.map((id) => `https://stainora.com/patterns/${id}/`),
      }),
    });
    requireCondition(response.ok, 502, 'Signup is temporarily unavailable. Please try later.');
    await response.body?.cancel();
    return referralJSON(
      {
        message:
          'Check your inbox for a confirmation email. Your patterns follow after you confirm.',
      },
      202,
    );
  } catch (error) {
    if (error instanceof ReferralError) return referralJSON({ error: error.message }, error.status);
    // Never log addresses, webhook credentials or provider response bodies.
    return referralJSON({ error: 'Signup is temporarily unavailable. Please try later.' }, 503);
  }
}
