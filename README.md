# Stainora
An original, static-first stained glass library and browser color studio for Abhishek Debsharma. Built from the supplied master prompt and warm ivory/teal visual references.

## Run locally
Node 24+ and npm 11+ are used in this workspace.
```sh
npm ci
npm run build
npm run dev
```
Open localhost:3000 on your own machine. In Codex Cloud, use its authenticated port-3000 preview. `npm run preview` serves the built output. Astro 7 preview runs a managed background process; `npx astro preview stop` stops it. Set `ASTRO_TELEMETRY_DISABLED=1` for direct Astro commands in restricted environments.

## What works
- 27 original, digitally validated free designs; categories, search, favorites, detail pages and eight original guides.
- Individual piece colors, four palettes, deterministic color suggestions, undo/redo/reset, zoom/pan/fit, numbered/monochrome previews, rotation/mirroring and physical units.
- Browser-local saves, strict project import/export, palette links and downloads: tiled actual-size A4/Letter/A3 PDFs, SVG and 2000px PNG.
- Static metadata, image previews, canonical routes, image sitemap, public metadata JSON, staged indexing and search/training crawler separation.
- Disabled-by-default Razorpay integration, guest checkout with automatic download/recovery, operator sandbox, D1 migrations, server-side price/signature/capture checks, idempotent entitlement, refund revocation and expiring downloads.

## Verify
```sh
npm run check
npm test
npm run validate
npm run build
node --import tsx scripts/check-site.ts
npm run test:e2e
```
Browser checks use installed Chromium at `/usr/bin/chromium`, overridable with `CHROMIUM_PATH`. CI installs Playwright Chromium. Unit/integration checks use in-memory SQLite plus controlled provider responses, not live transactions.

## Start here
- [Release status](RELEASE_REPORT.md), [test evidence](TEST_REPORT.md), [progress](PROGRESS.md)
- [Owner guide](OWNER_GUIDE.md), [deployment](DEPLOYMENT.md), [payment setup](PAYMENT_SETUP.md)
- [Architecture](ARCHITECTURE.md), [security](SECURITY.md), [pattern validation](PATTERN_VALIDATION.md)
- [SEO strategy](SEO_STRATEGY.md), [keyword map](KEYWORD_MAP.md), [AI search](AI_SEARCH_READINESS.md)

## Release boundaries
Source is published at https://github.com/Boosad96/Glass-pattern-. The selected production origin is https://stainora.com; Cloudflare deployment, DNS and HTTPS are not yet verified. Staging is `noindex` by default. No real payment, merchant approval, tax setup, advertising approval, search indexing, physical glass test or revenue is claimed. All current patterns are free digital candidates. Production paid products require private reviewed definitions, operational support and a separate live-mode release review.

## Stainora production identity
**Design. Color. Create.** The exact home SEO title is “Stainora – Free Stained Glass Patterns & Pattern Maker”. See [NORTHWEST_DNS_SETUP.md](NORTHWEST_DNS_SETUP.md) for the custom-domain launch. Original project IDs, saved-project format and browser storage keys are preserved for compatibility. The historical master prompt remains unchanged; the owner’s December 10 Stainora naming/domain instruction supersedes its temporary branding.
