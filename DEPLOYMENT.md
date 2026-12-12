## December 12 — four-phase code release

See [FOUR_PHASE_RELEASE_REPORT.md](FOUR_PHASE_RELEASE_REPORT.md) for phase-by-phase files, tests, sitemap counts and owner gates. Built optional hidden-until-configured newsletter capture, 24 free compositions, six 800–1,200-word guides and authenticated referral-data deletion. Catalog: 54 free files / 44 independent compositions / 14 qualifying collections, plus three unchanged exclusive previews; physical testing unverified. All 24 new geometries pass without warnings; 48 A4/Letter PDFs tested. Combined `npm run verify` passes with 88 unit/integration tests; both builds pass (112 HTML pages, 5,824 references). Indexable sitemap has 88 URLs (+36). Browser results are in artifacts/browser-results.json.

Deployment is Muse-only Direct Upload. No production, DNS, D1, access flags, analytics/Search Console, payments or advertising changes. Muse must apply generic schema 0008 before matching Functions; private 0007 stays outside Git. Other guests' credits/progress and closed invitations survive deletion. Provider choice/real double-opt-in/unsubscribe and owner/legal review of newsletter/deletion copy remain external gates. See NEWSLETTER_SETUP.md and REFERRAL_DELETION_HANDOFF.md. Do not overwrite Muse's published terms or working analytics wiring.

## December 12 audit update

See [SEO audit](SEO_AUDIT_REPORT.md) and [Muse handoff](MUSE_SEO_HANDOFF.md) for verified results and current production constraints. Live terms must stop requesting recovery codes; the repository draft must not replace Muse's published terms. No production configuration or private pattern data was changed. Physical testing remains unverified.

## December 12 — three exclusive referral patterns prepared

Vesper rose (17 pieces), Alpine pass (15), and Ruby tulip (14) now have public raster previews and strict metadata, with 300 mm screening dimensions and explicit physical-testing-unverified labels. Full geometry, six numbered A4/Letter PDFs, review evidence and private migration 0007 remain only in the ignored private handoff package. Digital/visual reviewer: Codex AI; no human craft reviewer, physical testing or legal approval is invented. No existing free pattern was gated.

Executed: 70 unit/integration tests, 15 browser journeys (including no-JavaScript previews and mobile/desktop accessibility), 78-page production build/link checks, six PDF number/calibration/disclaimer checks, all three geometry checks (no errors/warnings), exact-topology comparison against free designs, local D1 migrations 0001–0007, SQLite whole-batch rollback on a conflicting last definition, and actual Vesper rose local workerd credit/redemption/protected-download/recovery flow. Initial local browser/D1 attempts hit sandbox networking limits; authorized local-network reruns passed. A Playwright JSON-import incompatibility was fixed in the new test. Hosted execution remains unverified.

Deployment is **Muse-owned Direct Upload** to project `stainora`, not Git-connected. Do not trigger deploy-free.yml, alter DNS/www rules, or drop Muse's local GA4/Search Console/acquireLicensePage wiring. See [REFERRAL_LAUNCH_HANDOFF.md](REFERRAL_LAUNCH_HANDOFF.md) for the exact rollout, private transfer and rollback instructions. The terms page is still a draft and monitored support contact still requires genuine owner confirmation/publication before activation. No remote D1, production variables, payments, ads or domain settings were changed. The 330/110 expansion is not complete.

## December 11 — merged release; production upload blocked

The owner explicitly authorized publishing the current staged release. PR #1 merged into `main` as `393290dd828167ea53dcf9dcb3a6df24fdff1601`. Main Quality gates run [48741460086](https://github.com/Boosad96/Glass-pattern-/actions/runs/48741460086) passed. Earlier statements below that this branch is unmerged are historical.

The authorized [deployment attempt 48741586608](https://github.com/Boosad96/Glass-pattern-/actions/runs/48741586608) failed before build/upload: `Missing PUBLIC_SITE_URL`. GitHub configuration-list access returned HTTP 403, so other required deployment variables/secrets could not be verified. No Cloudflare credentials are available in this workspace. No production database, DNS, dashboard settings, or existing deployment were modified. HTTPS homepage remains 200; `/patterns/harbor-lantern/`, `/patterns/quiet-sail/`, and `/collections/` still returned 404 after the attempt. This release is merged but **not verified deployed**.

To publish using the existing Cloudflare Pages project, open **Workers & Pages → existing Stainora project → Deployments**. If Git-connected, verify production branch `main` and retry/create the deployment for the merged commit. Preserve the existing custom domains, variables and secrets; use the existing build settings (`npm ci && npm run build`, output `dist`). Do not create a replacement project or change DNS. If using the repository's manual workflow instead, configure GitHub **Settings → Environments → production** with variables `PUBLIC_SITE_URL=https://stainora.com`, `PUBLIC_INDEXING_ENABLED=true`, the existing `CLOUDFLARE_PROJECT_NAME`, and the verified `PUBLIC_CONTACT_EMAIL`; securely add secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, then run **Actions → Deploy free Cloudflare site → Run workflow → main**. Never paste tokens into chat or commit them. A deployment account administrator must supply this access/configuration.

Keep payments, advertisements, growth-event opt-in and referral activation disabled. No D1 migration is needed for the current FREE_ONLY static release. After upload verify the new coastal pages, HTTPS canonical, robots/sitemap and the existing www-to-apex redirect. Catalog expansion remains unfinished: 30 free files represent 20 independent composition families across eight qualifying collections.

## December 11 coastal/release continuation

Apply migrations 0001–0006 to a backed-up separate staging D1 before the latest API. Migration 0006 only annotates existing expiring rate-counter rows. A fresh local D1 rehearsal including a synthetic private import passed; no remote migration was applied. Public preview workflow: obtain genuine approval, run prepare-referral-import, inspect .private-imports/public/*.json and *.png, add only approved metadata to src/data/referral-previews.json and PNG to public/referral-previews/, build/review static preview, then apply the PRIVATE SQL as the next numbered D1 migration. Never commit SQL or full definitions. The invalid hostname-source _redirects rule was removed; live www 301 was independently observed and no dashboard settings changed.

## Optional event opt-in — disabled by default

`PUBLIC_GROWTH_EVENTS_ENABLED` stays unset/false. Enable only after the existing owner GA function and real consent adapter have been verified; the adapter must set `window.stainoraAnalyticsConsent` to true only with valid consent and false on withdrawal. This code loads no GA/CMP script and changes no measurement ID. Do not interpret a stub-provider test as verification of the live owner installation. See GROWTH_METRICS.md.

## December 10 continuation update

Apply additive migration 0005 in isolated staging before deploying the latest referral API. Configure optional REFERRALS_PER_CREDIT (1–10), REFERRAL_DAILY_INVITES (1–50), REFERRAL_DAILY_QUALIFICATIONS (1–100); defaults 1/5/10. These apply only to newly created identities; existing saved policy and credit history remain unchanged. Local D1 migration passed. Do not change production flags or merge unfinished release work.

## December 10 referral update (supersedes earlier counts)

Referral staging only: preserve existing production dashboard variables and domain configuration. Back up D1, create a separate test database, apply migrations 0001–0004 with Wrangler migrations runner, bind DB to that preview, set ACCESS_MODE/PUBLIC_ACCESS_MODE=FREE_REFERRAL, REFERRALS_ENABLED=true, exact preview SITE_URL and a new secret REFERRAL_SIGNING_SECRET. Keep PUBLIC_INDEXING_ENABLED=false, payment settings disabled and advertisements off. Test with synthetic private fixtures only. Do not apply fixture imports to production. Production remains FREE_ONLY until release conditions are met. Roll back flags, not earned data. Private generated SQL must run as a transaction-wrapped D1 migration, not raw execute. Existing _redirects absolute-host www rule is rejected by Wrangler; it is not proof of a working redirect. Use the previously documented Cloudflare zone Single Redirect and verify live HTTPS/301 independently; no DNS/zone changes were made here.

# Deployment and free-tier operation
## Free static release
1. Create an owner-controlled GitHub repository and push this source. Connect it in Cloudflare Pages; choose no framework preset if necessary, build `npm ci && npm run build`, output `dist`, Node 24+.
2. Set `PUBLIC_SITE_URL=https://stainora.com` and server `SITE_URL=https://stainora.com`. The assigned pages.dev address is a hosting endpoint, not the canonical brand domain. This changes canonicals, schema, sharing and sitemap URLs at build time. Set `PUBLIC_CONTACT_EMAIL` to a verified public support mailbox and review public legal pages.
3. Leave `PUBLIC_INDEXING_ENABLED=false` for previews. Set it to `true` only for the reviewed production branch. Leave all payment/ad/analytics flags disabled for the free launch.
4. Deploy after `npm run verify`, browser and link checks pass. Inspect real production HTML, status codes and `_headers`. The `_routes.json` invokes functions only for `/api/*`; ordinary page views and editing do not access D1.
5. Configure Pages preview deployments to remain noindex. Check both the HTML robot directive and any Cloudflare `X-Robots-Tag`. Staging sitemap is intentionally empty. Never block CSS/JS/images to implement noindex.

## Cloudflare Functions
`functions/api/[[path]].ts` routes payment APIs. Missing credentials or `PAYMENTS_MODE=disabled` returns 503 and does not affect the free product. The static Astro preview does not run Pages Functions; use Wrangler for API integration.
```sh
npx wrangler pages functions build functions --outdir /tmp/glasspattern-functions
npx wrangler pages dev dist --port 3000
```
To test D1, create the free database, uncomment and fill `[[d1_databases]]` in wrangler.toml, and run `npx wrangler d1 migrations apply glasspattern-orders --local`. Apply remotely only to the intended owner database. Keep actual provider keys in Cloudflare secrets or ignored `.dev.vars`. See PAYMENT_SETUP.md. Production live mode requires the explicit release flags, live key and HTTPS origin described in PAYMENT_SETUP.md.

## Verified documentation (December 8, 2026)
Official Markdown snapshots are in `references/`. Relevant free limits:
- Workers: 100,000 requests/day; 10 ms CPU per request.
- D1: 5 million rows read/day, 100,000 rows written/day, 5 GB total storage; 10 databases, 500 MB per database; 7-day Time Travel recovery on Free.
- Pages: 500 builds/month on Free, and 20,000 files per site. Static assets do not consume database reads.
These are limits, not capacity guarantees. Recheck official docs before launch: https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/d1/platform/pricing/ ; https://developers.cloudflare.com/d1/platform/limits/ ; https://developers.cloudflare.com/pages/platform/limits/ . Do not opt into paid services automatically.

## Quotas, recovery and backups
Monitor D1 storage, rows read/written, Worker CPU/errors and Pages build counts in the Cloudflare dashboard. Pause checkout before projected exhaustion. Failed provider or DB work returns a recoverable error; payment webhook retries and the authorized reconciliation endpoint can settle pending orders. A provider order created just before a failed DB update needs operator matching by receipt; do not create a replacement paid charge automatically. Export D1 backups before migrations and retain encrypted exports under an owner-defined policy. Use Time Travel within its retention window; rehearse recovery in a separate test database. Never publish backups.

## Custom domain migration
Add the domain through Cloudflare Pages, follow the DNS instructions and verify HTTPS. Change PUBLIC_SITE_URL and SITE_URL together, rebuild and test callbacks. Add 301 redirects from the old public host to the equivalent new path using Cloudflare redirect rules; avoid a self-redirect on the new host. Update Search Console/Bing properties, sitemap submission, social links and webhook endpoint. Preserve slugs or map old paths individually. Do not redirect every missing page to the homepage.

## Rollback
Use the Pages dashboard to restore the last known good deployment. Keep database migrations backward compatible; a static rollback does not roll back D1 automatically. Disable payments first if schema compatibility is uncertain. Do not revert payment history to make the UI look successful.

## Browser-only owner handoff and audit update

Follow [MUSE_DEPLOYMENT_A_TO_Z.md](MUSE_DEPLOYMENT_A_TO_Z.md) for the exact GitHub repository, dashboard fields, production/preview indexing separation and the optional manual Actions workflow. Cloudflare credentials are absent here: the public production deployment and its real host remain unverified. No payment credentials or D1 database is required for the free site. The selected custom domain is stainora.com; DNS and HTTPS remain unverified.

On December 8, 2026 the official Pages, Workers and D1 limits pages were fetched again: Pages Free 500 builds/month, 20,000 files, 25 MiB per asset; Workers Free 100,000 requests/day and 10 ms CPU; D1 Free 10 databases, 500 MB each, 5 GB account storage and 7-day Time Travel. Do not upgrade automatically. Static public requests bypass Functions through `_routes.json`; browser exports use no server generation. Free-tier saturation can still reject requests. The commerce workload has not been benchmarked on live Cloudflare CPU and is disabled.

## Stainora production domain
Follow [NORTHWEST_DNS_SETUP.md](NORTHWEST_DNS_SETUP.md) for registrar delegation, exact DNS record types, apex/www Pages bindings, a path/query-preserving 301 rule, TLS, rollback considerations and live verification. Keep the selected canonical origin fixed while testing pages.dev. The brand is Stainora; tagline: Design. Color. Create. Nameservers and the Pages target must come from the owner dashboard.
