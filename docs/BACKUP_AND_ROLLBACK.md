# Database Backup, Disaster Recovery & Rollback Strategy

**Application**: Pratyaksh Ayurved / AyurQuest  
**Target Infrastructure**: Hostinger Managed MySQL / MariaDB  
**Revision Date**: November 16, 2026

---

## 1. Automated & Manual Backup Runbook

### A. Hostinger Daily Backups (Built-In)
Hostinger Cloud and Business plans perform automated daily snapshots of both website files and MySQL databases.
- **Location in hPanel**: **Files** -> **Backups** -> **Database Backups**.
- **Retention**: Up to 30 days of point-in-time recovery points.
- **Restore Time**: ~2 to 5 minutes via 1-click restore.

### B. Manual On-Demand Database Backup (Before Migrations)
Always take a snapshot before running schema updates or data imports:
```bash
# Via SSH:
mysqldump -h localhost -u YOUR_DB_USER -p YOUR_DB_NAME > /backups/ayurquest_backup_$(date +%F_%T).sql

# Compress backup:
gzip /backups/ayurquest_backup_$(date +%F_%T).sql
```

---

## 2. Rollback Procedure

If a deployment or schema migration encounters an unforeseen error:

### Step 1: Roll Back Application Code via Git
```bash
# Revert to previous release tag or commit:
git checkout <PREVIOUS_STABLE_COMMIT_HASH>
npm ci --omit=dev
npm run build
pm2 reload deploy/hostinger/ecosystem.config.cjs
```

### Step 2: Roll Back Database Schema & Data
```bash
# 1. Drop existing modified database
mysql -h localhost -u YOUR_DB_USER -p -e "DROP DATABASE YOUR_DB_NAME; CREATE DATABASE YOUR_DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Restore previous clean backup
mysql -h localhost -u YOUR_DB_USER -p YOUR_DB_NAME < /backups/ayurquest_backup_LATEST.sql

# 3. Verify health
node deploy/hostinger/verify_hostinger_db.js
```

---

## 3. Disaster Recovery RPO & RTO Targets

- **Recovery Point Objective (RPO)**: < 24 hours (daily snapshot) or < 15 minutes (with binary logging enabled).
- **Recovery Time Objective (RTO)**: < 15 minutes to fully restore application and database operations.

