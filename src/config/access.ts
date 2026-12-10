export type AccessMode = 'FREE_ONLY' | 'FREE_REFERRAL' | 'PAID';
/** Unknown configuration fails closed. Referral launch remains staged until reviewed. */
export function accessMode(value: unknown): AccessMode {
  return value === 'PAID' || value === 'FREE_REFERRAL' ? value : 'FREE_ONLY';
}
export const intendedAccessMode: AccessMode = 'FREE_REFERRAL';
