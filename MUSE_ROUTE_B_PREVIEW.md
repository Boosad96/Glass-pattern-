# Stainora Route B • browser checklist for Muse

Use only the existing Pages project **stainora**, environment **Preview**, branch **route-b-auto-download-v1**. Production stays on **main**, with Payment Pages and manual email delivery. No production deploy, custom domain, DNS edit, live payment or merge is part of this procedure. The URLs below are planned branch aliases. They work only after the preview deploys.

**Owner only** means the owner handles that screen privately. Never send key values, full recovery links, raw webhook payloads, browser exports or screenshots containing them. Keep an encrypted password manager open for all secret entry. Use a controlled test mailbox.

## 1 • Confirm isolation before entering credentials

1. Muse opens Cloudflare → Workers & Pages → stainora → Settings → Builds & deployments → Branch control. Verify production is main. Preview secrets apply to **all preview branches**. Before adding secrets, restrict Preview deployments to trusted code from route-b-auto-download-v1 only, exclude untrusted pull requests and forks, and confirm no other preview builds are running. If this isolation is unavailable, stop and request a dedicated sandbox. Do not edit the production branch.
2. Protect preview access for testers. Razorpay must be able to POST without a login or challenge to exactly the webhook endpoint below. If Cloudflare Access protects previews, the owner or Access administrator must authorize a path-specific exception for that endpoint only. Leave the rest protected. Do not disable protection project-wide.
3. Owner only — revoke/rotate the previously exposed live Razorpay key through the merchant security process before any live enablement. Never enter it here. No live key is required.
4. Production secrets cannot be read back or inherited by Preview. Owner only — reuse the original **test** pair from the password manager. If unavailable, arrange a replacement in Razorpay Test Mode after checking other test integrations. Do not rotate production keys as part of test setup.

## 2 • Private test resources

1. Cloudflare → Storage & databases → D1 SQL Database → Create database. Name it **stainora-route-b-test**. Use a new, empty test database. Copy its database UUID for step 5. It is a resource identifier, not an API credential.
2. Open that database → Console. On GitHub open [0009_route_b.sql](https://github.com/Boosad96/Glass-pattern-/blob/route-b-auto-download-v1/migrations/0009_route_b.sql) → Raw. Run the four CREATE TABLE and two CREATE INDEX statements in file order, one complete statement through its semicolon at a time. No other migrations. Check with the following query. Expect rb_downloads, rb_limits, rb_orders and rb_tokens.

```sql
SELECT name FROM sqlite_master WHERE type='table' AND name GLOB 'rb_*' ORDER BY name;
```

Optional CLI alternative from the branch root, after entering the D1 UUID in the local checkout, for an authorized operator only:

```sh
npx wrangler d1 execute ROUTE_B_DB --env preview --remote --file=migrations/0009_route_b.sql
```

3. Cloudflare → Storage & databases → R2 Object Storage → Create bucket → **stainora-route-b-test-files** → Standard. Owner only if billing activation is requested. Under Settings ensure public development URL is disabled and no custom domain or public policy exists. Leave CORS unset. Use the native R2 binding. No storage key is needed.
4. Extract **Route-B-watermarked-test-only.zip** once locally. In R2 → bucket → Objects → Create folder → **test**. Open that folder, click Upload and select just the seven inner ZIPs. Confirm the exact keys below. Do not upload the outer ZIP, a second nested test folder, real production archives or any private patterns. Do not create share links.

```text
test/hummingbird.zip
test/peacock.zip
test/lotus-koi.zip
test/butterfly-garden.zip
test/owl-moon.zip
test/collection.zip
test/bundle.zip
```

Each file contains TEST-ONLY.txt and watermarked previews only. Collection contains the first four designs, bundle all five. Regenerate locally with python3 scripts/route-b-samples.py if needed.

## 3 • Owner only — Resend, HMAC and Preview secrets

1. Sign into Resend and confirm the account's own email address. The prepared sender **onboarding@resend.dev** permits test mail only to that address. Use that exact inbox at checkout and recovery. No DNS work is needed. Keep click and open tracking disabled.
2. Resend → API Keys → Create API Key → name **stainora-route-b-test** → Sending access. Choose a scope that permits the test sender. Save the one-time key privately. No full-access key.
3. For additional recipients later, use an already verified sending domain or obtain separate DNS approval. Resend → Domains → Add Domain → enter the owner-approved sending subdomain, e.g. **mail.stainora.com** → choose region → Add. Only after DNS approval, the domain administrator adds the exact DKIM and SPF/MX records Resend displays, without replacing existing mail records. Click Verify DNS Records and wait for Verified. Keep receiving disabled. Scope a new sending key to that domain, update the Preview sender to **downloads@mail.stainora.com** only if that exact domain is verified, and redeploy Preview. Skip this entire step for the first test.
4. In a trusted password manager generate **two independent** cryptographically random 64-character hexadecimal strings (32 random bytes each). Save one for ROUTE_B_EMAIL_HMAC_KEY and one for ROUTE_B_WEBHOOK_SECRET. Keep the HMAC key stable across redeployments. Do not use any Razorpay API credential for either.
5. Cloudflare → Workers & Pages → stainora → Settings → Variables and Secrets → select **Preview** → Add → type **Secret** or **Encrypt** → save each name below with its matching value. Check Preview again after saving. Do not enter them as plaintext vars or build variables.

| Preview secret | Owner's source |
|---|---|
| ROUTE_B_RAZORPAY_KEY_ID | Original Razorpay Test Mode key ID |
| ROUTE_B_RAZORPAY_KEY_SECRET | Matching Test Mode key secret |
| ROUTE_B_WEBHOOK_SECRET | Independent webhook secret from step 4, also entered in Razorpay |
| ROUTE_B_EMAIL_HMAC_KEY | Independent lookup and link signing key from step 4 |
| ROUTE_B_RESEND_API_KEY | Resend sending-only key |

If Cloudflare disables secret entry as well as text entry, the owner can use a trusted local terminal with authenticated Wrangler from the branch root. Repeat the following for each **name** above. Replace NAME only. Enter the value at the hidden prompt. Never omit --env preview, which would target production.

```sh
npx wrangler pages secret put NAME --project-name stainora --env preview
```

## 4 • Verify the branch configuration

These are already in branch wrangler.toml, under [env.preview.vars]. Do not duplicate them in dashboard text fields or production.

| Variable | Exact value |
|---|---|
| ROUTE_B_MODE | test |
| ROUTE_B_ORIGIN | https://route-b-auto-download-v1.stainora.pages.dev |
| ROUTE_B_FROM | onboarding@resend.dev |
| SITE_URL | https://route-b-auto-download-v1.stainora.pages.dev |
| ACCESS_MODE | FREE_ONLY |
| REFERRALS_ENABLED | false |
| PAYMENTS_MODE | disabled |

The separate Route B test handler accepts only a test key and the exact origin. Keep the legacy payment engine disabled. The two preview-only bindings in the same file are ROUTE_B_DB → stainora-route-b-test and ROUTE_B_FILES → stainora-route-b-test-files. Do not connect a production DB or bucket.

## 5 • Muse and owner approval gate — trigger only the branch preview

1. Confirm owner permission to deploy a **test preview**, the branch SHA, all five Preview secrets, private test resources and access controls first. This preparation commit intentionally blocks deployment using a placeholder UUID.
2. GitHub → Boosad96/Glass-pattern- → branch selector → **route-b-auto-download-v1** → wrangler.toml → pencil. In [[env.preview.d1_databases]] replace only the all-zero database_id with the actual test D1 UUID, preserving quotation marks. Review the one-line diff. Commit directly to that branch with message **Configure Route B preview test database**. Do not merge, use a skip marker, or run a production workflow. Record this new commit SHA.
3. Cloudflare → Workers & Pages → stainora → Deployments → Preview. Check the exact branch and commit. Existing settings are root blank (repo root), build command **npm run build:pages**, output **dist**, Node pinned by .node-version. Confirm Functions compiled and both Preview bindings exist. No drag-and-drop deployment.
4. Confirm the branch alias in View build → Deployment details. Use the stable alias below, never a hash URL. If the alias differs, stop and reconcile the origin before testing.
5. Open https://route-b-auto-download-v1.stainora.pages.dev/checkout/route-b/ and confirm Guest checkout and Test mode only. The public /premium/ links still go to real Payment Pages. Never use those for test purchases.

## 6 • Owner only — Razorpay Test Mode webhook

1. Razorpay Dashboard → switch to **Test Mode** and confirm the same merchant as the saved test keys. Confirm automatic capture in test mode only. Do not change a shared live capture setting.
2. Accounts & Settings → Website and app settings → Webhooks → + Add New Webhook. Paste this exact HTTPS URL with no trailing slash:

```text
https://route-b-auto-download-v1.stainora.pages.dev/api/route-b/webhook
```

3. Enter the same private value as Preview **ROUTE_B_WEBHOOK_SECRET** into Secret. Set an owner-monitored alert email. Select only **payment.captured**, **order.paid**, **refund.created**, **refund.processed**. Create Webhook and confirm Enabled under Test Mode. An unsigned browser GET is not a webhook test.
4. Inspect test event delivery history. Expect HTTP 200 for valid matching deliveries. Redirects or HTML login pages indicate an Access problem. A 401 indicates signature trouble. For persistent 409 check capture, receipt, email, amount and SKU. Do not turn off signature checks.

## 7 • Acceptance record

Use separate test orders for quota, expiry, and refund checks. Keep all IDs and links private. Use D1 Console for read-only evidence, without dumping customer or token data:

```sql
SELECT sku, amount, state, callback_used FROM rb_orders ORDER BY created DESC LIMIT 12;
SELECT o.sku, d.uses FROM rb_downloads d JOIN rb_orders o USING(provider_id) ORDER BY o.created DESC;
```

1. Muse opens the branch checkout in a clean browser. Owner handles any private inbox, payment or authentication screens. Select a single and the Resend account email. Use only an [official Razorpay test method](https://razorpay.com/docs/payments/payments/test-card-details/) and choose Success on the simulated bank page. Expect one automatic ZIP download and a saved payment ID. Repeat for all five singles at 24900 paise each, collection at 84900 and bundle at 169900. Confirm exact filenames and membership. Cancel a new checkout and confirm no entitlement.
2. Confirm payment.captured and order.paid in Razorpay delivery history, one paid row per order, no duplicate quota. Replay a delivery if available. To isolate webhook fulfillment, use browser DevTools request blocking on **only** */api/route-b/verify for a separate test purchase. Unblock it afterward. Expect paid with callback_used=0 and recovery by email even without the callback.
3. Under Recover a test purchase enter original email and payment ID → Request a new link. Confirm one private email, the branch hostname, fragment removed on open, and a manual Download ZIP button. A second use of the same link must fail. Request another, wait over 15 minutes without redeeming, then verify expiry. A wrong email or ID receives the same generic response and no mail.
4. Recovery is capped at three per normalized address per hour and five per IP per ten minutes, including unsuccessful requests. Space tests across windows. Confirm throttling also returns the same HTTP 202. Guest API calls have a separate 30 per IP per ten minutes limit.
5. On a fresh purchase count the initial download as one. Redeem four more distinct recovery links across rate windows. A sixth attempt must fail and uses must remain five. Retrying or replaying webhooks must not reset it.
6. On a separate order request an unused recovery link. Owner opens Razorpay Test Mode → Payments → matching test payment → Refund → full amount → confirm. Check refund.created and refund.processed delivery and D1 revoked. The unused link must fail, recovery must send no email and a delayed capture must not reactivate access. Repeat with a partial test refund if supported. Downloaded copies cannot be recalled.
7. Update only the test bundle ZIP with a harmless new watermarked sample or version note, preserving existing members and the same R2 key. An older bundle payment must recover the new revision with a fresh quota. Single and collection purchases must remain scoped to their respective ZIPs.
8. Confirm production still serves the three original Payment Page destinations and manual delivery. Confirm the production Route B page remains unavailable. Record the Preview SHA, redacted event outcomes, archive membership and pass/fail results. Stop after test evidence. No production cutover.

References: [Cloudflare Preview aliases](https://developers.cloudflare.com/pages/configuration/preview-deployments/), [Wrangler environments](https://developers.cloudflare.com/pages/functions/wrangler-configuration/), [Pages secrets](https://developers.cloudflare.com/pages/functions/bindings/#secrets), [Razorpay setup](https://razorpay.com/docs/webhooks/setup-edit-payments/), [Razorpay events](https://razorpay.com/docs/webhooks/all/), [Resend test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain).
