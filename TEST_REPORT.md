# Test report — December 8, 2026

| Check | Observed result |
|---|---|
| Astro/TypeScript + Cloudflare server type check | Zero errors or warnings |
| Vitest geometry, units, projects, PDFs, commerce | 31 passed |
| Original catalog geometry | 27 passed; fabrication cautions retained |
| Playwright browser journeys | 7 passed |
| Additional axe page/theme sweep | 9 cases, zero violations |
| Static HTML links and structured JSON | 67 pages, 3,017 references, zero errors |
| Dependency audit, full and runtime | Zero reported vulnerabilities |
| Cloudflare Pages Functions compilation | Passed |
| Local workerd runtime | Correct 503 disabled payments, private cache, CSP, actual 404, PDF worker under CSP, no provider script before authorization |
| Production-mode mobile Lighthouse | Performance 95, Accessibility 100, Best Practices 100, SEO 100 |

Lighthouse used local Chromium, simulated mobile, an indexable production-mode build and a local HTTP server. LCP 1.1 seconds; CLS 0.001; total blocking time 270ms. One measured production run, not field data or a guarantee. Staging deliberately has noindex and therefore a lower SEO score. INP and real-user CWV are unmeasured.

Browser tests cover discovery/favorites, details/sharing, 360px editor, piece colors, undo/redo, palettes, numbering, resize/rotation/mirror, local restore, valid/malicious imports, real PDF/SVG/PNG downloads, private definition import, no-JavaScript content, canonical/schema checks and 404. Screenshots at 360/768/1440px are in artifacts. PDF files were parsed for page dimensions, physical coordinate conversion and calibration geometry, then rasterized for inspection; no physical printer or glass fabrication test was performed.

Commerce tests execute real SQLite schema/statements with a D1-style adapter and controlled provider responses. They cover pricing tampering, capture/signature mismatch, duplicate webhook fulfillment, missing/expired credentials, refunds and late captures, provider reconciliation, quota failure recovery, request size/rate bounds and migration reapplication. They are not real Razorpay sandbox transactions. Actual merchant keys and remote webhook evidence are external blockers.

Evidence: artifacts/browser-results.json, geometry-validation.json, site-validation.json, accessibility-sweep.json, edge-validation.json, npm-audit-all.json, lighthouse-production-mobile.json and actual-size-*.pdf. Reproduce using README.md commands. The final geometry hardening added a passing self-touching-boundary regression after the browser sweep; the affected catalog still passes all validation.

Continuation verification: new public guest API tests cover unauthenticated order rejection, authenticated delivery and guarded live-mode activation. The guest checkout browser test uses controlled API/provider fixtures; it verifies the UI never initiates the purchased download before server verification and supports recovery-file import. This does not establish actual merchant/provider approval.
