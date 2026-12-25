<?php
// ============================================================
//  YADO – shared backend helpers
//
//  Private data (database login, uploads) lives in the folder
//  "yado-private" NEXT TO public_html, where neither visitors
//  nor a new deployment can reach it. See config.example.php.
//  Only for work on your own computer: backend/config.php.
// ============================================================

define('PRIVATE_DIR', dirname(__DIR__, 2) . '/yado-private');
define('DATA_DIR', is_file(PRIVATE_DIR . '/config.php') ? PRIVATE_DIR : __DIR__);
define('UPLOAD_DIR', DATA_DIR . '/uploads/');
define('SITE_ORIGIN', 'https://y-ado.org');

require_once __DIR__ . '/migrate.php';
require_once __DIR__ . '/images.php';

// ── Database ────────────────────────────────────────────────
function getDB(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $file = DATA_DIR . '/config.php';
        if (!is_file($file)) {
            throw new RuntimeException('config.php is missing: expected ' . PRIVATE_DIR . '/config.php');
        }
        $c   = require $file;
        $dsn = 'mysql:host=' . $c['db_host'] . ';port=' . ($c['db_port'] ?? 3306)
             . ';dbname=' . $c['db_name'] . ';charset=utf8mb4';
        $pdo = new PDO($dsn, $c['db_user'], $c['db_pass'], [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
    return $pdo;
}

/** Stops here while the database still waits for the update button in admin. */
function requireReady(PDO $pdo): void {
    if (!dbReady($pdo)) fail('This form is being updated and will be back shortly. Please try again later or email us.', 503);
}

// ── API bootstrap: JSON output, no caching, safe errors ─────
function apiStart(): void {
    ini_set('display_errors', '0');
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    set_exception_handler(function (Throwable $e): void {
        // Details go to the server log, never to the visitor.
        error_log('[YADO] ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
        respond(['success' => false, 'error' => 'The server could not complete this request. Please try again later.'], 500);
    });
    // The site and the API share one domain, so no cross-site access is granted.
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
    // PHP silently empties $_POST when an upload is bigger than post_max_size.
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && !$_POST && !$_FILES
        && stripos($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/form-data') !== false) {
        respond(['success' => false, 'error' => 'The file is too large for the server.'], 413);
    }
}

function respond(array $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function fail(string $message, int $status = 400): void {
    respond(['success' => false, 'error' => $message], $status);
}

function getJsonBody(): array {
    $data = json_decode((string) file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

/** Trimmed string from request data, cut to a maximum length. Null when empty. */
function field(array $src, string $key, int $max = 255): ?string {
    $v = $src[$key] ?? '';
    if (!is_scalar($v)) return null;
    $v = trim((string) $v);
    return $v === '' ? null : mb_substr($v, 0, $max);
}

/** A hidden "website" field that people never see. Only bots fill it in. */
function rejectBots(array $src): void {
    if (!empty($src['website'])) {
        respond(['success' => true]);
    }
}

function uuid4(): string {
    $b = random_bytes(16);
    $b[6] = chr((ord($b[6]) & 0x0f) | 0x40);
    $b[8] = chr((ord($b[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($b), 4));
}

// ── Sessions ────────────────────────────────────────────────
function startSession(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = (($_SERVER['HTTPS'] ?? '') !== '' && $_SERVER['HTTPS'] !== 'off')
          || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', '28800');
    session_name('yado_session');
    session_set_cookie_params([
        'lifetime' => 0, 'path' => '/', 'secure' => $https,
        'httponly' => true, 'samesite' => 'Lax',
    ]);
    session_start();
}

/** Blocks requests that another website could trigger on someone's behalf. */
function requireSameSite(): void {
    if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'yado') {
        fail('Request blocked.', 403);
    }
}

function currentAdmin(PDO $pdo): ?array {
    startSession();
    if (empty($_SESSION['admin_id'])) return null;
    $st = $pdo->prepare('SELECT id, email, password FROM admin WHERE id = ?');
    $st->execute([$_SESSION['admin_id']]);
    $a = $st->fetch();
    // Changing the password signs out every other device.
    if (!$a || !hash_equals($_SESSION['admin_key'] ?? '', sha1((string) $a['password']))) return null;
    return ['id' => (int) $a['id'], 'email' => $a['email']];
}

function requireAdmin(PDO $pdo): array {
    $a = currentAdmin($pdo);
    if (!$a) fail('Please log in.', 401);
    return $a;
}

// ── Passwords ───────────────────────────────────────────────
/** Accepts hashed passwords, and old plain-text ones (which the caller then hashes). */
function passwordMatches(string $given, ?string $stored): bool {
    if ($stored === null || $stored === '') return false;
    if (password_get_info($stored)['algo']) return password_verify($given, $stored);
    return hash_equals($stored, $given);
}

function needsHash(string $stored): bool {
    return !password_get_info($stored)['algo'];
}

function loginKey(string $kind, string $email): string {
    return hash('sha256', $kind . '|' . strtolower($email) . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''));
}

// Failed logins are counted in small files (one byte per failure), not in the
// database, so logging in works before the database update too.
function loginFile(string $key): string {
    $dir = DATA_DIR . '/logins';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    return "$dir/$key";
}

function checkLoginLimit(string $key): void {
    $f = loginFile($key);
    if (is_file($f) && filemtime($f) < time() - 900) @unlink($f);
    clearstatcache();
    if (is_file($f) && filesize($f) >= 8) {
        fail('Too many failed attempts. Please wait 15 minutes and try again.', 429);
    }
}

function noteFailedLogin(string $key): void {
    if (@file_put_contents(loginFile($key), 'x', FILE_APPEND | LOCK_EX) === false) {
        error_log('[YADO] Cannot write to ' . DATA_DIR . '/logins: failed logins are not limited');
    }
}

function clearFailedLogins(string $key): void {
    $f = loginFile($key);
    if (is_file($f)) @unlink($f);
}

// ── Uploads ─────────────────────────────────────────────────
/**
 * Checks and stores one uploaded file.
 * $folder: 'private' (only admins can open it), 'site' or 'volunteers' (public).
 * Returns the path relative to the uploads folder, e.g. "private/cv_ab12.pdf".
 */
function saveUpload(array $file, string $folder, string $prefix, array $allowed, int $maxMb): string {
    $err = $file['error'] ?? UPLOAD_ERR_NO_FILE;
    if ($err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE) fail("The file is too large (max $maxMb MB).", 413);
    if ($err !== UPLOAD_ERR_OK) fail('The file did not arrive. Please try again.');
    if ($file['size'] > $maxMb * 1024 * 1024) fail("The file is too large (max $maxMb MB).", 413);

    $ext = strtolower(pathinfo((string) $file['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, $allowed, true)) {
        fail('This file type is not allowed. Use: ' . strtoupper(implode(', ', $allowed)) . '.');
    }
    // The content must match the extension, not just the name.
    $images = ['jpg' => IMAGETYPE_JPEG, 'jpeg' => IMAGETYPE_JPEG, 'png' => IMAGETYPE_PNG, 'gif' => IMAGETYPE_GIF, 'webp' => IMAGETYPE_WEBP];
    if (isset($images[$ext])) {
        $info = @getimagesize($file['tmp_name']);
        if (!$info || !in_array($info[2], $images, true)) fail('This file is not a valid image.');
    } elseif ($ext === 'pdf' && strpos((string) file_get_contents($file['tmp_name'], false, null, 0, 1024), '%PDF') === false) {
        fail('This file is not a valid PDF.');
    }

    $dir = UPLOAD_DIR . $folder;
    if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
        throw new RuntimeException("Cannot create $dir");
    }
    $name = $prefix . '_' . bin2hex(random_bytes(12)) . '.' . $ext;
    if (!move_uploaded_file($file['tmp_name'], "$dir/$name")) {
        throw new RuntimeException("Cannot save upload to $dir");
    }
    // Public pictures get their sharp WebP copies now, so the first visitor does not wait.
    if ($folder !== 'private' && ($i = imageInfo("$dir/$name"))) makeImageSizes("$folder/$name", imageWidths($i['w']), $i);
    return "$folder/$name";
}

/** Finds a CV / receipt on disk from the value stored in the database (old or new format). */
function privateFilePath(?string $stored): ?string {
    if (!$stored) return null;
    $name = basename((string) parse_url($stored, PHP_URL_PATH));
    if ($name === '' || $name[0] === '.') return null;
    foreach ([UPLOAD_DIR . 'private/', UPLOAD_DIR] as $dir) {
        if (is_file($dir . $name)) return $dir . $name;
    }
    return null;
}
