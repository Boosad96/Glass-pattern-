import { handleAPI, type Env } from '../lib/commerce';
import { handleReferrals } from '../lib/referrals';
import type { ReferralEnv } from '../lib/referral-session';
export const onRequest: PagesFunction<Env & ReferralEnv> = ({ request, env }) =>
  new URL(request.url).pathname.startsWith('/api/referrals/')
    ? handleReferrals(request, env)
    : handleAPI(request, env);
