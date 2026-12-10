# Launch checklist

## 1. Ready and independently tested

- [x] Login-free pattern discovery and editor, responsive 360/768/1440 layouts, light/dark themes, keyboard-accessible controls and actual screenshots.
- [x] 27 original patterns pass polygon validation. All are identified as digitally validated, not physically tested.
- [x] Actual local PDF/SVG/PNG files, physical-unit conversions, print calibration, tiling, inside-piece numbering, concave clipping and customized Pinterest export.
- [x] Server-rendered public content, metadata, structured JSON, working internal links, sitemap/indexing separation and crawlable original images.
- [x] Payment signature/capture/price checks, idempotent fulfillment, recovery, refund revocation and protected downloads tested using a simulated provider and real SQLite.
- [x] Explicit premium approval for the current geometry version; no premium definitions or approval seeds shipped publicly.
- [x] Static free deployment configuration, disabled payments/ads/analytics, no required D1/custom domain/payment credential.
- [x] Browser deployment handoff and manual GitHub Actions workflow prepared.

## 2. Remaining engineering work

- No known failing free-product test at release; see TEST_REPORT.md for scope and limitations. Automated tests do not prove absence of all defects.
- After owner deployment, verify the actual HTTPS host, Cloudflare bot/WAF settings, canonical URLs, headers, public access without login and rollback. Local emulation cannot establish hosted behavior.
- Before commerce activation, complete actual provider sandbox transactions and webhook retries, benchmark live D1/Worker CPU quotas, rehearse backup/restore and independent security review. Existing mock-provider tests do not replace this.
- Before advertising, implement and test the selected certified CMP/consent-aware ad adapter and real publisher configuration. This is unfinished commercial engineering, not merely a missing ID.
- Optional future work: stricter hash-based CSP, complete narrow-neck/structural analysis, arbitrary aspect ratios and email recovery delivery. Current limits are disclosed; no fabrication or email-delivery promise is made.

## 3. External requirements that only the owner can complete

- Cloudflare Free account/project authorization, assigned nameservers/Pages target, and verified stainora.com DNS/HTTPS with the www 301. No paid service is required for free launch.
- Real monitored contact mailbox; factual owner/business identity; legal, licensing, tax and refund review appropriate to the markets served.
- Physical pattern testing by a competent maker before making physical-testing claims; documented commercial product signoff before any sale.
- Razorpay merchant/KYC/digital-product/international approval, supported currencies, settlement details and secure test/live credentials if selling later.
- AdSense publisher approval and regional consent decisions if advertising later. Advertising stays disabled.
- Search Console/Bing ownership verification and genuine query data for demand validation. Rankings, indexing, citations, traffic and revenue are not guaranteed.

Stainora rebrand: completed in source with original logo/favicon, exact SEO title and intended https://stainora.com canonical origin. Domain connection is still unverified. Follow NORTHWEST_DNS_SETUP.md and SEARCH_LAUNCH.md.
