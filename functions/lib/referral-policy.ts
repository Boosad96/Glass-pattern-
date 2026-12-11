/** Policy changes affect new guests only; snapshots in D1 are immutable. */
export interface PolicyEnv {
  REFERRALS_PER_CREDIT?: string;
  REFERRAL_DAILY_INVITES?: string;
  REFERRAL_DAILY_QUALIFICATIONS?: string;
}
export function referralPolicy(env: PolicyEnv) {
  const integer = (value: string | undefined, fallback: number, maximum: number) => {
    if (value === undefined) return fallback;
    if (!/^[1-9][0-9]*$/.test(value) || Number(value) > maximum)
      throw Error('Invalid referral policy configuration');
    return Number(value);
  };
  return {
    referrals_per_credit: integer(env.REFERRALS_PER_CREDIT, 1, 10),
    daily_invite_limit: integer(env.REFERRAL_DAILY_INVITES, 5, 50),
    daily_qualification_limit: integer(env.REFERRAL_DAILY_QUALIFICATIONS, 10, 100),
  };
}
