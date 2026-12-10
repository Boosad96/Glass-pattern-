# Stainora architecture
Astro static HTML with one React editor island; strict TypeScript. Original public polygon definitions are free. Polygon boolean operations validate partitions at build/test time. SVG previews are generated from the same geometry as exports. PDF and PNG generation run locally; no export upload or per-view database access. Browser preferences and projects stay local.

Cloudflare Pages serves static output; Pages Functions expose explicitly enabled Razorpay test checkout, verification, webhook reconciliation and bearer-token download. D1 keeps private products, orders and entitlements. Production mode is disabled by default and requires explicit release gates after merchant, legal, tax and reviewed product prerequisites are satisfied. No premium geometry is shipped.

## Phases and acceptance
1. Static foundation: responsive home, navigation, crawlable library, detail pages, guides, central metadata.
2. Product: 27 original digital candidates, boolean geometry validation, editor, import/export, real physical-size PDFs.
3. Commerce: disabled-by-default test integration, schema, authenticated verified delivery, refund/replay protection.
4. Discovery: canonical pages, sitemap/images, search/training separation, honest educational copy.
5. Verification: unit, browser, no-JS SEO, mobile and accessibility checks; actual artifacts.
6. Release: committed source, reproducible scripts, owner setup and external blockers recorded.

## Risks
Digital validity is not craft readiness. Small tips and curved concavities require expert review. Browser storage is not a backup. PDF printer settings can override scale. Merchant approval, international settlement, private product QA, certified consent management and legal review are external dependencies. Staging defaults to noindex. Public origin must be configured before indexing. Free-tier limits are finite; no paid mode auto-enables.

## Final brand configuration
Stainora uses https://stainora.com as its intended canonical origin. Shared vector logo paths live in src/lib/brand.ts; the header/footer and generated favicon/social assets use the same source. Host redirects use a Pages static fallback plus the owner-applied Cloudflare zone rule documented in NORTHWEST_DNS_SETUP.md. Existing project IDs, localStorage keys and recovery formats are preserved. No application rebuild or payment-schema change was required.
