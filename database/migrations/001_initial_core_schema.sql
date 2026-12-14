-- ==============================================================================
-- MIGRATION 001: Core System, Administration & Categories
-- ==============================================================================

CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(255) NOT NULL,
  `role` VARCHAR(64) NOT NULL DEFAULT 'super_admin',
  `is_active` TINYINT(1) DEFAULT 1,
  `mfa_enabled` TINYINT(1) DEFAULT 0,
  `mfa_secret` VARCHAR(255) NULL,
  `avatar_url` TEXT NULL,
  `phone` VARCHAR(64) NULL,
  `last_login_at` VARCHAR(64) NULL,
  `created_at` VARCHAR(64) NOT NULL,
  `updated_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `admin_audit_logs` (
  `id` VARCHAR(191) NOT NULL,
  `admin_id` VARCHAR(191) NOT NULL,
  `admin_name` VARCHAR(255) NOT NULL,
  `action` VARCHAR(128) NOT NULL,
  `entity_type` VARCHAR(64) NOT NULL,
  `entity_id` VARCHAR(191) NOT NULL,
  `details_json` LONGTEXT NULL,
  `ip_address` VARCHAR(64) NULL,
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_admin_audit_admin_id` (`admin_id`),
  KEY `idx_admin_audit_action` (`action`),
  KEY `idx_admin_audit_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `categories` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `tab` VARCHAR(128) NULL,
  `detail` TEXT NULL,
  `img` TEXT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `faculty` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `qualification` VARCHAR(255) NULL,
  `specialization` VARCHAR(255) NULL,
  `designation` VARCHAR(255) NULL,
  `detail` TEXT NULL,
  `img` TEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blogs` (
  `id` VARCHAR(191) NOT NULL,
  `title` VARCHAR(255) NULL,
  `slug` VARCHAR(191) NULL,
  `excerpt` TEXT NULL,
  `content` LONGTEXT NULL,
  `author` VARCHAR(255) NULL,
  `img` TEXT NULL,
  `published_at` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_blogs_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `testimonials` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(255) NULL,
  `rank_info` VARCHAR(255) NULL,
  `year` VARCHAR(32) NULL,
  `quote` TEXT NULL,
  `img` TEXT NULL,
  `rating` INT DEFAULT 5,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(255) NULL,
  `email` VARCHAR(191) NULL,
  `phone` VARCHAR(64) NULL,
  `message` LONGTEXT NULL,
  `created_at` VARCHAR(64) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

