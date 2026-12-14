# Ayurvedasidhi Google Authentication — Security Audit & Controls

## 1. Executive Summary

A thorough threat assessment was conducted across the **Google Identity Services (GIS)** login workflow and the **Admin Authentication Settings** interface. The architecture satisfies OWASP Top 10 recommendations, zero-trust token verification principles, and strict separation between identity authentication and subscription authorization.

---

## 2. Threat Modeling & Security Controls

### 2.1 Confused Deputy & Token Substitution Mitigation
* **Threat**: An attacker authenticates on another application using Google OAuth, extracts their ID token, and submits it to Ayurvedasidhi to impersonate an account.
* **Security Control**:
  - The backend derives the expected token audience (`aud`) strictly from the trusted, administrator-configured Client ID stored in MySQL.
  - The server explicitly checks `payload.aud === trustedClientId`. Tokens issued for any other Google Cloud project or OAuth client are rejected immediately.
  - The Client ID supplied in the HTTP request payload is **never trusted** as an authority for verification.

### 2.2 Client Secret Elimination
* **Threat**: Database breaches or client bundle decompilation exposing Google OAuth client secrets.
* **Security Control**:
  - The implementation uses the modern **Google Identity Services (GIS) Web Popup Flow**.
  - This flow relies exclusively on Google's RS256 asymmetric cryptographic signatures (public JSON Web Key Sets).
  - No Google Client Secret is stored in MySQL, `.env`, or client bundles, completely eliminating credential leak exposure.

### 2.3 Strict Format Validation & Injection Prevention
* **Threat**: Malicious administrators or attackers injecting JavaScript (`<script>`), SQL commands, or malformed URLs into the Client ID configuration.
* **Security Control**:
  - All input submitted to `PUT /api/admin/auth/google/settings` is validated against `^[0-9]+-[a-zA-Z0-9_\-]+\.apps\.googleusercontent\.com$`.
  - Characters `< > " ' ; ( ) { }` and internal whitespaces are rejected before reaching database queries.
  - Parameterized prepared statements prevent SQL injection.

### 2.4 Administrative Access & Session Isolation
* **Threat**: Normal students or external actors modifying authentication settings or toggling Google Sign-In.
* **Security Control**:
  - All `/api/admin/auth/*` endpoints require `requireAdminAuth`.
  - Admin tokens (`adm_token_...`) are signed and verified against the `admin_users` table.
  - Student tokens attempting to invoke administrative endpoints are rejected with `401 Unauthorized`.
  - Disabling Google Sign-In has **zero effect** on administrator logins, ensuring no administrative lockout can occur.

### 2.5 Membership Gate & Privilege Escalation Defense
* **Threat**: Signing in via Google automatically unlocking premium AIAPGET mock tests, video lectures, or Samhita notes without paying.
* **Security Control**:
  - Google Sign-In establishes identity verification only.
  - Access permissions to premium content are loaded exclusively from authoritative rows in `memberships` (`status = 'active' AND expiry_date > NOW()`).
  - New Google accounts are assigned `role = 'student'` and `onboarding_state = 'verified_pending_payment'`.

### 2.6 Comprehensive Audit Trail
* **Threat**: Untracked configuration tampering or unmonitored brute force attempts.
* **Security Control**:
  - Every update to `authentication_settings` records an entry in `admin_audit_logs`.
  - Every login attempt (successful or rejected) is recorded in `auth_activity_logs` with timestamp, action, IP address, and sanitized reason.

---

## 3. Automated Security Verification

The automated test suite `tests/google_auth_test.mjs` verifies the following security assertions:

| Test Item | Verification Target | Expected Result | Status |
|---|---|---|---|
| **Test 3** | Input format validation | Arbitrary URLs rejected | **PASSED** |
| **Test 4** | XSS prevention | `<script>` tags in Client ID rejected | **PASSED** |
| **Test 8** | Admin API protection | Malformed Client ID rejected with 400 | **PASSED** |
| **Test 13** | Privilege escalation | New Google student created WITHOUT paid membership | **PASSED** |
| **Test 16** | Request validation | Missing credential rejected with 400 | **PASSED** |
| **Test 17** | Token signature | Malformed/unverified credential rejected | **PASSED** |
| **Test 19** | RBAC Enforcement | Unauthenticated call rejected with 401 | **PASSED** |
| **Test 20** | Role boundary | Student token rejected on admin settings API | **PASSED** |

All 8 security assertions passed with 100% compliance.

