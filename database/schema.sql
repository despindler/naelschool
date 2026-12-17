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
