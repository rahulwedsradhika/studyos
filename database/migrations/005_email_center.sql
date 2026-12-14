-- ============================================================================
-- AYURVEDASIDHI DATABASE MIGRATION: 005_email_center.sql
-- Hostinger MySQL/MariaDB & Production SQLite Dual Compatibility
-- Professional Email Center: Settings, Templates, Delivery Logs & Drafts
-- ============================================================================

-- 1. Email Settings Table (Non-secret configuration only; passwords stored in ENV)
CREATE TABLE IF NOT EXISTS email_settings (
  id VARCHAR(64) PRIMARY KEY,
  provider VARCHAR(64) NOT NULL DEFAULT 'Hostinger Email',
  smtp_host VARCHAR(255) NOT NULL DEFAULT 'smtp.hostinger.com',
  smtp_port INT NOT NULL DEFAULT 465,
  smtp_security VARCHAR(32) NOT NULL DEFAULT 'SSL/TLS',
  smtp_username VARCHAR(255) NOT NULL DEFAULT 'noreply@ayurvedasidhi.com',
  sender_name VARCHAR(255) NOT NULL DEFAULT 'Ayurvedasidhi',
  sender_email VARCHAR(255) NOT NULL DEFAULT 'noreply@ayurvedasidhi.com',
  last_verified_at VARCHAR(64) NULL,
  last_verification_status VARCHAR(64) NULL,
  last_verification_error TEXT NULL,
  updated_at VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Email Templates Table (8 Canonical System Templates with Safe {{var}} Substitution)
CREATE TABLE IF NOT EXISTS email_templates (
  id VARCHAR(64) PRIMARY KEY,
  template_key VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'notification',
  subject VARCHAR(255) NOT NULL,
  html_body TEXT NOT NULL,
  text_body TEXT NOT NULL,
  variables_json TEXT NULL,
  enabled INT NOT NULL DEFAULT 1,
  updated_at VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Email Logs Table (Authoritative Outgoing Submissions & SMTP Message IDs)
CREATE TABLE IF NOT EXISTS email_logs (
  id VARCHAR(64) PRIMARY KEY,
  recipient VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  template_key VARCHAR(64) NULL,
  message_id VARCHAR(255) NULL,
  submission_status VARCHAR(64) NOT NULL DEFAULT 'Pending', -- 'Pending', 'SMTP Accepted', 'Failed'
  sanitized_error TEXT NULL,
  body_preview TEXT NULL, -- Redacted preview; all sensitive OTP numbers masked
  created_at VARCHAR(64) NOT NULL,
  submitted_at VARCHAR(64) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Email Drafts Table (Unsent Admin Compositions)
CREATE TABLE IF NOT EXISTS email_drafts (
  id VARCHAR(64) PRIMARY KEY,
  admin_user_id VARCHAR(64) NOT NULL,
  recipient VARCHAR(255) NULL,
  subject VARCHAR(255) NULL,
  body TEXT NULL,
  template_key VARCHAR(64) NULL,
  created_at VARCHAR(64) NOT NULL,
  updated_at VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Performance & Audit Indexes
CREATE INDEX IF NOT EXISTS idx_email_logs_recipient ON email_logs(recipient);
CREATE INDEX IF NOT EXISTS idx_email_logs_status ON email_logs(submission_status);
CREATE INDEX IF NOT EXISTS idx_email_logs_created_at ON email_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_email_logs_template ON email_logs(template_key);
CREATE INDEX IF NOT EXISTS idx_email_drafts_admin ON email_drafts(admin_user_id);
CREATE INDEX IF NOT EXISTS idx_email_templates_key ON email_templates(template_key);

