-- ============================================================
--  YADO – MySQL Database Schema
--  Applied automatically by migrate.php. Nothing to run by hand.
-- ============================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET FOREIGN_KEY_CHECKS = 0;

-- ─────────────────────────────────
-- Table: admin
-- ─────────────────────────────────
CREATE TABLE IF NOT EXISTS `admin` (
    `id`       INT          NOT NULL AUTO_INCREMENT,
    `email`    VARCHAR(255) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- The first admin account is created by hand in phpMyAdmin (see README.md).

-- ─────────────────────────────────
-- Table: contact_us
-- ─────────────────────────────────
CREATE TABLE IF NOT EXISTS `contact_us` (
    `id`         INT          NOT NULL AUTO_INCREMENT,
    `name`       VARCHAR(255) NOT NULL,
    `email`      VARCHAR(255) NOT NULL,
    `subject`    VARCHAR(500) NOT NULL,
    `message`    TEXT         NOT NULL,
    `status`     VARCHAR(50)  NOT NULL DEFAULT 'new',
    `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────
-- Table: eventreg
-- ─────────────────────────────────
CREATE TABLE IF NOT EXISTS `eventreg` (
    `id`              INT          NOT NULL AUTO_INCREMENT,
    `full_name`       VARCHAR(255) NOT NULL,
    `phone`           VARCHAR(30)  NOT NULL,
    `email`           VARCHAR(255) NOT NULL,
    `address`         VARCHAR(500)          DEFAULT NULL,
    `current_college` VARCHAR(255)          DEFAULT NULL,
    `date_of_birth`   DATE                  DEFAULT NULL,
    `cnic`            VARCHAR(20)           DEFAULT NULL,
    `event_name`      VARCHAR(255) NOT NULL,
    `agree`           TINYINT(1)   NOT NULL DEFAULT 0,
    `created_at`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────
-- Table: donation
-- ─────────────────────────────────
CREATE TABLE IF NOT EXISTS `donation` (
    `id`         INT          NOT NULL AUTO_INCREMENT,
    `name`       VARCHAR(255)          DEFAULT NULL,
    `amount`     DECIMAL(10,2) NOT NULL,
    `ss_url`     VARCHAR(1000)         DEFAULT NULL,
    `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────
-- Table: volunteers
-- ─────────────────────────────────
CREATE TABLE IF NOT EXISTS `volunteers` (
    `id`        VARCHAR(36)  NOT NULL DEFAULT (UUID()),
    `name`      VARCHAR(255) NOT NULL,
    `email`     VARCHAR(255) NOT NULL UNIQUE,
    `password`  VARCHAR(255)          DEFAULT NULL,
    `phone`     VARCHAR(30)           DEFAULT NULL,
    `address`   TEXT                  DEFAULT NULL,
    `district`  VARCHAR(255)          DEFAULT NULL,
    `gender`    VARCHAR(20)           DEFAULT NULL,
    `skills`    TEXT                  DEFAULT NULL,
    `photo_url` VARCHAR(1000)         DEFAULT NULL,
    `status`    VARCHAR(50)  NOT NULL DEFAULT 'pending',
    `created_at` DATETIME   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────
-- Table: volunteer_applications
-- ─────────────────────────────────
CREATE TABLE IF NOT EXISTS `volunteer_applications` (
    `id`           VARCHAR(36)  NOT NULL DEFAULT (UUID()),
    `name`         VARCHAR(255) NOT NULL,
    `email`        VARCHAR(255) NOT NULL,
    `phone`        VARCHAR(30)           DEFAULT NULL,
    `address`      VARCHAR(500)          DEFAULT NULL,
    `skills`       TEXT                  DEFAULT NULL,
    `motivation`   TEXT                  DEFAULT NULL,
    `cv_url`       VARCHAR(1000)         DEFAULT NULL,
    `submitted_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────
-- Table: ideas
-- ─────────────────────────────────
CREATE TABLE IF NOT EXISTS `ideas` (
    `id`           VARCHAR(36)  NOT NULL DEFAULT (UUID()),
    `idea_title`   VARCHAR(500) NOT NULL,
    `description`  TEXT                  DEFAULT NULL,
    `status`       VARCHAR(50)  NOT NULL DEFAULT 'new',
    `volunteer_id` VARCHAR(36)           DEFAULT NULL,
    `created_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_ideas_volunteer` FOREIGN KEY (`volunteer_id`)
        REFERENCES `volunteers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
