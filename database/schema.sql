-- Select the target MySQL or MariaDB database first.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS subjects (
    code VARCHAR(48) PRIMARY KEY,
    name VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS units (
    subject_code VARCHAR(48) NOT NULL,
    code VARCHAR(48) NOT NULL,
    title VARCHAR(160) NOT NULL,
    language_code VARCHAR(16) NOT NULL,
    translation_language VARCHAR(16) NOT NULL,
    PRIMARY KEY (subject_code, code),
    FOREIGN KEY (subject_code) REFERENCES subjects (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS vocabulary (
    subject_code VARCHAR(48) NOT NULL,
    unit_code VARCHAR(48) NOT NULL,
    word_key VARCHAR(64) NOT NULL,
    book VARCHAR(32) NOT NULL,
    goal SMALLINT UNSIGNED NOT NULL,
    position_no INT UNSIGNED NOT NULL,
    expression VARCHAR(500) NOT NULL,
    translation VARCHAR(500) NOT NULL,
    PRIMARY KEY (subject_code, unit_code, word_key),
    INDEX word_order (subject_code, unit_code, position_no),
    FOREIGN KEY (subject_code, unit_code) REFERENCES units (subject_code, code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS exercises (
    subject_code VARCHAR(48) NOT NULL,
    unit_code VARCHAR(48) NOT NULL,
    kind VARCHAR(40) NOT NULL,
    exercise_key VARCHAR(64) NOT NULL,
    position_no INT UNSIGNED NOT NULL,
    payload JSON NOT NULL,
    PRIMARY KEY (subject_code, unit_code, kind, exercise_key),
    FOREIGN KEY (subject_code, unit_code) REFERENCES units (subject_code, code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Select the existing Lernhaus database. Safe to run again.
CREATE TABLE IF NOT EXISTS learners (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(40) NOT NULL UNIQUE,
    pin_hash VARCHAR(255) NOT NULL,
    pin_version INT UNSIGNED NOT NULL DEFAULT 1,
    progress JSON NULL,
    revision BIGINT UNSIGNED NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS learner_attempts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    learner_id INT UNSIGNED NOT NULL,
    task VARCHAR(255) NOT NULL,
    difficulty TINYINT UNSIGNED NOT NULL,
    result VARCHAR(12) NOT NULL,
    coins TINYINT UNSIGNED NOT NULL,
    practice_day DATE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX daily_task (learner_id, practice_day, task(96)),
    FOREIGN KEY (learner_id) REFERENCES learners (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS login_limits (
    bucket CHAR(64) PRIMARY KEY,
    expires INT UNSIGNED NOT NULL,
    attempts INT UNSIGNED NOT NULL,
    INDEX (expires)
) ENGINE=InnoDB DEFAULT CHARSET=ascii;
