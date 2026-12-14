# Ayurvedasidhi Google Authentication — Production Go-Live Checklist

## 1. Google Cloud Console Configuration

### 1.1 OAuth Consent Screen Review
1. Open [Google Cloud Console Credentials](https://console.cloud.google.com/apis/credentials).
2. Select Project: **Ayurvedasidhi Authentication**.
3. Under **OAuth consent screen**:
   - **User Type**: External.
   - **App Name**: `Ayurvedasidhi Web Login` (or `Ayurvedasidhi Learning Platform`).
   - **User Support Email**: `noreply@ayurvedasidhi.com` (or your primary admin email).
   - **App Domain Links**:
     - Application Home: `https://study.ayurvedasidhi.com/`
     - Privacy Policy: `https://study.ayurvedasidhi.com/#/privacy`
     - Terms of Service: `https://study.ayurvedasidhi.com/#/terms`
   - **Developer Contact Email**: `admin@ayurvedasidhi.com`.

### 1.2 OAuth Scopes Verification
Only basic sign-in scopes are required:
- `.../auth/userinfo.email`
- `.../auth/userinfo.profile`
- `openid`

> [!IMPORTANT]
> **No Sensitive or Restricted Scopes**: Do **NOT** request Gmail, Google Drive, or Calendar scopes. Because only basic identity scopes are requested, your application qualifies for streamlined Google verification without requiring a third-party security assessment.

### 1.3 Transition from Testing Mode to Production
* **Current Status**: Testing Mode
  - While in Testing Mode, only accounts listed under *Test Users* can sign in.
* **Production Action**:
  - Once initial testing is complete, click **"Publish App"** on the OAuth consent screen.
  - This transitions the app to Production, allowing any student with a valid Google account to sign in.

---

## 2. Authorized JavaScript Origins Verification

Under **APIs & Services** > **Credentials** > **OAuth 2.0 Client IDs** > **Ayurvedasidhi Web Login**:

Confirm the following entries exist under **Authorized JavaScript origins**:
- [x] `http://localhost:3001` (for local development)
- [x] `https://study.ayurvedasidhi.com` (for production)

*(Ensure neither origin includes a trailing slash `/`).*

---

## 3. Hostinger MySQL Database Migration

Before public launch on Hostinger, execute the production migration script:
```bash
mysql -u u381283363_ayur_admin -p u381283363_ayurquest < database/migrations/006_google_authentication_settings.sql
```
This provisions:
- `authentication_settings`
- `user_auth_identities`
- `auth_activity_logs`

---

## 4. Admin Panel Production Configuration Steps

Once deployed to Hostinger:
1. Log into `https://study.ayurvedasidhi.com/#/admin/login`.
2. Navigate to **Security & Auth** > **Google Login** (`/#/admin/auth/google`).
3. Paste the Google OAuth Client ID into Section B.
4. Toggle **Enable Google Sign-In** to **ON**.
5. Click **Save Configuration** (persists directly into Hostinger MySQL).
6. In Section E, click the live **Sign in with Google** test button to verify official cryptographic verification against Hostinger MySQL.
7. Open `https://study.ayurvedasidhi.com/#/login` to confirm the official Google button is live for students.

---

## 5. Deployment Policy Reminder

> [!CAUTION]
> In strict accordance with user directives, **no automatic deployment to live production hosting has been performed**. All code, migrations, tests, and configurations are committed locally and prepared for your explicit deployment command.

