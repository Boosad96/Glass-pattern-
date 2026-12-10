# Stainora: browser-first free launch handoff

Repository: https://github.com/Boosad96/Glass-pattern-

Give this file and `GlassPattern_Codex_Master_Prompt.md` to your deployment helper. This is a handoff document; no Muse.ai integration or automated deployment has been performed. Never paste passwords, recovery files, API tokens or payment secrets into a prompt or public repository.

## Easiest route: Cloudflare dashboard + GitHub

1. Sign in to your own Cloudflare account. Keep the **Free** plan. Open **Workers & Pages → Create application → Pages → Connect to Git** (labels can vary). Choose GitHub and authorize access to **only** `Boosad96/Glass-pattern-`.
2. Select production branch `main`. Choose a project name that Cloudflare says is available. The resulting `https://YOUR-PROJECT.pages.dev` address is a staging/hosting endpoint; the intended public site is `https://stainora.com`; the old ChatGPT preview portal is not a public hosting address.
3. Set framework **Astro**, build command `npm run verify && npm run check:site`, output directory `dist`, root directory blank. Set build variable `NODE_VERSION=24`.
4. Set production build variables `PUBLIC_SITE_URL` to `https://stainora.com`, `PUBLIC_CONTACT_EMAIL` to a real monitored support email, and `PUBLIC_INDEXING_ENABLED=false` initially. Do not add merchant keys, advertising scripts, paid Workers plans, R2 or D1. `wrangler.toml` already disables payments and has no database binding.
5. Deploy. Connect stainora.com and its www redirect using NORTHWEST_DNS_SETUP.md; do not replace the canonical origin with the pages.dev host. Confirm the public URL works in a private browser on your phone without signing into ChatGPT, GitHub or Cloudflare. Disable any Cloudflare Access policy on this public project if one was added separately.
6. Check home, library, a pattern, guides, mobile editor and an actual PDF download. Print at 100% and measure the calibration square. Review `LAUNCH_CHECKLIST.md`, legal pages, license, attribution and your contact address. Verify no payment or advertising scripts load.
7. Once public content and ownership details are approved, change **production only** `PUBLIC_INDEXING_ENABLED=true` and redeploy. Keep preview environments false. Inspect page source for your correct canonical host and `index, follow`; inspect `/sitemap.xml`, `/robots.txt` and `/llms.txt`.
8. Add the final address to Google Search Console and Bing Webmaster Tools. Use their actual verification values in `PUBLIC_GOOGLE_VERIFICATION` / `PUBLIC_BING_VERIFICATION`, rebuild, then submit `/sitemap.xml`. This requests discovery, not ranking or indexing guarantees.
9. Use the Cloudflare Deployments screen to roll back to the last good deployment if necessary. Future GitHub pushes trigger builds. Read GitHub **Actions → Quality gates** before promoting changes.

## Optional manual deployment entirely through GitHub Actions

Use this route only for a Cloudflare Pages **Direct Upload** project. Do not try to switch an existing Git-integrated project to Direct Upload. Create the project in the Cloudflare dashboard, then in GitHub repository **Settings → Secrets and variables → Actions**:

- Add secrets `CLOUDFLARE_API_TOKEN` (restricted to Pages Edit on your account) and `CLOUDFLARE_ACCOUNT_ID`.
- Add variables `CLOUDFLARE_PROJECT_NAME`, `PUBLIC_SITE_URL=https://stainora.com`, `PUBLIC_CONTACT_EMAIL`, and `PUBLIC_INDEXING_ENABLED=false` initially.
- Open **Actions → Deploy free Cloudflare site → Run workflow**, branch `main`. It builds, tests and deploys only after checks pass. You may configure the GitHub `production` environment for reviewer protection if your plan supports it.

Do not create or enable paid services. The workflow does not provision databases, custom domains, billing plans or merchant integrations. Credentials must belong to the owner. Deployment cannot be completed by this repository alone without Cloudflare account access.

## Before selling or running advertisements

The free studio launches independently. Keep payments and ads disabled. Follow `PAYMENT_SETUP.md` only after merchant approval, genuine product review, legal/tax/support review and actual provider sandbox transactions. Apply **both** D1 migrations if commerce is later enabled; approve the exact private geometry version with reviewer/evidence. No approval rows are shipped. Do not represent digital validation as physical testing.

Advertising needs genuine publisher approval, verified publisher settings and an implemented/tested certified consent integration where required. The current disabled ad slots do not constitute a working consent platform or AdSense approval.

## Final brand and DNS
Use Stainora and “Design. Color. Create.” in public materials. Follow [NORTHWEST_DNS_SETUP.md](NORTHWEST_DNS_SETUP.md) for exact DNS/redirect settings. Never invent the Cloudflare-assigned nameserver pair or Pages project hostname. The custom domain is not verified connected.
