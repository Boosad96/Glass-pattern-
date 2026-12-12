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

Final local checkpoint: 69 unit/integration tests and 13 browser journeys pass; both preview and indexable production builds pass (75 HTML pages, 3,597 checked references). Dependency audit has zero findings. Private-preview fixture build/import and real local D1 recovery-concurrency tests pass. Next: verify exact pushed CI; continue quality catalog expansion, owner-reviewed real release inputs and hosted operational checks.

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

# Stainora — resumable status

Updated December 10, 2026. Audit started from `c32a1d8`. Authoritative specification: [GlassPattern_Codex_Master_Prompt.md](GlassPattern_Codex_Master_Prompt.md).

## Implemented and independently checked

The free Astro/React studio contains 27 original digital designs, 67 static HTML pages, eight guides, category browsing, local favorites, color editing, undo/redo, physical sizing, rotation/mirroring, save/import/export, browser PDF/SVG/PNG generation and sharing. No login or payment is needed. Public geometry is free; premium definitions belong only in protected D1 storage.

This audit fixed concave PDF clipping, inside-piece numbering, public-catalog premium leakage prevention, version-specific premium approval gates, social preview aspect ratio, customized Pinterest cards, small typography, duplicate/thin category indexing, sitemap consistency and Astro's detached-server conflict with Playwright. PDF downloads now include construction notes and size-specific geometry cautions. Added optional factual llms.txt, expanded SEO checks, repeatable nine-state accessibility sweep, a manual free Cloudflare deployment workflow, original specification and browser-first Muse handoff.

36 unit/integration tests and eight browser tests (including nine accessibility states) pass; see TEST_REPORT.md and machine artifacts for final results. Actual mobile/desktop screenshots are generated by Playwright. Local Cloudflare checks exercise disabled payments, headers, 404 and PDF workers. Payments, ads and analytics remain disabled.

## External launch gates

Cloudflare account authorization and its assigned nameservers/Pages target are absent; the intended canonical domain is https://stainora.com; no public deployment is claimed. Owner must provide a real support email and review legal/licensing/content details. Actual Razorpay test transactions, webhook delivery, merchant approval, tax/refund decisions and professionally reviewed premium products remain unverified. AdSense approval and a certified consent/ad adapter are not implemented or activated. No physical glass fabrication has been performed.

## Resume instructions

Inspect Git status and history before editing. Run `npm run verify`, `npm run check:site`, `npm run test:e2e`; the browser test server uses `--ignore-lock` to remain in the foreground. For edge checks start `npx wrangler pages dev dist --port 3002`, then run `npm run check:edge`. Build an indexable variant with `PUBLIC_INDEXING_ENABLED=true BUILD_OUT_DIR=.production npm run build` and inspect it separately. Use `LAUNCH_CHECKLIST.md` for remaining work, `MUSE_DEPLOYMENT_A_TO_Z.md` for browser-based deployment, and `PAYMENT_SETUP.md` before touching commerce.

GitHub destination authorized by owner: `Boosad96/Glass-pattern-`. Confirm the final commit and push result rather than assuming the upload succeeded. No secrets belong in the repository or Muse prompts.

## Stainora rebrand — December 10, 2026
Resumed from 3287774. Rebranded the existing application (no rebuild) to Stainora / Design. Color. Create. Default production canonical and server origin: https://stainora.com. Added original leaded-glass logo/favicon/touch icon, regenerated social and download branding, exact homepage SEO title, permanent host-specific www redirect preparation, NORTHWEST_DNS_SETUP.md, SEARCH_LAUNCH.md and BRAND_GUIDE.md. Preserved patterns, project formats, local storage keys, commerce/security and disabled payment/ad flags. All 36 unit/integration tests and nine browser tests passed; production build/edge verification recorded in TEST_REPORT.md. No owner DNS/account change or live HTTPS validation has been performed.

The fresh dependency audit found new css-what advisories. Pinned transitive override 8.1.0, exercised SVGO selector processing, and reran all checks; post-fix audit is clean. Stainora local mobile Lighthouse: 99/100/100/100, LCP 1.1s, CLS 0, TBT 120ms. These replace prior-brand measurements for this release and do not prove live-domain behavior.

## Referral growth implementation in progress

Read the entire supplied referral specification, preserved in specifications/Stainora_Referral_Growth_Codex_Prompt.md. Owner now reports live domain, Search Console and analytics configured; earlier unverified deployment notes are historical. Do not overwrite dashboard values, tokens, DNS, redirects or analytics. No production settings were changed in this phase.

Sequence: A access modes and server acquisition suspension; B guest sessions, atomic referral ledger, recovery and protected unlock UX; C curated generation and collection quality gates; D search/privacy analytics; E full release checks and staged deployment. The current patch begins A: shared mode parser fails closed to FREE_ONLY; FREE_REFERRAL is the intended future launch mode; acquisition endpoints require explicit PAID while existing purchase operations retain their authorization. Existing tests now explicitly opt into PAID; four regression cases preserve already earned entitlements while blocking new acquisition.

NOT COMPLETE: referral service/schema/UI, payment UI conversion, 110 collections/330 designs, new privacy/terms, expanded tests and deployment. Current catalog remains 27 free digital designs, no new published collections or premium geometry. Do not describe the referral program as available or deploy this intermediate work. Resume with Phase A UI and Phase B; inspect latest remote before editing. No catalog inflation or physical-testing claim is permitted.

## Referral ledger checkpoint

Added migration 0003 and six real SQLite constraint tests: single qualification/award, self-referral rejection, expiry/revocation/newness, approval-gated atomic redemption, no debit on failed grant, session binding and migration idempotency. The qualification/ledger/entitlement triggers share an atomic transaction. Existing commerce tables are untouched. This is storage foundation only, not a working referral product; REFERRAL_SYSTEM.md lists the missing endpoint/security/UI controls. No migration was applied remotely and no live configuration changed. Continue Phase A UI plus Phase B secure API implementation before catalog work. No claim of 110 collections/330 patterns or completed CI is made.

## December 11 continuation

Resumed pending policy/discovery work after the environment restart. Added optional growth-event adapter (disabled by default), fixed semantic distinction between qualification versus credit award and new redemption versus retry, integrated client event hooks without tokens/geometry, and hardened invitation URL cleanup when browser storage is blocked. New tests cover consent/opt-in, payload allowlists and adapter failures. Owner GA/CMP integration is still unverified; no tracking SDK, advertising, remote configuration or production migration is enabled. Merge authorization remains conditional on finishing the release. See latest verification artifacts before committing/pushing.
