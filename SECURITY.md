## December 12 — four-phase code release

See [FOUR_PHASE_RELEASE_REPORT.md](FOUR_PHASE_RELEASE_REPORT.md) for phase-by-phase files, tests, sitemap counts and owner gates. Built optional hidden-until-configured newsletter capture, 24 free compositions, six 800–1,200-word guides and authenticated referral-data deletion. Catalog: 54 free files / 44 independent compositions / 14 qualifying collections, plus three unchanged exclusive previews; physical testing unverified. All 24 new geometries pass without warnings; 48 A4/Letter PDFs tested. Combined `npm run verify` passes with 88 unit/integration tests; both builds pass (112 HTML pages, 5,824 references). Indexable sitemap has 88 URLs (+36). Browser results are in artifacts/browser-results.json.

Deployment is Muse-only Direct Upload. No production, DNS, D1, access flags, analytics/Search Console, payments or advertising changes. Muse must apply generic schema 0008 before matching Functions; private 0007 stays outside Git. Other guests' credits/progress and closed invitations survive deletion. Provider choice/real double-opt-in/unsubscribe and owner/legal review of newsletter/deletion copy remain external gates. See NEWSLETTER_SETUP.md and REFERRAL_DELETION_HANDOFF.md. Do not overwrite Muse's published terms or working analytics wiring.

## December 12 audit update

See [SEO audit](SEO_AUDIT_REPORT.md) and [Muse handoff](MUSE_SEO_HANDOFF.md) for verified results and current production constraints. Live terms must stop requesting recovery codes; the repository draft must not replace Muse's published terms. No production configuration or private pattern data was changed. Physical testing remains unverified.

## December 11 coastal/release continuation

Recovery session issuance now depends on changes() from its own compare-and-swap inside D1.batch, so concurrent requests proposing the same new secret cannot both succeed. Real local D1 concurrency rehearsal passed. Public release metadata uses a strict allowlist rejecting pieces/boundary/arbitrary image URLs; preview images are derived raster PNGs, not cutting SVGs. Public appearance remains copyable; no DRM claim. Rate-counter aggregate queries expose no IP hashes, session IDs or recovery secrets.

## December 10 continuation update

Migration 0005 makes guest reward policy immutable at the database layer, preserving earned terms across environment changes. Award triggers issue one credit only every Nth accepted referral. Qualification caps count successful requests; failed capped requests roll back and do not consume partial progress. Authenticated status/catalog GETs now have bounded polling. Tests cover changed configuration, immutable policy, partial accrual, cap rollback, and polling exhaustion.

## December 10 referral update (supersedes earlier counts)

Referral endpoints enforce same-origin POSTs, bounded JSON, Secure HttpOnly SameSite cookies, hashed secrets, signed session-bound actions, uniqueness/replay prevention, atomic reward/grant triggers and no-store authenticated exact-version downloads. Withdrawal of version approval now blocks downloads even for prior referral entitlements. Tests cover concurrent qualification/redemption, expired tokens, CSRF, quota failure, recovery and unapproved access. Anonymous guests are not verified distinct humans; cookie clearing remains an abuse risk. No Turnstile or private owner-admin API enabled. Read REFERRAL_SYSTEM.md for limits and operational review.

# Security and privacy notes
## Controls in this release
- No payment/analytics/ad secrets in browser bundles or repository. Public catalog has only free geometry and metadata. No premium seeds are included.
- Strict Zod project parsing: known ID, exact color count, hex colors only, finite/bounded physical size, quarter turns, bounded seam, no extra properties; 100 KB file limit. Imported project files cannot carry SVG markup.
- Server body bounds, prepared SQL, exact same-origin POST check, operator bearer gate for sandbox and HMAC-authenticated webhook. Do not substitute user-agent recognition for authentication.
- Server-side pricing and captured status verification; immutable matching amount/currency/order; terminal refund state; unique order, event and entitlement constraints; transactional batches.
- Thirty requests/minute per hashed IP-minute for operator APIs, bounded provider fetch timeout, no unbounded retries. CF-Connecting-IP is trusted only behind Cloudflare; local development is not public production.
- Recovery secrets are random 256-bit client-generated tokens stored as hashes. Download tokens are server-generated, hashed, expire in ten minutes and are checked against current order/entitlement state every time. Tokens never appear in URL parameters.
- Static security headers and a CSP; no arbitrary user HTML rendering. Current Astro inline scripts require 'unsafe-inline'; all such scripts are authored static code. This remains a documented hardening opportunity for nonce/hash CSP. No third-party scripts on free pages.

## Boundaries and retention
Local favorites/projects/preferences stay in localStorage. Browser storage can fail; export a backup. The server stores no raw card data and no generated PDF/image files. Payment webhooks are not logged with full payloads. D1 stores minimal order/product/payment IDs, amounts, states and hashed tokens; production retention and deletion policy must be reviewed with applicable accounting requirements. Rate-limit rows expire after two minutes; expired token rows are cleared during issuance. Order recovery expires after thirty days. No email dependency is configured.

## Operations
Disable new checkout before planned downtime, D1 migration or quota exhaustion. Preserve pending orders and reconcile after recovery. Never mark a payment successful merely to clear a queue. Restrict D1 and dashboard access. Keep encrypted backups out of the public repository. For a suspected leak, revoke/rotate keys and operator tokens, suspend checkout, audit access, then restore only after investigation.

## Report an issue
The public support mailbox is an owner launch prerequisite. Until configured, report through the owner's private project channel. Do not publish customer tokens, payloads or payment secrets in an issue. See TEST_REPORT.md for the actual dependency audit and verification results.

## Independent audit — December 10, 2026

Public asset generation now rejects any non-free catalog definition before writing files. Both product listing and order creation require a `pattern_approvals` row for the exact private geometry version, in addition to active product/review metadata; protected download rechecks that approval too. Migration 0002 contains no approvals. Updating geometry must increment its version and receive new evidence/signoff; database access itself remains a trusted owner capability. Approval records are attestations, not automated proof of physical testing.

Concave geometry label/clipping regressions and approval rejection tests were added. Provider capture, signature, replay, refunds, recovery expiry, unauthorized access and quota failures remain covered. This is an engineering review, not an external penetration-test certification. Public free pages invoke no D1 operations. Local crawler user-agent tests never bypass private authentication. Actual Cloudflare WAF and production identity need post-deployment verification.

## Rebrand boundary
Stainora uses the intended origin https://stainora.com in production configuration. Same-origin payment checks are unchanged; local sandbox SITE_URL remains explicit. The www redirect is host-specific and points to a fixed apex, never a user-provided destination. Live payments and ads remain disabled. Branding does not rotate tokens, rename databases or invalidate existing project/recovery formats.

## CSS parser advisory remediation

The December 10 audit newly reported css-what selector injection/stack-exhaustion advisories through Astro → SVGO/css-select. An explicit `css-what: 8.1.0` override fixes the affected parser without the npm force-fix downgrade of Astro. This is a transitive major-version override, tested with SVGO selector optimization and the full application build/test suite on Node 24. Keep it pinned until upstream SVGO's dependency range includes a fixed release; review compatibility before removing it. The post-fix dependency audit reports zero vulnerabilities. The application does not accept arbitrary customer SVG markup.

Optional growth events use an allowlist, strict opt-in and explicit consent. They cannot interrupt recovery/exports if the adapter throws. Invitation fragments are removed in the document head without requiring sessionStorage, preventing blocked storage from delaying URL cleanup. An in-memory handoff is consumed by the invite module; no token is added to event fields. The existing owner GA/CMP installation has not been audited or changed.
