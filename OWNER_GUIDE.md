## December 12 — four-phase code release

See [FOUR_PHASE_RELEASE_REPORT.md](FOUR_PHASE_RELEASE_REPORT.md) for phase-by-phase files, tests, sitemap counts and owner gates. Built optional hidden-until-configured newsletter capture, 24 free compositions, six 800–1,200-word guides and authenticated referral-data deletion. Catalog: 54 free files / 44 independent compositions / 14 qualifying collections, plus three unchanged exclusive previews; physical testing unverified. All 24 new geometries pass without warnings; 48 A4/Letter PDFs tested. Combined `npm run verify` passes with 88 unit/integration tests; both builds pass (112 HTML pages, 5,824 references). Indexable sitemap has 88 URLs (+36). Browser results are in artifacts/browser-results.json.

Deployment is Muse-only Direct Upload. No production, DNS, D1, access flags, analytics/Search Console, payments or advertising changes. Muse must apply generic schema 0008 before matching Functions; private 0007 stays outside Git. Other guests' credits/progress and closed invitations survive deletion. Provider choice/real double-opt-in/unsubscribe and owner/legal review of newsletter/deletion copy remain external gates. See NEWSLETTER_SETUP.md and REFERRAL_DELETION_HANDOFF.md. Do not overwrite Muse's published terms or working analytics wiring.

## December 12 audit update

See [SEO audit](SEO_AUDIT_REPORT.md) and [Muse handoff](MUSE_SEO_HANDOFF.md) for verified results and current production constraints. Live terms must stop requesting recovery codes; the repository draft must not replace Muse's published terms. No production configuration or private pattern data was changed. Physical testing remains unverified.

## December 12 — three exclusive referral patterns prepared

Vesper rose (17 pieces), Alpine pass (15), and Ruby tulip (14) now have public raster previews and strict metadata, with 300 mm screening dimensions and explicit physical-testing-unverified labels. Full geometry, six numbered A4/Letter PDFs, review evidence and private migration 0007 remain only in the ignored private handoff package. Digital/visual reviewer: Codex AI; no human craft reviewer, physical testing or legal approval is invented. No existing free pattern was gated.

Executed: 70 unit/integration tests, 15 browser journeys (including no-JavaScript previews and mobile/desktop accessibility), 78-page production build/link checks, six PDF number/calibration/disclaimer checks, all three geometry checks (no errors/warnings), exact-topology comparison against free designs, local D1 migrations 0001–0007, SQLite whole-batch rollback on a conflicting last definition, and actual Vesper rose local workerd credit/redemption/protected-download/recovery flow. Initial local browser/D1 attempts hit sandbox networking limits; authorized local-network reruns passed. A Playwright JSON-import incompatibility was fixed in the new test. Hosted execution remains unverified.

Deployment is **Muse-owned Direct Upload** to project `stainora`, not Git-connected. Do not trigger deploy-free.yml, alter DNS/www rules, or drop Muse's local GA4/Search Console/acquireLicensePage wiring. See [REFERRAL_LAUNCH_HANDOFF.md](REFERRAL_LAUNCH_HANDOFF.md) for the exact rollout, private transfer and rollback instructions. The terms page is still a draft and monitored support contact still requires genuine owner confirmation/publication before activation. No remote D1, production variables, payments, ads or domain settings were changed. The 330/110 expansion is not complete.

## December 11 coastal/release continuation

The new coastal patterns and all other changes are on the working branch, not automatically live. Real private preview metadata/PNG and per-version distribution approval are still required before activating referral products. Review prepared public metadata for sensitive text as well as geometry. Keep private SQL/definitions outside GitHub. The existing live domain was reachable during read-only checks; this does not mean these changes are deployed.

## Optional event opt-in — disabled by default

`PUBLIC_GROWTH_EVENTS_ENABLED` stays unset/false. Enable only after the existing owner GA function and real consent adapter have been verified; the adapter must set `window.stainoraAnalyticsConsent` to true only with valid consent and false on withdrawal. This code loads no GA/CMP script and changes no measurement ID. Do not interpret a stub-provider test as verification of the live owner installation. See GROWTH_METRICS.md.

## December 10 continuation update

Referral settings are now configurable for new guests only. Existing guests keep their saved threshold, daily limits and partial progress. See REFERRAL_SYSTEM.md; never change terms retroactively. Difficulty/piece-count filters and sorting/pagination are available for the free catalog. Merge authorization was received subject to completion; no merge or production activation is claimed.

## December 10 referral update (supersedes earlier counts)

The staged referral feature is not active on your live site. Existing domain, analytics and search settings were not changed. Test with a separate Cloudflare preview/D1 database first. Keep PUBLIC_ACCESS_MODE and ACCESS_MODE at FREE_ONLY for ordinary free launch, REFERRALS_ENABLED=false, payments/ads disabled. Referrals require reviewed private releases, support/legal review and the remaining engineering listed in LAUNCH_CHECKLIST.md. Never put private patterns, recovery files or secrets into public GitHub/Muse uploads.

# Owner guide
## Daily use
Open the site, choose a pattern, then Make this pattern yours. In the studio, tap a piece and use the color picker or a palette. The Size tab contains physical size, rotate/mirror and project import/export. Download contains paper size, overlap, piece numbering and monochrome templates. Save project stores one draft per pattern on that device; Export project creates a portable JSON backup.

## Branding and contact
Edit `src/config/site.ts` through your editor or GitHub's file editor. The logo component is `src/components/Logo.astro`; favicon generation is in `scripts/assets.ts`. Configure PUBLIC_SITE_URL and PUBLIC_CONTACT_EMAIL in the Pages dashboard. The selected domain is https://stainora.com. Support mailbox, social profiles, analytics and publisher IDs still require real owner values. The shared logo source is src/lib/brand.ts; it generates the header mark, favicon and social-card mark.

## Add a pattern safely
1. Add a unique original definition and useful description in `src/data/patterns.ts`. Use the types in `src/lib/types.ts`. Describe shape, color rhythm and construction constraints honestly.
2. Run validation. Fix every error. Read acute-angle and narrow-span warnings; do not delete warnings to improve appearance.
3. Inspect PDF and SVG at full physical size, try the editor on a small phone, and review the outline with an experienced maker.
4. Record provenance, license, version and actual dates. The generated reports explicitly record `physicallyTested=false`; do not change that claim without real documented evidence and an accompanying data-model/content review. A successful build is not physical testing.
5. Generate assets with `npm run build`, inspect them and commit the change. Deploy only after CI passes.

## Guides and categories
Edit `src/data/guides.ts` for useful original guidance. Do not add thin category pages just for search terms. New categories should contain appropriate original designs and their own clear introduction. Follow CONTENT_GUIDELINES.md and KEYWORD_MAP.md.

## Pricing, ads and payment activation
Proposed premium prices live centrally in cents. They are displayed as planned, not active offers. Every existing free feature remains free. Follow PAYMENT_SETUP.md and ADSENSE_SETUP.md before changing commercial behavior. Do not paste payment secrets into source files or chats.

## Orders and recovery
The operator sandbox uses `/sandbox-checkout/`. Configured guest checkout uses `/checkout/` without an account or operator token; enable and test it according to PAYMENT_SETUP.md. Save its generated recovery file before proceeding. It contains a bearer credential and must stay private. Reconcile retrieves the actual provider state; a browser success event alone never creates entitlement. There is no automatic email delivery in this release.

## Periodic maintenance
Review quota dashboards, security dependency alerts and contact/legal accuracy. Export backups before database changes. Check representative URLs in Search Console/Bing after genuine publishing changes. Use the Pages deployment history for rollbacks. Record outcomes, not assumed rankings or revenue. See MUSE_AUTOMATION.md for proposed content workflows.

## Free launch and sharing update
Start with [MUSE_DEPLOYMENT_A_TO_Z.md](MUSE_DEPLOYMENT_A_TO_Z.md) and [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md). Use the editor Download tab → Pinterest image to save a branded 2000×3000 preview in your selected colors. Posting is manual and optional. PDF downloads now carry construction cautions as well as calibration and color reference pages. Premium definitions must never be added to the public patterns array; the build rejects them. Read migration 0002 and PAYMENT_SETUP.md before any commercial activation.
