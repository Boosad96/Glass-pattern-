const encoder = new TextEncoder();
export async function hmac(secret: string, value: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export function constantTimeEqual(a: string, b: string) {
  if (a.length !== 64 || b.length !== 64) return false;
  let result = 0;
  for (let i = 0; i < 64; i++) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}
export async function sha256(value: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const randomToken = () =>
  [...crypto.getRandomValues(new Uint8Array(32))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
export async function verifySignature(secret: string, body: string, signature: string | null) {
  if (!signature || !/^([a-f0-9]{64})$/i.test(signature)) return false;
  return constantTimeEqual(await hmac(secret, body), signature.toLowerCase());
}
export type OrderState = 'creating' | 'pending' | 'captured' | 'failed' | 'refunded';
export function transition(current: OrderState, event: 'capture' | 'fail' | 'refund'): OrderState {
  if (current === 'refunded') return current;
  if (event === 'refund') return 'refunded';
  if (event === 'capture') return 'captured';
  return current === 'captured' ? 'captured' : 'failed';
}
export function paymentMatches(
  payment: Record<string, unknown>,
  order: { provider_order_id: string; amount: number; currency: string },
) {
  return (
    payment.order_id === order.provider_order_id &&
    payment.amount === order.amount &&
    payment.currency === order.currency &&
    payment.status === 'captured' &&
    payment.captured === true &&
    Number(payment.amount_refunded || 0) === 0
  );
}
