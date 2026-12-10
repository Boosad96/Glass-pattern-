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
