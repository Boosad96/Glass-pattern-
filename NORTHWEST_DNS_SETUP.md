# Stainora: Northwest Registered Agent → Cloudflare Free

**Intended production address:** https://stainora.com  
**Permanent alternate-host redirect:** https://www.stainora.com → https://stainora.com  
**Status:** prepared in source; nameserver delegation, DNS, certificates and public deployment have not been verified.

The exact DNS record types and redirect expression are below. Two account-specific values cannot be inferred: the Cloudflare nameserver pair assigned to **stainora.com**, and the actual Pages project hostname. Copy those from your own Cloudflare dashboard. Never substitute example nameservers or guessed IP addresses.

## 1. Prepare the free Cloudflare project

1. Sign in to Cloudflare, add `stainora.com` as an existing domain, and select **Free**. Keep the domain registered with Northwest; no registrar transfer is required.
2. Review imported DNS records. Preserve existing MX, SPF, DKIM, DMARC, mail-host records and verification TXT records. If replacing old website A/AAAA/CNAME records, record their values for rollback. Do not delete email records to connect a website.
3. Cloudflare shows two assigned authoritative nameservers in the zone's Overview/setup screen. Copy both exactly. These are unique assigned values, not `ns1.cloudflare.com` and `ns2.cloudflare.com`.
4. Create a Cloudflare Pages project from `Boosad96/Glass-pattern-`, branch `main`. Build command: `npm run verify && npm run check:site`; output: `dist`; Node: `24`. Choose the **Free** tier. The project name can differ from the brand; copy its assigned `PROJECT.pages.dev` hostname.
5. Set build variables `PUBLIC_SITE_URL=https://stainora.com`, `PUBLIC_INDEXING_ENABLED=false`, and a real `PUBLIC_CONTACT_EMAIL`. Server `SITE_URL=https://stainora.com`, `PAYMENTS_MODE=disabled`. Do not add D1/payment secrets or enable paid services for this launch.

## 2. Change nameservers at Northwest

1. Sign in to the Northwest Registered Agent account that owns **stainora.com**. Open the domain-management area, select **stainora.com**, then its nameserver/delegation settings. Northwest's signed-in labels can change; the public documentation does not establish this account's exact menu labels.
2. If DNSSEC is enabled at the current provider, disable it/remove the old DS record at the registrar **before** changing delegation. After Cloudflare is authoritative, re-enable DNSSEC using Cloudflare's new DS values and the registrar's supported procedure. A stale DS record can make the domain fail validation.
3. Choose custom nameservers and replace the old nameserver list with **exactly the two nameservers Cloudflare assigned to stainora.com**. Save. Do not add these as ordinary NS records inside the DNS record editor; this is registrar-level delegation.
4. If the account has no nameserver editor, contact Northwest through its authenticated support channel with this precise request:

   > Please update the registrar-level authoritative nameservers for stainora.com to the two Cloudflare-assigned nameservers I provide below, replacing the existing delegation. Keep registration, registrant details and other services unchanged. Please confirm whether an existing DNSSEC DS record must be removed before the change.

5. Return to Cloudflare and use **Check nameservers**. Wait for the zone to show **Active**. Propagation timing varies; do not assume a fixed completion time. Once delegated, make DNS changes in Cloudflare, not the old Northwest DNS zone.

## 3. Associate Pages and configure DNS

First open **Workers & Pages → your Pages project → Custom domains** and add `stainora.com`, then `www.stainora.com`. Complete domain activation in Pages before relying on CNAMEs; a manually added CNAME alone does not bind a Pages custom domain.

Cloudflare can create the matching records during activation. Confirm these resulting records under **DNS → Records**:

| Type | Name | Target/content | Proxy | TTL |
|---|---|---|---|---|
| CNAME | `@` | Actual `PROJECT.pages.dev` from your Pages project | Proxied | Auto |
| CNAME | `www` | The same actual `PROJECT.pages.dev` | Proxied | Auto |

Cloudflare flattens the apex CNAME. Do not enter `https://`, a path, a guessed server IP or `stainora.com` as the apex CNAME target. Remove conflicting old **website** A/AAAA/CNAME records for the same names when switching; preserve unrelated records. Existing restrictive CAA records may need adjustment according to the certificate issuer shown by Cloudflare; do not guess an issuer or remove restrictions indiscriminately.

## 4. Permanent www redirect on the Free plan

In the **stainora.com zone → Rules → Redirect Rules → Single Redirects**, create:

- Name: `Stainora canonical host`
- Match expression: `(http.host eq "www.stainora.com")`
- URL redirect: **Dynamic**
- Destination expression: `concat("https://stainora.com", http.request.uri.path)`
- Status: **301**
- Preserve query string: **Enabled**

This redirects both HTTP and HTTPS www requests while preserving paths and query parameters. It does not match the apex and therefore avoids a redirect loop. Both records must be proxied. Add this host rule ahead of conflicting rules. Enable **Always Use HTTPS** for the zone and use **Full (strict)** TLS, not Flexible. Verify that both hostnames have active certificates before announcing launch.

Pages `_redirects` does not accept absolute-host source patterns. The invalid fallback was removed from source; no Cloudflare or DNS settings were changed. Configure a host-specific Cloudflare zone redirect for all paths, including `/api/*`; do not add a universal path redirect that would loop on the apex. A December 11 read-only check observed the existing www homepage returning 301 to the apex with valid HTTPS, but the dashboard rule itself was not inspected.

## 5. Verify before announcing launch

Use a private browser without a Cloudflare/ChatGPT login. Confirm home, pattern details, editor, actual PDF download and a real missing-path 404. Check both custom domains show **Active** in Pages and their certificates are valid.

Optional read-only terminal checks (the owner can also use DNS/browser developer tools):

```sh
dig NS stainora.com +short
curl -I https://stainora.com/
curl -I 'https://www.stainora.com/patterns/golden-bloom/?source=dns-check'
curl -I https://stainora.com/definitely-missing/
```

Required results: assigned Cloudflare NS pair, apex HTTPS 200, www **301** with `Location: https://stainora.com/patterns/golden-bloom/?source=dns-check`, and missing path 404. TLS errors, redirect loops, Access login pages and certificate-pending states mean the domain is not ready. Verify actual HTML canonical/OG/schema URLs use `https://stainora.com`, not www or pages.dev.

After owner review, set **production only** `PUBLIC_INDEXING_ENABLED=true` and rebuild. Keep preview deployments noindex. Confirm sitemap entries are on stainora.com, submit the sitemap in verified webmaster accounts, and do not expose checkout/private endpoints for crawlers. Optional pages.dev→apex redirects need the actual project hostname and a host-specific rule; never add a universal `/*` redirect to the apex because it would loop on the production domain.

## Official references checked December 10, 2026

- Northwest domain service: https://www.northwestregisteredagent.com/domains
- Northwest DNS explanation: https://www.northwestregisteredagent.com/domains/dns-explained
- Cloudflare Pages custom domains: https://developers.cloudflare.com/pages/configuration/custom-domains/
- Single Redirect settings: https://developers.cloudflare.com/rules/url-forwarding/single-redirects/settings/
- Pages static redirects and limitations: https://developers.cloudflare.com/pages/configuration/redirects/

No signed-in Northwest or Cloudflare account was inspected. Account-specific nameservers, project availability, domain ownership and successful activation are not asserted.
