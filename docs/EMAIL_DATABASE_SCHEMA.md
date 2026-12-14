# Ayurvedasidhi Email Center — Database Schema Specification

## 1. Overview

The Email Center module introduces 4 dedicated relational tables designed for high-concurrency production deployments on **Hostinger MySQL / MariaDB**, with identical compatibility for local SQLite development.

```
┌─────────────────────────┐          ┌─────────────────────────┐
│     email_settings      │          │     email_templates     │
├─────────────────────────┤          ├─────────────────────────┤
│ id (PK)                 │          │ id (PK)                 │
│ smtp_host               │          │ template_key (UNIQUE)   │
│ smtp_port               │          │ name                    │
│ smtp_secure             │          │ subject                 │
│ smtp_user               │          │ body_html               │
│ from_name               │          │ body_text               │
│ from_email              │          │ category                │
│ reply_to                │          │ description             │
│ is_active               │          │ variables_json          │
│ updated_at              │          │ is_system / is_active   │
└─────────────────────────┘          └────────────┬────────────┘
                                                  │ 1:N
┌─────────────────────────┐                       │
│      email_drafts       │                       ▼
├─────────────────────────┤          ┌─────────────────────────┐
│ id (PK)                 │          │       email_logs        │
│ admin_id                │          ├─────────────────────────┤
│ recipient               │          │ id (PK)                 │
│ subject                 │          │ recipient               │
│ body_html               │          │ sender                  │
│ body_text               │          │ subject                 │
│ template_key            │          │ body_preview            │
│ updated_at              │          │ template_key (FK)       │
└─────────────────────────┘          │ status                  │
                                     │ message_id              │
                                     │ response_text           │
                                     │ error_message           │
                                     │ dispatched_by_admin_id  │
                                     │ created_at              │
                                     └─────────────────────────┘
```

---

## 2. Table Specifications

### 2.1 `email_settings`
Stores configuration metadata for the outbound Hostinger SMTP relay.
> Note: For strict security compliance, mailbox passwords are NEVER stored in this table.

| Column | Type (MySQL) | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `INT AUTO_INCREMENT` | No | - | Primary Key |
| `smtp_host` | `VARCHAR(191)` | No | `'smtp.hostinger.com'` | SMTP Server Hostname |
| `smtp_port` | `INT` | No | `465` | Outgoing port (465 SSL or 587 TLS) |
| `smtp_secure` | `TINYINT(1)` | No | `1` | 1 = Implicit SSL/TLS, 0 = STARTTLS |
| `smtp_user` | `VARCHAR(191)` | No | `'noreply@ayurvedasidhi.com'` | Authenticated Mailbox User |
| `from_name` | `VARCHAR(191)` | No | `'Ayurvedasidhi'` | Outgoing display name in recipient inbox |
| `from_email` | `VARCHAR(191)` | No | `'noreply@ayurvedasidhi.com'` | "From" header address |
| `reply_to` | `VARCHAR(191)` | Yes | `NULL` | Optional Reply-To address |
| `is_active` | `TINYINT(1)` | No | `1` | Master delivery switch (1=Enabled, 0=Disabled) |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | Record creation timestamp |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP ON UPDATE` | Last modification timestamp |

---

### 2.2 `email_templates`
Maintains canonical and customized email templates used for automated student lifecycle emails and manual administrative correspondence.

| Column | Type (MySQL) | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `INT AUTO_INCREMENT` | No | - | Primary Key |
| `template_key` | `VARCHAR(100)` | No | - | Unique system identifier (e.g. `welcome_student`) |
| `name` | `VARCHAR(191)` | No | - | Human-readable title in admin UI |
| `subject` | `VARCHAR(255)` | No | - | Default subject line with tokens |
| `body_html` | `LONGTEXT` | No | - | Full responsive HTML template markup |
| `body_text` | `TEXT` | Yes | `NULL` | Plain text fallback content |
| `category` | `VARCHAR(50)` | No | `'general'` | Template category (`auth`, `billing`, `notification`) |
| `description` | `VARCHAR(255)` | Yes | `NULL` | Guidance notes for administrators |
| `variables_json`| `TEXT` | Yes | `NULL` | JSON array of supported token names |
| `is_system` | `TINYINT(1)` | No | `1` | 1 = System canonical template, 0 = Custom |
| `is_active` | `TINYINT(1)` | No | `1` | Template availability status |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | Record creation timestamp |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP ON UPDATE` | Last modification timestamp |

---

### 2.3 `email_logs`
The authoritative audit trail of every message transmitted or attempted via the platform.

| Column | Type (MySQL) | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `INT AUTO_INCREMENT` | No | - | Primary Key |
| `recipient` | `VARCHAR(191)` | No | - | Destination email address |
| `sender` | `VARCHAR(191)` | No | `'noreply@ayurvedasidhi.com'` | Authenticated sender mailbox |
| `subject` | `VARCHAR(255)` | No | - | Dispatched subject line |
| `body_preview` | `TEXT` | Yes | `NULL` | Truncated message preview (sensitive tokens redacted) |
| `template_key` | `VARCHAR(100)` | Yes | `NULL` | Template used for generation (if any) |
| `status` | `VARCHAR(50)` | No | `'Pending'` | Delivery status (`SMTP Accepted`, `Failed`, etc.) |
| `message_id` | `VARCHAR(191)` | Yes | `NULL` | Hostinger SMTP `Message-ID` header string |
| `response_text`| `TEXT` | Yes | `NULL` | Raw server response (e.g., `250 OK: queued`) |
| `error_message`| `TEXT` | Yes | `NULL` | Diagnostic error details if dispatch failed |
| `dispatched_by_admin_id` | `VARCHAR(100)` | Yes | `NULL` | ID of administrator who triggered dispatch |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | Record timestamp |

---

### 2.4 `email_drafts`
Stores uncommitted messages composed by administrators.

| Column | Type (MySQL) | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `INT AUTO_INCREMENT` | No | - | Primary Key |
| `admin_id` | `VARCHAR(100)` | Yes | `NULL` | Creator administrator ID |
| `recipient` | `VARCHAR(255)` | Yes | `NULL` | Target recipient or comma-separated list |
| `subject` | `VARCHAR(255)` | Yes | `NULL` | Draft subject line |
| `body_html` | `LONGTEXT` | Yes | `NULL` | Draft HTML content |
| `body_text` | `TEXT` | Yes | `NULL` | Draft plain text content |
| `template_key` | `VARCHAR(100)` | Yes | `NULL` | Attached template identifier (if any) |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | Draft creation timestamp |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP ON UPDATE` | Last autosave timestamp |

---

## 3. Indexes & Query Performance Optimization

The following B-tree indexes are applied in `database/migrations/005_email_center.sql` to ensure sub-millisecond retrieval on large audit logs:

```sql
-- Fast lookup for individual templates
CREATE UNIQUE INDEX idx_email_templates_key ON email_templates(template_key);

-- Filter by template category
CREATE INDEX idx_email_templates_category ON email_templates(category);

-- Paginated sent email list sorted chronologically
CREATE INDEX idx_email_logs_created ON email_logs(created_at DESC);

-- Fast recipient log lookup (e.g., inspecting delivery history for a single student)
CREATE INDEX idx_email_logs_recipient ON email_logs(recipient);

-- Status filtering (e.g. searching only Failed emails)
CREATE INDEX idx_email_logs_status ON email_logs(status);

-- Correlation with template dispatches
CREATE INDEX idx_email_logs_template ON email_logs(template_key);

-- Admin draft management
CREATE INDEX idx_email_drafts_admin ON email_drafts(admin_id);
```

---

## 4. Status Life Cycle Semantics

```
[Administrator Composes Email / System Event]
                   │
                   ▼
       [Insert Log (Status: Pending)]
                   │
         Hostinger SMTP Relay
         (smtp.hostinger.com:465)
          /                    \
         /                      \
   [250 OK Received]      [Socket Error / Auth Error]
         │                              │
         ▼                              ▼
[Update Log: SMTP Accepted]     [Update Log: Failed]
 (Captures Message-ID)           (Captures Error Message)
```

1. **`Pending`**: Record created before initiating socket communication.
2. **`SMTP Accepted`**: Hostinger SMTP server has received the message into its outgoing queue (`250 2.0.0 OK`).
3. **`Failed`**: Hostinger SMTP rejected the connection, authentication failed, or recipient address syntax was invalid.

