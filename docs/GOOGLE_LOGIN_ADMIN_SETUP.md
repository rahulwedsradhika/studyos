# Ayurvedasidhi Admin Panel — Google Login Configuration Guide

## 1. Overview

The **Google Login Management System** enables institute administrators to configure, activate, test, and monitor **Sign in with Google** directly from the Ayurvedasidhi Administration Panel.

> [!IMPORTANT]
> **No Environment File Editing Required**: You do **NOT** need to edit `.env`, `.env.local`, or any frontend/backend source code to enter or update the Google OAuth Client ID. All configuration is stored safely in MySQL/MariaDB and takes effect immediately across both development and production.

---

## 2. Step-by-Step Setup Instructions

```
┌────────────────────────────────────────────────────────────────────────┐
│                        AYURVEDASIDHI ADMIN PANEL                       │
│                         Security & Auth → Google Login                 │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Navigate to: /admin/auth/google                                     │
│ 2. Section B: Paste Google Client ID                                   │
│ 3. Section C: Toggle "Enable Google Sign-In" to ON                     │
│ 4. Click: "Save Configuration" (Saves to MySQL)                        │
│ 5. Section E: Click Live Google Button to Test Verification            │
│ 6. Visit /login to sign in as a student                                │
└────────────────────────────────────────────────────────────────────────┘
```

### Step 1: Open the Administration Panel
Navigate to the Ayurvedasidhi Admin Panel in your browser:
- **Local Development**: `http://localhost:5173/#/admin/login` (or `http://localhost:3001/#/admin/login`)
- **Production**: `https://study.ayurvedasidhi.com/#/admin/login`

Sign in with your administrative credentials or click **Super Admin (Instant Access)** during local testing.

### Step 2: Open Authentication & Google Login Settings
1. In the left navigation sidebar under the **Security & Auth** group, click **Google Login**.
   *(Direct URL: `/#/admin/auth/google`)*
2. Alternatively, press **Ctrl + K** to open the Command Palette and type **"Google"** to jump directly to this view.

### Step 3: Enter Your Google OAuth Client ID
In **Section B — Google Client ID & Provider Activation**:
1. Locate the **Google OAuth Client ID** input field.
2. Click **Paste from Clipboard** or paste your Client ID directly:
   ```text
   YOUR_CLIENT_ID.apps.googleusercontent.com
   ```
   *(Example: `1084291829102-abcdef123456.apps.googleusercontent.com`)*
3. Click **Validate Format** to verify syntax compliance.

### Step 4: Enable Google Sign-In
In **Section C — Enable Google Sign-In**:
1. Toggle the **Enable Google Sign-In** switch to the **ON (Green)** position.
2. Click the blue **Save Configuration** button.
3. You will receive a green confirmation banner:
   *"Google authentication settings successfully saved to MySQL!"*

### Step 5: Test the Integration with a Real Google Account
In **Section E — Test Google Sign-In**:
1. Ensure your Google account is added to the *Test Users* list in Google Cloud Console while in Testing Mode.
2. The official Google Identity Services button will render inside the test card.
3. Click **Sign in with Google**.
4. Complete the popup authorization.
5. The backend validates the ID token signature with Google's public certificates and displays:
   - **Google Authentication Test Passed (100% Verified)**
   - Authenticated Email address
   - Google Subject ID (`sub`)
   - Email verification status confirmed by Google

> [!NOTE]
> Testing within the admin console verifies cryptographic validity, token audience, and origin authorization without altering student membership or subscription records.

### Step 6: Test Public Student Sign-In
1. In a private browser window or after logging out of the admin panel, navigate to the Student Login page:
   `http://localhost:5173/#/login` (or `https://study.ayurvedasidhi.com/#/login`)
2. Notice the official Google Sign-In button displayed above the email form.
3. Click **Continue with Google** and complete authentication.
4. You will be authenticated as a registered student and redirected to the student dashboard (`/#/app`).

---

## 3. Disabling Google Login

If you ever need to temporarily pause Google Sign-In (e.g. during maintenance or credential rotation):
1. Return to `/#/admin/auth/google`.
2. Toggle **Enable Google Sign-In** to **OFF**.
3. Click **Save Configuration**.
4. Immediately:
   - The Google Sign-In button disappears from the public student login page.
   - Any external requests to `/api/auth/google` are cleanly rejected with HTTP 503 (`Google Sign-In is currently disabled by administrator`).
   - Existing student accounts and past Google linkages in `user_auth_identities` are securely preserved.

---

## 4. Google Cloud Console Origin Registration

Ensure the following URLs are registered under **Authorized JavaScript origins** in your Google Cloud OAuth 2.0 Web Client:

| Environment | Authorized JavaScript Origin URL |
|---|---|
| **Local Development** | `http://localhost:3001` (and `http://localhost:5173`) |
| **Production Website** | `https://study.ayurvedasidhi.com` |

> [!WARNING]
> Google OAuth origins must **NOT** contain a trailing slash (`/`). Enter exact origins as shown above.

