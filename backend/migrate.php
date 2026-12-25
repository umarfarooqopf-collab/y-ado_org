<?php
// ============================================================
//  Database update for the new website.
//  Runs ONLY when a logged-in admin presses "Update the database"
//  (admin.php, action db_update). Never runs by itself.
//  It only ADDS tables and columns: no existing row is changed or
//  deleted. Every step checks first, so running it again, or after
//  an interruption, is harmless.
// ============================================================
const SCHEMA_VERSION = 1;

/** Original tables. Created only when missing (new installation). */
const BASE_TABLES = <<<'SQL'
CREATE TABLE IF NOT EXISTS `admin` (
    `id`       INT          NOT NULL AUTO_INCREMENT,
    `email`    VARCHAR(255) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
CREATE TABLE IF NOT EXISTS `donation` (
    `id`         INT          NOT NULL AUTO_INCREMENT,
    `name`       VARCHAR(255)          DEFAULT NULL,
    `amount`     DECIMAL(10,2) NOT NULL,
    `ss_url`     VARCHAR(1000)         DEFAULT NULL,
    `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
SQL;

function schemaVersion(PDO $pdo): int {
    try {
        return (int) $pdo->query("SELECT v FROM site_settings WHERE k = 'schema_version'")->fetchColumn();
    } catch (PDOException $e) {
        if ($e->getCode() === '42S02') return 0; // the table does not exist yet
        throw $e;
    }
}

function dbReady(PDO $pdo): bool {
    static $ready = false;
    return $ready = $ready || schemaVersion($pdo) >= SCHEMA_VERSION;
}

/** The first content of the website, also shown until the database is updated. */
function seedContent(): array {
    // seed.json is written by the build; when working locally the source file is used.
    $file = is_file(__DIR__ . '/seed.json') ? __DIR__ . '/seed.json' : __DIR__ . '/../src/data/defaults.json';
    $seed = json_decode((string) file_get_contents($file), true);
    if (!$seed) throw new RuntimeException('backend/seed.json is missing or invalid');
    return $seed;
}

function columnInfo(PDO $pdo, string $table, string $col): ?array {
    return $pdo->query("SHOW COLUMNS FROM `$table` LIKE " . $pdo->quote($col))->fetch() ?: null;
}

function addColumn(PDO $pdo, string $table, string $col, string $def): void {
    if (!columnInfo($pdo, $table, $col)) $pdo->exec("ALTER TABLE `$table` ADD COLUMN `$col` $def");
}

/** Returns false when there was nothing to do. */
function updateDatabase(PDO $pdo): bool {
    if (schemaVersion($pdo) >= SCHEMA_VERSION) return false;

    // Two clicks at the same moment: the second waits, then finds nothing to do.
    if ((int) $pdo->query("SELECT GET_LOCK('yado_migrate', 20)")->fetchColumn() !== 1) {
        throw new RuntimeException('Another database update is still running');
    }
    try {
        if (schemaVersion($pdo) >= SCHEMA_VERSION) return false;
        $seed = seedContent(); // fail before the first change if the file is broken

        $opts = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
        foreach (explode(';', BASE_TABLES) as $sql) $pdo->exec($sql);

        $pdo->exec("CREATE TABLE IF NOT EXISTS site_settings (
            k VARCHAR(64) NOT NULL PRIMARY KEY, v LONGTEXT NOT NULL,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) $opts");
        $pdo->exec("CREATE TABLE IF NOT EXISTS content_items (
            id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, type VARCHAR(32) NOT NULL,
            data LONGTEXT NOT NULL, sort_order INT NOT NULL DEFAULT 0, published TINYINT(1) NOT NULL DEFAULT 1,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            KEY type_sort (type, sort_order)) $opts");

        foreach (['contact_us', 'ideas', 'volunteer_applications', 'eventreg', 'donation'] as $table) {
            addColumn($pdo, $table, 'status', "VARCHAR(50) NOT NULL DEFAULT 'new'");
        }
        addColumn($pdo, 'volunteer_applications', 'cv_url', 'VARCHAR(1000) DEFAULT NULL');
        addColumn($pdo, 'donation', 'kind', "VARCHAR(20) NOT NULL DEFAULT 'donation'");
        addColumn($pdo, 'donation', 'email', 'VARCHAR(255) DEFAULT NULL');
        addColumn($pdo, 'donation', 'phone', 'VARCHAR(30) DEFAULT NULL');
        addColumn($pdo, 'donation', 'message', 'TEXT DEFAULT NULL');
        // Donations already on the public list stay there (1); new ones appear once staff confirm them (0).
        addColumn($pdo, 'donation', 'is_public', 'TINYINT(1) NOT NULL DEFAULT 1');
        $pdo->exec('ALTER TABLE donation ALTER COLUMN is_public SET DEFAULT 0');
        // Questions about donating have no amount. The column keeps its exact type.
        $amount = columnInfo($pdo, 'donation', 'amount');
        if ($amount['Null'] === 'NO') $pdo->exec("ALTER TABLE donation MODIFY amount {$amount['Type']} DEFAULT NULL");

        // Copy the website's texts, events, team etc. into the new, empty tables so they can be edited.
        $pdo->beginTransaction();
        if (!(int) $pdo->query('SELECT COUNT(*) FROM content_items')->fetchColumn()) {
            $st = $pdo->prepare('INSERT INTO content_items (id, type, data, sort_order, published) VALUES (?,?,?,?,?)');
            foreach ($seed['items'] as $i => $it) {
                $st->execute([$it['id'], $it['type'], json_encode($it['data'], JSON_UNESCAPED_UNICODE), $i + 1, (int) $it['published']]);
            }
        }
        $st = $pdo->prepare('INSERT IGNORE INTO site_settings (k, v) VALUES (?,?)');
        foreach ($seed['settings'] as $k => $v) $st->execute([$k, json_encode($v, JSON_UNESCAPED_UNICODE)]);
        $st->execute(['schema_version', (string) SCHEMA_VERSION]);
        $pdo->commit();
        return true;
    } finally {
        if ($pdo->inTransaction()) $pdo->rollBack();
        $pdo->query("SELECT RELEASE_LOCK('yado_migrate')")->fetchAll();
    }
}
