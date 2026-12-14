CREATE TABLE IF NOT EXISTS demo_links (
  id VARCHAR(100) PRIMARY KEY,
  token VARCHAR(128) NOT NULL UNIQUE,
  label VARCHAR(200) NOT NULL,
  student_name VARCHAR(200) NULL,
  student_phone VARCHAR(40) NULL,
  notes TEXT NULL,
  expires_at VARCHAR(64) NOT NULL,
  is_revoked TINYINT(1) NOT NULL DEFAULT 0,
  use_count INT NOT NULL DEFAULT 0,
  last_used_at VARCHAR(64) NULL,
  created_by VARCHAR(200) NULL,
  created_at VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
