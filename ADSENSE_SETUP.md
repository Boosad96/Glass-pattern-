# Advertising readiness
ADS_ENABLED is false (`site.ads=false`). No ad script, fake publisher ID, ads.txt entry or ad impression is emitted. The site works without ads.

Before enabling any ad integration: publish verified contact and reviewed privacy/legal information; review AdSense eligibility and the current site policies at https://support.google.com/adsense/answer/9724 ; obtain an actual approved publisher account; configure the real verification/ads.txt values; use a Google-certified CMP where required and regional consent behavior. Do not infer approval from content volume or a build check.

Reserve ad dimensions to prevent layout shift. Restrict placements to suitable substantial guide/category/detail pages. Do not put ads beside download controls, in the editor, checkout, private confirmations, or thin pages. Load scripts only after required configuration and consent. No automated clicks, bot traffic, engagement exchange, deceptive button styling or revenue promises.

A future consent-aware ad adapter is an external commercial-launch task; this release intentionally includes no live ad network implementation. Re-run mobile, accessibility and performance checks after that integration.

## Stainora production preparation — December 10, 2026
Brand: Stainora. Tagline: Design. Color. Create. Intended canonical origin: https://stainora.com. All generated canonical, OG, schema, sitemap and public discovery URLs use this configured origin. See [SEARCH_LAUNCH.md](SEARCH_LAUNCH.md) for exact Search Console/Bing verification fields, crawler checks and disabled-by-default advertising requirements. See [NORTHWEST_DNS_SETUP.md](NORTHWEST_DNS_SETUP.md) for owner DNS/HTTPS verification; no live connection or indexing is claimed.
