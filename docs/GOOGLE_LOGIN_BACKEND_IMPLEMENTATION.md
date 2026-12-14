# Ayurvedasidhi Google Authentication — Backend Architecture & Implementation

## 1. System Overview

The Google Login backend provides secure server-side cryptographic token verification, database-driven configuration management, and student account resolution for the **Ayurvedasidhi Learning Platform**.

```
[Student / Browser]
        │
        │ 1. GIS Popup Authenticates with Google
        ▼
   Google ID Token (JWT)
        │
        │ 2. POST /api/auth/google { credential }
        ▼
[Node.js / Express Server]
        │
        │ 3. Fetch trusted Client ID from MySQL (`authentication_settings`)
        ▼
[google-auth-library: OAuth2Client]
        │
        │ 4. Download Google Public Keys (JWKS) & Verify Cryptographic Signature
        ▼
[Verified Token Claims]
  - aud: matches trusted Client ID
  - iss: accounts.google.com
  - exp: valid
  - email_verified: true
  - sub: immutable Google User ID
        │
        │ 5. resolveGoogleStudent(googleProfile)
        ▼
[MySQL / SQLite Database]
  ├─ user_auth_identities (Find by sub)
  ├─ students (Create or link)
  └─ memberships (Query active status)
        │
        │ 6. Issue Application Session Token
        ▼
{ status: true, token, student, hasActiveMembership }
```

---

## 2. Token Cryptographic Verification Pipeline

The service utilizes Google's official Node.js library (`google-auth-library`).

```javascript
import { OAuth2Client } from 'google-auth-library';

export async function verifyGoogleIdToken(idToken, options = {}) {
  const { explicitClientId = null, isTest = false } = options;
  const currentSettings = getGoogleAuthSettings();
  const trustedClientId = explicitClientId || currentSettings.clientId;

  if (!trustedClientId) {
    throw new Error('Google Client ID is not configured on the server.');
  }

  if (!isTest && !currentSettings.isEnabled) {
    throw new Error('Google Sign-In is currently disabled by institute administration.');
  }

  const client = new OAuth2Client(trustedClientId);

  const ticket = await client.verifyIdToken({
    idToken,
    audience: trustedClientId
  });

  const payload = ticket.getPayload();

  // Enforce Claims Assertions
  if (payload.aud !== trustedClientId) {
    throw new Error('Token audience mismatch.');
  }
  if (payload.iss !== 'accounts.google.com' && payload.iss !== 'https://accounts.google.com') {
    throw new Error('Invalid token issuer.');
  }
  if (!payload.email_verified) {
    throw new Error('Google account email is not verified.');
  }
  if (!payload.sub) {
    throw new Error('Missing permanent subject ID.');
  }

  return {
    sub: payload.sub,
    email: payload.email.toLowerCase().trim(),
    emailVerified: true,
    fullName: payload.name || payload.email.split('@')[0],
    picture: payload.picture || null
  };
}
```

---

## 3. Account Resolution & Linking Lifecycle

When a verified Google credential is received, `resolveGoogleStudent()` executes the following deterministic lifecycle:

```
                      [Verified Google Profile]
                                  │
                  Query user_auth_identities by sub?
                                 / \
                                /   \
                             Yes     No
                             /         \
              [Existing Google User]   Query students by email?
              - Update last_login_at           / \
              - Return student record        /     \
                                           Yes      No
                                           /          \
                       [Link to Existing Student]   [Create New Student]
                       - Insert user_auth_identities - Insert students (role: student)
                       - Preserve memberships        - Insert user_auth_identities
                       - Return student record       - Return student record
```

### Safety Guarantees:
- **No Overwrite**: Existing passwords, enrolled courses, and memberships are strictly preserved.
- **Zero Auto-Pro**: Newly created Google students receive `onboarding_state: 'verified_pending_payment'` with standard free permissions until a paid plan is purchased through Razorpay.

---

## 4. API Endpoints Specification

### 4.1 Public Configuration Endpoint
- **Route**: `GET /api/public/auth/providers`
- **Access**: Public
- **Response**:
```json
{
  "status": true,
  "environment": "development",
  "providers": {
    "google": {
      "enabled": true,
      "clientId": "1084291829102-abc123xyz.apps.googleusercontent.com",
      "providerName": "Google Identity Services (GIS)"
    },
    "password": { "enabled": true, "providerName": "Email and Password" },
    "emailOtp": { "enabled": true, "providerName": "Fast Email OTP Login" }
  }
}
```

### 4.2 Public Google Authentication Endpoint
- **Route**: `POST /api/auth/google`
- **Access**: Public
- **Request Body**:
```json
{
  "credential": "eyJhbGciOiJSUzI1NiIsImtpZCI..."
}
```
- **Success Response (HTTP 200)**:
```json
{
  "status": true,
  "message": "Signed in with Google successfully.",
  "token": "jwt_mock_student_goog_1794826800_123",
  "student": {
    "id": "student_goog_1794826800",
    "email": "scholar@example.com",
    "fullName": "Dr. Scholar",
    "academicStatus": "Enrolled Scholar",
    "examGoal": "AIAPGET & BAMS Complete",
    "avatarUrl": "https://lh3.googleusercontent.com/...",
    "emailVerified": true,
    "onboardingState": "verified_pending_payment"
  },
  "hasActiveMembership": false,
  "isNewUser": true,
  "newlyLinked": true
}
```
- **Failure Responses**:
  - `400 Bad Request`: Missing credential or token verification failed.
  - `503 Service Unavailable`: Google Sign-In is disabled or unconfigured in admin settings.

### 4.3 Admin Settings Endpoint
- **Route**: `GET /api/admin/auth/google/settings`
- **Access**: Admin Token Required (`requireAdminAuth`)
- **Returns**: Active Client ID, enabled state, registered origins, and test history.

### 4.4 Admin Update Settings Endpoint
- **Route**: `PUT /api/admin/auth/google/settings`
- **Access**: Super Admin / Admin
- **Request Body**:
```json
{
  "clientId": "1084291829102-abcdef123.apps.googleusercontent.com",
  "isEnabled": true,
  "environment": "development"
}
```
- **Returns**: Updated settings record and logs event in `admin_audit_logs`.

### 4.5 Admin Test Verification Endpoint
- **Route**: `POST /api/admin/auth/google/test-verify`
- **Access**: Super Admin / Admin
- **Request Body**:
```json
{
  "credential": "<raw_id_token>",
  "clientId": "<client_id>"
}
```
- **Returns**: Verification outcome without altering student records. Updates `last_tested_at` and `last_test_status`.

### 4.6 Admin Activity Logs Endpoint
- **Route**: `GET /api/admin/auth/activity?limit=50`
- **Access**: Super Admin / Admin
- **Returns**: Chronological list of authentication attempts, origins, and diagnostic reasons.

