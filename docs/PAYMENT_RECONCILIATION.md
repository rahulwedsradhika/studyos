# Payment Reconciliation & Disaster Recovery Runbook

**Application**: Ayurvedasidhi  
**Target Domain**: `https://study.ayurvedasidhi.com`  
**Revision Date**: November 16, 2026

---

## 1. Handling Asynchronous & Delayed Webhooks

In real-world networks, Razorpay webhooks may experience transient delivery delays while a student has already returned to the browser.

### Automatic Client-Side Recovery
1. When student checkout completes, frontend calls `POST /api/payments/razorpay/verify`.
2. The endpoint verifies the checkout signature immediately and activates the membership.
3. When the delayed webhook arrives later, the webhook handler detects that `order.status === 'completed'` and returns `{ status: 'ok', deduplicated: true }`.
4. The student is never double-charged and receives immediate access.

### Fallback Status Polling
If both verify call and webhook are delayed by network interruptions:
1. Student dashboard or onboarding calls `GET /api/payments/status/:orderId`.
2. The backend queries order status from MySQL.
3. If order remains pending, the student is shown "Payment Processing — Verifying with Gateway" without prompting for a new payment.

---

## 2. Server Temporary Outage Recovery

If the application server restarts while a webhook is delivered:
1. Razorpay automatically retries webhook delivery with exponential backoff (up to 24 hours).
2. Once the server reboots, the retry is received, validated against `req.rawBody`, and processed idempotently.
3. Staff can also view pending orders in `/admin/reports` and trigger status reconciliation.

