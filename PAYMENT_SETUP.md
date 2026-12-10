# Payments: isolated Razorpay test integration
## Implemented vs externally unverified
Implemented: provider interface via server fetch, server-selected product/price, persisted order, hosted checkout, checkout HMAC, raw webhook HMAC, authoritative API capture/amount/currency/order checks, idempotent entitlement, retry reconciliation, refund revocation, ten-minute download tokens, thirty-day guest recovery and private/no-store responses. Browser status alone is not trusted. Operator sandbox API access requires an operator token unless public guest checkout is explicitly enabled. Private order/download operations always require their separate recovery/download credentials.

Not externally verified: an actual Razorpay merchant, test keys, international enablement, applicable fees/taxes, bank settlement, digital-pattern product eligibility, live transaction or live webhook. No secrets were supplied. Production live mode is disabled unless the explicit release gates documented below are configured. No mail is sent or claimed.

## Official documentation checked December 8, 2026
- https://razorpay.com/docs/payments/server-integration/nodejs/integration-steps/ — order creation and server signature generation using stored order ID + payment ID.
- https://razorpay.com/docs/webhooks/validate-test/ — raw request body HMAC; event delivery may be duplicated/out of order.
- https://razorpay.com/docs/payments/international-payments/ — separate international activation, documentation/KYC and supported currency/purpose-code restrictions. Owner eligibility is account-specific. Current page discusses PAN, business details, GST/Udyam where applicable and video KYC. This is not a promise that a particular merchant or product will be approved.
Verify current fees, refunds, settlement currency/timing, international cards, purpose code, business classification and digital download eligibility directly with Razorpay for the owner's account. Pricing on the public site is planned USD pricing; a sandbox fixture currency does not establish production currency support.

## Configure the sandbox
1. Create a Razorpay test account and free D1 database under the owner's control. Apply the migration. Populate a private `premium_patterns` fixture and matching active product. Use a free library pattern for development, not unreviewed paid content. Do not commit private future premium geometry.
2. Set server-only `PAYMENTS_MODE=test`, `RAZORPAY_KEY_ID=rzp_test_…`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, a strong random `SANDBOX_ACCESS_TOKEN`, and the exact `SITE_URL` origin. Bind DB. Store secrets in Cloudflare, never PUBLIC_ variables.
3. Open `/sandbox-checkout/`, enter the operator token and load products. This is noindex and omitted from sitemap. Save the recovery file, then open hosted TEST checkout. Only the public Razorpay test key/order data go to the provider browser widget.
4. Register `/api/webhook` for payment.captured, payment.failed, order.paid and refund.processed events. Confirm a real signed test webhook arrives. Do not use IP/user-agent alone as authentication.
5. Test capture, cancellation/failure, delayed capture, replay, refund before/after verification, partial refund, token expiration and provider/D1 failures. Any nonzero confirmed refund revokes access conservatively.
6. Reconcile after a missed callback. No automatic unbounded retries are used. Keep recovery information. A failed provider-order persistence step can require manual lookup using the local UUID receipt; never ask the customer to pay again before reconciliation.

## Endpoints
- `GET /api/products`: authorized test products only.
- `POST /api/orders`: productId, requestKey UUID, secure 32-byte recoveryToken. Browser price fields ignored.
- `POST /api/orders/:id/verify`: paymentId, signature; x-recovery-token required.
- `POST /api/orders/:id/reconcile`: checks authoritative provider state.
- `GET /api/orders/:id`: authorized minimal order status.
- `POST /api/orders/:id/download-token`: active captured entitlement required.
- `GET /api/download`: x-download-token plus operator auth; ten-minute token, no URL credential.
- `POST /api/webhook`: raw HMAC, provider refetch, duplicate-safe updates.

## Live launch checklist
Independent payment/security review; merchant approval; exact supported currency and tax policy; reviewed private product; real support contact; review the implemented public guest checkout/recovery and complete actual provider sandbox verification before enabling public live access; email provider/consent if needed; chargeback/refund handling; data retention policy; monitored capacity; backups; actual provider sandbox evidence. A payment code skeleton is not merchant approval. This release intentionally stops before accepting live money.

## Guest checkout implementation update
`/checkout/` now provides account-free product selection, a one-time total, hosted checkout, automatic download after server verification, and recovery-file import. Set server `PUBLIC_CHECKOUT_ENABLED=true` to test this flow without the operator token. Recovery and download tokens are still mandatory for private operations. Rate limits and same-origin POST checks still apply. No email delivery is represented as configured.

Live mode is now implemented behind **all** of: `PAYMENTS_MODE=live`, `LIVE_CHECKOUT_ENABLED=true`, `PUBLIC_CHECKOUT_ENABLED=true`, an `rzp_live_` key, HTTPS SITE_URL, provider secrets and DB. Defaults remain disabled. These configuration gates are owner attestations, not automatic proof of approval: complete KYC/product eligibility, tax/refund/legal/support setup, real provider sandbox verification and private product QA before setting them. Earlier statements that live mode is unconditionally rejected describe the initial version and are superseded by this section. Actual live/provider sandbox transactions remain unverified.

## Version-specific product approval

Apply `migrations/0002_quality_approval.sql` after 0001. Products without a matching `pattern_approvals(pattern_id, version)` row are neither listed nor orderable, and current unapproved definitions are not downloadable. Record the real reviewer, evidence reference and approval date only after QA; no approval rows are supplied. Keep definitions immutable per version and increment version on every geometry change. Do not insert synthetic test approvals into production. All current 27 public designs remain free and have no commercial signoff.

## Stainora update
Stainora production preparation: SITE_URL=https://stainora.com; future webhook URL https://stainora.com/api/webhook. Hosted checkout branding and new recovery download filenames use Stainora. Existing recovery JSON formats and authorization checks remain compatible. Do not set live flags or add credentials merely because the domain was selected; actual merchant approval and sandbox verification remain required.
