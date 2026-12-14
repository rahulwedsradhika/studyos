# Hostinger Deployment Configuration Guide

**Target Canonical Domain**: `https://study.ayurvedasidhi.com`  
**Host**: Hostinger Website / Cloud Hosting or VPS  
**Revision Date**: November 16, 2026

---

## 1. Hosting Requirements & Specifications

- **Hosting Plan**: Hostinger Business Web Hosting, Cloud Startup, or VPS (Ubuntu 22.04 LTS).
- **Node.js Runtime**: Version `20.x` or `22.x LTS` (Node.js Web App runner via Passenger or PM2).
- **Database**: Managed MySQL 8.0+ / MariaDB 10.5+ with phpMyAdmin and remote/local access.
- **SSL / TLS**: Lifetime Free SSL (Let's Encrypt / Cloudflare Edge).
- **Subdomain Routing**: Dedicated webroot for `study.ayurvedasidhi.com`.

---

## 2. Hostinger hPanel Configuration Steps

### Step 1: Subdomain Setup
1. In Hostinger hPanel, go to **Domains** -> **Subdomains**.
2. Create subdomain `study` for domain `ayurvedasidhi.com`.
3. Set the **Custom Folder for Subdomain** to: `public_html/study` (or `/study.ayurvedasidhi.com`).

### Step 2: Node.js Web App Configuration
1. In hPanel, go to **Advanced** -> **Node.js**.
2. **Node.js Version**: Select `20.x` or `22.x LTS`.
3. **Application Root**: `/study.ayurvedasidhi.com` (or your subdomain directory).
4. **Application Startup File**: `server/index.js`.
5. **Environment**: `production`.
6. Add the environment variables from `deploy/hostinger/.env.example`.

### Step 3: Git Deployment
1. In hPanel, go to **Advanced** -> **Git**.
2. **Repository**: `https://github.com/YOUR_ORG/pratyakshayurveda.git`.
3. **Branch**: `feature/admin-panel-and-payment-management` (or `main`).
4. **Install Path**: Your subdomain webroot.
5. Click **Create** to trigger the initial clone.

### Step 4: Build Command Execution
In the terminal or hPanel console:
```bash
npm ci --omit=dev
npm run build
```
The compiled SPA will reside in `dist/`, served directly by the web server with `.htaccess` fallback rules.

---

## 3. Web Server & Reverse Proxy (.htaccess)
Copy `deploy/hostinger/.htaccess` to the subdomain document root:
- Automatically enforces HTTPS.
- Proxies `/api/*` requests to the local Node.js backend port (`127.0.0.1:3001`).
- Delivers static assets (`dist/assets/`, `upload/`) with 30-day client cache.
- Reroutes SPA browser history requests to `dist/index.html`.

