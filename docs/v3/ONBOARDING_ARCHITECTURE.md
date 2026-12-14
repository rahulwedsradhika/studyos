# Pratyaksh Ayurveda V3 — Student Onboarding Architecture

## 1. Executive Summary

The Pratyaksh Ayurveda Version 3 onboarding architecture transforms a fragmented registration and checkout process into a seamless, high-converting, 4-stage funnel. It aligns marketing intent directly with educational platform activation.

```
+-----------------------------------------------------------------------------------------------------+
|                                   V3 UNIFIED ONBOARDING JOURNEY                                     |
+-------------------+---------------------+-------------------------+---------------------------------+
| Step 1: Plan      | Step 2: Details     | Step 3: Verify          | Step 4: Payment & Activation    |
| • 1M / 3M / 6M /  | • Full Name         | • Email OTP (6 digits)  | • Order creation (idempotent)   |
|   12M Selection   | • Phone / WhatsApp  |   or Google OAuth       | • Sandbox / Gateway verification|
| • Pricing & Value | • Academic Status   | • Verified student      | • Server-side activation        |
|   Checklist       | • Exam Goal         |   record created        | • Instant classroom entry       |
+-------------------+---------------------+-------------------------+---------------------------------+
```

---

## 2. Journey Stages & Functional Contracts

### Step 1: Membership Selection (`/onboarding?step=plan` or `/pricing`)
- **Plans Available**:
  - `plan_1m`: 1 Month Intensive (₹1,999) — Quick revision and mock test drills.
  - `plan_3m`: 3 Month Focus (₹4,999) — Targeted subject mastery and high-yield question practice.
  - `plan_6m`: 6 Month Comprehensive (₹8,999) — Complete AIAPGET curriculum coverage (Most Popular).
  - `plan_12m`: 12 Month Master Scholar (₹14,999) — Year-long foundation, Samhita deep dive, live mentoring.
- **Client Contract**:
  - Fetches plan definitions and live pricing dynamically from `GET /api/membership/plans`.
  - Supports deep-linking via query parameter (e.g. `/#/onboarding?plan=plan_6m`).
  - Sets plan in `AuthContext` state (`setSelectedPlan`).

### Step 2: Student Identity & Academic Details (`/onboarding?step=details`)
- Captures essential academic metadata required to tailor learning materials:
  - **Full Name**: Personalization across certificate badges, test results, and UI.
  - **Email Address**: Serves as the primary immutable identifier.
  - **Phone Number (+91)**: WhatsApp communication for faculty guidance and urgent exam updates.
  - **Academic Status**: BAMS 1st-4th Year, Intern, Graduated Doctor, or Faculty.
  - **Target Exam Goal**: AIAPGET 2026/2027, State AMO, UPSC AYUSH, or University Final Prof.

### Step 3: Secure Verification (`/onboarding?step=verify`)
- Zero friction dual authentication:
  - **Email OTP**: Initiates `POST /api/auth/otp/send`. Generates a cryptographically random 6-digit numeric token with a 45-second cooldown and 10-minute expiry.
  - **OTP Auto-Advance Inputs**: Six dedicated input cells with auto-focus, paste detection, and backspace navigation.
  - **Google OAuth**: Fast 1-click authentication via Supabase / Google Sign-In.
  - **Outcome**: Calls `POST /api/auth/otp/verify` or Google exchange, returning a verified student session token (`ayur_auth_token`).

### Step 4: Payment Verification & Server Activation (`/onboarding?step=payment`)
- **Server Authority**: The client never calculates prices or sets subscription expiration timestamps.
- **Idempotent Order Creation**: `POST /api/payment/checkout` creates a database record with a unique idempotency key.
- **Activation**: `POST /api/payment/verify` confirms payment, logs immutable audit events (`payment_events`), and creates/extends the student's active membership with calendar-month accuracy.
- **Post-Payment Redirect**: Seamless transition into the Student Dashboard (`/#/app`).

---

## 3. Data Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant UI as Onboarding UI (React)
    participant AuthCtx as AuthContext
    participant API as Backend API (Express)
    participant DB as Database (SQLite/Supabase)

    Student->>UI: Select Plan (e.g. 6M)
    UI->>AuthCtx: setSelectedPlan('plan_6m')
    Student->>UI: Fill Name, Email, Phone, Exam Goal
    Student->>UI: Request OTP
    UI->>API: POST /api/auth/otp/send {email}
    API->>DB: Store hashed OTP with expires_at (now + 10m)
    API-->>UI: 200 OK (OTP dispatched)
    Student->>UI: Enters 6-digit OTP
    UI->>API: POST /api/auth/otp/verify {email, otp, studentDetails}
    API->>DB: Validate OTP & Upsert Student
    API-->>UI: 200 OK {token, student, studentState: "awaiting_payment"}
    UI->>API: POST /api/payment/checkout {planId: "plan_6m"}
    API->>DB: Look up plan price & Insert payment_order (pending)
    API-->>UI: 200 OK {orderId: "ORD_..."}
    Student->>UI: Clicks "Complete Test Payment"
    UI->>API: POST /api/payment/verify {orderId}
    API->>DB: Calculate calendar-month expiry, update order to "completed", insert membership
    API-->>UI: 200 OK {status: true, membership: {...}, studentState: "active_membership"}
    UI->>Student: Welcome screen & instant transition to /app
```

---

## 4. Recovery & Re-entry Scenarios

1. **User drops off before payment**:
   - The verified student record remains in `awaiting_payment` state.
   - Upon next sign-in via `/login`, `StudentStateGuard` detects `awaiting_payment` and automatically presents the payment completion screen with the previously selected plan.
2. **User loses connection during verification**:
   - Resend OTP is unlocked after 45 seconds with clear timer feedback.
   - Previous email and academic form inputs remain stored in transient session memory.
3. **Existing student re-enrolling**:
   - If an existing student signs up via `/register` or `/onboarding`, the backend recognizes the email, logs them in, and directs them to extend their membership with no loss of remaining days.

