# Razorpay Webhook Security & Idempotency Specification

**Target Endpoint**: `https://study.ayurvedasidhi.com/api/payments/razorpay/webhook`  
**Revision Date**: November 16, 2026

---

## 1. Webhook Signature Verification

Razorpay transmits the cryptographic HMAC SHA-256 hash in the `X-Razorpay-Signature` request header.

### Raw Body Requirement
Node.js JSON body parsers alter JSON whitespace and key ordering during parsing. To guarantee exact byte-for-byte signature verification, `server/index.js` captures the raw request buffer:
```javascript
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
```
Verification calculation:
```javascript
const signature = req.headers['x-razorpay-signature'];
const rawBuffer = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(req.body);
const expectedSig = crypto
  .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
  .update(rawBuffer)
  .digest('hex');

if (expectedSig !== signature) {
  return res.status(400).json({ status: false, error: 'Invalid webhook signature' });
}
```

---

## 2. Event Deduplication & Idempotency

Webhooks may be retried by Razorpay upon temporary network timeouts.
1. Each event contains an event identifier in `x-razorpay-event-id` (or `req.body.id`).
2. The endpoint checks `payment_events` for an existing record:
```javascript
const existing = db.prepare('SELECT id, is_reconciled FROM payment_events WHERE id = ?').get(eventId);
if (existing && existing.is_reconciled) {
  return res.status(200).json({ status: 'ok', deduplicated: true, eventId });
}
```
3. A duplicate delivery returns HTTP 200 immediately and will **never** activate a second membership or extend the subscription twice.

---

## 3. Out-of-Order Delivery Protection

In distributed networks, an older event (such as `payment.authorized`) may arrive after `order.paid` has already completed the order.
- The webhook handler checks the existing `order.status`.
- If `order.status === 'completed'`, it records the audit event but never downgrades the order status or revokes student entitlements.

