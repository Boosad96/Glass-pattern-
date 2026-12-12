# Referral launch handoff — December 12, 2026

## Deployment ownership (supersedes earlier dashboard instructions)

Muse/Yuki deploys to the existing **stainora** Cloudflare Pages **Direct Upload** project. GitHub pushes do not deploy it. Do not use `deploy-free.yml` for this launch, create a replacement project, or change DNS/www redirects. Owner reports apex active and www certificate validation pending; these are owner-supplied operational facts, not a new verification here.

Muse must preserve the locally maintained GA4, Search Console and `acquireLicensePage` wiring. This change deliberately does not alter analytics configuration. The repo does not yet contain all Muse wiring; integrating it belongs in a separate reviewed PR. Never publish main blindly over Muse's production build.

## Prepared release

| Exclusive version | Pieces | Screening dimensions | Review |
| --- | ---: | --- | --- |
| Vesper rose v1 | 17 | 300 × 300 mm | Codex AI digital/visual review only |
| Alpine pass v1 | 15 | 300 × 300 mm | Codex AI digital/visual review only |
| Ruby tulip v1 | 14 | 300 × 300 mm | Codex AI digital/visual review only |

All three are original AI-assisted polygon compositions with disclosed provenance. No existing free pattern has been gated. Physical testing is **unverified** for all three; no human craft reviewer, professional approval or fabrication safety certification is claimed. Screening dimensions are not physically proven minimum sizes. Ruby tulip includes concave cuts; all panels need maker review of fitting and frame support. Public previews have raster artwork, factual specs and explicit testing limitations; they do not contain full definitions, cutting vectors or private PDFs.

## Private transfer

The package is generated locally under ignored `.private-imports/launch-package/`; its ZIP is also ignored. It is not in GitHub or CI artifacts. Transfer it privately to Muse through owner-controlled storage. Do not attach it to a public issue, PR, deployment, website assets or workflow artifact. Public preview raster images are intentionally visible and are not uncopyable.

Contents: three review-package definitions, reviewer/evidence/date and both explicit distribution/preview approval flags; six numbered mono A4/Letter review PDFs; digital geometry/visual/transaction evidence; public raster previews and metadata; copies of schema migrations 0001–0006 and **private 0007_referral_launch.sql**; file checksum manifest. The reviewer is truthfully recorded as Codex AI, not the owner or an invented craft professional. Owner/legal acceptance is a separate activation prerequisite.

## Muse rollout

1. Privately verify `SHA256SUMS` and inspect `REVIEW.md`. Review the three designs, limits and licensing; do not infer physical testing from an error-free geometry report.
2. Finalize and publish reviewed referral terms and a genuinely monitored support contact. `src/pages/referral-terms.astro` still says draft; do not enable while this prerequisite remains unresolved. This change does not invent a support email or claim legal signoff.
3. Create the free D1 database (owner can do this if token lacks permission). Bind it as **DB** without changing domains or analytics. Use a separate staging database first. No remote database was created by Codex.
4. Use a **private** migration directory containing the supplied 0001–0007 files. Apply with `wrangler d1 migrations apply <actual-database-name> --remote --config <private-config>`, with `migrations_dir` pointing at that private directory. The numbered D1 migration runner supplies transactionality. Never apply these statements with raw `d1 execute`, and never copy 0007 into the public repository. If the remote database already has migrations beyond 0006, reconcile its history and assign the next unused number; do not overwrite a migration. Back up an existing database first.
5. Before activation, verify three active releases and matching version approvals, no paid products, and successful protected downloads on staging. Never import synthetic fixtures or local test identities into production.
6. Preserve `PAYMENTS_MODE=disabled`, `SITE_URL=https://stainora.com`, existing analytics/verification settings, and disabled ads. Configure server `ACCESS_MODE=FREE_REFERRAL`, `REFERRALS_ENABLED=true`; securely generate/store `REFERRAL_SIGNING_SECRET` (32+ characters). Set **build-time** `PUBLIC_ACCESS_MODE=FREE_REFERRAL`, then rebuild through Muse. Keep defaults 1 referral/credit, 5 invites/day, 10 qualifications/day. These affect new identities only.
7. Deploy through Muse's existing Direct Upload process. Test the full live flow with two separate browser sessions: invite → explicit free download → one credit → redemption → protected download → private editor import/PDF → recovery rotation. Check replay and unauthorized-download denial, old-session invalidation, free library availability and disabled paid acquisition. Confirm GA4/Search Console wiring remains present without leaking invitation/recovery secrets.
8. Roll back exposure if needed: `REFERRALS_ENABLED=false`, server and rebuilt public access modes `FREE_ONLY`. Preserve all ledger and entitlement data. Do not reverse migrations or delete earned records.

This is a three-pattern launch package, not completion of the 330-pattern/110-collection expansion. Hosted import and production activation remain Muse's work.
