# Production Go-Live Readiness Checklist

**Platform**: Ayurvedasidhi Learning Platform  
**Target Canonical Domain**: `https://study.ayurvedasidhi.com`  
**Host**: Hostinger Website Hosting & MySQL  
**Readiness Date**: November 16, 2026

---

## 1. Readiness Audit Gate Status

| Category | Item Description | Status | Evidence Reference |
| :--- | :--- | :--- | :--- |
| **Hosting** | Hostinger Runtime Compatibility (Node.js 20+) | **PASS** | `deploy/hostinger/ecosystem.config.cjs` & `.htaccess` |
| **Frontend** | Production Build (`npm run build`) | **PASS** | Vite 5 build in 8.9s (`dist/index.html`) |
| **Database** | MySQL / MariaDB Connection Pooling | **PASS** | `server/db_mysql.js` using `mysql2/promise` |
| **Database** | Complete SQL Schema (33 Tables, utf8mb4) | **PASS** | `database/schema.sql` |
| **Database** | Incremental Ordered Migrations | **PASS** | `database/migrations/` |
| **Content** | Verified Academic & Question Bank Seed Data | **PASS** | `database/seed_data.sql` (21,013 MCQs, 4,129 videos) |
| **Payments** | Razorpay Order Creation Endpoint | **PASS** | `POST /api/payments/razorpay/order` (TEST-01 PASS) |
| **Payments** | Client-Side Price Tampering Resistance | **PASS** | DB-enforced pricing (TEST-02 PASS) |
| **Payments** | HMAC-SHA256 Payment Verification | **PASS** | `POST /api/payments/razorpay/verify` (TEST-03 PASS) |
| **Payments** | Webhook Raw-Body Signature Validation | **PASS** | `POST /api/payments/razorpay/webhook` (TEST-06 PASS) |
| **Payments** | Webhook Event Deduplication | **PASS** | Event ID deduplication (TEST-07 PASS) |
| **Entitlement**| Automatic Student Membership Activation | **PASS** | Atomic grant in `memberships` table (TEST-03 PASS) |
| **Entitlement**| Calendar-Accurate Expiry Calculation | **PASS** | Month-clamping & no-loss renewal (TEST-13 PASS) |
| **Auth** | Production Dev-Bypass Quarantine | **PASS** | Mock tokens rejected in production (TEST-15 PASS) |
| **Admin** | Payment Gateway Management & Reports | **PASS** | `/admin/payments/gateway` & `/admin/reports` |
| **Security** | Zero Secret Exposure in Client Bundles | **PASS** | Static code audit of `dist/assets/` (TEST-16 PASS) |
| **Domain** | Subdomain Isolation (`study.ayurvedasidhi.com`)| **PASS** | Scoped rules protect `ayurvedasidhi.com` |
| **DNS / SSL**| HTTPS Redirection & Security Headers | **PASS** | `deploy/hostinger/.htaccess` & `nginx.conf.example` |
| **Disaster** | Backup, Recovery & Rollback Strategy | **PASS** | `docs/BACKUP_AND_ROLLBACK.md` |

---

## 2. Final Owner Go-Live Action Plan

When you are ready to publish the website live to students:

1. **Hostinger Database Setup**:
   - In Hostinger hPanel -> Databases -> MySQL Databases, create a database and import [database/schema.sql](file:///c:/Users/targe/Downloads/pratyakshayurveda/database/schema.sql) and [database/seed_data.sql](file:///c:/Users/targe/Downloads/pratyakshayurveda/database/seed_data.sql).
2. **Set Environment Variables**:
   - In Hostinger hPanel -> Advanced -> Node.js, set your DB credentials and Razorpay keys (refer to [docs/PRODUCTION_ENVIRONMENT_VARIABLES.md](file:///c:/Users/targe/Downloads/pratyakshayurveda/docs/PRODUCTION_ENVIRONMENT_VARIABLES.md)).
3. **Configure Razorpay Webhook**:
   - In Razorpay Dashboard -> Account & Settings -> Webhooks, set the Webhook URL to `https://study.ayurvedasidhi.com/api/payments/razorpay/webhook`.
4. **Deploy from GitHub**:
   - Pull from branch `feature/admin-panel-and-payment-management`, run `npm run build`, and launch the app!

