# Ayurvedasidhi Email Center — Security Audit & Controls

## 1. Executive Summary

A comprehensive security audit of the **Ayurvedasidhi Admin Email Center** was conducted across the backend dispatch pipelines, database storage models, API endpoints, and frontend user interfaces. The implementation adheres to OWASP guidelines, zero-trust credential storage, and RFC 5322 email transmission standards.

---

## 2. Threat Modeling & Security Controls

### 2.1 Credential & Secret Isolation
* **Threat**: Malicious actors or unauthorized database dumps exposing the Hostinger mailbox password.
* **Control**:
  - The mailbox password is **never written to SQLite or MySQL**.
  - `email_settings` table stores only non-sensitive configuration parameters (host, port, sender email, display name).
  - The backend reads `process.env.SMTP_PASSWORD` directly into memory.
  - The API endpoint (`GET /api/admin/email/settings`) masks the password status, returning only `{ passwordConfigured: true, passwordStatus: 'Configured in Server ENV' }`. Under no circumstances is the plaintext or hashed secret sent to the browser.

### 2.2 Strict Role-Based Access Control (RBAC)
* **Threat**: Non-admin users or students executing test sends or inspecting communication logs.
* **Control**:
  - All `/api/admin/email/*` routes require the `requireAdminAuth` middleware.
  - Requests must provide an authoritative JWT signed with `ADMIN_JWT_SECRET`.
  - Student tokens (signed with `JWT_SECRET`) attempting to invoke administrative email endpoints are rejected immediately with `403 Forbidden`.
  - Missing authentication headers return `401 Unauthorized`.
  - High-privilege actions (updating SMTP settings, editing system templates) are restricted to `super_admin` roles.

### 2.3 CRLF (Carriage Return / Line Feed) Header Injection Prevention
* **Threat**: Attackers injecting `\r` or `\n` into recipient or subject fields to add arbitrary `Bcc:`, `Cc:`, or rewrite headers for spam campaigns.
* **Control**:
  - The `sendEmail()` routine in `server/emailService.js` actively validates all email addresses against RFC 5322 regex rules.
  - `recipient` and `subject` parameters are sanitized to strip any newline (`\r`, `\n`) sequences before passing them to the Nodemailer transporter.
  - Unsanitized multi-line headers are rejected with a validation error.

### 2.4 Sensitive Token & OTP Redaction
* **Threat**: Verification codes, one-time passwords (OTPs), or password reset hashes being permanently stored in plaintext logs and visible to any admin inspecting email logs.
* **Control**:
  - When storing dispatches in `email_logs.body_preview`, the service replaces one-time security codes with `[REDACTED OTP]`.
  - Passwords and authentication secrets are excluded from log storage.
  - This ensures administrative audit logs remain useful without compromising student account security.

### 2.5 Transport Layer Security (TLS/SSL)
* **Threat**: Man-in-the-Middle (MitM) attacks intercepting unencrypted SMTP traffic on transit between our server and Hostinger's mail servers.
* **Control**:
  - The transporter enforces **Implicit SSL/TLS** on port 465 (`secure: true`).
  - Strict certificate verification is enabled (`rejectUnauthorized: true`).
  - Minimum protocol version is constrained to `TLSv1.2` or higher.
  - Self-signed or mismatched certificates are immediately rejected, aborting the connection.

### 2.6 Cross-Site Scripting (XSS) in Email Previews
* **Threat**: Malicious HTML inside template bodies executing arbitrary JavaScript in the admin's browser during preview.
* **Control**:
  - The frontend template preview modal renders HTML inside a sandboxed `<iframe>` container without `allow-scripts` or `allow-same-origin` privileges.
  - Content-Security-Policy (CSP) prevents unauthorized script execution in the admin dashboard context.

---

## 3. Automated Security Test Results

The test suite `tests/email_center_test.mjs` verifies the following security assertions:

| Test Item | Verification Target | Expected Result | Status |
|---|---|---|---|
| **Test 8** | `GET /api/admin/email/settings` | Password omitted from JSON response | **PASSED** |
| **Test 9** | `GET /api/admin/email/settings` | Password status masked as Configured/Missing | **PASSED** |
| **Test 11** | Missing `SMTP_PASSWORD` handling | Returns clean structured diagnostic, does not crash | **PASSED** |
| **Test 24** | Unauthenticated request to `/api/admin/email/*` | HTTP 401 Unauthorized returned | **PASSED** |
| **Test 25** | Student JWT submitted to `/api/admin/email/*` | HTTP 403 Forbidden returned | **PASSED** |

---

## 4. Production Security Recommendations

1. **Hostinger Mailbox Credentials**: Generate a unique, random 24-character password exclusively for `noreply@ayurvedasidhi.com`. Do not reuse passwords across services.
2. **Dedicated Cloud Secret Management**: On Hostinger Cloud or VPS hosting, inject `SMTP_PASSWORD` via environment variables rather than hardcoding in project files.
3. **Audit Log Retention**: Implement a scheduled retention policy to archive or purge `email_logs` older than 180 days to minimize data exposure.

