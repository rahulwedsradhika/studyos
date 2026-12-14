-- ==============================================================================
-- MIGRATION 003: Questions (21,000+ MCQs), Test Series, Papers & Attempts
-- ==============================================================================

CREATE TABLE IF NOT EXISTS `test_series` (
  `id` VARCHAR(191) NOT NULL,
  `course_id` VARCHAR(191) NULL,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `img` TEXT NULL,
  `paper_count` INT DEFAULT 1,
  `is_active` TINYINT(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_test_series_course_id` (`course_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `test_papers` (
  `id` VARCHAR(191) NOT NULL,
  `series_id` VARCHAR(191) NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `img` TEXT NULL,
  `duration_minutes` INT DEFAULT 90,
  `per_q_marks` INT DEFAULT 4,
  `per_q_neg_marks` INT DEFAULT 1,
  `total_questions` INT DEFAULT 120,
  `total_marks` INT DEFAULT 480,
  `cutoff` INT DEFAULT 240,
  `is_active` TINYINT(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_test_papers_series_id` (`series_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `questions` (
  `id` VARCHAR(191) NOT NULL,
  `paper_id` VARCHAR(191) NULL,
  `subject_name` VARCHAR(255) NULL,
  `question_text` LONGTEXT NOT NULL,
  `question_eng` LONGTEXT NULL,
  `option_a` LONGTEXT NOT NULL,
  `option_b` LONGTEXT NOT NULL,
  `option_c` LONGTEXT NOT NULL,
  `option_d` LONGTEXT NOT NULL,
  `correct_option` VARCHAR(16) NOT NULL,
  `correct_opt_num` INT DEFAULT 1,
  `explanation` LONGTEXT NULL,
  `reference_samhita` TEXT NULL,
  `code` VARCHAR(64) NULL,
  `q_type` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_questions_paper_id` (`paper_id`),
  KEY `idx_questions_subject` (`subject_name`(100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `test_attempts` (
  `id` VARCHAR(191) NOT NULL,
  `student_id` VARCHAR(191) NULL,
  `paper_id` VARCHAR(191) NULL,
  `paper_title` VARCHAR(255) NULL,
  `started_at` VARCHAR(64) NULL,
  `completed_at` VARCHAR(64) NULL,
  `score` DECIMAL(10,2) NULL,
  `accuracy` DECIMAL(5,2) NULL,
  `correct_count` INT NULL,
  `incorrect_count` INT NULL,
  `unattempted_count` INT NULL,
  `time_spent_seconds` INT NULL,
  `answers_json` LONGTEXT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_test_attempts_student` (`student_id`),
  KEY `idx_test_attempts_paper` (`paper_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

