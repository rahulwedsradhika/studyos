# Ayurvedasidhi Google Authentication — Database Schema Specification

## 1. Relational Architecture

The Google Authentication system introduces 3 dedicated relational tables designed for **Hostinger MySQL / MariaDB** production hosting, maintaining identical parity with the local SQLite development database.

```
┌─────────────────────────────────┐
│     authentication_settings     │
├─────────────────────────────────┤
│ id (PK)                         │
│ provider (google)               │
│ environment (dev / prod)        │
│ client_id                       │
│ is_enabled                      │
│ updated_by / updated_by_name    │
│ last_tested_at / status / error │
│ created_at / updated_at         │
└─────────────────────────────────┘

┌─────────────────────────────────┐           ┌─────────────────────────────────┐
│            students             │ 1       N │      user_auth_identities       │
├─────────────────────────────────┼───────────┼─────────────────────────────────┤
│ id (PK)                         │           │ id (PK)                         │
│ email (UNIQUE)                  │           │ student_id (FK -> students.id)  │
│ password_hash                   │           │ provider ('google')             │
│ full_name                       │           │ provider_subject (Google sub)   │
│ auth_provider                   │           │ provider_email                  │
│ email_verified                  │           │ avatar_url                      │
│ onboarding_state                │           │ linked_at                       │
│ role ('student')                │           │ last_login_at                   │
└────────────────┬────────────────┘           └─────────────────────────────────┘
                 │ 1
                 │
                 │ N
┌────────────────▼────────────────┐           ┌─────────────────────────────────┐
│          memberships            │           │       auth_activity_logs        │
├─────────────────────────────────┤           ├─────────────────────────────────┤
│ id (PK)                         │           │ id (PK)                         │
│ student_id                      │           │ user_type ('student' / 'admin') │
│ plan_id                         │           │ user_id                         │
│ status ('active' / 'expired')   │           │ email                           │
│ expiry_date                     │           │ provider ('google', 'email')    │
└─────────────────────────────────┘           │ action ('login', 'signup', etc) │
                                              │ status ('success', 'failed')    │
                                              │ ip_address                      │
                                              │ error_reason / details_json     │
                                              │ created_at                      │
                                              └─────────────────────────────────┘
```

---

## 2. Table Definitions

### 2.1 `authentication_settings`
Persists the Google OAuth Client ID, provider enablement toggle, environment segregation, and diagnostic test history.

| Column | Type (MySQL) | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `VARCHAR(191)` | No | - | Primary Key (e.g. `auth_cfg_google_dev`, `auth_cfg_google_prod`) |
| `provider` | `VARCHAR(50)` | No | `'google'` | Authentication provider identity |
| `environment` | `VARCHAR(50)` | No | `'development'` | Runtime environment (`development` / `production`) |
| `client_id` | `TEXT` | Yes | `NULL` | Configured Google OAuth 2.0 Web Client ID |
| `is_enabled` | `TINYINT(1)` | No | `0` | Master toggle: 1 = Enabled, 0 = Disabled |
| `updated_by` | `VARCHAR(191)` | Yes | `NULL` | Administrator ID who made last modification |
| `updated_by_name`| `VARCHAR(191)` | Yes | `NULL` | Full name of administrator |
| `last_tested_at` | `VARCHAR(64)` | Yes | `NULL` | Timestamp of last live GIS credential test |
| `last_test_status` | `VARCHAR(50)`| Yes | `NULL` | Test outcome (`Verified`, `Failed`, `Not Configured`) |
| `last_test_error`| `TEXT` | Yes | `NULL` | Diagnostic error message if test failed |
| `created_at` | `VARCHAR(64)` | No | - | ISO timestamp of record creation |
| `updated_at` | `VARCHAR(64)` | No | - | ISO timestamp of last update |

**Unique Constraint**: `UNIQUE KEY uk_auth_settings_prov_env (provider, environment)`

---

### 2.2 `user_auth_identities`
Maps the immutable Google Subject ID (`sub` claim) to an authoritative internal student ID.

| Column | Type (MySQL) | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `VARCHAR(191)` | No | - | Primary Key (`ident_goog_<timestamp>`) |
| `student_id` | `VARCHAR(191)` | No | - | Foreign reference to `students.id` |
| `provider` | `VARCHAR(50)` | No | `'google'` | Provider name |
| `provider_subject`| `VARCHAR(255)`| No | - | Immutable Google account identifier (`sub` claim) |
| `provider_email` | `VARCHAR(191)`| No | - | Email address verified by Google |
| `avatar_url` | `TEXT` | Yes | `NULL` | Google profile picture CDN URL |
| `linked_at` | `VARCHAR(64)` | No | - | Timestamp when Google account was first connected |
| `last_login_at` | `VARCHAR(64)` | No | - | Timestamp of most recent Google authentication |

**Unique Constraint**: `UNIQUE KEY uk_user_auth_prov_sub (provider, provider_subject)`  
**Indexes**:
- `KEY idx_user_auth_student_id (student_id)`
- `KEY idx_user_auth_email (provider_email)`

---

### 2.3 `auth_activity_logs`
Authoritative security audit log recording all authentication events across Google and email mechanisms.

| Column | Type (MySQL) | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `VARCHAR(191)` | No | - | Primary Key (`act_<timestamp>_<random>`) |
| `user_type` | `VARCHAR(50)` | No | `'student'` | Actor category (`student`, `admin`) |
| `user_id` | `VARCHAR(191)` | Yes | `NULL` | Student or Admin ID (if identified) |
| `email` | `VARCHAR(191)` | No | - | Email associated with the event |
| `provider` | `VARCHAR(50)` | No | - | Authentication provider (`google`, `email_otp`, `password`) |
| `action` | `VARCHAR(50)` | No | - | Event action (`login`, `signup`, `link_account`, `update_settings`, `test_login`) |
| `status` | `VARCHAR(50)` | No | - | Event outcome (`success`, `failed`, `rejected`) |
| `ip_address` | `VARCHAR(64)` | Yes | `'127.0.0.1'`| Client remote IP address |
| `error_reason` | `TEXT` | Yes | `NULL` | Sanitized error reason if failed |
| `details_json` | `LONGTEXT` | Yes | `NULL` | Structured metadata (masked client ID, sub, etc.) |
| `created_at` | `VARCHAR(64)` | No | - | ISO timestamp of record |

**Indexes**:
- `KEY idx_auth_act_created (created_at)`
- `KEY idx_auth_act_email (email)`
- `KEY idx_auth_act_status (status)`

---

## 3. Data Integrity & Membership Isolation Rules

1. **Identity Gate Separation**: Authenticating via Google creates or resolves a row in `students` and `user_auth_identities`. It **never inserts or modifies rows in `memberships`**.
2. **Access Entitlement Engine**: Course access, mock exams, and video player privileges are determined exclusively by active rows in `memberships` where `status = 'active' AND expiry_date > NOW()`.
3. **Account Unification Rule**: If a student signs up with Email OTP and later logs in using a Google account with the same verified email, the Google `sub` is securely linked to the existing `students` record, preserving purchase and test history without generating duplicate records.

