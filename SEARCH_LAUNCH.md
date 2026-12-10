# Stainora search and advertising preparation

Do this after the live checks in NORTHWEST_DNS_SETUP.md pass. `PUBLIC_INDEXING_ENABLED` remains false by default until reviewed production deployment. Do not activate indexing on preview branches.

## Google Search Console

1. Add a **Domain property** for `stainora.com` (no scheme/path).
2. Copy Google's exact verification TXT content. In Cloudflare DNS add **TXT**, name **@**, content the complete `google-site-verification=...` string, TTL Auto. Keep the record after verification. TXT records have no proxy switch.
3. If instead using a URL-prefix property, choose `https://stainora.com/`; copy the HTML-tag verification **content value only** into `PUBLIC_GOOGLE_VERIFICATION`, rebuild and verify. Do not put the whole tag in that field.
4. Enable production indexing after public content review and rebuild. Submit `https://stainora.com/sitemap.xml`; inspect home, a pattern and a guide using URL Inspection. Verify canonical selection and rendered content rather than assuming indexing follows submission.

## Bing Webmaster Tools

Add `https://stainora.com/`. Import the verified Search Console property if available, or choose Bing's HTML meta-tag method: put its exact content value into `PUBLIC_BING_VERIFICATION`, rebuild and verify. If choosing DNS verification instead, copy the exact record type, name and target supplied by Bing; do not invent a token. Submit the same sitemap. Keep ownership records intact.

## AI/search crawlers

`/robots.txt` allows Googlebot, Bingbot and OAI-SearchBot through the general search rule. `/api/` is disallowed and protected. GPTBot and Google-Extended are separately disallowed as training preferences. `/llms.txt` and `/catalog.json` contain public facts and metadata only. Public descriptions/specifications are server-rendered without login. Do not disable private authorization or trust a bot user-agent as identity. Inspect Cloudflare bot/WAF logs after deployment to ensure legitimate search requests can read public pages without an Access login/challenge. No AI citation or indexing guarantee is made.

## Future AdSense

Keep `site.ads=false`, publisher ID empty, and no ad loader or fabricated ads.txt entry. Current pages emit no ad scripts. Complete owner/legal/privacy review, actual publisher approval and a selected certified CMP where required before implementing consent-aware ad loading. Only then add the real publisher values and required ads.txt content, test regional consent, and rerun accessibility/layout-shift checks. Do not place ads in the editor, checkout, private pages or beside download controls. This rebrand neither requests nor implies advertising approval.
