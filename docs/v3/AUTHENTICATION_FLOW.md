# Pratyaksh Ayurveda V3 — Authentication Flow Specification

## 1. Authentication Modalities

Pratyaksh Ayurveda V3 supports three robust authentication vectors tailored for Indian medical students:

1. **Email + Password Authentication**:
   - Secure credential entry with real-time show/hide eye toggle button.
   - Enforced client and server validation (min 8 chars, mixed case, numbers/symbols).
   - Password hash verification (PBKDF2/Argon2/Bcrypt or Supabase Auth).
2. **Passwordless Email OTP (Fast Login & Verification)**:
   - 6-digit numeric verification code dispatched to student's inbox.
   - Auto-advancing digit inputs with paste event interceptor.
   - 45-second anti-spam cooldown and 10-minute expiry window.
3. **Google Social Sign-In (OAuth 2.0 / OpenID Connect)**:
   - 1-click authentication via Supabase Auth client (`supabase.auth.signInWithOAuth`).
   - Seamless local fallback for development/sandbox testing.
4. **Demo Scholar Fast Access (Reviewer & Testing Gateway)**:
   - Instant access via pre-seeded `scholar@pratyakshayurveda.com` account with active 12-month membership.

---

## 2. Token Architecture & Storage

- **Storage Key**: `localStorage.getItem('ayur_auth_token')`
- **User Cache Key**: `localStorage.getItem('ayur_local_learner')`
- **Format**:
  - Production (Supabase): Standard JWT issued by Supabase GoTrue authentication daemon with RSA-256 signature.
  - Development / Sandbox: Structured mock JWT `jwt_mock_student_<timestamp>_<uuid>` containing verified user ID and expiration claims.
- **Authorization Header**:
  - Sent with all protected API calls: `Authorization: Bearer <token>`
  - Server middleware `getAuthenticatedStudent(req)` validates and extracts the caller's student ID before executing queries.

---

## 3. Password Recovery & Reset Flow

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant UI as /forgot-password
    participant ResetUI as /reset-password
    participant API as Backend Auth Service
    participant Email as Mail Delivery

    Student->>UI: Submits registered email
    UI->>API: POST /api/auth/forgot-password {email}
    Note over API: Lookup student & generate 32-byte hex token<br/>Save to reset_tokens table with 1hr expiry
    API->>Email: Deliver secure reset URL with ?token=...
    API-->>UI: 200 OK (Generic safe message: "If registered, link has been sent")
    Student->>ResetUI: Opens link with token
    ResetUI->>Student: Shows New Password + Confirm Password + Strength Meter
    Student->>ResetUI: Submits new strong password
    ResetUI->>API: POST /api/auth/reset-password {token, newPassword}
    API->>API: Verify token expiry & hash new password
    API-->>ResetUI: 200 OK {status: true, message: "Password updated"}
    ResetUI->>Student: Shows success banner + "Sign In to Platform" button
```

### Security Considerations:
- **Non-Enumeration**: The `POST /api/auth/forgot-password` endpoint returns a success status regardless of whether the email exists in the database, preventing account harvesting.
- **Single-Use Tokens**: Reset tokens are immediately revoked after successful password modification.
- **Input Sanitization**: Password inputs use HTML5 password fields with accessible SVG toggles; plaintext passwords are never logged in server debug statements.

---

## 4. Session Termination & Sign Out

- **Trigger Points**:
  - Student Profile Menu -> "Log Out"
  - Mobile Workspace Sheet (`MoreSheet`) -> "Sign Out"
- **Process**:
  1. Client sends `POST /api/auth/logout`.
  2. Client purges `ayur_auth_token` and `ayur_local_learner` from `localStorage`.
  3. Context state (`user`, `membership`, `studentState`) is reset to `null` and `'anonymous'`.
  4. User is redirected to `/login` with an informational toast.

