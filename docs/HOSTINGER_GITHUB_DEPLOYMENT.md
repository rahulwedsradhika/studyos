# Hostinger GitHub Deployment Runbook

**Application**: Pratyaksh Ayurved / AyurQuest  
**Repository Branch**: `feature/admin-panel-and-payment-management` (or merged `main`)  
**Deployment Target**: Hostinger Cloud / Business or VPS Hosting  
**Document Revision**: November 16, 2026

---

## 1. Prerequisites Checklist
- [x] Production build passes cleanly (`npm run build`).
- [x] Database schema (`database/schema.sql`) and verified seed data (`database/seed_data.sql`) committed.
- [x] Hostinger deployment package (`deploy/hostinger/`) configured.
- [x] `.env` and `.sqlite` excluded from `.gitignore`.
- [x] Local development bypass flags quarantined.

---

## 2. Step-by-Step Deployment Instructions

### Phase A: Setup Hostinger MySQL Database
1. In Hostinger hPanel, go to **Databases** -> **MySQL Databases**.
2. Create a new database:
   - **Database Name**: e.g., `u123456789_ayurquest`
   - **Username**: e.g., `u123456789_admin`
   - **Password**: Strong random password
3. Click **Enter phpMyAdmin**.
4. Import `database/schema.sql` (creates all 33 tables).
5. Import `database/indexes.sql` (creates performance indexes).
6. Import `database/seed_data.sql` (imports all 21,013 questions, videos, notes, and chapters).

---

### Phase B: Connect GitHub in Hostinger hPanel (Git Integration)
1. In hPanel, navigate to **Advanced** -> **Git**.
2. Enter your repository clone URL: `https://github.com/YOUR_ORG/pratyakshayurveda.git`.
3. Set the **Branch**: `feature/admin-panel-and-payment-management` (or `main`).
4. Set the **Install Path**: `/public_html` (or your chosen web app root).
5. Click **Create** to perform the initial repository clone.

---

### Phase C: Build and Run
1. In hPanel, go to **Advanced** -> **Node.js**:
   - **Node.js Version**: Select `20.x` or `22.x LTS`.
   - **Application Root**: `/`
   - **Application Startup File**: `server/index.js`
2. Run npm install & build:
   - Click **Run NPM Install**.
   - Under Run Script, execute: `npm run build`.
3. Enter Environment Variables (from `deploy/hostinger/.env.example`).
4. Click **Start App** / **Restart App**.

---

### Phase D: Automated Post-Push Webhook (Optional Auto-Deploy)
To automatically deploy on every Git push:
1. In Hostinger Git page, copy the **Webhook URL**.
2. In your GitHub repository settings, go to **Webhooks** -> **Add webhook**.
3. Paste the URL, choose `application/json`, select "Just the push event", and save.
4. Future commits pushed to GitHub will trigger Hostinger's automatic pull and build!

