## December 11 coastal/release continuation

Migration 0006 stores a fixed scope and numeric allowance alongside existing api_limits updates; it adds no extra request writes. Only aggregate counts should be exported. Rate counters expire after roughly two minutes and are cleaned during later requests; this is short-lived monitoring, not daily historical rejection totals. Static premium previews and all public pattern pages avoid D1/Workers. Hosted D1 CPU/row-use and backups still require the owner staging account.

## December 10 continuation update

Migration 0005 adds indexes for qualification time and expired rate windows. Status/catalog polling is limited to 60 authenticated requests per IP-minute; these reads include rate-limit writes. Hosted row/CPU usage still needs measurement. Existing invitation-owner index is reused; no duplicate index is added.

# Free-tier operation

Official documentation fetched December 10, 2026:
- https://developers.cloudflare.com/pages/platform/limits/ — Free: 500 builds/month, 20,000 files/site; static requests do not consume the Functions request allowance.
- https://developers.cloudflare.com/workers/platform/limits/ — Free: 100,000 requests/day, 10 ms CPU per invocation.
- https://developers.cloudflare.com/d1/platform/pricing/ — Free: 5 million rows read/day, 100,000 rows written/day, 5 GB total storage.
- https://developers.cloudflare.com/d1/platform/limits/ — Free: 500 MB per database; check the current table before provisioning.

No paid plan, R2, recurring task or paid API is required or enabled. `_routes.json` limits Functions to `/api/*`; public pages/assets remain static. PDF/SVG/PNG generation remains in the browser. Builds currently produce 71 HTML pages, far below file limits; static image assets count too.

Local persisted D1 proves functional SQL compatibility, not hosted CPU budget or billing usage. A basic two-guest earn/redeem/download flow uses about nine HTTP calls before status/catalog polling. Actual SQL row-read/write charges depend on indexes, cleanup and data size; they have NOT been measured on hosted D1. Do not extrapolate a supported visitor capacity from unit tests. Hashing/JSON and trigger queries must be profiled on the Free runtime before activation. The status ledger SUM grows with user history; load/retention work remains.

Monitor Cloudflare Workers & Pages request/CPU analytics and D1 rows-read/written/storage manually. Alert/review at 70% and disable referral exposure before quota exhaustion; these are operating recommendations, not installed alerts. On quota failure APIs return a truthful retry response; free static content and browser exports remain usable. Do not auto-upgrade billing. Keep earned ledger/entitlement history and paid orders during rollback. Expired rate-window cleanup occurs on request, not a paid cron.
