# Payment & Subscription Database Schema Specification

**Application**: Ayurvedasidhi  
**Database**: Hostinger MySQL / MariaDB 10.5+  
**Target Domain**: `https://study.ayurvedasidhi.com`  
**Revision Date**: November 16, 2026

---

## 1. Relational Payment Schema

The financial and entitlement ledger comprises 5 tightly integrated tables in `database/schema.sql`:

```
                       +-------------------+
                       |     students      |
                       +---------+---------+
                                 │
                 ┌───────────────┴───────────────┐
                 ▼                               ▼
       +------------------+             +-----------------+
       |  payment_orders  |             |   memberships   |
       +---------+--------+             +--------+--------+
                 │                               ▲
                 ▼                               │
       +------------------+                      │
       |  payment_events  |──────────────────────┘
       +------------------+   (Reconciliation Link)
```

---

## 2. Table Specifications

### A. `payment_orders`
Stores internal and Razorpay purchase orders:
- `id` (VARCHAR 191, PK): Internal order identifier (e.g. `ORD_1794645213_7HPW`).
- `student_id` (VARCHAR 191, FK): Reference to `students.id`.
- `plan_id` (VARCHAR 191): Reference to `membership_plans.id`.
- `amount` (DECIMAL 10,2): Net payable price in INR.
- `currency` (VARCHAR 16): Default `'INR'`.
- `status` (VARCHAR 64): `'pending'`, `'completed'`, `'failed'`, `'cancelled'`, `'refunded'`.
- `razorpay_order_id` (VARCHAR 191): Razorpay order reference (`order_...`).
- `razorpay_payment_id` (VARCHAR 191): Captured transaction ID (`pay_...`).
- `razorpay_signature` (TEXT): Verified checkout signature.
- `metadata` (LONGTEXT): Plan name and duration snapshot.

### B. `memberships`
Active and historical student curricular entitlements:
- `id` (VARCHAR 191, PK): Membership identifier (e.g. `MEM_1794645213`).
- `student_id` (VARCHAR 191, FK): Student receiving entitlement.
- `plan_id` (VARCHAR 191): Curricular plan code.
- `plan_name_snapshot` (VARCHAR 255): Immutable plan title at purchase time.
- `price_snapshot` (DECIMAL 10,2): Amount paid.
- `duration_months` (INT): Purchased period.
- `order_ref` (VARCHAR 191): Originating order reference.
- `start_date` (VARCHAR 64): ISO start timestamp.
- `expiry_date` (VARCHAR 64): ISO expiration timestamp.
- `status` (VARCHAR 64): `'active'`, `'expired'`, `'suspended'`, `'refunded'`.

### C. `payment_events`
Audit trail of payment actions and webhooks:
- `id` (VARCHAR 191, PK): Event ID (`x-razorpay-event-id` or internal).
- `order_id` (VARCHAR 191): Related order.
- `event_type` (VARCHAR 128): `'payment.captured'`, `'order.paid'`, `'refund.processed'`, etc.
- `payload` (LONGTEXT): Raw webhook JSON.
- `is_reconciled` (TINYINT 1): `1` if completed and activated, `0` if pending.

### D. `payment_settings`
Merchant credentials and gateway controls:
- `id` (VARCHAR 191, PK): `'default_settings'`.
- `gateway_provider` (VARCHAR 64): `'razorpay'`.
- `gateway_key_id` (VARCHAR 255): Public Razorpay Key ID.
- `gateway_key_secret` (VARCHAR 255): Private Key Secret.
- `gateway_webhook_secret` (VARCHAR 255): Dedicated webhook verification secret.
- `gateway_mode` (VARCHAR 64): `'test'` or `'live'`.
- `webhook_url` (VARCHAR 255): Canonical webhook receiver.

