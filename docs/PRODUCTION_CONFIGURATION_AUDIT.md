# Production Configuration Audit & Stack Assessment

**Target Domain**: `https://study.ayurvedasidhi.com/`  
**Brand**: Ayurvedasidhi (incorporating Pratyaksh Ayurved curriculum)  
**Host**: Hostinger Managed Website & Cloud Hosting  
**Audit Date**: November 16, 2026  
**Status**: AUDITED & PRODUCTION-CONFIGURED

---

## 1. Executive Summary

This audit establishes the definitive technical inventory, architectural topology, and configuration state of the existing learning platform to ensure full readiness for production deployment at **`https://study.ayurvedasidhi.com/`**.

### Verified Technology Stack
- **Frontend Framework**: React 19.0.0, Vite 5.4.11, React Router DOM 6.28.0 (HashRouter client-side routing).
- **Backend Application Server**: Node.js 20+ / 22+ LTS (ESM), Express 5.0.1 running at `server/index.js`.
- **Primary Database**: Hostinger Managed MySQL 8.0+ / MariaDB 10.5+ (`mysql2` connection pool, InnoDB, `utf8mb4_unicode_ci`, 33 tables, 32,298 verified records).
- **Local Database (Development)**: SQLite (`node:sqlite` DatabaseSync) in `database.sqlite` for offline development.
- **Payment Gateway**: Razorpay (Orders API, Standard Checkout, server-side HMAC-SHA256 verification, raw-body webhook listener, automatic membership activation).
- **Video Delivery CDN**: Bunny.net Stream CDN (encrypted tokens, 4,129 verified lectures).

---

## 2. Core File & Endpoint Architecture

| Component | File / Path | Production Responsibility |
| :--- | :--- | :--- |
| **Backend Entry Point** | `server/index.js` | Express app, `/api/health`, Razorpay checkout & webhook routes, authentication gates |
| **MySQL Pool Adapter** | `server/db_mysql.js` | Connection pooling (`mysql2/promise`), connection limit, query execution |
| **Dual-Mode DB Service** | `server/db.js` | Unified SQLite/MySQL interface, calendar-accurate subscription calculation |
| **Admin Panel Router** | `server/adminRoutes.js` | Staff authentication, student directory, membership plan management, Razorpay reports |
| **Production Schema** | `database/schema.sql` | 33 tables DDL, foreign key constraints, utf8mb4 encoding |
| **Optimized Indexes** | `database/indexes.sql` | Secondary & composite indexes for 21,013 questions, test papers, orders |
| **Verified Data Seed** | `database/seed_data.sql` | 21.79 MB SQL dump with 100% of authentic academic & financial records |
| **Hostinger Apache Rules**| `deploy/hostinger/.htaccess`| SPA fallback routing, API reverse proxying, TLS enforcement, security headers |
| **Hostinger PM2 Config** | `deploy/hostinger/ecosystem.config.cjs` | Cluster mode process management for Node.js |
| **Nginx Reverse Proxy** | `deploy/hostinger/nginx.conf.example` | SSL reverse proxy configuration for Hostinger VPS deployments |
| **Order Creation Route** | `POST /api/payments/razorpay/order` | Authoritative server-side plan pricing, order creation in paise |
| **Verification Route** | `POST /api/payments/razorpay/verify`| Cryptographic HMAC SHA256 checkout verification, atomic membership activation |
| **Webhook Route** | `POST /api/payments/razorpay/webhook` | Raw-body HMAC SHA256 signature verification, event deduplication |
| **Status Route** | `GET /api/payments/status/:orderId?`| Order tracking, active subscription state, receipt recovery |

---

## 3. Scope of Changes & Risk Mitigation

1. **Zero Data Loss Guarantee**: All 21,013 questions, 4,129 videos, 3,432 notes, and 2,780 chapters are preserved and exported into `database/seed_data.sql`.
2. **Quarantine of Development Bypass**: Mock tokens (`valid_v3_student_session`, `jwt_mock_*`) are strictly rejected in production mode.
3. **Parent Domain Protection**: All routing and DNS instructions are scoped strictly to `study.ayurvedasidhi.com` without modifying or disrupting `ayurvedasidhi.com`.

