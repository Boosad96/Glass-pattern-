## December 12 — three exclusive referral patterns prepared

Vesper rose (17 pieces), Alpine pass (15), and Ruby tulip (14) now have public raster previews and strict metadata, with 300 mm screening dimensions and explicit physical-testing-unverified labels. Full geometry, six numbered A4/Letter PDFs, review evidence and private migration 0007 remain only in the ignored private handoff package. Digital/visual reviewer: Codex AI; no human craft reviewer, physical testing or legal approval is invented. No existing free pattern was gated.

Executed: 70 unit/integration tests, 15 browser journeys (including no-JavaScript previews and mobile/desktop accessibility), 78-page production build/link checks, six PDF number/calibration/disclaimer checks, all three geometry checks (no errors/warnings), exact-topology comparison against free designs, local D1 migrations 0001–0007, SQLite whole-batch rollback on a conflicting last definition, and actual Vesper rose local workerd credit/redemption/protected-download/recovery flow. Initial local browser/D1 attempts hit sandbox networking limits; authorized local-network reruns passed. A Playwright JSON-import incompatibility was fixed in the new test. Hosted execution remains unverified.

Deployment is **Muse-owned Direct Upload** to project `stainora`, not Git-connected. Do not trigger deploy-free.yml, alter DNS/www rules, or drop Muse's local GA4/Search Console/acquireLicensePage wiring. See [REFERRAL_LAUNCH_HANDOFF.md](REFERRAL_LAUNCH_HANDOFF.md) for the exact rollout, private transfer and rollback instructions. The terms page is still a draft and monitored support contact still requires genuine owner confirmation/publication before activation. No remote D1, production variables, payments, ads or domain settings were changed. The 330/110 expansion is not complete.

## Preview/import and recovery update

Apply migrations through 0006. Approved public previews are static HTML from strict src/data/referral-previews.json records and PNG artwork only. No real records are shipped. The private import package now also requires publicPreviewApproved:true; only its separately generated .private-imports/public metadata and PNG may be manually published after review. SQL/full geometry remain private. Import as the next numbered transactional migration after the current schema, never raw statements. Synthetic local import and static-preview tests pass.

Recovery compare-and-swap, conditional session issuance and older-session revocation are one batch. A real local D1 test confirms that concurrent requests with identical old/new codes produce one successful recovery. Partial credits and entitlements survive. Migration 0006 rate counters permit the identifier-free aggregate query in GROWTH_METRICS.md; no raw IP history or new per-request metrics writes.

## Saved policy configuration (migration 0005)

Environment variables apply only to NEW guest identities: `REFERRALS_PER_CREDIT` (1–10, default 1), `REFERRAL_DAILY_INVITES` (1–50, default 5), `REFERRAL_DAILY_QUALIFICATIONS` (1–100, default 10). Non-integer/out-of-range values fail closed for new sessions. Existing sessions and recovery retain their original immutable policy. Recovery does not reset progress. Partial qualifying requests carry forward; every Nth accepted request awards one credit atomically. Daily caps count accepted qualifying requests, not credits. Never edit the saved policy to retroactively increase requirements. Deleting identities is not a policy migration.

Apply migrations 0001–0005 before deploying this API. Rolling limits are shown in the dashboard; five-minute action and seven-day invite lifetimes remain fixed. Sixty authenticated status/catalog reads per minute per IP-window limit polling. Local D1 upgrade from 0004 passed; no hosted migration was performed. Keep FREE_ONLY fallback and existing earned records during rollout/rollback. Old text below describing fixed policy is superseded by this section.

# Referral system

Staging implementation; no real premium products published. `ACCESS_MODE=FREE_ONLY` (or absent/invalid) is the safe fallback. Intended future mode: `FREE_REFERRAL`. Enable only in isolated staging with `REFERRALS_ENABLED=true`, D1 binding `DB`, exact HTTPS `SITE_URL` and a random secret of at least 32 characters in `REFERRAL_SIGNING_SECRET`. `PUBLIC_ACCESS_MODE` controls built UI and must match. `PAID` is an explicit future opt-in plus all existing merchant gates. Keep payment and ad settings disabled.

## Protocol and guarantees

POST `/api/referrals/session` creates/resumes a guest. Cookie is Secure, HttpOnly, SameSite=Strict, host-only and expires in 30 days. Only hashes of session and recovery secrets are persisted. Save recovery immediately; there is no email provider. POST `/recover` accepts the old code plus a newly generated 256-bit replacement saved by the client before sending; it rotates recovery and revokes older sessions atomically. Keep both codes until success is confirmed after a network failure.

POST `/invites` creates a random 256-bit link, valid seven days. Token uses a fragment on noindex `/invite/`, is removed before optional page processing, and is never an analytics field. Five invites per principal per rolling day. An invite supports one qualifying guest. The recipient can ignore participation and use the free library.

POST `/action` validates a real free pattern, guest newness, not-self, invite expiry and signs a five-minute nonce bound to the session. The browser generates a PDF; POST `/qualify` validates signature, session, expiry and replay constraints. The server confirms an explicit authenticated request, NOT human identity or proof of saving a file. Invite, guest and action are each unique qualification keys. A database trigger creates one credit in the same transaction. At most ten awards per inviter per rolling day. Rate limits: five guest/recovery attempts per IP-minute scope; thirty action requests per IP-minute. Hashed window keys expire after 120 seconds and cleanup occurs on later requests. Shared networks can hit limits; never treat IP as a person.

GET `/status` exposes only the caller's balance, invitations and entitlements. GET `/catalog` returns approved active release titles/IDs, not geometry. POST `/redeem` uses a caller-generated retry key, atomic balance check and same-transaction entitlement grant. Failed grants roll back debit. Repeat successful keys are idempotent. POST `/download` requires an active unrevoked entitlement, active exact-version release and current version-specific approval. Responses are private/no-store/noindex. Recovery and dashboard URLs are not indexable.

POSTs enforce exact Origin, reject cross-site and prefetch/prerender, and cap JSON at 4 KiB. API errors fail closed without discarding ledger history. Free static content does not depend on D1. Cookie clearing can create another anonymous guest: anonymous anti-abuse is not proof of distinct people. Turnstile is not enabled. All amounts/limits are currently fixed; configurable policies remain engineering work.

## Private release import

Use `node --import tsx scripts/prepare-referral-import.ts /secure/review-package.json`. Package: `pattern` (valid full private Pattern), `reviewer`, `evidence`, `reviewedAt` ISO date, `referralDistributionApproved: true`. The tool rejects free catalog IDs and free definitions, validates geometry and writes mode-0600 SQL under ignored `.private-imports/`. Never commit/upload this folder or input to public artifacts. Reviewer/evidence must represent a genuine review, never an invented approval.

The generated SQL must be applied as a numbered **D1 migration**, whose runner supplies transactionality, after 0001–0004. Do not execute individual statements or use raw `d1 execute`: a later failure must roll back every change. Copy to a private isolated migration directory, test backup/restore and immutable-version conflict handling first. SQLite transaction/retry tests and a fresh local D1 migration rehearsal pass; hosted import remains unverified. No real private import was executed. Release snapshots are immutable; revoke by setting active=0, not rewriting geometry. Never delete earned ledger rows to resolve disputes.

## Operations

Back up D1 before migrations. Rehearse 0001–0004 in a separate local/staging database. Roll back exposure by setting `REFERRALS_ENABLED=false` and both access modes to FREE_ONLY; preserve additive tables, orders and entitlements. Do not drop migrations or earned records. Publish a monitored support contact and reviewed terms before activation. Operator disputes use Cloudflare's authenticated D1 console and a backup; no unauthenticated admin endpoint exists.
