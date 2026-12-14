-- ==============================================================================
-- MIGRATION 004: Students, Memberships, Plans, Coupons & Razorpay Orders
-- ==============================================================================

SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `students` (
  `id` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` VARCHAR(255) NULL,
  `full_name` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(64) NULL,
  `academic_status` VARCHAR(128) NULL,
  `bams_year` VARCHAR(64) NULL,
  `exam_goal` VARCHAR(128) NULL,
  `auth_provider` VARCHAR(64) DEFAULT 'email',
  `email_verified` TINYINT(1) DEFAULT 0,
  `onboarding_state` VARCHAR(64) DEFAULT 'registered',
  `role` VARCHAR(64) DEFAULT 'student',
  `is_suspended` TINYINT(1) DEFAULT 0,
  `created_at` VARCHAR(64) NOT NULL,
  `updated_at` VARCHAR(64) NOT NULL,
  `avatar_url` TEXT NULL,
  `admin_notes` TEXT NULL,
  `enrollment_type` VARCHAR(64) DEFAULT 'self_enrolled',
  `invitation_token` VARCHAR(191) NULL,
  `invitation_sent_at` VARCHAR(64) NULL,
  `invitation_accepted_at` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_students_email` (`email`),
  KEY `idx_students_onboarding` (`onboarding_state`),
  KEY `idx_students_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `membership_plans` (
  `id` VARCHAR(191) NOT NULL,
  `duration_months` INT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `tier_code` VARCHAR(64) NOT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `currency` VARCHAR(16) DEFAULT 'INR',
  `badge` VARCHAR(128) NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `description` TEXT NULL,
  `created_at` VARCHAR(64) NOT NULL,
  `features_json` LONGTEXT NULL,
  `eligibility_rules` TEXT NULL,
  `display_order` INT DEFAULT 0,
  `is_public` TINYINT(1) DEFAULT 1,
  `updated_at` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_membership_plans_tier` (`tier_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `membership_plan_price_history` (
  `id` VARCHAR(191) NOT NULL,
  `plan_id` VARCHAR(191) NOT NULL,
  `previous_price` DECIMAL(10,2) NOT NULL,
  `new_price` DECIMAL(10,2) NOT NULL,
  `changed_by_admin_id` VARCHAR(191) NULL,
  `effective_date` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_price_history_plan_id` (`plan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `memberships` (
  `id` VARCHAR(191) NOT NULL,
  `student_id` VARCHAR(191) NOT NULL,
  `plan_id` VARCHAR(191) NOT NULL,
  `plan_name_snapshot` VARCHAR(255) NOT NULL,
  `price_snapshot` DECIMAL(10,2) NOT NULL,
  `currency` VARCHAR(16) DEFAULT 'INR',
  `duration_months` INT NOT NULL,
  `order_ref` VARCHAR(191) NOT NULL,
  `start_date` VARCHAR(64) NOT NULL,
  `expiry_date` VARCHAR(64) NOT NULL,
  `status` VARCHAR(64) NOT NULL,
  `created_at` VARCHAR(64) NOT NULL,
  `updated_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_memberships_student_id` (`student_id`),
  KEY `idx_memberships_status` (`status`),
  KEY `idx_memberships_expiry` (`expiry_date`),
  CONSTRAINT `fk_memberships_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_orders` (
  `id` VARCHAR(191) NOT NULL,
  `student_id` VARCHAR(191) NOT NULL,
  `plan_id` VARCHAR(191) NOT NULL,
  `amount` DECIMAL(10,2) NOT NULL,
  `currency` VARCHAR(16) DEFAULT 'INR',
  `status` VARCHAR(64) NOT NULL,
  `idempotency_key` VARCHAR(191) NULL,
  `provider` VARCHAR(64) DEFAULT 'razorpay',
  `provider_order_id` VARCHAR(191) NULL,
  `provider_payment_id` VARCHAR(191) NULL,
  `provider_signature` TEXT NULL,
  `metadata` LONGTEXT NULL,
  `created_at` VARCHAR(64) NOT NULL,
  `updated_at` VARCHAR(64) NOT NULL,
  `student_submitted_utr` VARCHAR(128) NULL,
  `utr_submitted_at` VARCHAR(64) NULL,
  `payment_method` VARCHAR(64) DEFAULT 'gateway',
  `coupon_id` VARCHAR(191) NULL,
  `discount_amount` DECIMAL(10,2) DEFAULT 0.00,
  `base_amount` DECIMAL(10,2) DEFAULT 0.00,
  `admin_verified_by` VARCHAR(191) NULL,
  `admin_verified_at` VARCHAR(64) NULL,
  `admin_notes` TEXT NULL,
  `rejection_reason` TEXT NULL,
  `reconciliation_status` VARCHAR(64) DEFAULT 'unreconciled',
  `reconciliation_id` VARCHAR(191) NULL,
  `razorpay_order_id` VARCHAR(191) NULL,
  `razorpay_payment_id` VARCHAR(191) NULL,
  `razorpay_signature` TEXT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_orders_idempotency` (`idempotency_key`),
  KEY `idx_orders_student_id` (`student_id`),
  KEY `idx_orders_status` (`status`),
  KEY `idx_orders_razorpay_order` (`razorpay_order_id`),
  KEY `idx_orders_razorpay_payment` (`razorpay_payment_id`),
  CONSTRAINT `fk_orders_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_events` (
  `id` VARCHAR(191) NOT NULL,
  `order_id` VARCHAR(191) NOT NULL,
  `event_type` VARCHAR(128) NOT NULL,
  `payload` LONGTEXT NULL,
  `is_reconciled` TINYINT(1) DEFAULT 0,
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_payment_events_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_settings` (
  `id` VARCHAR(191) NOT NULL,
  `merchant_display_name` VARCHAR(255) NOT NULL,
  `merchant_upi_vpa` VARCHAR(255) NOT NULL,
  `merchant_logo_url` TEXT NULL,
  `support_email` VARCHAR(255) NULL,
  `support_phone` VARCHAR(64) NULL,
  `payment_instructions` TEXT NULL,
  `qr_preview_enabled` TINYINT(1) DEFAULT 1,
  `gateway_provider` VARCHAR(64) DEFAULT 'razorpay',
  `gateway_key_id` VARCHAR(255) DEFAULT '',
  `gateway_key_secret` VARCHAR(255) DEFAULT '',
  `gateway_webhook_secret` VARCHAR(255) DEFAULT '',
  `gateway_enabled` TINYINT(1) DEFAULT 1,
  `upi_qr_enabled` TINYINT(1) DEFAULT 1,
  `updated_at` VARCHAR(64) NOT NULL,
  `gateway_mode` VARCHAR(64) DEFAULT 'test',
  `auto_activate_membership` TINYINT(1) DEFAULT 1,
  `webhook_url` VARCHAR(255) DEFAULT 'https://api.pratyakshayurveda.com/api/payment/razorpay/webhook',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `coupons` (
  `id` VARCHAR(191) NOT NULL,
  `code` VARCHAR(64) NOT NULL,
  `discount_type` VARCHAR(32) NOT NULL,
  `discount_value` DECIMAL(10,2) NOT NULL,
  `min_order_amount` DECIMAL(10,2) DEFAULT 0.00,
  `max_discount_amount` DECIMAL(10,2) NULL,
  `valid_from` VARCHAR(64) NOT NULL,
  `valid_until` VARCHAR(64) NOT NULL,
  `usage_limit` INT DEFAULT 100,
  `times_used` INT DEFAULT 0,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_coupons_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `student_otps` (
  `id` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `otp_code` VARCHAR(32) NOT NULL,
  `purpose` VARCHAR(64) NOT NULL,
  `attempts` INT DEFAULT 0,
  `expires_at` VARCHAR(64) NOT NULL,
  `used_at` VARCHAR(64) NULL,
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_student_otps_email` (`email`),
  KEY `idx_student_otps_code` (`otp_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `student_progress` (
  `id` VARCHAR(191) NOT NULL,
  `student_id` VARCHAR(191) NULL,
  `lesson_id` VARCHAR(191) NULL,
  `course_id` VARCHAR(191) NULL,
  `completed` TINYINT(1) DEFAULT 0,
  `last_position_seconds` INT DEFAULT 0,
  `updated_at` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_student_progress_student` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cart_items` (
  `id` VARCHAR(191) NOT NULL,
  `student_id` VARCHAR(191) NULL,
  `course_id` VARCHAR(191) NULL,
  `course_name` VARCHAR(255) NULL,
  `price` DECIMAL(10,2) NULL,
  `img` TEXT NULL,
  `added_at` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_cart_student_id` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `bank_email_connections` (
  `id` VARCHAR(191) NOT NULL,
  `admin_id` VARCHAR(191) NOT NULL,
  `email_address` VARCHAR(191) NOT NULL,
  `refresh_token` TEXT NOT NULL,
  `is_connected` TINYINT(1) DEFAULT 1,
  `last_sync_at` VARCHAR(64) NULL,
  `last_sync_status` VARCHAR(64) NULL,
  `error_message` TEXT NULL,
  `total_emails_synced` INT DEFAULT 0,
  `created_at` VARCHAR(64) NOT NULL,
  `updated_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `bank_sender_rules` (
  `id` VARCHAR(191) NOT NULL,
  `bank_name` VARCHAR(255) NOT NULL,
  `sender_email_pattern` VARCHAR(255) NOT NULL,
  `subject_pattern` VARCHAR(255) NOT NULL,
  `body_parser_regex` TEXT NOT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `bank_credit_alerts` (
  `id` VARCHAR(191) NOT NULL,
  `connection_id` VARCHAR(191) NULL,
  `bank_name` VARCHAR(255) NOT NULL,
  `email_message_id` VARCHAR(191) NOT NULL,
  `received_at` VARCHAR(64) NOT NULL,
  `sender_email` VARCHAR(191) NOT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `raw_snippet` TEXT NULL,
  `credit_amount_paise` BIGINT NOT NULL,
  `credit_amount_formatted` VARCHAR(64) NOT NULL,
  `utr_number` VARCHAR(128) NOT NULL,
  `remitter_vpa` VARCHAR(255) NULL,
  `remitter_name` VARCHAR(255) NULL,
  `match_status` VARCHAR(64) DEFAULT 'unmatched',
  `matched_order_id` VARCHAR(191) NULL,
  `match_confidence` DECIMAL(4,2) DEFAULT 0.00,
  `match_reason` TEXT NULL,
  `processed_by_admin` VARCHAR(191) NULL,
  `processed_at` VARCHAR(64) NULL,
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_credit_alerts_msg_id` (`email_message_id`),
  KEY `idx_credit_alerts_utr` (`utr_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `transactional_notifications` (
  `id` VARCHAR(191) NOT NULL,
  `recipient_email` VARCHAR(191) NOT NULL,
  `recipient_name` VARCHAR(255) NULL,
  `template_type` VARCHAR(64) NOT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `content_html` LONGTEXT NOT NULL,
  `delivery_status` VARCHAR(64) DEFAULT 'delivered',
  `sent_at` VARCHAR(64) NOT NULL,
  `related_order_id` VARCHAR(191) NULL,
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_recipient` (`recipient_email`),
  KEY `idx_notifications_order` (`related_order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

