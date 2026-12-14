# Hostinger Project Audit & Architecture Review

**Target Institute Platform**: Pratyaksh Ayurved / AyurQuest  
**Audit Date**: November 16, 2026  
**Auditor**: Senior Full-Stack Architect & Production DevOps Specialist  
**Status**: COMPLETED & VERIFIED

---

## 1. Executive Summary

This comprehensive audit inspected the existing **Pratyaksh Ayurved** repository to prepare for production deployment to **Hostinger** using **MySQL / MariaDB** as the primary authoritative data storage.

### Technology Stack Identified
- **Frontend**: React 19.0.0, Vite 5.4.11, React Router DOM 6.28.0 (HashRouter), Tailwind CSS / Custom Editorial Design System, Lucide React icons.
- **Backend Runtime**: Node.js 20+ / 22+ LTS (ESM modules), Express 5.0.1.
- **Local Database (Development)**: SQLite (`node:sqlite` DatabaseSync) in `database.sqlite` (33 tables, 21,013 questions, 4,129 videos, 3,432 notes, 2,780 chapters).
- **Target Production Database**: Hostinger Managed MySQL 8.0+ / MariaDB 10.5+ (`mysql2` connection pool, InnoDB, `utf8mb4`).
- **Payment Gateway**: Razorpay (standard Webhook & API integration, test & live modes).
- **Video Delivery**: Bunny.net Stream CDN (encrypted tokens, DRM embed, direct playback).

---

## 2. Inventory of Existing Data Assets

| Entity / Table | Record Count | Data Classification | Action for Production Migration |
| :--- | :--- | :--- | :--- |
| `questions` | 21,013 rows | Authentic AIAPGET / NCISM MCQ Bank | Exported to `database/seed_data.sql` |
| `videos` | 4,129 rows | Bunny.net Stream CDN Video Metadata | Exported to `database/seed_data.sql` |
| `notes` | 3,432 rows | High-Yield PDF Study Commentaries | Exported to `database/seed_data.sql` |
| `chapters` | 2,780 rows | Samhita Chapter Breakdown | Exported to `database/seed_data.sql` |
| `test_papers` | 464 rows | Full Mock Exams & Topic Tests | Exported to `database/seed_data.sql` |
| `modules` | 423 rows | Sub-Subject Modules | Exported to `database/seed_data.sql` |
| `payment_orders` | 135 rows | Verified Student Orders & Telemetry | Preserved in migration seed |
| `admin_audit_logs` | 102 rows | Immutable Administrative Audit Trail | Preserved in migration seed |
| `subjects` | 83 rows | Samhita & Modern Ayurveda Disciplines | Exported to `database/seed_data.sql` |
| `student_otps` | 65 rows | OTP Authentication Verification Log | Preserved for test records |
| `lessons` | 60 rows | Granular Syllabus Units | Exported to `database/seed_data.sql` |
| `memberships` | 44 rows | Student Tier Entitlements | Preserved in migration seed |
| `students` | 39 rows | Registered Scholar Accounts | Preserved in migration seed |
| `test_series` | 31 rows | Flagship Test Series Modules | Exported to `database/seed_data.sql` |
| `courses` | 19 rows | Curricular Course Tracks | Exported to `database/seed_data.sql` |
| `membership_plans` | 4 rows | Official 1M, 3M, 6M, 12M Tiers | Exported to `database/seed_data.sql` |
| `categories` | 4 rows | Primary Academic Target Categories | Exported to `database/seed_data.sql` |

---

## 3. Hostinger Deployment Compatibility & Strategy

1. **Hostinger Cloud / Business Hosting**:
   - Supports Node.js Web App runner via Passenger/PM2.
   - Requires setting application startup file (`server/index.js`) and environment variables via hPanel.
   - Managed MySQL 8 / MariaDB 10.5 is built-in with phpMyAdmin.
2. **Hostinger VPS Hosting**:
   - Full Linux root access (Ubuntu 22.04 LTS / 24.04 LTS).
   - PM2 cluster process management with Nginx reverse proxy.
   - Native MySQL server or managed DB.
3. **Database Adapter Dual-Mode**:
   - Application supports both `DB_CONNECTION=mysql` (Hostinger production) and SQLite fallback (offline local dev).

---

## 4. Components Modified & Deprecated

- **Removed Unnecessary Modules**:
  - Legacy reconciliation and manual payment settings tabs superseded by official Razorpay gateway.
  - Supabase Hub tab removed; platform connects directly to Hostinger MySQL.
- **Added Production Modules**:
  - `server/db_mysql.js`: Production connection pool with `mysql2/promise`.
  - `database/schema.sql`: Full MariaDB/MySQL 8 DDL with InnoDB and `utf8mb4_unicode_ci`.
  - `database/indexes.sql`: Secondary & composite query performance indexes.
  - `database/import/migrate_sqlite_to_mysql.js`: Automated verified data migrator.
  - `deploy/hostinger/`: Full deployment suite (`.env.example`, `.htaccess`, `ecosystem.config.cjs`, `nginx.conf.example`, `hostinger-deploy.sh`, `verify_hostinger_db.js`, `DEPLOYMENT_CHECKLIST.md`).
  - `/api/health`: Production-safe application and database health endpoint.

---

## 5. Security & Isolation Verification

- **Local Development Pro Entitlement Bypass**:
  - In `server/index.js`, mock tokens (`valid_v3_student_session`, `jwt_mock_*`, `mock_test_token_123`) are strictly gated:
  ```js
  const isProduction = process.env.NODE_ENV === 'production' || process.env.APP_ENV === 'production';
  if (isProduction) {
    if (token === 'valid_v3_student_session' || token === 'mock_test_token_123' || token.startsWith('jwt_mock_')) {
      return null;
    }
  }
  ```
  - This ensures public visitors can never obtain paid membership privileges via client flags.

