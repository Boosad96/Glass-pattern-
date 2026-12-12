# Muse SEO and trust fixes — December 12 audit

Production remains Muse-owned **Direct Upload** to the existing `stainora` project. GitHub does not deploy. Do not run deploy-free.yml, modify DNS/www rules, reconfigure D1, change access flags or replace the working GA4/Search Console wiring. No private definitions or import SQL belong in this change.

## First: remove the recovery-code request from the live terms

The audit fetched and rendered `/referral-terms/`. Its Data and privacy paragraph currently says:

> email [published support address] with your recovery code; deletion removes your session, credits and unlocked access, and cannot be undone.

A recovery code grants access to rewards. Replace this request in **Muse's current production terms file**, preserving the other reviewed text and published support address:

> To ask about referral data or request deletion, contact the studio without including your recovery code. Describe the issue and the affected pattern, if relevant. Support will never request a recovery code by email. An authenticated ownership-verification process is required before account-specific disclosure or deletion; an email alone does not authorize either action. Deleting earned-access records removes recovery ability.

There is no authenticated deletion workflow in this repository. Do not claim email deletion is ready or tell users to send the code as a workaround. Define and implement authenticated verification separately; do not perform irreversible deletion without the required authorization. The repository's contact and draft terms now explicitly prohibit emailing recovery codes. **Do not overwrite Muse's published terms with the repo's older draft.**

## Apply the narrow source changes

- Replace remaining visible `GLASSPATTERN STUDIO` with Stainora.
- About derives its facts from the catalog: 30 free files, 20 independent compositions, three exclusive previews. No claim of physical testing or human fabrication approval.
- Pricing links directly to the exclusive raster previews and explains one credit per eligible version; free-library wording no longer implies exclusive definitions are free.
- Guide article schema, visible `<time>` and sitemap use the same explicit content dates. The unchanged guides retain December 8, 2026; unrelated releases no longer advance them.
- Pattern BreadcrumbList includes the visible category level. `acquireLicensePage` is now also in the repository, using the existing production value `https://stainora.com/license/`; keep it once, not twice.
- Sitemap adds only public referral PNGs, never private SVGs/definitions. Optional llms.txt remains an unscored navigation aid.

## Privacy disclosure needs owner review before upload

Live HTML includes GA4 `G-LJP8S932VV`, while the live privacy page says optional tracking is disabled and needs no consent. The source now acknowledges the **observed production GA4 configuration** and removes that inaccurate blanket consent statement. This does not enable tracking or alter analytics code.

The factual correction is not legal approval. Confirm actual consent behavior by region, Google Analytics data settings/retention and deletion handling, then finalize the policy. Preserve the existing GA4 ID, verification tag and consent integration; do not switch to a raw main build. The audit browser blocked outgoing analytics requests locally to avoid generating traffic; this was not a production settings change.

## Acceptance after Muse deploys

1. `/about/`, `/privacy-policy/`, `/contact/`: no obsolete brand; accurate catalog facts; privacy reflects actual processing; support never requests a recovery code.
2. `/referral-terms/`: unsafe email instruction gone; existing legitimate terms/contact preserved; no unsupported deletion promise.
3. `/pricing/`: three clickable preview links in raw HTML, working at 390 px and desktop.
4. `/guides/print-actual-size/`: visible date, Article dateModified and sitemap lastmod all match; no artificial freshness bump.
5. `/patterns/golden-bloom/`: visible breadcrumb and schema have Home → Patterns → flowers → Golden bloom; image license acquisition URL preserved.
6. GA4 and Search Console wiring still present, referral/download behavior unchanged, no private geometry in page source, payments/ads still disabled.
7. Recheck canonical HTTPS and existing www redirect without changing rules. The owner-reported www certificate validation state requires dashboard confirmation; these audit probes do not resolve it.

## Findings that are not deployment failures

- The skill crawler reported `/cdn-cgi/l/email-protection` as 404. Rendering converted the protected contact links into working `mailto:` links. Do not redirect this Cloudflare endpoint or treat it as a broken product CTA. No-JavaScript visitors cannot read the obfuscated address; that is a tradeoff to review, not grounds to change Cloudflare configuration automatically.
- The studio is intentionally noindex and interactive. Its client-rendered controls are not an indexable product-page defect.
- Training-bot restrictions are retained. Search-bot user-agent probes were successful, but verified bot logs, actual Google/Bing indexing and search performance were unavailable.
- PageSpeed field-data access returned 429. Lab scores are diagnostic only and do not establish real-user Core Web Vitals or ranking performance.
