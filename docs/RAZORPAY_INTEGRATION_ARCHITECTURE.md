# Razorpay Integration Architecture & Order Flow

**Application**: Ayurvedasidhi Learning Platform  
**Target Domain**: `https://study.ayurvedasidhi.com`  
**Revision Date**: November 16, 2026

---

## 1. End-to-End Architectural Diagram

```
[Student Browser]                 [Express Backend]                     [Razorpay Servers]
       │                                  │                                     │
       │ 1. Selects Plan                  │                                     │
       ├─────────────────────────────────>│                                     │
       │ POST /api/payments/razorpay/order│ 2. Fetch authoritative price from DB │
       │                                  │ 3. Generate internal order ID        │
       │                                  ├────────────────────────────────────>│
       │                                  │ Razorpay Orders API (Amount in Paise)│
       │                                  │<────────────────────────────────────┤
       │                                  │ Returns rzp_order_id                 │
       │<─────────────────────────────────┤                                     │
       │ 4. Order created { orderId, rzp }│                                     │
       │                                  │                                     │
       │ 5. Opens Razorpay Checkout Modal │                                     │
       ├──────────────────────────────────┼────────────────────────────────────>│
       │ (UPI, Cards, Netbanking)         │                                     │
       │<─────────────────────────────────┼─────────────────────────────────────┤
       │ 6. Payment Success (Signature)   │                                     │
       │                                  │                                     │
       │ 7. Verify Signature              │                                     │
       ├─────────────────────────────────>│                                     │
       │ POST /api/payments/razorpay/verify 8. Verify HMAC-SHA256 signature     │
       │                                  │ 9. Activate membership in MySQL     │
       │<─────────────────────────────────┤                                     │
       │ 10. Unlocked Student Dashboard   │                                     │
       │                                  │                                     │
       │                                  │ 11. Async Webhook (order.paid)      │
       │                                  │<────────────────────────────────────┤
       │                                  │ 12. Deduplicate & Reconcile in DB   │
       │                                  ├────────────────────────────────────>│
       │                                  │ 13. Returns HTTP 200 {"status":"ok"}│
```

---

## 2. Security Safeguards

1. **Client Price Tampering Immunity**:
   - The browser never supplies the payment amount or subscription duration.
   - The backend looks up the plan ID in `membership_plans` and computes the exact price in paise (`plan.price * 100`).
2. **Cryptographic Signature Verification**:
   - When the student returns from checkout:
   ```js
   const generatedSignature = crypto
     .createHmac('sha256', secret)
     .update(`${razorpayOrderId}|${razorpayPaymentId}`)
     .digest('hex');
   ```
   - Only matching signatures result in membership activation.
3. **No-Loss Stacking Renewal Logic**:
   - If a student already has an active membership expiring in the future, the new membership `start_date` begins at the existing `expiry_date`. The student loses zero paid days.

