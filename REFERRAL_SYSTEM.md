# Referral system — implementation checkpoint

Not available to users and not approved for deployment. Intended launch mode FREE_REFERRAL; current fallback FREE_ONLY. No production database migration has been applied.

## Implemented foundation

Migration 0003 adds pseudonymous principals, hashed session/recovery-secret fields, expiring invitations, session-bound action records, one-time qualifications, an append-only application ledger and separate referral entitlements. Existing paid orders/entitlements are untouched. Qualification triggers reject self-referrals, expired/revoked sessions and invitations, old principals, consumed actions and session mismatches. Unique invite/invitee/action constraints prevent repeat awards. Redemption checks balance and current version approval; the debit and entitlement insert share the same database transaction, so failure rolls both back.

Six SQLite tests exercise these constraints with foreign keys enabled. This is not hosted D1 verification or a complete concurrency/load test.

## Still required before release

Secure HTTP session issuance/cookies and recovery rotation; signed action-token endpoints with trusted free-pattern ID validation; CSRF, rate limits, cooldowns, daily caps; explicit reviewed referral eligibility (separate from paid approval); redemption/recovery/download authorization endpoints; optional challenge and fallback; user interface; analytics privacy; full adversarial/concurrency/browser tests. The migration alone does not implement these controls. Do not expose it through generic database writes.

## Migration safety

Back up the intended D1 database before applying migrations. Rehearse 0001→0002→0003 in a separate test database. No migration changes existing commerce rows. For rollback, disable referral endpoints and keep the additive tables and earned records; do not drop reward history or remove existing entitlements. Production application is owner-reviewed and deferred until the full referral flow passes release checks.
