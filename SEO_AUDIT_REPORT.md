# Stainora live audit — December 12, 2026

## Verified findings and fixes

| Finding | Source fix | Production follow-up |
| --- | --- | --- |
| Live referral terms request recovery codes by email | Contact and draft terms explicitly prohibit sharing codes | Muse must patch its published terms; authenticated deletion is not implemented |
| Privacy says analytics is disabled while GA4 is present | Factual production disclosure; removed unsupported blanket consent statement | Owner must verify consent, retention and legal disclosures |
| Old brand and stale catalog counts | Stainora branding, generated counts and accurate free/exclusive wording | Selective Muse upload |
| Guide dates and breadcrumbs differ from visible content | Explicit guide dates and category breadcrumb consistency | Selective Muse upload |
| Exclusive previews lack direct links from an indexable hub | Three raster preview cards on pricing and public PNG sitemap entries | Selective Muse upload |

No free pattern was gated. No private definition, SQL, credential or recovery code was published. Payments and ads remain disabled. Catalog expansion to 330 originals/110 collections remains unfinished: 30 free files represent 20 independent composition families, eight qualifying collections, plus three exclusive previews; physical testing is unverified.

## Evidence and limits

109 fetched URLs; all 52 sitemap URLs returned 200 with expected canonicals and observable indexability. No duplicate indexable titles/descriptions or sitemap orphan found. The one crawler 404 is Cloudflare's email-protection endpoint; rendered mail links work, although no-JavaScript contact readability is limited. Editor rendering/noindex is intentional. Search-bot simulations succeeded, but verified bot traffic, actual indexing, GSC/GA records, backlinks and keyword demand were unavailable. Training-crawler policy was preserved.

16 live routes inspected at mobile width, homepage also desktop: no observed overflow, loaded-image failure or page JavaScript error. HTTPS requests worked through the system trust environment, while Chromium required a certificate-error bypass. The owner-reported www certificate status remains unresolved by this audit.

Local validation: 70 unit/integration tests, 17 browser tests, both production builds and 78-page/3,711-reference checks pass. Live Lighthouse mobile diagnostic 89/100/92/100 (performance/accessibility/best practices/SEO), LCP 1,732 ms, CLS 0, TBT 404 ms; analytics requests were blocked locally. This single lab sample does not establish field CWV or ranking potential. Field-data request returned 429.

The delivered report package contains an HTML presentation, readable HTML/Markdown report, XLSX, check registry, evidence, screenshots and fix prompt. The skill supplied 457 checks plus one Stainora security check; 102 were evaluated, with other statuses reported explicitly. Scores are limited outside-in triage indicators, not certification.

Method: [Jake Ward SEO audit skill](https://github.com/jakezward/seo-audit-skill/tree/3e237f2f0303a9a45b6d17c0982b524eb9768056/skills/seo-audit). Deployment instructions: [Muse handoff](MUSE_SEO_HANDOFF.md). GitHub is not connected to production; do not dispatch deploy-free.yml or overwrite Muse's GA4, Search Console, published terms or access settings.
