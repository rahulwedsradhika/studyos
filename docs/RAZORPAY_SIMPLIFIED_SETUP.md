# Razorpay setup for this project

The gateway remains in **Test mode**. Existing Test credentials were preserved. Live credentials are not configured, and no live payment was attempted.

## Everyday controls

Open Admin → Razorpay Gateway → Setup & testing.

- Test and Live are separate server-side credential profiles. Saving one never overwrites the other.
- Verify & save authenticates the credential pair against Razorpay before accepting it.
- Once a profile is saved, use its mode card to switch. Live also requires a webhook secret.
- Blank secret fields retain saved values. Changing a Key ID requires its matching secret.
- The Test checkout button always uses Test keys, even while student checkout is in Live mode.
- The INR 1 diagnostic uses the real Razorpay sandbox and does not grant membership or add student revenue. Complete it with the test payment details documented by Razorpay.

## What a webhook does

Razorpay sends a signed server-to-server message when a payment is captured. This lets the backend recover membership activation if the student closes checkout before its browser callback completes. It is different from the browser callback and from the API Key Secret.

After deploying the backend at the confirmed HTTPS origin, configure these URLs in Razorpay Dashboard → the corresponding mode → Webhooks:

| Mode | Webhook URL |
| --- | --- |
| Test | https://study.ayurvedasidhi.com/api/payment/razorpay/webhook/test |
| Live | https://study.ayurvedasidhi.com/api/payment/razorpay/webhook/live |

1. Select the matching Test or Live mode in both dashboards.
2. Generate a webhook secret in our credential form and copy it before saving.
3. Add the URL in Razorpay and enter that same secret there. Save the secret in our form too.
4. Subscribe to `payment.captured` and `order.paid`.
5. Complete a sandbox payment and check Razorpay delivery logs and our last signed-event status.

Saving settings here does not create the webhook in the external Razorpay account. Localhost cannot receive Razorpay deliveries. The public backend has not been deployed or verified by this local development task. The last signed-event indicator shows signature-valid receipt, not a promise that every event activates a membership. Unknown orders do not grant access.

Do not regenerate a working webhook secret casually: retries from before rotation may have been signed using the earlier secret. Finish/reconcile outstanding payments before rotating credentials within a mode.

## Branding

Use Brand & checkout to set the public brand name and upload a square PNG/JPEG/WebP icon. The server validates the file format, assigns a random filename, and stores it under `public/assets/checkout-branding`. Include these uploaded assets when deploying. Razorpay receives an absolute URL on the public deployment origin; that URL must be reachable over HTTPS. Changing the display name does not change the bank statement descriptor or merchant identity maintained by Razorpay.

## Server deployment checklist

- Set production `NODE_ENV`/`APP_ENV` and a strong private `AUTH_SESSION_SECRET`.
- Preserve the private `RAZORPAY_ENCRYPTION_KEY` configured for this database in the host's server environment/secret manager. Do not commit or expose it. A different key cannot decrypt existing credentials. Back it up securely with the database recovery process.
- Deploy the API, persistent database, and uploaded brand assets at https://study.ayurvedasidhi.com.
- Confirm HTTPS and reverse-proxy routing to `/api/*`; webhook POSTs must reach Express with the original JSON bytes.
- Keep secrets server-only. The public Key ID is expected at checkout; Key Secrets and webhook secrets are never returned to the frontend.
- Configure Test webhook delivery and complete the real sandbox popup flow.
- Enter the Live Key ID, its matching secret and a distinct Live webhook secret in the Live form. Verify & save, register the Live webhook, and then select Live payments.
- Confirm account activation/payment methods and capture settings in Razorpay. Do not assume displayed brand logos enable every method on the merchant account.

## Audit evidence and limits

- 16 isolated tests cover encrypted storage/tamper detection, environment isolation, mode mismatch rejection, old-order mode migration, raw-body webhook signatures, pricing/coupon rules and captured-payment validation.
- The preserved Test credentials authenticated against Razorpay's read-only API (HTTP 200).
- Anonymous requests to settings, mode changes, credential saves, logo upload and diagnostic order/verification endpoints were rejected (HTTP 401).
- Unsigned Test webhook POSTs were rejected (HTTP 400).
- The public checkout configuration has no secret fields.
- Checkout was visually checked at desktop and 390px mobile viewport; no horizontal overflow, and all five payment-brand marks loaded.
- Production build passed. The operator reported sandbox popup success. Independent confirmation in this local diagnostic table is pending: no diagnostic row was present when checked, so the exact browser address was requested. Do not treat that report as a confirmed local database write. Public webhook delivery cannot be verified before deployment. Live payments were not tested because Live credentials are not available.

References: [Razorpay integration](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/), [Razorpay webhook verification](https://razorpay.com/blog/payment-gateway-webhooks-india/). Payment-brand SVGs are from the [Simple Icons source repository](https://github.com/simple-icons/simple-icons); they are display marks, not a declaration that every merchant payment method is enabled.
