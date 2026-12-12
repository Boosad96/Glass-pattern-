## December 12 — four-phase code release

See [FOUR_PHASE_RELEASE_REPORT.md](FOUR_PHASE_RELEASE_REPORT.md) for phase-by-phase files, tests, sitemap counts and owner gates. Built optional hidden-until-configured newsletter capture, 24 free compositions, six 800–1,200-word guides and authenticated referral-data deletion. Catalog: 54 free files / 44 independent compositions / 14 qualifying collections, plus three unchanged exclusive previews; physical testing unverified. All 24 new geometries pass without warnings; 48 A4/Letter PDFs tested. Combined `npm run verify` passes with 88 unit/integration tests; both builds pass (112 HTML pages, 5,824 references). Indexable sitemap has 88 URLs (+36). Browser results are in artifacts/browser-results.json.

Deployment is Muse-only Direct Upload. No production, DNS, D1, access flags, analytics/Search Console, payments or advertising changes. Muse must apply generic schema 0008 before matching Functions; private 0007 stays outside Git. Other guests' credits/progress and closed invitations survive deletion. Provider choice/real double-opt-in/unsubscribe and owner/legal review of newsletter/deletion copy remain external gates. See NEWSLETTER_SETUP.md and REFERRAL_DELETION_HANDOFF.md. Do not overwrite Muse's published terms or working analytics wiring.

## December 12, 2026 — independent live SEO and trust audit

This checkpoint supersedes older deployment observations below. Muse has published the coastal pages and exclusive previews. Production is Muse-owned Direct Upload; GitHub changes do not deploy. DNS, www rules, analytics configuration, D1, referral flags, payments and advertisements were not changed.

Audited 109 URLs, including all 52 sitemap URLs (200, observable indexability and self-canonicals). Compared raw and rendered content on 16 routes and checked mobile/desktop layouts. Search-agent probes returned matching public content; these are user-agent simulations, not verified crawler logs or proof of indexing. No ranking, traffic, keyword-volume or AI-citation claim is made.

Fixed source branding/catalog facts, misleading analytics disclosure, exclusive preview discovery, guide date consistency, pattern breadcrumbs and public preview image sitemap entries. Preserved the production license-acquisition URL. Added regression tests; no private geometry or SQL is included. The live terms request a recovery code by email: Muse must remove that instruction using MUSE_SEO_HANDOFF.md, preserving its published terms instead of replacing them with the repo draft. Authenticated deletion and actual consent/legal review remain outstanding.

Validation: 70 unit/integration tests and 17 browser tests passed; default and indexable production builds passed, each with 78 HTML pages and 3,711 checked references, zero errors. All eight guide visible/schema/sitemap dates match. Audit report HTML passed desktop/mobile rendering checks. Live mobile Lighthouse diagnostic: performance 89, accessibility 100, best practices 92, SEO 100; LCP 1,732 ms, CLS 0, TBT 404 ms. Analytics was blocked locally and Chrome certificate errors bypassed for inspection, so this is not a full-runtime or real-user measurement. Field-data API returned 429; no field CWV result is claimed.

Audit methodology: Jake Ward's SEO audit skill at commit 3e237f2f0303a9a45b6d17c0982b524eb9768056, with intentional noindex and Cloudflare email protection false positives excluded. 102 checks evaluated; remaining checks explicitly partial, blocked, untested or not applicable in the report registry. Full reports and screenshots are delivered separately; see SEO_AUDIT_REPORT.md and MUSE_SEO_HANDOFF.md. Source changes await Muse's selective deployment with live GA4/Search Console wiring preserved.

## December 12 — three exclusive referral patterns prepared

Vesper rose (17 pieces), Alpine pass (15), and Ruby tulip (14) now have public raster previews and strict metadata, with 300 mm screening dimensions and explicit physical-testing-unverified labels. Full geometry, six numbered A4/Letter PDFs, review evidence and private migration 0007 remain only in the ignored private handoff package. Digital/visual reviewer: Codex AI; no human craft reviewer, physical testing or legal approval is invented. No existing free pattern was gated.

Executed: 70 unit/integration tests, 15 browser journeys (including no-JavaScript previews and mobile/desktop accessibility), 78-page production build/link checks, six PDF number/calibration/disclaimer checks, all three geometry checks (no errors/warnings), exact-topology comparison against free designs, local D1 migrations 0001–0007, SQLite whole-batch rollback on a conflicting last definition, and actual Vesper rose local workerd credit/redemption/protected-download/recovery flow. Initial local browser/D1 attempts hit sandbox networking limits; authorized local-network reruns passed. A Playwright JSON-import incompatibility was fixed in the new test. Hosted execution remains unverified.

Deployment is **Muse-owned Direct Upload** to project `stainora`, not Git-connected. Do not trigger deploy-free.yml, alter DNS/www rules, or drop Muse's local GA4/Search Console/acquireLicensePage wiring. See [REFERRAL_LAUNCH_HANDOFF.md](REFERRAL_LAUNCH_HANDOFF.md) for the exact rollout, private transfer and rollback instructions. The terms page is still a draft and monitored support contact still requires genuine owner confirmation/publication before activation. No remote D1, production variables, payments, ads or domain settings were changed. The 330/110 expansion is not complete.

## December 11 — merged release; production upload blocked

The owner explicitly authorized publishing the current staged release. PR #1 merged into `main` as `393290dd828167ea53dcf9dcb3a6df24fdff1601`. Main Quality gates run [48741460086](https://github.com/Boosad96/Glass-pattern-/actions/runs/48741460086) passed. Earlier statements below that this branch is unmerged are historical.

The authorized [deployment attempt 48741586608](https://github.com/Boosad96/Glass-pattern-/actions/runs/48741586608) failed before build/upload: `Missing PUBLIC_SITE_URL`. GitHub configuration-list access returned HTTP 403, so other required deployment variables/secrets could not be verified. No Cloudflare credentials are available in this workspace. No production database, DNS, dashboard settings, or existing deployment were modified. HTTPS homepage remains 200; `/patterns/harbor-lantern/`, `/patterns/quiet-sail/`, and `/collections/` still returned 404 after the attempt. This release is merged but **not verified deployed**.

To publish using the existing Cloudflare Pages project, open **Workers & Pages → existing Stainora project → Deployments**. If Git-connected, verify production branch `main` and retry/create the deployment for the merged commit. Preserve the existing custom domains, variables and secrets; use the existing build settings (`npm ci && npm run build`, output `dist`). Do not create a replacement project or change DNS. If using the repository's manual workflow instead, configure GitHub **Settings → Environments → production** with variables `PUBLIC_SITE_URL=https://stainora.com`, `PUBLIC_INDEXING_ENABLED=true`, the existing `CLOUDFLARE_PROJECT_NAME`, and the verified `PUBLIC_CONTACT_EMAIL`; securely add secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, then run **Actions → Deploy free Cloudflare site → Run workflow → main**. Never paste tokens into chat or commit them. A deployment account administrator must supply this access/configuration.

Keep payments, advertisements, growth-event opt-in and referral activation disabled. No D1 migration is needed for the current FREE_ONLY static release. After upload verify the new coastal pages, HTTPS canonical, robots/sitemap and the existing www-to-apex redirect. Catalog expansion remains unfinished: 30 free files represent 20 independent composition families across eight qualifying collections.

Legacy variation detail pages also remain accessible with self-canonicals, but are noindex and excluded from the sitemap. Representative compositions remain indexable; existing free downloads and URLs are preserved.

## December 11 coastal and release audit — current status

Added three hand-authored, digitally/visually reviewed free panels: Harbor lantern (17 pieces), Quiet sail (13) and Sunlit inlet (12), each at a 300 mm screening size. The sail division producing a 21.4° tip was removed. All three now pass geometry checks without heuristic warnings; framing, long seams and the narrow mast still require maker review. Real browser PDF exports pass. No physical testing or professional craft certification is claimed.

Current SOURCE BUILD catalog: 30 free pattern files, conservatively grouped into 20 independent composition families, and eight collections with at least three independent compositions. Source review identified seven legacy variation families; ten minor variants no longer count as additional originals toward the target. All existing free files/URLs remain available. Thin variant-only category pages remain navigable but noindex. The 330/110 target still requires 310 independent compositions and 102 qualifying collections. The 110 theme plans and 12 held geometric drafts remain unpublished. These counts describe source/build inclusion, not a deployed update.

Added safe static premium-preview infrastructure (strict metadata schema, PNG-only artwork, specifications/license/access conditions, sitemap support). The real preview manifest is empty. The private import tool now requires explicit publicPreviewApproved and referralDistributionApproved attestations, prepares separate public metadata/PNG plus private SQL, and was rehearsed in fresh local D1 using a clearly synthetic fixture. No real private product or owner approval was invented. Recovery now ties session issuance to its own atomic secret replacement; real local D1 admits exactly one winner for concurrent identical replacement requests. Migration 0006 adds aggregate visibility to existing short-lived rate counters with no additional per-request writes.

Read-only live checks observed stainora.com HTTPS 200, the intended title/canonical, public robots/sitemap, and www 301 preserving path/query. Googlebot/Bingbot/OAI-SearchBot user-agent probes returned 200; generic Python returned 403. These are not verified crawler-origin/WAF-console checks. Removed an invalid absolute-host rule from the source _redirects file (it was rejected by Wrangler); no live DNS/Cloudflare settings changed. This branch has not been merged or deployed.

## December 11 verified checkpoint

66 unit/integration tests pass, along with 12 browser journeys and the 71-page production build/static checks. The real local D1 referral flow passes after migration 0005. Optional analytics were tested in a separate opt-in build against a stub: no event before consent, safe payload after consent, no URL secrets, and no further events after withdrawal. No data was sent to GA. Evidence: `artifacts/growth-consent-browser.json`; reproduce with `PUBLIC_GROWTH_EVENTS_ENABLED=true BUILD_OUT_DIR=.metrics-testing npm run build`, serve with `ASTRO_TELEMETRY_DISABLED=1 BUILD_OUT_DIR=.metrics-testing npx astro preview --host 127.0.0.1 --port 3005 --ignore-lock`, then `node --import tsx scripts/check-growth-browser.ts`. A first temporary build under /tmp hit Astro's cross-filesystem rename limitation; rerunning in the ignored .metrics-testing directory succeeded. No production configuration was changed.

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

# Stainora — free-release audit

The login-free free product is implemented and passes the local release checks. It is ready for owner-configured Cloudflare Free deployment, subject to real contact/legal/content review. **It has not been publicly deployed or commercially approved.** The older ChatGPT preview portal is not the public site.

## Changes from c32a1d8

Improved small text readability and actual mobile editor exports; fixed landscape social metadata artwork; added customized 2:3 share cards. Corrected concave PDF tile intersections and interior numbering, and included construction cautions in printable files. Added exact-version approval checks for private product listing, checkout and downloads, with no shipped approvals. Public asset builds reject premium catalog geometry.

Removed small/duplicate collections from search targets without breaking navigation. Expanded static metadata/sitemap validation, added a factual optional llms.txt, incorporated nine-state accessibility checks into CI, and fixed the foreground preview-server test setup. Added the authoritative master prompt, free manual deployment workflow, browser-first Muse handoff and launch checklist.

## Verification

36 unit/integration tests, eight browser tests, 27 geometry validations and all 67 static pages pass. Nine accessibility states report no axe violations. Local Cloudflare edge checks pass. Latest measured homepage mobile Lighthouse scores are 100/100/100/100, LCP 1.1s, CLS 0.001 and TBT 60ms. Read TEST_REPORT.md for methodology and limits; these are local lab measurements.

## Launch boundaries

No live payments, advertising, analytics or paid infrastructure is enabled. All public patterns remain free and none is physically tested. Private premium geometry is not supplied. Actual provider transactions/webhooks, merchant approval, physical fabrication, legal/tax review, publisher/CMP configuration and hosted Cloudflare access require genuine external work. No search ranking, indexing, citation, traffic, revenue or AdSense approval is promised.

Use [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md) to distinguish tested features, remaining engineering and owner-only requirements. Follow [MUSE_DEPLOYMENT_A_TO_Z.md](MUSE_DEPLOYMENT_A_TO_Z.md) for the public pages.dev launch without a custom domain or payment credentials.

## Stainora release update — December 10, 2026
The existing product is now Stainora with tagline “Design. Color. Create.” and intended production origin https://stainora.com. New shared original logo/favicon/touch icon, regenerated OG/Pinterest assets, exports, metadata, structured data, sitemap, robots and public docs reflect the final brand. Homepage title is exactly “Stainora – Free Stained Glass Patterns & Pattern Maker”. All existing patterns and payment/security behavior are preserved; payments and ads remain disabled. See NORTHWEST_DNS_SETUP.md for the prepared www→apex 301 and Northwest/Cloudflare setup, SEARCH_LAUNCH.md for verification, and BRAND_GUIDE.md for compatibility. DNS, HTTPS and live deployment are not verified.

Stainora-specific checks: 36 unit/integration tests, nine browser tests, 67 public HTML pages and 3,084 internal references. Indexable sitemap: 57 stainora.com URLs. Local mobile Lighthouse 99/100/100/100. A newly reported transitive CSS parser vulnerability was remediated with a pinned css-what 8.1.0 override; npm audit is clean. See TEST_REPORT.md for scope and historical versus current results.
