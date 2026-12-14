# Membership pricing and coupon protections

- Plan creation, rate/duration changes, coupon management, manual paid-access grants and gateway configuration changes require an authenticated superadmin on the server.
- Prices come from active, public database plans. Arbitrary plan identifiers are rejected rather than guessed from numbers in the input.
- Checkout ignores client amounts. Amounts are validated and calculated in paise; payment verification still requires a valid signature and captured provider payment matching the stored order, amount and currency.
- Coupon rules check active/deleted state, start/expiry dates, minimum spend, discount bounds, caps and usage limits. Quote requests require a plan ID and never use a client-submitted amount.
- Coupon reservations are created in a short SQLite write transaction before contacting Razorpay. Concurrent checkouts cannot take the same final use. Provider order-creation failure releases the reservation. Pending successful order creations retain reservations to prevent oversubscription; completion converts the reservation into a single recorded redemption.
- Deactivation and deletion prevent new uses. Deletion is soft and retains the coupon row for historical orders. Already-issued payment orders keep their quoted amount; deleting a coupon does not revoke their discount.
- The order's server-written metadata snapshots plan name and duration, so later plan changes do not alter the purchased duration during activation.
- Price changes and coupon activation/deactivation/deletion record administrator audit events. Plan price/history updates are transactional.
- Gateway review produces a quote instead of creating simulated payment orders. Direct UPI order creation requires that payment method to be enabled.

Checks: `node --test tests/membership_pricing.test.mjs tests/membership_renewal_security.test.mjs`, production build, and local HTTP rejection checks with forged credentials. These checks do not constitute a full penetration test or prove that a deployed server, administrator device or credentials cannot be compromised. No payments were created for verification.

Design reference: [OWASP transaction authorization](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html).
