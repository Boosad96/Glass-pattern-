## Short-lived rate-rejection aggregates

After migration 0006, the authenticated Cloudflare D1 console can report actual rate-limit rejections in the currently retained counters without identifiers or additional per-request writes:

```sql
SELECT scope, SUM(count) AS attempts,
 SUM(CASE WHEN count>max_allowed THEN count-max_allowed ELSE 0 END) AS rate_rejections
FROM api_limits
WHERE scope IS NOT NULL AND max_allowed IS NOT NULL AND expires_at>=unixepoch()
GROUP BY scope;
```

These are short-lived request counters (roughly two minutes), not unique people, proven fraud, daily totals, qualification-cap failures or all authorization rejections. Existing legacy counter rows lacking scope are excluded. Do not extrapolate traffic/growth from them. Historical retention/reporting needs owner decisions and quota measurement. Accepted qualification and redemption totals remain ledger queries below.

# Growth metrics

No traffic, conversion or growth measurements are claimed. Existing owner GA/Search Console configuration was not edited or accessed. The source build keeps optional analytics disabled. A consent-gated event adapter is implemented and tested with a stub provider; the real owner GA/CMP connection remains unverified. Do not enable a new tracking tag merely to measure referrals. Never send invite/session/recovery tokens, principal IDs, private geometry or recipient information to analytics.

The ledger is the source of truth. Cloudflare authenticated D1 console aggregate queries:

```sql
SELECT count(*) AS invitations FROM referral_invites;
SELECT count(*) AS qualifying_requests FROM referral_qualifications;
SELECT count(*) AS awarded_credits FROM reward_ledger WHERE delta=1;
SELECT count(*) AS redemptions FROM reward_ledger WHERE delta=-1;
SELECT count(*) AS active_access FROM referral_entitlements WHERE revoked=0;
```

Use cohort/time-window denominators for qualification rates; these totals alone do not identify unique humans. Share initiated is not a successful referral; download requested is not proof of a saved file. Rejections are currently not persisted as aggregate metrics. Organic impressions/clicks require real Search Console data, repeat visits require consent-aware analytics, and optional free-download events require the explicit deployment/consent gates below. No spam, automatic messages, artificial engagement or Indexing API submissions.

## Optional event adapter — December 11 continuation

Implemented `src/lib/growth-events.ts`. Default is OFF. Activation requires **all three**: build variable `PUBLIC_GROWTH_EVENTS_ENABLED=true`; an already installed owner-approved `window.gtag` function; and `window.stainoraAnalyticsConsent === true` supplied by the genuine consent adapter. Set consent false immediately on withdrawal. This module never loads GA, changes the existing measurement ID, installs cookies, or invents consent. The owner still needs to verify their real provider/CMP integration before enabling it. No live configuration changed.

Allowlisted events: referral_link_created, share_initiated, referred_landing, qualifying_action_accepted, credit_awarded, credit_redeemed, unlock_completed, free_download_requested, premium_download_requested, file_generated. Format/channel values come from fixed allowlists. Payload construction rejects extra fields and strips all URL queries/fragments/referrer values; it never includes principal IDs, invite/session/recovery tokens, pattern IDs or geometry. File generated means bytes generated locally, not saved or printed. Native-share cancellation can follow a share_initiated event; copying a link is also only an intention.

Credit-awarded events require the qualification endpoint's ledger-backed `creditAwarded` confirmation. Credit-redeemed/unlock-completed fire only for a newly committed grant (`redeemed=true`), not idempotent retries. Lost responses, missing consent and blockers can omit events. GA totals are never authoritative reward balances. Rejection aggregates and owner-specific reporting/consent validation remain unfinished. Earlier statements that no event integration exists are superseded by this section.
