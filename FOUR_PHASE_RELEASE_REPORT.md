# Four-phase Stainora release — December 12, 2026

Code-only release for Muse Direct Upload. No production deployment, DNS, D1 changes, access-flag changes, analytics/Search Console wiring changes, payment activation or advertising activation were performed.

## 1. Email capture

Built a reusable hidden-by-default signup on home, pattern and guide pages, offering five **existing free beginner** designs. It queries `/api/subscribe` before displaying. The Function validates bounded JSON, origin, email, honeypot and explicit consent; rate-limits with short-lived HMAC buckets; forwards only approved fields to an HTTPS webhook with double-opt-in requested; and never stores an email list or logs addresses/provider secrets. Inline accessible success/error states work at 390 px. Missing webhook or DB binding keeps the component hidden and returns a clean not-configured response on POST.

Files: `src/components/Newsletter.astro`, `functions/lib/newsletter.ts`, `functions/api/[[path]].ts`, home/pattern/guide templates and privacy data. Tests: six newsletter unit/integration cases including real SQLite rate limits; three browser journeys for hidden/configured, retry, all three placements and mobile axe checks. `npm run verify` passes in the combined release. **New sitemap URLs: 0.**

Owner decisions: select a free provider and compatible adapter; verify confirmation-before-delivery, deduplication and unsubscribe; review provider/retention/consent copy. Muse sets runtime `NEWSLETTER_WEBHOOK_URL` only after testing. Neither a real provider nor email delivery was activated/tested. See [NEWSLETTER_SETUP.md](NEWSLETTER_SETUP.md).

## 2. Pattern library

Added 24 free faceted compositions: Snowy fir grove, Guiding star, Ribbon bauble, Crystal snowflake, Doorway wreath, Harvest pumpkin, Midnight ghost, Twilight bat, Spring ribbon egg, Meadow bunny, Love letter, Heart in flight, Cliff beacon, Orchard owl, Windowsill cat, Faithful friend, Stillwater peaks, Sunflower and stem, Reed dragonfly, Hovering jewel, Winter bell, Hearth stocking, Holly sprig and Woodland canopy.

Each has a unique complete layout, construction notes, 300 × 300 mm screening dimensions, Intermediate difficulty, piece count derived from geometry, category/tags, title/description, related links and generated SVG/PNG/Pinterest assets. The two Valentine scenes share a subject, not a recolored whole layout. All new geometry passes the unchanged checker with zero warnings. AI visual review of the contact sheet prompted revisions to tree heights, heart clefts, envelope seams and leaf tips. No human craft review or physical testing is claimed.

Files: `src/data/seasonal-patterns.ts`, catalog/category integration in `src/data/patterns.ts`, generated **free** `public/patterns`, `public/images`, `public/reports`, and catalog audit script. Tests: geometry, interior label points, exact normalized topology uniqueness, metadata and all 48 A4/Letter PDF exports; raw HTML/canonical/single-license-schema browser checks for every new page. `npm run verify` passes. **New sitemap URLs: 30 (24 patterns + six newly qualifying category pages).** No thin Easter/insect category was forced indexable. About/collections use derived counts.

Catalog now has **54 free files / 44 independent composition families / 14 qualifying collections** plus the unchanged three exclusive public previews. This does not complete the earlier 330/110 target. All patterns remain digitally validated; physical testing unverified. No private definition, geometry or import SQL was published. Owner: review the free designs and seek qualified fabrication review before any physical-testing claim.

## 3. Guides

Added six original workshop guides on curves, foil versus came, supplies, sunlight colors, smooth solder seams and safe hanging. Each contains 905–929 words including section headings, explicit published/modified dates of December 12, 2026, visible time, Article schema, relevant pattern and tool links, safety guidance and common questions. The prior eight retain December 8 dates. No affiliate links, invented statistics or professional certification claims.

Files: `src/data/workshop-guides.json`, `src/data/workshop-guides.ts`, guide catalog and template. Tests: 800–1,200 word bounds, dates, image references and no-JavaScript page checks across all six guides. `npm run verify` passes. **New sitemap URLs: 6.** Owner: editorial/qualified craft review is welcome; these guides do not substitute for hands-on instruction or installation engineering.

## 4. Authenticated referral-data deletion

Added count review, on-site recovery verification and typed DELETE confirmation. The atomic trigger rechecks current code/session, removes the guest's referral access and data, and leaves only a daily aggregate deletion tombstone. Failed-code lockout lasts 15 minutes after five attempts, independent of IP limits. Other guests' credits, partial progress, rolling caps and consumed qualification eligibility survive through unlinked contribution records. A previously qualified invitation stays closed after its friend deletes. Cookie and stale page credentials are cleared; recovery and authenticated downloads fail after deletion. Local files, newsletter subscriptions, analytics and payment records are separate.

Files: `src/components/ReferralDeletion.astro`, dashboard, `functions/lib/referral-deletion.ts`, referral accounting/handler/limit helpers, `migrations/0008_referral_deletion.sql`, privacy and draft terms. Tests: nine new real-SQLite API cases cover success, wrong code, expiry, cross-origin, missing confirmation, lockout, no logging, rollback, other guests' credits/progress/caps, rotated ownership, closed invitations and disabled acquisition; browser confirmation/accessibility at 390 px. Existing recovery rotation tests still pass. `npm run verify` passes. **New sitemap URLs: 0.**

Owner/Muse: reconcile and apply the generic 0008 migration before deploying matching Functions (0007 remains private and is not included); review and selectively merge deletion copy into live terms. No D1 migration was executed here. No live deletion was attempted. Existing deployed terms must not be overwritten with the repo's older draft. See [REFERRAL_DELETION_HANDOFF.md](REFERRAL_DELETION_HANDOFF.md).

## Verification and deliberate exclusions

- `npm run verify`: 88 unit/integration tests, TypeScript/Astro checks, geometry/catalog checks and production build pass.
- Default and indexable builds: 112 HTML pages, 5,824 checked references, zero errors.
- Indexable sitemap: **88 URLs**, up from 52; three public referral PNG image entries preserved. Public APIs remain excluded. No new private URL or premium geometry published.
- All 22 browser tests passed on the indexable build. Results recorded in `artifacts/browser-results.json`; new coverage includes all 30 new content pages without JavaScript and mobile forms with stubbed provider/deletion responses. Server behavior is separately exercised using real SQLite.
- Existing category breadcrumbs, self-canonicals and exactly one acquireLicensePage per pattern page preserved. Existing guide dates did not advance.
- Initial syntax/import errors, legacy pagination and coastal counts, a restricted rate-counter scope and a single-use invitation reopening risk were fixed and covered before final verification. No checker was weakened.
- No live provider, inbox delivery, unsubscribe, D1/Cloudflare execution or deployment is claimed. Muse owns those checks. No payment, account system, community, affiliate UI, consent-banner change, DNS/certificate work or deploy-workflow change was built.

For a production browser run, set both PUBLIC_INDEXING_ENABLED=true and BUILD_OUT_DIR=.production on the build and on Playwright. An earlier run expected preview robots settings against indexable HTML. A separate editor timeout during a concurrent rebuild cleared on the completed build. The final full run passed without retries.
