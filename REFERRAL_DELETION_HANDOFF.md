# Authenticated deletion — Muse/owner review

No production database, deployment or access flag was changed. The new generic migration is `migrations/0008_referral_deletion.sql`; **0007 remains reserved for the private release import** and must never enter Git or public build artifacts. Muse must reconcile the actual migration ledger and apply this schema before deploying the matching Functions. Do not blindly apply a second 0007 or renumber an already applied migration. Use the existing migration workflow/transaction guarantees and a protected backup handled under the owner's retention policy.

## Behavior

The referral dashboard offers Review data to delete. GET `/api/referrals/delete` requires an active cookie and returns counts. POST requires same-origin JSON, an active session, the current recovery code entered on-site and exact `confirmation: "DELETE"`. The UI clears the code immediately after submission. Five unsuccessful code submissions per principal lock out further code attempts until the 15-minute window expires, independently of IP limits. No code, email, IP or provider response is logged by the implementation.

An atomic SQLite trigger rechecks the recovery hash and unexpired, unrevoked session before deleting. Rotation or concurrent deletion makes stale requests fail. The transaction removes the guest's sessions, recovery access, ledger, entitlements, invitations, action/qualification records, participation flag, failed-attempt state and retained contributions. It expires the browser cookie. Old recovery codes and downloads requiring that session stop working. Locally downloaded files and studio projects cannot be remotely erased and remain on the device.

Other guests keep earned credit balances, partial progress and rolling daily qualification counts. Their retained contributions have new random IDs and no deleted-guest/session/invite identifiers. A single-use invitation that qualified before its friend deleted stays closed, shown as “qualified (details removed)”. A surviving invitee cannot qualify again merely because their inviter deleted. The deletion tombstone is only a daily aggregate count with no personal identifiers; the temporary authorization row is removed within the same transaction. Owner review must define any hosting backup retention separately; application deletion is not a claim to erase provider backups immediately.

Deletion remains available to an already authenticated guest even if acquisition is disabled, without changing access-mode flags. An expired guest must recover first using the unchanged recovery flow; if that flow is disabled, an active session is required until the owner restores service. This is not an email-assisted identity process. Newsletter subscriptions, analytics and payment records are separate and untouched.

## Before Muse deploys

- Review terms/privacy wording and the exact retained contribution behavior with the owner/legal adviser. Merge these paragraphs into Muse's published terms; do not replace reviewed live terms wholesale with the repository draft.
- Inspect the migration ledger (including private 0007) and protect any backup. No private definitions appear in migration 0008.
- Apply the generic migration, then deploy matching Functions and static files together, preserving GA4/Search Console, domain rules and disabled payments/ads.
- Test with expendable owner-controlled referral guests: review counts, wrong code, expiry, lockout, success, old-code failure, other guest credit/progress preservation and closed invitations. Production/D1 execution has not been tested here; tests run against local SQLite with foreign keys enabled.
- Do not roll back to pre-0008 accounting code after a deletion: it would ignore retained credits. If a defect is discovered, have Muse disable the deletion endpoint with a code patch while retaining the new accounting logic and all records. Never erase ledgers as a rollback step.
