# Student Membership & Payment State Machine

**Application**: Ayurvedasidhi  
**Target Domain**: `https://study.ayurvedasidhi.com`  
**Revision Date**: November 16, 2026

---

## 1. Student Onboarding & Membership State Transitions

```
[Visitor / Unregistered Scholar]
       │
       ▼
   Register / Sign In  (Students table: onboarding_state = 'registered')
       │
       ▼
   Select Membership Plan (1M, 3M, 6M, or 12M Academic Complete)
       │
       ▼
   Create Order (payment_orders table: status = 'pending')
       │
       ▼
   Razorpay Standard Checkout (UPI, Cards, Netbanking)
       │
       ├─ Payment Declined ────> status = 'failed' (No membership created, retry offered)
       │
       ▼
   Payment Verified / Captured
       │
       ▼
   Atomic Activation:
     1. payment_orders.status = 'completed'
     2. memberships record created (status = 'active', calendar-accurate expiry)
     3. students.onboarding_state = 'completed'
     4. payment_events record logged (is_reconciled = 1)
     5. transactional_notifications email dispatched
       │
       ▼
   Active Scholar (Entitled to HD video lectures, 21k MCQs, synoptic PDF notes)
```

---

## 2. Calendar-Accurate Expiry Calculation (`calculateCalendarExpiry`)

Ayurvedasidhi subscriptions operate on calendar months rather than a rigid 30-day block, ensuring students receive full month value regardless of whether months contain 28, 30, or 31 days.
- **Example**: A 12-month membership starting on March 15, 2026 expires on March 15, 2027.
- **Month-end clamping**: A subscription starting on August 31 for 1 month clamps to September 30.
- **Stacking logic**: Multiple active plans stack sequentially without lost days.

