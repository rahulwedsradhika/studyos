# Pratyaksh Ayurveda V3 — Payment & Subscription Architecture

## 1. Architectural Principles

1. **Server-Side Financial Authority**:
   - The browser never specifies price, tax, or duration to payment endpoints.
   - The client submits only a `planId` (e.g. `plan_6m`); the server looks up the trusted price and duration from the `membership_plans` database table.
2. **Idempotency & Duplicate Prevention**:
   - Orders are assigned a unique cryptographic idempotency key: `IDEMP_<studentId>_<planId>_<timestamp>`.
   - Repeated clicks or network retries do not create multiple charges or duplicate memberships.
3. **Immutable Payment Ledger (`payment_events`)**:
   - Every state change (`checkout_created`, `payment_authorized`, `membership_activated`, `renewal_extended`) is recorded in an append-only audit log table.
4. **Seamless Transition between Sandbox and Production**:
   - Unified checkout API works with Mock / Sandbox Gateway for automated testing and seamlessly switches to Razorpay / Cashfree / Stripe via standard environment variables.

---

## 2. Payment Data Model & Relations

```mermaid
erDiagram
    students ||--o{ memberships : holds
    students ||--o{ payment_orders : initiates
    membership_plans ||--o{ memberships : defines
    membership_plans ||--o{ payment_orders : prices
    payment_orders ||--o{ payment_events : logs

    students {
        string id PK
        string email
        string full_name
        string phone
        string academic_status
        string exam_goal
    }

    membership_plans {
        string id PK
        string name
        int duration_months
        int price
        json features
    }

    memberships {
        string id PK
        string student_id FK
        string plan_id FK
        datetime start_date
        datetime expiry_date
        string status
    }

    payment_orders {
        string id PK
        string student_id FK
        string plan_id FK
        int amount
        string currency
        string status
        string idempotency_key
    }

    payment_events {
        string id PK
        string order_id FK
        string event_type
        json payload
        datetime created_at
    }
```

---

## 3. Checkout & Verification Lifecycle

### Phase 1: Order Initialization
`POST /api/payment/checkout`
- **Request Body**: `{ planId: "plan_6m" }`
- **Backend Action**:
  - Validates `Authorization: Bearer <token>`.
  - Reads plan from `membership_plans` where `id = 'plan_6m'`.
  - Creates pending `payment_orders` row:
    - `id`: `ORD_1794589054824_xyz`
    - `amount`: `8999`
    - `currency`: `INR`
    - `status`: `pending`
  - Logs `payment_events` entry (`checkout_created`).
- **Response**: `{ status: true, order: { id: "ORD_...", amount: 8999, currency: "INR" } }`

### Phase 2: Gateway Execution & Server Verification
`POST /api/payment/verify`
- **Request Body**:
  ```json
  {
    "orderId": "ORD_1794589054824_xyz",
    "paymentDetails": {
      "payment_method": "UPI / NetBanking Sandbox",
      "reference": "TXN_MOCK_998812"
    }
  }
  ```
- **Backend Action**:
  - Validates caller ownership of order.
  - Checks that order status is `pending` (rejects replay attacks).
  - Updates order status to `completed`.
  - Checks if student has existing active membership:
    - If active and `existing.expiry_date > now`: sets new `start_date` to `existing.expiry_date` (No-loss renewal).
    - If no active membership: sets `start_date` to `now`.
  - Calculates `expiry_date` using `calculateCalendarExpiry(startDate, plan.duration_months)`.
  - Upserts membership record with status `'active'`.
  - Logs `payment_events` entry (`membership_activated`).
- **Response**: `{ status: true, membership: {...}, message: "Membership activated successfully!" }`

---

## 4. Official Membership Plans

| Plan ID | Plan Name | Duration | Price (INR) | Features |
|---|---|---|---|---|
| `plan_1m` | 1 Month Intensive | 1 Month | ₹1,999 | AIAPGET Rapid Revision, High-Yield Q-Bank, Practice Mock Exams |
| `plan_3m` | 3 Month Focus | 3 Months | ₹4,999 | Full Video Lectures, Samhita Notes, Subject Modules, Doubt Support |
| `plan_6m` | 6 Month Comprehensive | 6 Months | ₹8,999 | Complete AIAPGET Syllabus, Video Vault, Timed Mock Exams, Tasks |
| `plan_12m` | 12 Month Master Scholar | 12 Months | ₹14,999 | All Access Pass, Live Webinars, Samhita Deep-Dive, 1-on-1 Mentoring |

