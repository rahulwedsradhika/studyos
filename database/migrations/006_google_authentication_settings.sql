-- ==============================================================================
-- AYURVEDASIDHI / PRATYAKSH AYURVEDA — MIGRATION 006
-- GOOGLE IDENTITY SERVICES (GIS) AUTHENTICATION & LOGIN AUDIT
-- MySQL 8.0+ / MariaDB 10.5+ Compatible
-- ==============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 1. AUTHENTICATION PROVIDER SETTINGS
-- Stores Google OAuth Client ID, enabled state, environment, and verification metadata
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `authentication_settings` (
  `id` VARCHAR(191) NOT NULL,
  `provider` VARCHAR(50) NOT NULL DEFAULT 'google',
  `environment` VARCHAR(50) NOT NULL DEFAULT 'development',
  `client_id` TEXT NULL,
  `client_secret` TEXT NULL,
  `is_enabled` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_by` VARCHAR(191) NULL,
  `updated_by_name` VARCHAR(191) NULL,
  `last_tested_at` VARCHAR(64) NULL,
  `last_test_status` VARCHAR(50) NULL,
  `last_test_error` TEXT NULL,
  `created_at` VARCHAR(64) NOT NULL,
  `updated_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_auth_settings_prov_env` (`provider`, `environment`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 2. USER AUTHENTICATION IDENTITIES
-- Relational mapping connecting external Google Subject IDs (sub) to internal students
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user_auth_identities` (
  `id` VARCHAR(191) NOT NULL,
  `student_id` VARCHAR(191) NOT NULL,
  `provider` VARCHAR(50) NOT NULL DEFAULT 'google',
  `provider_subject` VARCHAR(255) NOT NULL,
  `provider_email` VARCHAR(191) NOT NULL,
  `avatar_url` TEXT NULL,
  `linked_at` VARCHAR(64) NOT NULL,
  `last_login_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_auth_prov_sub` (`provider`, `provider_subject`),
  KEY `idx_user_auth_student_id` (`student_id`),
  KEY `idx_user_auth_email` (`provider_email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 3. AUTHENTICATION ACTIVITY & AUDIT LOGS
-- Comprehensive audit trail tracking all login and verification attempts
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `auth_activity_logs` (
  `id` VARCHAR(191) NOT NULL,
  `user_type` VARCHAR(50) NOT NULL DEFAULT 'student',
  `user_id` VARCHAR(191) NULL,
  `email` VARCHAR(191) NOT NULL,
  `provider` VARCHAR(50) NOT NULL,
  `action` VARCHAR(50) NOT NULL,
  `status` VARCHAR(50) NOT NULL,
  `ip_address` VARCHAR(64) NULL,
  `error_reason` TEXT NULL,
  `details_json` LONGTEXT NULL,
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_auth_act_created` (`created_at`),
  KEY `idx_auth_act_email` (`email`),
  KEY `idx_auth_act_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed default initial setting records for development and production if empty
INSERT IGNORE INTO `authentication_settings` 
(`id`, `provider`, `environment`, `client_id`, `is_enabled`, `updated_by`, `updated_by_name`, `created_at`, `updated_at`)
VALUES 
('auth_cfg_google_dev', 'google', 'development', '', 0, 'system_init', 'System Initializer', UTC_TIMESTAMP(), UTC_TIMESTAMP()),
('auth_cfg_google_prod', 'google', 'production', '', 0, 'system_init', 'System Initializer', UTC_TIMESTAMP(), UTC_TIMESTAMP());

SET FOREIGN_KEY_CHECKS = 1;

