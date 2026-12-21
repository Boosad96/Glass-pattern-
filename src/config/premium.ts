// Hosted Payment Pages only. Empty or unrecognised links keep orders closed.
const RAZORPAY_SINGLE_URL = 'https://rzp.io/rzp/ZtdjJtv';
const RAZORPAY_COLLECTION_URL = 'https://rzp.io/rzp/go0kIFG';
const RAZORPAY_BUNDLE_URL = 'https://rzp.io/rzp/UeYgwi3';
export const PREMIUM_PAYMENT_LINKS = {
  single: RAZORPAY_SINGLE_URL,
  collection: RAZORPAY_COLLECTION_URL,
  bundle: RAZORPAY_BUNDLE_URL,
} as const;
export const prices = {
  single: { inr: 249, usd: 3 },
  collection: { inr: 849, usd: 10 },
  bundle: { inr: 1699, usd: 20 },
};
export type Tier = keyof typeof prices;
export function displayPrice(tier: Tier) {
  const { inr, usd } = prices[tier];
  return `₹${inr.toLocaleString('en-IN')}/$${usd}`;
}
export function paymentPage(tier: Tier) {
  const url = PREMIUM_PAYMENT_LINKS[tier];
  return /^https:\/\/(?:rzp\.io|rzp\.to|pages\.razorpay\.com)\/[\w/-]+$/.test(url) ? url : null;
}
