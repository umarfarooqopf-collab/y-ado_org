<?php
// ============================================================
//  Automatic database upgrade.
//  Runs by itself the first time the new site is opened.
//  It only ADDS tables and columns: existing rows are kept.
// ============================================================
const SCHEMA_VERSION = 1;

function schemaVersion(PDO $pdo): int {
    try {
        return (int) $pdo->query("SELECT v FROM site_settings WHERE k = 'schema_version'")->fetchColumn();
    } catch (PDOException $e) {
        return 0;
    }
}

function hasColumn(PDO $pdo, string $table, string $col): bool {
    return (bool) $pdo->query("SHOW COLUMNS FROM `$table` LIKE " . $pdo->quote($col))->fetch();
}

function addColumn(PDO $pdo, string $table, string $col, string $def): bool {
    if (hasColumn($pdo, $table, $col)) return false;
    $pdo->exec("ALTER TABLE `$table` ADD COLUMN `$col` $def");
    return true;
}

function ensureSchema(PDO $pdo): void {
    if (schemaVersion($pdo) >= SCHEMA_VERSION) return;

    // One visitor upgrades, the others wait for the result.
    $pdo->query("SELECT GET_LOCK('yado_migrate', 20)")->fetchAll();
    try {
        if (schemaVersion($pdo) >= SCHEMA_VERSION) return;

        $opts = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
        // Original tables, created only when missing (new installation).
        foreach (explode(';', (string) file_get_contents(__DIR__ . '/schema.sql')) as $sql) {
            $sql = trim(preg_replace('/^\s*--.*$/m', '', $sql));
            if ($sql !== '') $pdo->exec($sql);
        }

        $pdo->exec("CREATE TABLE IF NOT EXISTS site_settings (
            k VARCHAR(64) NOT NULL PRIMARY KEY, v LONGTEXT NOT NULL,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) $opts");
        $pdo->exec("CREATE TABLE IF NOT EXISTS content_items (
            id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, type VARCHAR(32) NOT NULL,
            data LONGTEXT NOT NULL, sort_order INT NOT NULL DEFAULT 0, published TINYINT(1) NOT NULL DEFAULT 1,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            KEY type_sort (type, sort_order)) $opts");
        $pdo->exec("CREATE TABLE IF NOT EXISTS login_attempts (
            id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, k CHAR(64) NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, KEY k_time (k, created_at)) $opts");

        addColumn($pdo, 'contact_us', 'status', "VARCHAR(50) NOT NULL DEFAULT 'new'");
        addColumn($pdo, 'ideas', 'status', "VARCHAR(50) NOT NULL DEFAULT 'new'");
        addColumn($pdo, 'volunteer_applications', 'cv_url', 'VARCHAR(1000) DEFAULT NULL');
        addColumn($pdo, 'volunteer_applications', 'status', "VARCHAR(50) NOT NULL DEFAULT 'new'");
        addColumn($pdo, 'eventreg', 'status', "VARCHAR(50) NOT NULL DEFAULT 'new'");

        addColumn($pdo, 'donation', 'status', "VARCHAR(50) NOT NULL DEFAULT 'new'");
        addColumn($pdo, 'donation', 'kind', "VARCHAR(20) NOT NULL DEFAULT 'donation'");
        addColumn($pdo, 'donation', 'email', 'VARCHAR(255) DEFAULT NULL');
        addColumn($pdo, 'donation', 'phone', 'VARCHAR(30) DEFAULT NULL');
        addColumn($pdo, 'donation', 'message', 'TEXT DEFAULT NULL');
        // Donations already on the public list stay there; new ones appear once staff confirm them.
        if (addColumn($pdo, 'donation', 'is_public', 'TINYINT(1) NOT NULL DEFAULT 0')) {
            $pdo->exec('UPDATE donation SET is_public = 1');
        }
        $pdo->exec('ALTER TABLE donation MODIFY amount DECIMAL(10,2) DEFAULT NULL');

        // Copy the website's existing texts, events, team etc. into the database so they can be edited.
        if (!(int) $pdo->query('SELECT COUNT(*) FROM content_items')->fetchColumn()) {
            // seed.json is written by the build; when working locally the source file is used.
            $file = is_file(__DIR__ . '/seed.json') ? __DIR__ . '/seed.json' : __DIR__ . '/../src/data/defaults.json';
            $seed = json_decode((string) file_get_contents($file), true);
            if (!$seed) throw new RuntimeException('backend/seed.json is missing or invalid');
            $pdo->beginTransaction();
            $st = $pdo->prepare('INSERT INTO content_items (id, type, data, sort_order, published) VALUES (?,?,?,?,?)');
            foreach ($seed['items'] as $i => $it) {
                $st->execute([$it['id'], $it['type'], json_encode($it['data'], JSON_UNESCAPED_UNICODE), $i + 1, (int) $it['published']]);
            }
            $st = $pdo->prepare('INSERT IGNORE INTO site_settings (k, v) VALUES (?,?)');
            foreach ($seed['settings'] as $k => $v) {
                $st->execute([$k, json_encode($v, JSON_UNESCAPED_UNICODE)]);
            }
            $pdo->commit();
        }

        $pdo->prepare("REPLACE INTO site_settings (k, v) VALUES ('schema_version', ?)")->execute([SCHEMA_VERSION]);
    } finally {
        $pdo->query("SELECT RELEASE_LOCK('yado_migrate')")->fetchAll();
    }
}
