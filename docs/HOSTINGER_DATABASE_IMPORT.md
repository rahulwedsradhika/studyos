# Hostinger MySQL Database Import Guide

**Target Platform**: Hostinger Managed MySQL / MariaDB  
**Database Files**:
- `database/schema.sql` (Monolithic DDL)
- `database/indexes.sql` (Performance Indexes)
- `database/seed_data.sql` (Verified 21,013 questions, 4,129 videos, 2,780 chapters)  
**Document Revision**: November 16, 2026

---

## 1. Import Methods Comparison

| Method | Best For | Prerequisites | Recommended File Handling |
| :--- | :--- | :--- | :--- |
| **phpMyAdmin GUI** | Standard Web Users | hPanel Access | Import schema first, then seed |
| **Hostinger SSH CLI** | Large Datasets (Fastest) | SSH Access enabled in hPanel | Direct pipe via `mysql` command |
| **Automated Node Script** | DevOps Pipelines | Node.js runtime | Run `verify_hostinger_db.js` |

---

## 2. Step-by-Step phpMyAdmin Import

### Step 1: Create Database
1. Open Hostinger **hPanel** -> **Databases** -> **MySQL Databases**.
2. Note your **Database Name**, **Username**, and **Host** (usually `localhost`).

### Step 2: Import Schema
1. Click **Enter phpMyAdmin**.
2. Click your database name in the left sidebar.
3. Click the **Import** tab on the top menu.
4. Click **Choose File** and select `database/schema.sql`.
5. Ensure format is **SQL** and click **Import**.
6. Verify all 33 tables appear in the left list.

### Step 3: Import Indexes
1. In phpMyAdmin, click the **Import** tab.
2. Select `database/indexes.sql` and click **Import**.

### Step 4: Import Seed Data
1. In phpMyAdmin, click the **Import** tab.
2. Select `database/seed_data.sql` (21.79 MB).
3. If phpMyAdmin has an upload limit of 16 MB or 32 MB, zip the file (`seed_data.sql.zip`) or import via SSH below.

---

## 3. Command-Line Import (SSH Method — Fastest & Recommended)

SSH into your Hostinger account and run:
```bash
# 1. Test database connection
mysql -h localhost -u YOUR_DB_USER -p YOUR_DB_NAME -e "SELECT 'OK' AS Status;"

# 2. Import Schema
mysql -h localhost -u YOUR_DB_USER -p YOUR_DB_NAME < database/schema.sql

# 3. Import Indexes
mysql -h localhost -u YOUR_DB_USER -p YOUR_DB_NAME < database/indexes.sql

# 4. Import Verified Real Content (Takes ~10 seconds)
mysql -h localhost -u YOUR_DB_USER -p YOUR_DB_NAME < database/seed_data.sql

# 5. Verify Table Counts
node deploy/hostinger/verify_hostinger_db.js
```

