import { handleSubscribe, type NewsletterEnv } from '../lib/newsletter';
import { handleAPI, type Env } from '../lib/commerce';
import { handleReferrals } from '../lib/referrals';
import type { ReferralEnv } from '../lib/referral-session';
export const onRequest: PagesFunction<Env & ReferralEnv & NewsletterEnv> = ({ request, env }) =>
  new URL(request.url).pathname === '/api/subscribe'
    ? handleSubscribe(request, env)
    : new URL(request.url).pathname.startsWith('/api/referrals/')
      ? handleReferrals(request, env)
      : handleAPI(request, env);
