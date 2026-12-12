# Optional newsletter — Muse/owner handoff

The source adds `/api/subscribe` and one reusable component on the homepage, pattern pages and guides. It is hidden in static HTML and remains hidden if the configuration request fails or reports `configured:false`. Without `NEWSLETTER_WEBHOOK_URL`, POST returns 503 with a clean not-configured message. No build flag, payment activation or analytics change is required.

## Owner decisions before enabling

Choose a provider with a free plan appropriate to expected list size and a **server-side webhook adapter** accepting the contract below. Do not assume every provider's native endpoint accepts it. Use its free automation/webhook capability or an owner-managed adapter; no paid service was enabled. Review provider data processing, retention, international transfers and list/consent wording. Verify the provider sends double opt-in first, delivers the five links only after confirmation, and includes a working unsubscribe link in every email. The current UI promises occasional pattern emails; agree a realistic publishing schedule. Never import referral recovery codes or join newsletter emails to guest identities.

Muse sets `NEWSLETTER_WEBHOOK_URL` securely as a runtime secret on the existing Pages project only after that end-to-end provider test. The URL may contain credentials; never commit it, expose it as PUBLIC_* or include it in screenshots/logs. Keep `SITE_URL=https://stainora.com`. The existing `DB` binding with migrations 0001 and 0006 supplies expiring rate counters; without DB the form stays hidden. No database was created or changed by this implementation. If the provider/adapter cannot enforce confirmation and unsubscribe, leave the URL unset.

## Webhook contract

POST JSON over HTTPS, redirects refused, eight-second timeout:

```json
{
  "email": "visitor@example.com",
  "consent": true,
  "consentVersion": "2026-12-12",
  "doubleOptIn": true,
  "list": "stainora-beginners",
  "patterns": [
    "https://stainora.com/patterns/prairie-grid/",
    "https://stainora.com/patterns/heart-of-light/",
    "https://stainora.com/patterns/winter-fir/",
    "https://stainora.com/patterns/tidal-window/",
    "https://stainora.com/patterns/alpine-morning/"
  ]
}
```

A 2xx response means the provider accepted the confirmation request, not that a message was delivered. Non-2xx responses/timeouts become a generic inline error. The provider should deduplicate addresses and handle already-subscribed guests without leaking list membership. The site does not store email addresses or provider responses. It stores only HMAC-derived IP/hour counters (five requests/hour), with expiry cleanup on later requests; these are not a mailing list. Existing referral limits stay separate. Honeypot, required consent, origin validation, body size and email validation protect the endpoint. These are abuse limits, not proof of distinct humans; shared networks may share a limit.

## Activation check

With URL unset, confirm no signup panel is visible on `/`, `/patterns/prairie-grid/`, `/guides/print-actual-size/`. With the reviewed adapter configured, test at 390 px: invalid email, unchecked consent, provider failure, success, receipt of confirmation, delivery after confirmation and unsubscribe. Use a real owner-controlled address in the provider's test environment; this repository's tests use mocks and send no email. A provider, inbox delivery, unsubscribe and legal compliance remain owner verification tasks.
