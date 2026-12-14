# Pratyaksh Ayurveda V3 — Membership State Machine

## 1. Overview

The Pratyaksh Ayurveda platform enforces a deterministic, 6-state student lifecycle model. Every request to the platform routes through `StudentStateGuard`, which inspects the authenticated student's database status and renders the appropriate interface.

---

## 2. State Transition Diagram

```mermaid
stateDiagram-v2
    [*] --> anonymous : Visitor lands on site

    anonymous --> email_verification_pending : Submits registration
    anonymous --> active_membership : Sign in with active account
    anonymous --> membership_expired : Sign in with expired account

    email_verification_pending --> awaiting_payment : Verifies 6-digit OTP
    awaiting_payment --> active_membership : Payment verified (checkout complete)

    active_membership --> expiring_soon : Expiry <= 7 days
    expiring_soon --> active_membership : Renews plan (no-loss extension)
    expiring_soon --> membership_expired : Expiry date reached

    membership_expired --> active_membership : Re-subscribes / Renews plan

    active_membership --> suspended : Administrative action
    membership_expired --> suspended : Administrative action
    suspended --> [*]
```

---

## 3. State Definitions & Route Permissions

| State | Condition | Allowed Routes | Gated Interface |
|---|---|---|---|
| `anonymous` | No token in `localStorage` or visitor session | `/`, `/pricing`, `/login`, `/register`, `/onboarding`, `/forgot-password`, `/reset-password` | **Classroom Gate**: Prompts user to Sign In or Enroll. |
| `email_verification_pending` | User created via registration form, OTP code not yet confirmed | `/onboarding?step=verify` | **Verification Gate**: Displays 6-digit code entry screen. |
| `awaiting_payment` | User verified, but no active subscription record exists in `memberships` table | `/onboarding?step=payment`, `/membership`, `/profile` | **Activation Gate**: Highlights chosen plan and presents test checkout. |
| `active_membership` | Membership status is `'active'` and `expiry_date > NOW()` | **All learning routes** (`/app`, `/courses`, `/tests`, `/performance`, `/bookmarks`, etc.) | **Unrestricted Access**: Full classroom unlocked. |
| `expiring_soon` | `active_membership` where `days_remaining <= 7` | **All learning routes** + renewal alert banner | **Classroom + Renewal Toast**: Friendly reminder of upcoming renewal. |
| `membership_expired` | Membership `expiry_date <= NOW()` | `/membership`, `/profile`, `/settings` | **Dignified Renewal Gate**: Notes and bookmarks remain safe; prompts renewal to resume videos/exams. |
| `suspended` | `status == 'suspended'` in `students` table | None (all authenticated routes blocked) | **Administrative Review Gate**: Displays helpline contact info. |

---

## 4. Calendar-Month Expiration Calculation

Unlike naive `days * 86400` calculations which drift due to 28, 29, 30, and 31-day months, Pratyaksh Ayurveda V3 implements strict **calendar-month clamping**:

```javascript
export function calculateCalendarExpiry(startDate, durationMonths) {
  const d = new Date(startDate);
  const targetMonth = d.getMonth() + Number(durationMonths);
  const originalDate = d.getDate();

  d.setMonth(targetMonth);

  // If date rolled over into next month (e.g. Jan 31 + 1 month -> March 3), clamp to last day of Feb
  if (d.getDate() !== originalDate) {
    d.setDate(0);
  }

  return d.toISOString();
}
```

### Edge Cases Handled:
- **Jan 31 + 1 Month (Leap Year)**: Correctly lands on **Feb 29**.
- **Jan 31 + 1 Month (Non-Leap Year)**: Correctly lands on **Feb 28**.
- **Aug 31 + 1 Month**: Correctly lands on **Sept 30**.
- **Early Renewal (No-Loss Guarantee)**: If student renews with 14 days remaining on an active 6-month plan, `startDate` is anchored to the **existing expiry date**, not current timestamp. Zero paid days are forfeited.

