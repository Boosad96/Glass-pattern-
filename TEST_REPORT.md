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

## December 11 coastal verification

69 unit/integration tests and 13 browser journeys cover the current release, including real PDFs for all three coastal patterns. Static build: 75 HTML pages. Real local D1 recovery concurrency and synthetic private import pass. Synthetic static premium-preview build passed and restored the empty real manifest. No real premium product was published.

Local mobile Lighthouse on the indexable build (lab results, not live-site field data):

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| home | 87 | 100 | 100 | 100 | 0.94s | 0.0000 | 516ms |
| directory | 100 | 100 | 100 | 100 | 1.27s | 0.0000 | 40ms |
| collection | 98 | 100 | 100 | 100 | 0.78s | 0.0916 | 24ms |
| pattern | 95 | 100 | 100 | 100 | 0.78s | 0.0001 | 270ms |
| editor | 93 | 100 | 100 | 66 | 2.46s | 0.0000 | 235ms |

A homepage repeat measured performance 100, LCP 0.92s and TBT 58.5ms versus initial 87/516.5ms TBT; this shared-machine variability is retained in both artifacts, not hidden. Editor is intentionally noindex, explaining its SEO score. The collection-count refinement occurred after this five-page measurement. Live HTTP evidence and crawler-probe limitations are in artifacts/live-readonly-check.json.

## December 11 verified checkpoint

66 unit/integration tests pass, along with 12 browser journeys and the 71-page production build/static checks. The real local D1 referral flow passes after migration 0005. Optional analytics were tested in a separate opt-in build against a stub: no event before consent, safe payload after consent, no URL secrets, and no further events after withdrawal. No data was sent to GA. Evidence: `artifacts/growth-consent-browser.json`; reproduce with `PUBLIC_GROWTH_EVENTS_ENABLED=true BUILD_OUT_DIR=.metrics-testing npm run build`, serve with `ASTRO_TELEMETRY_DISABLED=1 BUILD_OUT_DIR=.metrics-testing npx astro preview --host 127.0.0.1 --port 3005 --ignore-lock`, then `node --import tsx scripts/check-growth-browser.ts`. A first temporary build under /tmp hit Astro's cross-filesystem rename limitation; rerunning in the ignored .metrics-testing directory succeeded. No production configuration was changed.

## Policy/discovery continuation

New tests cover threshold accrual across configuration changes, immutable guest policy, custom invitation limits, invalid settings, rolling qualification-cap rollback, authenticated polling limits and transformed geometry duplication. Browser coverage adds filtering/sorting/pagination and saved-policy disclosure. The first browser run found an ambiguous status test locator after a second live status panel was added; corrected the locator and updated the fixture to include a real policy shape. Final local results: 63 unit/integration tests pass, 12 browser journeys pass, all nine additional axe states have zero violations, and 71 static pages/3,363 links validate. Catalog screenshots at 360/768/1440px pass overflow checks. A stale cap-test expectation (503) was corrected to the intended explicit 429 response and rerun successfully. Local D1 migration 0005 and referral earn/redeem/recover flow passed; this is not hosted deployment verification.

## December 10 referral update (supersedes earlier counts)

Latest referral checkpoint: 57 unit/integration tests pass; 11 Playwright browser journeys pass; nine extra accessibility states have zero axe violations; static checker passes 71 pages/3,363 references. All 27 published geometries validate. npm audit reports zero vulnerabilities. `artifacts/referral-edge.json` records a real local workerd + persisted D1 flow with a synthetic private fixture, recovery and authorization; this is not a hosted or real-owner premium release. Browser referral APIs are mocked and actual PDF generation runs; distinguish these from the local edge checks. Private-import atomic SQL/retry tested with SQLite; the generated import also passed migrations 0001–0005 in a fresh real local D1 database using a synthetic fixture. Lighthouse results in `artifacts/referral-lighthouse.json` are local preview measurements; preview noindex intentionally lowers SEO scores, editor is always noindex. No production performance claim.

# Stainora rebrand verification — December 10, 2026

Current rebrand results: 36 unit/integration tests pass; nine Playwright tests pass, including the exact homepage title, Stainora header/tagline and canonical URL. All nine accessibility states remain free of axe violations. Type checks: zero errors/warnings. All 27 geometry checks pass. Both staging and indexable production builds succeed; 67 HTML pages and 3,084 internal references pass the site checker. The indexable sitemap contains 57 canonical stainora.com URLs. No old GlassPattern branding/domain remains in generated public HTML. Robots references https://stainora.com/sitemap.xml; optional llms.txt and public metadata use Stainora. Local Cloudflare edge checks pass; live DNS, HTTPS and the actual zone redirect have not been verified.

Branding updates do not change project/recovery formats, private geometry handling, approval gates or payment verification. Live payments, ads and analytics remain disabled. Public snapshots in docs/screenshots now show the actual Stainora build. New logs: artifacts/stainora-verification.log and artifacts/stainora-production-build.log.

The sections below retain the prior audit's detailed scope and historical measurements; the current counts above supersede older browser/link counts.

## Previous independent verification report

Audit baseline: `c32a1d8`. Executed in the shared Linux workspace, December 8–10, 2026. Node 24, Chromium and pinned repository dependencies. Results describe local code/builds, not a deployed production service.

| Check | Actual result |
|---|---|
| Astro + server TypeScript | 0 errors, 0 warnings |
| Vitest geometry, exports and commerce | 36 tests pass across 2 files |
| Pattern validation | 27/27 pass; geometry cautions retained; none physically tested |
| Playwright | 8 tests pass; actual downloads, sharing, private imports and guest checkout tested |
| Accessibility | Nine page/theme states have zero axe WCAG A/AA violations; home/editor also checked in browser journeys |
| Static HTML/link audit | 67 pages, 3,017 internal references, zero errors; staging and indexable builds checked |
| Production builds | Staging and indexable variants succeed |
| Cloudflare local runtime | Worker compiles; headers, 404, disabled payment API, PDF worker and search-crawler requests pass |
| Dependency audit | 0 reported vulnerabilities in npm audit on December 8 |

## Measured mobile Lighthouse

December 10, 2026, 07:53 UTC, indexable static homepage served locally on port 3001, headless Chromium, Lighthouse default mobile simulation: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100**. LCP **1.1 s**, CLS **0.001**, total blocking time **60 ms**. Raw output: `artifacts/lighthouse-production-mobile.json`. This measures the homepage; it is not a field INP measurement, a whole-site performance guarantee, or proof of search indexing. The later PDF notes change does not change homepage assets. Actual network/mobile-device behavior can differ.

## New regression coverage and fixes

- A concave U-shaped piece whose centroid is outside its boundary now receives an interior label; all catalog labels are checked inside their pieces.
- A tile intersecting two disconnected parts of one concave piece preserves both components without a false bridge.
- Products without exact-version approval are absent from listings and cannot create provider orders. Updating geometry invalidates approval, including downloads using existing unexpired tokens.
- Browser export checks the customized Pinterest PNG is 2000×3000. PDF generation is real and parsed; print dimensions/calibration use exact mm-to-point conversion. Construction notes and size-specific cautions accompany PDFs.
- Public source/content checks cover descriptions, H1, robots metadata, social metadata, canonical presence, structured JSON parsing, internal paths and sitemap exclusion of noindex pages.

## Failures found and resolved

The first fresh Playwright startup exited early because Astro auto-backgrounded its server in the agent environment. The test configuration now passes `--ignore-lock` to keep the server foregrounded. All eight tests subsequently passed. Earlier metadata gaps, concave clipping and approval issues are fixed in source. No currently failing test is concealed.

## Evidence and limits

Actual screenshots are in `docs/screenshots/` and full generated artifacts in `artifacts/`; CI uploads verification artifacts. Payment tests use an actual SQLite schema with a mocked Razorpay API and a test-only hosted-checkout fixture. They do not establish actual merchant approval, provider sandbox/webhook connectivity or live delivery. Local Cloudflare emulation does not prove hosted WAF/bot access, CPU capacity or DNS/HTTPS configuration. No physical printing measurement or glass fabrication was performed; PDF dimensions were checked programmatically. Automated accessibility is not a complete manual assistive-technology audit. Search keyword demand was not independently measured. A third-party reference request returned 403 and was not used as evidence.

## Final Stainora measurements and dependency check

The rebranded indexable homepage measured **99 Performance / 100 Accessibility / 100 Best Practices / 100 SEO**, LCP **1.1s**, CLS **0**, TBT **120ms** in a local Lighthouse mobile simulation. Raw report: `artifacts/stainora-lighthouse-mobile.json`. These are local measurements, not live stainora.com results or real-user INP. A fresh npm audit initially identified four moderate transitive findings through css-what; the pinned 8.1.0 override resolves them. Post-fix audit: **zero vulnerabilities**, with SVGO selector integration exercised and the full suite rerun.

## Local mobile Lighthouse — referral checkpoint

Preview build (intentionally noindex), Chromium, simulated mobile defaults. These are lab results, not live-domain/Core Web Vitals field measurements.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| home | 100 | 100 | 100 | 69 | 0.91s | 0.0004 | 39ms |
| directory | 100 | 100 | 100 | 69 | 1.14s | 0.0000 | 0ms |
| collection | 100 | 98 | 100 | 69 | 0.76s | 0.0000 | 80ms |
| pattern | 100 | 100 | 100 | 69 | 0.91s | 0.0001 | 56ms |
| editor | 98 | 100 | 100 | 66 | 2.27s | 0.0000 | 101ms |

Editor layout reservation reduced observed CLS from 0.748 to 0 and improved performance from 71 to 98. The collection heading-order issue (98 accessibility) was corrected after this measurement; no new score is assumed. An initial pattern audit used an incorrect singular route and returned 404; it was corrected to /patterns/golden-bloom/ and rerun successfully.
