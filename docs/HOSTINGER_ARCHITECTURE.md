# Hostinger Architecture & Production Topology

**Application**: Pratyaksh Ayurved (AyurQuest)  
**Target Environment**: Hostinger Website Hosting & Managed MySQL Database  
**Revision Date**: November 16, 2026

---

## 1. Architecture Overview

```
                      +-----------------------------+
                      |       Student & Admin       |
                      |    Desktop, iPad, Mobile    |
                      +--------------+--------------+
                                     |
                                HTTPS (TLS 1.3)
                                     |
                      +--------------v--------------+
                      |    Hostinger Edge Network   |
                      |   Cloudflare / LiteSpeed    |
                      +--------------+--------------+
                                     |
                     +---------------+---------------+
                     |                               |
          Static Assets & SPA Routes           API Requests (/api/*)
                     |                               |
          +----------v-----------+       +-----------v-----------+
          | Apache / LiteSpeed   |       | Node.js / Express     |
          | dist/index.html      |       | server/index.js       |
          | public/upload/       |       | Port: 3001            |
          +----------------------+       +-----------+-----------+
                                                     |
                                            Connection Pool
                                            (mysql2/promise)
                                                     |
                                         +-----------v-----------+
                                         | Hostinger MySQL /     |
                                         | MariaDB 10.5+         |
                                         | (33 Tables, utf8mb4)  |
                                         +-----------------------+
```

---

## 2. Selected Deployment Strategy: Strategy B (React + Node.js)

Hostinger supports two primary execution patterns for this stack:

### Pattern 1: Hostinger Cloud / Business Hosting (Managed Web App)
- **Frontend**: Vite builds production assets into `dist/`. The web server root is pointed to `dist/`, and `.htaccess` handles client-side SPA routing fallback.
- **Backend**: Managed Node.js service running `server/index.js` on an internal port (e.g. 3001).
- **Reverse Proxy**: Apache `mod_proxy` rules in `.htaccess` forward `/api/*` to `http://127.0.0.1:3001/api/$1`.
- **Database**: Managed MySQL Database on `localhost:3306` with InnoDB and utf8mb4.

### Pattern 2: Hostinger VPS (Ubuntu 22.04 LTS / 24.04 LTS)
- **Frontend & Backend**: Deployed in `/var/www/pratyakshayurveda`.
- **Process Manager**: PM2 cluster runner configured via `deploy/hostinger/ecosystem.config.cjs`.
- **Web Server / Reverse Proxy**: Nginx with HTTP/2 and Let's Encrypt SSL (`deploy/hostinger/nginx.conf.example`).
- **Database**: Hostinger Managed MySQL or local MariaDB service.

---

## 3. Database Connection & Pooling Architecture

- **Driver**: `mysql2/promise` with connection pooling.
- **Pool Size**: Defaults to 10 connections, expandable via `DB_CONNECTION_LIMIT`.
- **Collation**: `utf8mb4_unicode_ci` ensures accurate rendering of Hindi, Sanskrit, and English educational text.
- **Failover / Offline Dev**: When `DB_CONNECTION` is not set to `mysql`, the backend smoothly utilizes `node:sqlite` against `database.sqlite` for local developer productivity.

---

## 4. Media & Video Streaming Separation

- Video files are **never** stored inside the MySQL database as BLOBs.
- Encrypted streaming is delivered via **Bunny.net Stream CDN** using video IDs (`bunny_id`).
- High-yield PDF notes are stored in `public/assets/upload/` and referenced by metadata in the `notes` table.

