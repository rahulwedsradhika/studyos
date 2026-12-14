# Ayurvedasidhi Google Authentication — Existing System Audit

## 1. Executive Summary

This audit assesses the existing authentication architecture of the **Ayurvedasidhi Learning Platform** (`https://study.ayurvedasidhi.com`), identifying currently active frameworks, database models, session handlers, admin controls, and integration touchpoints required for implementing production-ready **Google Identity Services (GIS)** login managed directly from the Admin Panel.

---

## 2. Technology Stack & Framework Inventory

| Layer | Technology | Version | Location / Entry Point |
|---|---|---|---|
| **Frontend Framework** | React (SPA) | `^19.3.1` | `src/main.jsx`, `src/App.jsx` |
| **Frontend Build Tool** | Vite | `^5.4.11` | `vite.config.js` |
| **Routing** | React Router DOM | `^7.18.5` | `src/App.jsx` (HashRouter for CDN compatibility) |
| **Iconography** | Lucide React | `^1.72.0` | `lucide-react` across student and admin interfaces |
| **Backend Framework** | Node.js / Express | `^5.3.0` | `server/index.js` (Port 3001) |
| **Primary Database (Prod)** | MySQL / MariaDB | 8.0+ / 10.5+ | `server/db_mysql.js`, `database/schema.sql` |
| **Local Database (Dev)** | SQLite (better-sqlite3) | Bundled | `server/db.js`, `database.sqlite` |
| **Email Service** | Hostinger Business SMTP | Port 465 SSL | `server/emailService.js`, `server/defaultEmailTemplates.js` |
| **Payment Gateway** | Razorpay (Webhooks + API) | Active | `server/index.js`, `src/pages/admin/AdminPaymentGateway.jsx` |

---

## 3. Existing Student Authentication Architecture

### 3.1 Login & Registration Interfaces
- **`src/pages/LoginPage.jsx`**:
  - Supports **Password Login** and **Fast Email OTP Login**.
  - Contains a "Continue with Google" social login button placeholder that previously dispatched an unverified local mock request.
  - Features quick "Demo Scholar (Instant Access)" for evaluation.
  - Uses CSS design tokens from `src/styles/editorialHomepage.css` and `src/styles/theme.css`.
- **`src/pages/RegisterPage.jsx`**:
  - Handles student registration, OTP verification, and onboarding redirects.

### 3.2 Student State & Session Management
- **`src/context/AuthContext.jsx`**:
  - Manages `user`, `membership`, `studentState` (`anonymous`, `verified_pending_payment`, `active_scholar`).
  - Queries `GET /api/student/me` using `Authorization: Bearer <token>` stored in `localStorage` as `ayur_auth_token`.
  - Interfaces with a local proxy in `src/services/supabaseClient.js`.
- **Backend Session Verification (`server/index.js:2028`)**:
  - `getAuthenticatedStudent(req)` parses the Bearer token and verifies the student record in MySQL/SQLite `students` table.
  - Automatically loads active membership from `memberships` table where `status = 'active' AND expiry_date > NOW()`.

### 3.3 Student Database Schema (`students` table)
Columns currently active in `students`:
- `id` (VARCHAR 191, PK)
- `email` (VARCHAR 191, UNIQUE)
- `password_hash` (VARCHAR 255)
- `full_name` (VARCHAR 255)
- `phone` (VARCHAR 64)
- `academic_status` (VARCHAR 100)
- `exam_goal` (VARCHAR 100)
- `auth_provider` (VARCHAR 32: `'email'`, `'otp'`, `'google'`, `'demo'`)
- `email_verified` (TINYINT 1)
- `onboarding_state` (VARCHAR 64)
- `role` (VARCHAR 32 DEFAULT `'student'`)
- `created_at`, `updated_at` (DATETIME / ISO timestamp)

---

## 4. Existing Administration Dashboard

- **`src/components/admin/AdminProtectedLayout.jsx`**:
  - Unified admin sidebar, top header, command palette (`Ctrl+K`), and dark/light mode toggles.
  - Nav sections:
    - *Dashboard* (`/admin`)
    - *Academics & Scholars* (Student Directory, Membership Plans)
    - *Finances & Payments* (Razorpay Payment Gateway, Reports & Ledgers)
    - *Communications* (Email Center / Hostinger SMTP)
- **Admin Authentication**:
  - Middleware: `requireAdminAuth` in `server/adminRoutes.js`.
  - Validates `adm_token_<adminId>_<timestamp>` against `admin_users` table.
  - Writes all administrative mutations to `admin_audit_logs`.

---

## 5. Integration Plan & Reusable Components

### 5.1 Reused Components & Models (No Duplication)
1. **Student Account Model**: Existing `students` table remains the single source of truth. Google users will be inserted or retrieved from `students`.
2. **Membership Model**: `memberships` and `membership_plans` are retained untouched. Google login establishes identity only; course/test access is determined by actual membership rows.
3. **Admin Shell & UI Tokens**: `AdminProtectedLayout.jsx` and CSS classes in `src/styles/adminDesignSystem.css` (`admin-card`, `admin-btn`, `admin-input`, etc.) will be reused for the new Google Login Settings page.
4. **Email OTP Infrastructure**: Existing Hostinger SMTP service and canonical templates (`login_otp`, `email_verification_otp`) will be linked rather than duplicated.

### 5.2 New Infrastructure Required
1. **Database Tables**:
   - `authentication_settings`: Stores Google Client ID, enabled state, environment, and update history.
   - `user_auth_identities`: Relational table mapping Google's immutable `sub` claim to `student_id`.
   - `auth_activity_logs`: Logs student and admin sign-in events, providers, IP addresses, and failure diagnostics.
2. **Backend Services**:
   - `server/googleAuthService.js`: Initializes Google Identity Services verification with `google-auth-library`, fetches active settings from DB, and verifies tokens.
   - Routes:
     - Public: `GET /api/public/auth/providers`, `POST /api/auth/google`.
     - Admin: `GET /api/admin/auth/google/settings`, `PUT /api/admin/auth/google/settings`, `POST /api/admin/auth/google/test-verify`, `GET /api/admin/auth/activity`.
3. **Frontend Views**:
   - `src/pages/admin/AdminGoogleLoginSettings.jsx`: Comprehensive admin settings view with Overview, Client ID input, Enable toggle, Authorized Origins, Live GIS Test Sign-In, Activity, and Troubleshooting.
   - `src/pages/LoginPage.jsx` update: Dynamically load GIS script, fetch active Client ID from `/api/public/auth/providers`, and render official Google Sign-In button.

