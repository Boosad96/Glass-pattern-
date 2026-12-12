## December 12 — four-phase code release

See [FOUR_PHASE_RELEASE_REPORT.md](FOUR_PHASE_RELEASE_REPORT.md) for phase-by-phase files, tests, sitemap counts and owner gates. Built optional hidden-until-configured newsletter capture, 24 free compositions, six 800–1,200-word guides and authenticated referral-data deletion. Catalog: 54 free files / 44 independent compositions / 14 qualifying collections, plus three unchanged exclusive previews; physical testing unverified. All 24 new geometries pass without warnings; 48 A4/Letter PDFs tested. Combined `npm run verify` passes with 88 unit/integration tests; both builds pass (112 HTML pages, 5,824 references). Indexable sitemap has 88 URLs (+36). Browser results are in artifacts/browser-results.json.

Deployment is Muse-only Direct Upload. No production, DNS, D1, access flags, analytics/Search Console, payments or advertising changes. Muse must apply generic schema 0008 before matching Functions; private 0007 stays outside Git. Other guests' credits/progress and closed invitations survive deletion. Provider choice/real double-opt-in/unsubscribe and owner/legal review of newsletter/deletion copy remain external gates. See NEWSLETTER_SETUP.md and REFERRAL_DELETION_HANDOFF.md. Do not overwrite Muse's published terms or working analytics wiring.

## December 12, 2026 — independent live SEO and trust audit

This checkpoint supersedes older deployment observations below. Muse has published the coastal pages and exclusive previews. Production is Muse-owned Direct Upload; GitHub changes do not deploy. DNS, www rules, analytics configuration, D1, referral flags, payments and advertisements were not changed.

Audited 109 URLs, including all 52 sitemap URLs (200, observable indexability and self-canonicals). Compared raw and rendered content on 16 routes and checked mobile/desktop layouts. Search-agent probes returned matching public content; these are user-agent simulations, not verified crawler logs or proof of indexing. No ranking, traffic, keyword-volume or AI-citation claim is made.

Fixed source branding/catalog facts, misleading analytics disclosure, exclusive preview discovery, guide date consistency, pattern breadcrumbs and public preview image sitemap entries. Preserved the production license-acquisition URL. Added regression tests; no private geometry or SQL is included. The live terms request a recovery code by email: Muse must remove that instruction using MUSE_SEO_HANDOFF.md, preserving its published terms instead of replacing them with the repo draft. Authenticated deletion and actual consent/legal review remain outstanding.

Validation: 70 unit/integration tests and 17 browser tests passed; default and indexable production builds passed, each with 78 HTML pages and 3,711 checked references, zero errors. All eight guide visible/schema/sitemap dates match. Audit report HTML passed desktop/mobile rendering checks. Live mobile Lighthouse diagnostic: performance 89, accessibility 100, best practices 92, SEO 100; LCP 1,732 ms, CLS 0, TBT 404 ms. Analytics was blocked locally and Chrome certificate errors bypassed for inspection, so this is not a full-runtime or real-user measurement. Field-data API returned 429; no field CWV result is claimed.

Audit methodology: Jake Ward's SEO audit skill at commit 3e237f2f0303a9a45b6d17c0982b524eb9768056, with intentional noindex and Cloudflare email protection false positives excluded. 102 checks evaluated; remaining checks explicitly partial, blocked, untested or not applicable in the report registry. Full reports and screenshots are delivered separately; see SEO_AUDIT_REPORT.md and MUSE_SEO_HANDOFF.md. Source changes await Muse's selective deployment with live GA4/Search Console wiring preserved.

Legacy variation detail pages also remain accessible with self-canonicals, but are noindex and excluded from the sitemap. Representative compositions remain indexable; existing free downloads and URLs are preserved.

## December 11 coastal/release continuation

Collection indexing now requires three independent composition families, not merely three parameter variants. Existing category URLs remain accessible. Counts in library metadata/llms.txt are derived from data. Pattern sitemap lastmod uses each actual modified date; collection dates reflect their members. Static premium preview routes accept only strict public metadata and raster artwork and add no paid Offer markup. Live read-only evidence is in artifacts/live-readonly-check.json; no search ranking or indexing claim.

## December 10 continuation update

Catalog pagination and filters operate locally with no new parameter URLs or duplicate landing pages. Every pattern link is present in server-rendered HTML when JavaScript is unavailable. Canonicals, sitemap, crawler policy and owner search/analytics settings remain unchanged.

## December 10 referral update (supersedes earlier counts)

Added static /collections/ with ten substantive existing groups; no empty draft-theme pages. Referral, invitation and terms dashboards are noindex and excluded from sitemap. Fragment tokens are removed from recipient URL; never submit personalized URLs. Preserve owner Search Console/GA settings. Official Google Indexing API documentation rechecked December 10, 2026: supported JobPosting or BroadcastEvent pages only, not this catalog. Use normal sitemap and representative URL Inspection. No query-volume data was available; 110 draft intents remain unvalidated.

# Search strategy and launch
The site provides useful server-delivered pages for original stained glass patterns, a pattern color planner and practical printing guidance. The strategy is a usable free product plus original explanatory content, not traffic promises.

## Implementation
Descriptive page titles/H1s, original descriptions and previews, category navigation, related patterns, breadcrumbs, self-canonicals, consistent trailing slashes, image sitemap, robots.txt, OG metadata, WebSite/Organization, ImageObject, Article, WebApplication and BreadcrumbList schemas where applicable. No Product/Offer markup for unavailable premium products, no reviews or invented ratings. Public metadata catalog contains only free entries. Editor variants and operator sandbox are noindex and excluded from sitemap. Staging noindex remains readable to crawlers so they can see the directive; sitemap is empty until indexing is enabled.

## Publish deliberately
1. Configure the actual origin and public support/legal information. Inspect rendered HTML without JavaScript and test missing URLs return 404.
2. Verify ownership in Google Search Console and Bing Webmaster Tools (DNS verification preferred; optional metadata fields are central config). Submit the final canonical sitemap once.
3. Inspect representative home/category/detail/guide URLs and images. Monitor indexing/exclusions rather than assuming submission means inclusion.
4. Review genuine query impressions, clicks, CTR and referral sessions. No invented keyword volumes, rankings or conversion rates. Add content only where it answers a distinct useful question.
5. Create original Pinterest assets and share only with explicit owner approval on relevant accounts. No bulk unsolicited posting, traffic exchanges or artificial engagement.
6. Optional IndexNow should notify supported engines only after genuine changes; no Google Indexing API workaround. IndexNow is not configured here.

## Performance and monetization
Static pages carry no React runtime unless needed for an interactive island. Images have intrinsic dimensions; editor/PDF work loads separately. Premium and ads remain disabled. See TEST_REPORT.md for measured lab results; real-user Web Vitals require real traffic and consent-aware measurement, so are not claimed.

## Independent audit — December 10, 2026

All 67 generated HTML pages are checked for unique titles, server-rendered headings, descriptions, canonical metadata, robots policy and social images. All 3,017 internal references resolve. Sitemap entries must point to existing HTML with no conflicting noindex directive. Collections with fewer than three designs, or identical membership to the whole library, remain useful navigation but are noindex and excluded from the sitemap. Pattern detail pages remain the specific design destinations. This rule avoids publishing duplicate keyword targets; it is not a claim that Google requires a particular item count.

The default social card is now 1200×630. Original vector previews remain compact, intrinsic-sized and crawlable; PNG downloads and 2:3 share cards serve raster export needs. The editor can export customized 2000×3000 cards locally. Public geometry never contains premium definitions.

Keyword intent in KEYWORD_MAP.md is a product/editorial hypothesis grounded in the site's actual browsing, color-planning and printing tasks. It is **not independently validated search-demand data**. No verified volume, difficulty or ranking dataset is available. An attempted Delphi reference fetch returned HTTP 403, so it was not used as evidence. After launch, use actual Search Console queries and manual results review to distinguish pattern download, color planning and arbitrary pattern generation; the editor does not generate arbitrary drawings. Do not target “generator” with a misleading capability claim.

## Stainora production preparation — December 10, 2026
Brand: Stainora. Tagline: Design. Color. Create. Intended canonical origin: https://stainora.com. All generated canonical, OG, schema, sitemap and public discovery URLs use this configured origin. See [SEARCH_LAUNCH.md](SEARCH_LAUNCH.md) for exact Search Console/Bing verification fields, crawler checks and disabled-by-default advertising requirements. See [NORTHWEST_DNS_SETUP.md](NORTHWEST_DNS_SETUP.md) for owner DNS/HTTPS verification; no live connection or indexing is claimed.
