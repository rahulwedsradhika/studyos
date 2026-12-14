-- ==============================================================================
-- MIGRATION 002: Courses, Subjects, Modules, Chapters & Media Streaming
-- ==============================================================================

CREATE TABLE IF NOT EXISTS `courses` (
  `id` VARCHAR(191) NOT NULL,
  `category_id` VARCHAR(191) NULL,
  `category_name` VARCHAR(255) NULL,
  `name` VARCHAR(255) NOT NULL,
  `detail` LONGTEXT NULL,
  `img` TEXT NULL,
  `price` DECIMAL(10,2) DEFAULT 0.00,
  `discount_price` DECIMAL(10,2) DEFAULT 0.00,
  `is_active` TINYINT(1) DEFAULT 1,
  `rating` DECIMAL(3,2) DEFAULT 4.90,
  `student_count` INT DEFAULT 1250,
  `purchase_type` VARCHAR(128) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_courses_category_id` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `subjects` (
  `id` VARCHAR(191) NOT NULL,
  `course_id` VARCHAR(191) NULL,
  `name` VARCHAR(255) NOT NULL,
  `detail` TEXT NULL,
  `icon` VARCHAR(255) NULL,
  `img` TEXT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_subjects_course_id` (`course_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `modules` (
  `id` VARCHAR(191) NOT NULL,
  `subject_id` VARCHAR(191) NULL,
  `course_id` VARCHAR(191) NULL,
  `name` VARCHAR(255) NOT NULL,
  `detail` TEXT NULL,
  `img` TEXT NULL,
  `is_demo` TINYINT(1) DEFAULT 0,
  `is_active` TINYINT(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_modules_subject_id` (`subject_id`),
  KEY `idx_modules_course_id` (`course_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `chapters` (
  `id` VARCHAR(191) NOT NULL,
  `module_id` VARCHAR(191) NULL,
  `subject_id` VARCHAR(191) NULL,
  `course_id` VARCHAR(191) NULL,
  `name` VARCHAR(255) NOT NULL,
  `description` LONGTEXT NULL,
  `faculty` VARCHAR(255) NULL,
  `img` TEXT NULL,
  `order_num` INT DEFAULT 1,
  `is_active` TINYINT(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_chapters_module_id` (`module_id`),
  KEY `idx_chapters_subject_id` (`subject_id`),
  KEY `idx_chapters_course_id` (`course_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `videos` (
  `id` VARCHAR(191) NOT NULL,
  `chapter_id` VARCHAR(191) NULL,
  `module_id` VARCHAR(191) NULL,
  `subject_id` VARCHAR(191) NULL,
  `course_id` VARCHAR(191) NULL,
  `title` VARCHAR(255) NOT NULL,
  `duration` VARCHAR(64) NULL,
  `bunny_id` VARCHAR(191) NULL,
  `vimo_id` VARCHAR(191) NULL,
  `secure_embed_url` TEXT NULL,
  `created_at` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_videos_chapter_id` (`chapter_id`),
  KEY `idx_videos_bunny_id` (`bunny_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notes` (
  `id` VARCHAR(191) NOT NULL,
  `chapter_id` VARCHAR(191) NULL,
  `module_id` VARCHAR(191) NULL,
  `subject_id` VARCHAR(191) NULL,
  `course_id` VARCHAR(191) NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `doc_path` TEXT NULL,
  `created_at` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notes_chapter_id` (`chapter_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `lessons` (
  `id` VARCHAR(191) NOT NULL,
  `chapter_id` VARCHAR(191) NULL,
  `title` VARCHAR(255) NOT NULL,
  `duration` VARCHAR(64) NULL,
  `video_url` TEXT NULL,
  `notes_url` TEXT NULL,
  `description` TEXT NULL,
  `order_num` INT DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_lessons_chapter_id` (`chapter_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

