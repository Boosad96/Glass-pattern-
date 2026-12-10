# Growth metrics

No traffic, conversion or growth measurements are claimed. Existing owner GA/Search Console configuration was not edited or accessed. The source build has optional analytics disabled; consent-aware event integration remains unfinished. Do not enable a new tracking tag merely to measure referrals. Never send invite/session/recovery tokens, principal IDs, private geometry or recipient information to analytics.

The ledger is the source of truth. Cloudflare authenticated D1 console aggregate queries:

```sql
SELECT count(*) AS invitations FROM referral_invites;
SELECT count(*) AS qualifying_requests FROM referral_qualifications;
SELECT count(*) AS awarded_credits FROM reward_ledger WHERE delta=1;
SELECT count(*) AS redemptions FROM reward_ledger WHERE delta=-1;
SELECT count(*) AS active_access FROM referral_entitlements WHERE revoked=0;
```

Use cohort/time-window denominators for qualification rates; these totals alone do not identify unique humans. Share initiated is not a successful referral; download requested is not proof of a saved file. Rejections are currently not persisted as aggregate metrics. Organic impressions/clicks require real Search Console data, repeat visits require consent-aware analytics, and free downloads need an optional event integration. No spam, automatic messages, artificial engagement or Indexing API submissions.
