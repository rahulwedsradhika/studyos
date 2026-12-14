# Production Environment Variables Specification

**Target Domain**: `https://study.ayurvedasidhi.com`  
**Revision Date**: November 16, 2026

---

## 1. Master Environment Configuration Table

| Environment Variable | Required | Default / Format | Scope | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `NODE_ENV` | Yes | `production` | Server | Enables Express & Vite production optimizations |
| `APP_ENV` | Yes | `production` | Server | Environment descriptor |
| `PORT` | Yes | `3001` | Server | Internal TCP port |
| `APP_URL` | Yes | `https://study.ayurvedasidhi.com` | Server | Canonical production origin |
| `PUBLIC_APP_URL` | Yes | `https://study.ayurvedasidhi.com` | Server | Public domain origin |
| `API_BASE_URL` | Yes | `https://study.ayurvedasidhi.com/api`| Server | Base URL for API requests |
| `DB_CONNECTION` | Yes | `mysql` | Server | MySQL driver flag |
| `DB_HOST` | Yes | `127.0.0.1` | Server | Hostinger MySQL host |
| `DB_PORT` | No | `3306` | Server | MySQL port |
| `DB_NAME` | Yes | `u123456789_ayurquest` | Server | Hostinger database name |
| `DB_USER` | Yes | `u123456789_ayuruser` | Server | Hostinger database username |
| `DB_PASSWORD` | Yes | `[SERVER_SECRET]` | Server | Hostinger database password |
| `SMTP_HOST` | Yes | `smtp.hostinger.com` | Server Only | Hostinger SMTP endpoint |
| `SMTP_PORT` | Yes | `465` | Server Only | SMTP port (465 SSL/TLS or 587 STARTTLS) |
| `SMTP_SECURE` | No | `true` for 465 | Server Only | Enable implicit TLS for port 465 |
| `SMTP_USER` | Yes | mailbox address | Server Only | Authenticated Hostinger mailbox |
| `SMTP_PASSWORD` | Yes | `[SERVER_SECRET]` | Server Only | Hostinger mailbox password or app password |
| `SMTP_FROM_NAME` | No | institute name | Server Only | Sender display name |
| `SMTP_FROM_EMAIL` | No | mailbox address | Server Only | Verified sender address |
| `DB_CHARSET` | No | `utf8mb4` | Server | Full Unicode charset |
| `DB_CONNECTION_LIMIT`| No | `10` | Server | Connection pool limit |
| `RAZORPAY_MODE` | Yes | `test` (or `live`) | Server | Payment mode selector |
| `RAZORPAY_KEY_ID` | Yes | `rzp_test_...` / `rzp_live_...`| Server/Public | Razorpay public key ID |
| `RAZORPAY_KEY_SECRET` | Yes | `[SERVER_SECRET]` | Server Only | Razorpay private secret (NEVER client exposed) |
| `RAZORPAY_WEBHOOK_SECRET`| Yes | `[SERVER_SECRET]` | Server Only | Webhook verification secret |
| `PAYMENT_CURRENCY` | Yes | `INR` | Server | Transaction currency |
| `PAYMENT_GATEWAY` | Yes | `razorpay` | Server | Active payment provider |
| `LOCAL_DEV_NO_LOGIN` | Yes | `false` | Server | **Must be false in production** |
| `LOCAL_DEV_SUBSCRIPTION`| Yes| `none` | Server | **Must be none in production** |
| `SESSION_SECRET` | Yes | `[SERVER_SECRET]` | Server Only | 64-character random hex string used to sign and verify 12-hour student sessions |

---

## 2. Security Rules for Secrets
- Variables containing secrets (`DB_PASSWORD`, `SMTP_PASSWORD`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `SESSION_SECRET`) must **never** be prefixed with `VITE_` or `NEXT_PUBLIC_`.
- They are exclusively read on the server side and never bundled into frontend assets.
