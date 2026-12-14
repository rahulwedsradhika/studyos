# Hostinger Environment Configuration Guide

**Application**: Pratyaksh Ayurved / AyurQuest  
**Target Environments**: Local Development, Staging, and Hostinger Production  
**Document Revision**: November 16, 2026

---

## 1. Environment Variable Reference

| Variable Name | Required | Default / Example | Purpose |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | Yes | `production` | Enables production optimizations and disables debug traces |
| `APP_ENV` | Yes | `production` | Platform environment descriptor |
| `PORT` | Yes | `3001` | TCP port Express backend listens on |
| `APP_URL` | Yes | `https://pratyakshayurveda.com` | Canonical frontend domain URL |
| `API_BASE_URL` | Yes | `https://pratyakshayurveda.com/api`| Base URL for client API requests |
| `DB_CONNECTION` | Yes | `mysql` | Primary database driver (`mysql` or `sqlite`) |
| `DB_HOST` | Yes | `localhost` or `127.0.0.1` | Hostinger MySQL database host |
| `DB_PORT` | No | `3306` | MySQL TCP port |
| `DB_DATABASE` | Yes | `u123456789_ayurquest` | Hostinger database name |
| `DB_USERNAME` | Yes | `u123456789_ayuruser` | Hostinger database user |
| `DB_PASSWORD` | Yes | `[SECURE PASSWORD]` | Hostinger database password |
| `DB_CHARSET` | No | `utf8mb4` | Character encoding |
| `DB_CONNECTION_LIMIT`| No | `10` | Maximum connection pool size |
| `LOCAL_DEV_NO_LOGIN` | Yes | `false` | **MUST BE FALSE IN PRODUCTION** |
| `LOCAL_DEV_SUBSCRIPTION`| Yes| `none` | **MUST BE NONE IN PRODUCTION** |
| `RAZORPAY_KEY_ID` | Yes | `rzp_live_...` | Razorpay Merchant Key ID |
| `RAZORPAY_KEY_SECRET` | Yes | `[SECRET]` | Razorpay Merchant Secret |
| `RAZORPAY_WEBHOOK_SECRET`| Yes| `[SECRET]` | Webhook verification signature secret |
| `BUNNY_STREAM_LIBRARY_ID`| Yes| `330113` | Bunny.net Video Library ID |

---

## 2. Setting Variables in Hostinger hPanel

### For Hostinger Cloud / Business Hosting (Web Apps)
1. Log in to **Hostinger hPanel**.
2. Select your website -> **Advanced** -> **Node.js**.
3. Under **Application Root**, ensure `/` or the project root is selected.
4. Under **Application Startup File**, specify `server/index.js`.
5. In the **Environment Variables** section, add each key-value pair listed above.
6. Click **Save** and restart the Node.js application.

### For Hostinger VPS Hosting
1. SSH into your VPS: `ssh root@YOUR_VPS_IP`.
2. Navigate to project root: `cd /var/www/pratyakshayurveda`.
3. Create the production `.env` file from the template:
   ```bash
   cp deploy/hostinger/.env.production.example .env
   nano .env
   ```
4. Populate your actual database and Razorpay credentials.
5. Set strict file permissions: `chmod 600 .env`.
6. Restart PM2: `pm2 reload deploy/hostinger/ecosystem.config.cjs --update-env`.

