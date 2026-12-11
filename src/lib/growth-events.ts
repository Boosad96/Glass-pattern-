/** No tracking SDK is loaded here. Both deployment opt-in and real consent are required. */
const events = new Set([
  'referral_link_created',
  'share_initiated',
  'referred_landing',
  'qualifying_action_accepted',
  'credit_awarded',
  'credit_redeemed',
  'unlock_completed',
  'free_download_requested',
  'premium_download_requested',
  'file_generated',
]);
const formats = new Set(['pdf', 'svg', 'png', 'definition']);
const channels = new Set(['copy', 'native', 'whatsapp', 'facebook', 'email']);
export function deliverGrowthEvent(
  event: string,
  detail: { format?: unknown; channel?: unknown },
  context: {
    enabled: boolean;
    consent: boolean;
    url: string;
    send: (event: string, fields: Record<string, string>) => void;
  },
): boolean {
  if (context.enabled !== true || context.consent !== true || !events.has(event)) return false;
  try {
    const url = new URL(context.url);
    if (!['https:', 'http:'].includes(url.protocol)) return false;
    const path = ['/editor/', '/invite/', '/referrals/'].includes(url.pathname)
      ? url.pathname
      : '/';
    // Construct an allowlist payload; never spread caller-provided fields.
    const fields: Record<string, string> = {
      event_category: 'stainora',
      page_location: url.origin + path,
      page_referrer: '',
    };
    if (typeof detail.format === 'string' && formats.has(detail.format))
      fields.format = detail.format;
    if (typeof detail.channel === 'string' && channels.has(detail.channel))
      fields.channel = detail.channel;
    context.send(event, fields);
    return true;
  } catch {
    return false;
  } // Analytics must never interrupt recovery or file generation.
}
declare global {
  interface Window {
    stainoraAnalyticsConsent?: boolean;
    gtag?: (...args: unknown[]) => void;
  }
}
export function growthEvent(event: string, detail: { format?: unknown; channel?: unknown } = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  deliverGrowthEvent(event, detail, {
    enabled: import.meta.env.PUBLIC_GROWTH_EVENTS_ENABLED === 'true',
    consent: window.stainoraAnalyticsConsent === true,
    url: window.location.href,
    send: (name, fields) => window.gtag!('event', name, fields),
  });
}
