## December 11 coastal and release audit — current status

Added three hand-authored, digitally/visually reviewed free panels: Harbor lantern (17 pieces), Quiet sail (13) and Sunlit inlet (12), each at a 300 mm screening size. The sail division producing a 21.4° tip was removed. All three now pass geometry checks without heuristic warnings; framing, long seams and the narrow mast still require maker review. Real browser PDF exports pass. No physical testing or professional craft certification is claimed.

Current SOURCE BUILD catalog: 30 free pattern files, conservatively grouped into 20 independent composition families, and eight collections with at least three independent compositions. Source review identified seven legacy variation families; ten minor variants no longer count as additional originals toward the target. All existing free files/URLs remain available. Thin variant-only category pages remain navigable but noindex. The 330/110 target still requires 310 independent compositions and 102 qualifying collections. The 110 theme plans and 12 held geometric drafts remain unpublished. These counts describe source/build inclusion, not a deployed update.

Added safe static premium-preview infrastructure (strict metadata schema, PNG-only artwork, specifications/license/access conditions, sitemap support). The real preview manifest is empty. The private import tool now requires explicit publicPreviewApproved and referralDistributionApproved attestations, prepares separate public metadata/PNG plus private SQL, and was rehearsed in fresh local D1 using a clearly synthetic fixture. No real private product or owner approval was invented. Recovery now ties session issuance to its own atomic secret replacement; real local D1 admits exactly one winner for concurrent identical replacement requests. Migration 0006 adds aggregate visibility to existing short-lived rate counters with no additional per-request writes.

Read-only live checks observed stainora.com HTTPS 200, the intended title/canonical, public robots/sitemap, and www 301 preserving path/query. Googlebot/Bingbot/OAI-SearchBot user-agent probes returned 200; generic Python returned 403. These are not verified crawler-origin/WAF-console checks. Removed an invalid absolute-host rule from the source _redirects file (it was rejected by Wrangler); no live DNS/Cloudflare settings changed. This branch has not been merged or deployed.

## December 11 update

The referral policy/discovery continuation and optional consent-gated growth events are implemented. Current checks: 66 unit/integration tests, 12 browser journeys, static build/link checks and local D1 referral flow pass. No tracking SDK was loaded and no live configuration changed. `feature/referral-growth` remains a staged branch: 27 published free patterns and ten collections, with the full catalog/launch gaps in LAUNCH_CHECKLIST.md. Merge authorization is conditional on completing those release requirements.

## Continuation: immutable policy and discovery — December 10, 2026

Implemented configurable referral thresholds and rolling daily limits using migration 0005. Defaults stay one referral/credit, five invitations/day and ten qualifying requests/day. Every guest receives an immutable policy snapshot: future configuration changes cannot change that guest’s terms or erase partial progress/credits. Existing migrated guests keep the original defaults. The dashboard shows their rule and partial progress before sharing. Recipient success copy now correctly distinguishes an accepted request from a newly awarded credit. Authenticated status/catalog polling is limited to 60 requests/minute; rolling qualification-limit errors return 429 without consuming the request.

Added difficulty/piece-count filters, sorting by actual title/piece count/modified date, and 12-result pagination. All pattern links remain in static HTML without JavaScript, and existing theme links/favorites remain available. Exact geometry deduplication now ignores quarter turns, reflections, resizing, recoloring and ring/piece ordering. No duplicates found in the 27 published patterns. Near-duplicate artistic review and craft validation remain necessary.

No live configuration or production database changed. Migration 0005 applied to local D1 only; local referral edge checks pass. Catalog remains 27 free patterns and ten collections: no draft counted as a release. The user authorized merging **when finished**; this branch remains unmerged while release requirements are unfinished.

## Referral growth checkpoint — December 10, 2026

This is a staged engineering release on `feature/referral-growth`, not a completed 330-pattern launch. Owner reports the live domain, Search Console and GA are configured; this session did not access or modify those settings. Earlier deployment statements below are historical. No remote D1 migrations, DNS changes or production deployment were performed.

Implemented: server-enforced purchase suspension with preserved paid recovery; secure guest sessions and rotating recovery; expiring opaque invitations; HMAC-signed, session-bound download requests; atomic single-credit ledger and idempotent redemptions; per-version referral release gates; private authenticated downloads; dashboard, explicit recipient participation and client-side PDF generation; static collections directory and draft catalog pipeline. The ordinary 27 free patterns remain available without joining. Advertisements stay disabled.

Exact catalog: 27 published/free/digitally validated patterns, 0 published referral-only patterns, 0 physically tested patterns; 10 qualifying collections based on existing designs; 110 unpublished theme plans; 12 generated geometric draft studies, 0 newly approved. Draft contact-sheet review found repetitive compositions, so none were published. Remaining numerical targets: 303 unique approved patterns and 100 meaningful collections. No private owner-approved premium release package is available.

Verification: 57 unit/integration tests, 11 browser journeys, nine additional axe states, 71 static pages and 3,363 internal references passed. Local persisted Cloudflare D1/workerd referral flow passed using a synthetic private fixture; not hosted production verification. Dependency audit reports zero vulnerabilities. See TEST_REPORT.md and artifacts for measurements and limits.

Still unfinished engineering: configurable reward thresholds/limits (currently fixed at one), broader collection filters/sorting/pagination, optional consent-aware growth events, rigorous mirror/scale/near-duplicate catalog detection, diverse curated design expansion, stronger structural craft review, hosted quota/CPU measurement and private import rehearsal against hosted D1. Current settings intentionally fail closed to FREE_ONLY. Do not enable referrals for users before release conditions, support/contact and genuine private release approvals are met.

Resume with these gaps; do not repeat completed schema/API work or count drafts as released. Follow REFERRAL_SYSTEM.md for exact controls and DEPLOYMENT.md for staging/rollback. No claim of indexing, traffic, physical testing, paid merchant approval or AdSense approval is made.

# Stainora
An original, static-first stained glass library and browser color studio for Abhishek Debsharma. Built from the supplied master prompt and warm ivory/teal visual references.

## Run locally
Node 24+ and npm 11+ are used in this workspace.
```sh
npm ci
npm run build
npm run dev
```
Open localhost:3000 on your own machine. In Codex Cloud, use its authenticated port-3000 preview. `npm run preview` serves the built output. Astro 7 preview runs a managed background process; `npx astro preview stop` stops it. Set `ASTRO_TELEMETRY_DISABLED=1` for direct Astro commands in restricted environments.

## What works
- 27 original, digitally validated free designs; categories, search, favorites, detail pages and eight original guides.
- Individual piece colors, four palettes, deterministic color suggestions, undo/redo/reset, zoom/pan/fit, numbered/monochrome previews, rotation/mirroring and physical units.
- Browser-local saves, strict project import/export, palette links and downloads: tiled actual-size A4/Letter/A3 PDFs, SVG and 2000px PNG.
- Static metadata, image previews, canonical routes, image sitemap, public metadata JSON, staged indexing and search/training crawler separation.
- Disabled-by-default Razorpay integration, guest checkout with automatic download/recovery, operator sandbox, D1 migrations, server-side price/signature/capture checks, idempotent entitlement, refund revocation and expiring downloads.

## Verify
```sh
npm run check
npm test
npm run validate
npm run build
node --import tsx scripts/check-site.ts
npm run test:e2e
```
Browser checks use installed Chromium at `/usr/bin/chromium`, overridable with `CHROMIUM_PATH`. CI installs Playwright Chromium. Unit/integration checks use in-memory SQLite plus controlled provider responses, not live transactions.

## Start here
- [Release status](RELEASE_REPORT.md), [test evidence](TEST_REPORT.md), [progress](PROGRESS.md)
- [Owner guide](OWNER_GUIDE.md), [deployment](DEPLOYMENT.md), [payment setup](PAYMENT_SETUP.md)
- [Architecture](ARCHITECTURE.md), [security](SECURITY.md), [pattern validation](PATTERN_VALIDATION.md)
- [SEO strategy](SEO_STRATEGY.md), [keyword map](KEYWORD_MAP.md), [AI search](AI_SEARCH_READINESS.md)

## Release boundaries
Source is published at https://github.com/Boosad96/Glass-pattern-. The selected production origin is https://stainora.com; Cloudflare deployment, DNS and HTTPS are not yet verified. Staging is `noindex` by default. No real payment, merchant approval, tax setup, advertising approval, search indexing, physical glass test or revenue is claimed. All current patterns are free digital candidates. Production paid products require private reviewed definitions, operational support and a separate live-mode release review.

## Stainora production identity
**Design. Color. Create.** The exact home SEO title is “Stainora – Free Stained Glass Patterns & Pattern Maker”. See [NORTHWEST_DNS_SETUP.md](NORTHWEST_DNS_SETUP.md) for the custom-domain launch. Original project IDs, saved-project format and browser storage keys are preserved for compatibility. The historical master prompt remains unchanged; the owner’s December 10 Stainora naming/domain instruction supersedes its temporary branding.
