# Route B guest checkout

Production is staged with ROUTE_B_MODE disabled. Hosted Payment Pages and manual email delivery stay available. Follow [the sandbox checklist](MUSE_ROUTE_B_PREVIEW.md) only for Preview.

## Production release

The dedicated production D1 database stainora-route-b-production holds the seven genuine ZIPs. Migrations 0009 and 0010 were applied during the signed import. The temporary importer was removed. Keep the originals out of Git, Pages assets and Preview. For future bundle updates, verify the new ZIP and update its private D1 parts and approved digest together. The revision controls the download allowance.

1. In Resend create a sending-only key for stainora.com. Use downloads@stainora.com. Generate a separate random 64-character hexadecimal webhook secret in a password manager.
2. With Node 24, npm ci and authenticated Wrangler on a trusted computer, run python3 scripts/production-secrets.py from the repository root. It skips existing names, creates the HMAC key privately and prompts for missing webhook and Resend values. Never replace the HMAC key without a buyer lookup migration.
3. In Razorpay Live Mode configure https://stainora.com/api/route-b/webhook for payment.captured, order.paid, refund.created and refund.processed. Use the same webhook secret. Coordinate activation with endpoint availability. Confirm website approval and automatic capture. Do not send traffic while the API is disabled.
4. The owner must revoke the exposed key, complete any OTP privately and replace both Production Razorpay secrets. Never use the exposed pair. Confirm all five names and provider settings before enabling.
5. Change only the production ROUTE_B_MODE to live after clearance. Keep PAYMENTS_MODE disabled for the separate legacy API. Deploy via Pages Git from the repo root with npm run build:pages and dist output. Verify production pricing, webhook signature rejection and fallback before any separately authorized payment. Keep /premium/ on Payment Pages until delivery is proven.

## How access works

Guest checkout lives at /checkout/route-b/. Production requires the exact canonical host, live key prefix, verified sender and approved private archive digest. Preview uses test keys and watermarked samples. Live payments must be captured by Razorpay before delivery.

The server looks up the SKU in the premium catalogue, checks that its private ZIP exists, creates an INR order with a random receipt and SKU notes, and stores a keyed email digest. A verified Razorpay signature over the stored order ID and payment ID or a webhook signed over the raw request body initiates reconciliation. Neither signed message alone grants access. Server API reads must confirm the captured payment, checkout email, paid order, identifiers, receipt, SKU, amount, INR currency and zero balance. A unique payment and conditional D1 updates make repeated events converge on one entitlement. A processed refund or positive refunded amount permanently revokes the entire order, including partial refunds. Downloads recheck provider state and atomically consume a ticket and quota. Files already delivered cannot be recalled.

An initial verified browser callback issues one HMAC-signed token. The browser posts it for an immediate attachment. Email recovery also works after a webhook-only capture. The link fragment is removed from browser history before exchange. Only a token digest is stored. Each ticket expires after 15 minutes and works once. The five-download limit is per purchase and archive SHA-256 revision. A failed transfer after redemption still consumes a use. Do not log webhook bodies, email addresses, signatures or links.

Recovery accepts the original email and Razorpay payment ID. The response is the same HTTP 202 for unknown, valid, revoked and throttled requests. Background delivery uses the original email match only, with five requests per IP per ten minutes and three per address per hour. The mailbox is the recovery proof. If email fails, use manual support. Verify the payment, payer email, SKU and refund state in Razorpay before manual delivery.

## D1 storage and capacity

The test Worker embeds **only** deterministic samples made from public watermarked images. The generator writes into ignored .preview-fixture, outside dist. Each archive is stored privately in D1 as ordered 48 KiB parts encoded to 64 KiB text. An atomic batch replaces the manifest and parts. The reader verifies sequence, length and SHA-256 before the conditional one-use redemption. No anonymous file or upload route exists. The 8 MiB per-archive application ceiling keeps memory bounded. Do not add real archives to the fixture generator. A later authorized live design needs an isolated private importer, separate database and load testing. Paid archives remain offline.

Workers Free has a 500 MB per-DB ceiling, 5 GB across databases, 5 million rows read and 100,000 rows written daily across the account. Indexes, rate limits and cleanup consume quota. Watch Workers CPU, requests and compressed Worker size too. Free quotas can interrupt service. Stay on free plans without paid add-ons. Do not assume a paid account has a zero-spend cap. See [pricing](https://developers.cloudflare.com/d1/platform/pricing/) and [limits](https://developers.cloudflare.com/d1/platform/limits/).

## Local verification without credentials

Run from the repository root on Node 24.

1. Run `npm ci`, `npm run verify`, and `npm run check:site`.
2. Run `npx playwright test tests/browser/route-b.spec.ts` with CHROMIUM_PATH set to your installed Chromium. The browser test substitutes a fake checkout script and HTTP responses. The server suite uses SQLite, HMAC verification, and simulated Razorpay and Resend responses.
3. Run `npx wrangler pages functions build functions --outfile /tmp/stainora-review.js`. This only compiles.
4. Run `python3 scripts/route-b-samples.py` to build watermarked test archives under the ignored .preview-fixture/test directory. Never use the private sales archive in test storage.

## Secure test setup after authorization

Use an isolated test service with a fixed HTTPS origin. For local Pages emulation use an ignored .dev.vars in a private checkout and a local D1 binding. For an approved hosted sandbox use that sandbox's Cloudflare Pages Settings → Variables and Secrets, type Secret. Never put credentials in Git, PUBLIC_ variables, browser storage, chat, screenshots or logs.

| Name | Source and destination |
| --- | --- |
| ROUTE_B_RAZORPAY_KEY_ID, ROUTE_B_RAZORPAY_KEY_SECRET | Razorpay Dashboard → Test Mode → API Keys. Store as test service secrets. Only the test key ID is returned to Razorpay Checkout. |
| ROUTE_B_WEBHOOK_SECRET | Independent secret configured on the Razorpay test webhook and as a matching service secret. |
| ROUTE_B_EMAIL_HMAC_KEY | Independent random key with at least 32 bytes of entropy, stored as a service secret. Rotation needs a buyer lookup migration. |
| ROUTE_B_RESEND_API_KEY | Resend sending-only API key restricted to the verified sender domain. Store as a service secret. Disable click and open tracking. |
| ROUTE_B_FROM | For the first preview use onboarding@resend.dev and the Resend account’s own inbox. See the browser checklist for verified domains. |
| ROUTE_B_MODE, ROUTE_B_ORIGIN | Sandbox runtime text values. Use test and the exact HTTPS origin without a trailing slash. Keep production unset. |
| ROUTE_B_DB | Dedicated sandbox D1 binding. Migrations 0009 and 0010 bootstrap automatically. |

If Wrangler manages the sandbox settings, put non-secret bindings and runtime text in the private sandbox configuration. Never edit the production bindings for this test. Protect the sandbox with access controls while allowing Razorpay to reach the signed webhook. Do not use real payment methods or real premium files.

## Provider acceptance checklist

1. Enable automatic capture in Razorpay test mode. Register the sandbox origin plus `/api/route-b/webhook` for payment.captured, order.paid, refund.created and refund.processed. Keep the webhook secret separate from the API secret.
2. Open the guest page in a clean browser. Use a controlled inbox and Razorpay test method. Check five singles at 24900 paise, collection at 84900 and bundle at 169900. Confirm only the selected archive arrives. Cancel a second checkout and confirm no access.
3. Close the browser after payment. Confirm webhook delivery and one paid row. Replay the signed event. Recover by original email and payment ID, check inbox delivery and one-use redemption. Test expiry, rate limits, invalid lookup and competing download requests.
4. Refund in Razorpay test mode. Confirm the row becomes revoked and old links, new recovery and delayed captures cannot restore access.
5. For future releases rebuild the complete bundle from all premium panels and rebuild the preview with the updated watermarked samples. Recover using an older bundle payment. Verify the new digest has a fresh quota. Keep collection fixed at its four named designs. Singles only receive their own ZIP.
6. Record redacted evidence for Muse. No live integration is implemented or authorized in this test branch. A separately reviewed production cutover must use isolated production bindings, keys and real archives. Existing hosted Payment Page purchases remain manual and are not imported automatically.
