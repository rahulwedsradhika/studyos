# Hostinger MySQL Database Setup & Initialization

**Target Host**: Hostinger Managed MySQL / MariaDB  
**Database Files**:
- `database/schema.sql` (Monolithic Schema, 33 Tables)
- `database/indexes.sql` (Performance Optimization Indexes)
- `database/seed_data.sql` (21.79 MB Verified Academic & Student Dataset)  
**Revision Date**: November 16, 2026

---

## 1. Database Creation in Hostinger hPanel

1. Log into **Hostinger hPanel**.
2. Navigate to **Databases** -> **MySQL Databases**.
3. Under **Create a New MySQL Database And Database User**:
   - **MySQL Database Name**: `u_ayurquest_prod` (Hostinger automatically prefixes your account ID, e.g. `u123456789_ayurquest`).
   - **MySQL Username**: `u_ayurquest_admin`
   - **Password**: Generate a secure 20+ character random password.
4. Click **Create**. Note down the full database name, username, and password.

---

## 2. Importing Schema & Verified Seed Data

### Option A: via phpMyAdmin
1. In hPanel Databases, click **Enter phpMyAdmin** next to your new database.
2. Select the database from the left-hand navigation list.
3. Go to the **Import** tab.
4. Click **Choose File** and select `database/schema.sql`. Click **Import**.
5. Once imported, go to the **Import** tab again, select `database/indexes.sql`, and click **Import**.
6. Finally, select `database/seed_data.sql` (21.79 MB) and click **Import**.
   *(Note: If phpMyAdmin displays an upload size warning, upload the zip archive or use Option B via SSH).*

### Option B: via Hostinger SSH (Recommended & Fastest)
```bash
# 1. SSH into Hostinger
ssh u123456789@YOUR_SERVER_IP

# 2. Navigate to repository root
cd ~/domains/study.ayurvedasidhi.com/public_html

# 3. Import Schema, Indexes, and Real Seed Data in one command sequence
mysql -h 127.0.0.1 -u u123456789_ayuruser -p u123456789_ayurquest < database/schema.sql
mysql -h 127.0.0.1 -u u123456789_ayuruser -p u123456789_ayurquest < database/indexes.sql
mysql -h 127.0.0.1 -u u123456789_ayuruser -p u123456789_ayurquest < database/seed_data.sql

# 4. Verify Connectivity and Row Counts
node deploy/hostinger/verify_hostinger_db.js
```

