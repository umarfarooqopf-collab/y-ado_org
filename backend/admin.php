<?php
// ============================================================
//  Admin API  →  /backend/admin.php
//  Everything except "login" and "me" needs an admin session.
// ============================================================
require_once __DIR__ . '/db.php';
apiStart();
$pdo = getDB();

// ── What each inbox contains ────────────────────────────────
const INBOX = [
    'application' => ['table' => 'volunteer_applications', 'date' => 'submitted_at', 'name' => 'name', 'title' => 'motivation', 'file' => 'cv_url',
        'search' => ['name', 'email', 'phone', 'address', 'skills', 'motivation'],
        'cols'   => ['name', 'email', 'phone', 'address', 'skills', 'motivation', 'cv_url', 'status', 'submitted_at']],
    'contact' => ['table' => 'contact_us', 'date' => 'created_at', 'name' => 'name', 'title' => 'subject', 'file' => null,
        'search' => ['name', 'email', 'subject', 'message'],
        'cols'   => ['name', 'email', 'subject', 'message', 'status', 'created_at']],
    'donation' => ['table' => 'donation', 'date' => 'created_at', 'name' => 'name', 'title' => 'message', 'file' => 'ss_url',
        'search' => ['name', 'email', 'phone', 'message', 'amount'],
        'cols'   => ['kind', 'name', 'email', 'phone', 'amount', 'message', 'ss_url', 'is_public', 'status', 'created_at']],
    'event' => ['table' => 'eventreg', 'date' => 'created_at', 'name' => 'full_name', 'title' => 'event_name', 'file' => null,
        'search' => ['full_name', 'email', 'phone', 'event_name', 'address', 'current_college', 'cnic'],
        'cols'   => ['full_name', 'phone', 'email', 'address', 'current_college', 'date_of_birth', 'cnic', 'event_name', 'status', 'created_at']],
    'idea' => ['table' => 'ideas', 'date' => 'created_at', 'name' => 'idea_title', 'title' => 'idea_title', 'file' => null,
        'search' => ['idea_title', 'description'],
        'cols'   => ['idea_title', 'description', 'volunteer_id', 'status', 'created_at']],
];
const STATUSES = ['new', 'read', 'replied'];

// ── What each kind of content may contain ───────────────────
const CONTENT = [
    'slide'       => ['image' => 'url', 'caption' => 'text'],
    'event'       => ['title' => 'text', 'event_date' => 'date', 'location' => 'text', 'category' => 'text', 'focus' => 'text',
                      'description' => 'long', 'outcome' => 'long', 'images' => 'urls', 'featured' => 'bool', 'registration' => 'bool'],
    'publication' => ['title' => 'text', 'category' => 'text', 'date' => 'date', 'summary' => 'long', 'image' => 'url', 'pdf' => 'url'],
    'news'        => ['title' => 'text', 'date' => 'date', 'summary' => 'long', 'body' => 'long', 'image' => 'url'],
    'team'        => ['name' => 'text', 'designation' => 'text', 'bio' => 'long', 'photo' => 'url', 'email' => 'text', 'linkedin' => 'url', 'facebook' => 'url'],
    'volunteer'   => ['name' => 'text', 'skills' => 'text', 'bio' => 'long', 'photo' => 'url', 'facebook' => 'url', 'twitter' => 'url', 'linkedin' => 'url'],
    'gallery'     => ['image' => 'url', 'caption' => 'text'],
    'partner'     => ['name' => 'text', 'logo' => 'url', 'website' => 'url'],
    'testimonial' => ['quote' => 'long', 'name' => 'text', 'role' => 'text', 'photo' => 'url'],
    'faq'         => ['question' => 'text', 'answer' => 'long'],
    'focus'       => ['slug' => 'slug', 'title' => 'text', 'summary' => 'long', 'body' => 'long', 'image' => 'url'],
];
const REQUIRED = ['slide' => 'image', 'gallery' => 'image', 'testimonial' => 'quote', 'faq' => 'question',
                  'team' => 'name', 'volunteer' => 'name', 'partner' => 'name'];
const SETTINGS = ['hero', 'stats', 'about', 'donate', 'contact'];

function cleanUrl($v): string {
    $v = trim((string) $v);
    // Only web addresses and paths on this site: blocks "javascript:" links.
    return preg_match('#^(https?://|/(?!/))#i', $v) ? mb_substr($v, 0, 1000) : '';
}

function cleanValue(string $kind, $v) {
    switch ($kind) {
        case 'bool': return (bool) $v;
        case 'url':  return cleanUrl(is_scalar($v) ? $v : '');
        case 'urls': return array_values(array_filter(array_map('cleanUrl', array_filter((array) $v, 'is_scalar'))));
        case 'date': return preg_match('/^\d{4}-\d\d-\d\d$/', (string) $v) ? $v : '';
        case 'slug': return trim(preg_replace('/[^a-z0-9]+/', '-', strtolower((string) $v)), '-');
        case 'long': return mb_substr(trim((string) $v), 0, 20000);
        default:     return mb_substr(trim((string) $v), 0, 500);
    }
}

/** Settings are plain texts, lists and small groups of texts. */
function cleanSetting($v, int $depth = 0) {
    if (is_array($v)) {
        return $depth > 4 ? [] : array_map(fn($x) => cleanSetting($x, $depth + 1), array_slice($v, 0, 100));
    }
    return is_bool($v) ? $v : mb_substr(trim((string) $v), 0, 20000);
}

function inbox(string $type): array {
    if (!isset(INBOX[$type])) fail('Unknown inbox');
    return INBOX[$type];
}

/** Builds the WHERE part shared by the list and the CSV export. */
function inboxFilter(array $box, array $src): array {
    $where = ['1=1'];
    $args  = [];
    if (in_array($src['status'] ?? '', STATUSES, true)) {
        $where[] = 'status = ?';
        $args[]  = $src['status'];
    }
    if ($q = field($src, 'q', 100)) {
        $like    = '%' . addcslashes($q, '%_\\') . '%';
        $where[] = '(' . implode(' OR ', array_map(fn($c) => "`$c` LIKE ?", $box['search'])) . ')';
        array_push($args, ...array_fill(0, count($box['search']), $like));
    }
    return [implode(' AND ', $where), $args];
}

function idList(array $b): array {
    $ids = array_values(array_filter((array) ($b['ids'] ?? []), 'is_scalar'));
    if (!$ids || count($ids) > 500) fail('Nothing selected');
    return array_map('strval', $ids);
}

// ── Downloads (GET) ─────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    requireAdmin($pdo);
    if (!dbReady($pdo)) fail('Please update the database first.', 409);
    $box = inbox((string) ($_GET['type'] ?? ''));

    if (($_GET['action'] ?? '') === 'file' && $box['file']) {
        $st = $pdo->prepare("SELECT `{$box['file']}` FROM `{$box['table']}` WHERE id = ?");
        $st->execute([(string) ($_GET['id'] ?? '')]);
        $path = privateFilePath($st->fetchColumn() ?: null);
        if (!$path) fail('This file is no longer on the server.', 404);
        $types = ['pdf' => 'application/pdf', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png',
                  'gif' => 'image/gif', 'webp' => 'image/webp', 'txt' => 'text/plain; charset=UTF-8'];
        $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        header('Content-Type: ' . ($types[$ext] ?? 'application/octet-stream'));
        header('Content-Disposition: ' . (isset($types[$ext]) ? 'inline' : 'attachment') . '; filename="' . basename($path) . '"');
        header('Content-Length: ' . filesize($path));
        readfile($path);
        exit;
    }

    if (($_GET['action'] ?? '') === 'export') {
        [$where, $args] = inboxFilter($box, $_GET);
        $cols = implode(', ', array_map(fn($c) => "`$c`", $box['cols']));
        $st   = $pdo->prepare("SELECT $cols FROM `{$box['table']}` WHERE $where ORDER BY `{$box['date']}` DESC");
        $st->execute($args);
        header('Content-Type: text/csv; charset=UTF-8');
        header('Content-Disposition: attachment; filename="yado-' . $_GET['type'] . '-' . date('Y-m-d') . '.csv"');
        $out = fopen('php://output', 'w');
        fwrite($out, "\xEF\xBB\xBF"); // lets Excel show Urdu and other scripts correctly
        fputcsv($out, array_map(fn($c) => ucfirst(str_replace(['_', 'cv url', 'ss url'], [' ', 'CV', 'receipt'], $c)), $box['cols']), ',', '"', '');
        while ($row = $st->fetch(PDO::FETCH_NUM)) {
            // A leading quote stops Excel from running text such as "=1+1" as a formula.
            fputcsv($out, array_map(fn($v) => preg_match('/^[=+\-@\t\r]/', (string) $v) && !is_numeric($v) ? "'" . $v : $v, $row), ',', '"', '');
        }
        exit;
    }
    fail('Unknown action');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);
requireSameSite();
$b      = $_POST ?: getJsonBody();
$action = (string) ($b['action'] ?? '');

// ── Login ───────────────────────────────────────────────────
if ($action === 'me') {
    $a = currentAdmin($pdo);
    respond(['success' => true, 'admin' => $a ? ['email' => $a['email']] : null, 'needs_update' => $a && !dbReady($pdo)]);
}

if ($action === 'login') {
    $email    = field($b, 'email');
    $password = trim((string) ($b['password'] ?? ''));
    if (!$email || $password === '') fail('Please enter your email and password.');

    $key = loginKey('admin', $email);
    checkLoginLimit($key);
    $st = $pdo->prepare('SELECT id, email, password FROM admin WHERE email = ? LIMIT 1');
    $st->execute([$email]);
    $a = $st->fetch();
    if (!$a || !passwordMatches($password, $a['password'])) {
        noteFailedLogin($key);
        fail('Wrong email or password.', 401);
    }
    // Not before the database update, so that going back to the old site stays possible.
    if (needsHash($a['password']) && dbReady($pdo)) {
        $a['password'] = password_hash($password, PASSWORD_DEFAULT);
        $pdo->prepare('UPDATE admin SET password = ? WHERE id = ?')->execute([$a['password'], $a['id']]);
    }
    clearFailedLogins($key);
    startSession();
    session_regenerate_id(true);
    $_SESSION['admin_id']  = $a['id'];
    $_SESSION['admin_key'] = sha1($a['password']);
    respond(['success' => true, 'admin' => ['email' => $a['email']]]);
}

$admin = requireAdmin($pdo);

// ── Database update (one button, only for a logged-in admin) ─
if ($action === 'db_update') {
    if (($b['backup'] ?? null) !== true) fail('Please make a backup first, then tick the box.');
    set_time_limit(120);
    respond(['success' => true, 'changed' => updateDatabase($pdo)]);
}
if ($action !== 'logout' && !dbReady($pdo)) fail('Please update the database first.', 409);

switch ($action) {

case 'logout':
    unset($_SESSION['admin_id'], $_SESSION['admin_key']);
    respond(['success' => true]);

case 'change_password':
    $new = trim((string) ($b['new_password'] ?? ''));
    $st  = $pdo->prepare('SELECT password FROM admin WHERE id = ?');
    $st->execute([$admin['id']]);
    if (!passwordMatches(trim((string) ($b['current_password'] ?? '')), $st->fetchColumn())) fail('The current password is wrong.');
    if (strlen($new) < 10) fail('Use at least 10 characters for the new password.');
    $hash = password_hash($new, PASSWORD_DEFAULT);
    $pdo->prepare('UPDATE admin SET password = ? WHERE id = ?')->execute([$hash, $admin['id']]);
    $_SESSION['admin_key'] = sha1($hash);
    respond(['success' => true]);

// ── Overview ────────────────────────────────────────────────
case 'overview':
    $counts = [];
    $recent = [];
    foreach (INBOX as $type => $box) {
        $counts[$type] = $pdo->query("SELECT COUNT(*) AS total, COALESCE(SUM(status = 'new'), 0) AS unread FROM `{$box['table']}`")->fetch();
        foreach ($pdo->query("SELECT id, `{$box['name']}` AS name, `{$box['title']}` AS title, status, `{$box['date']}` AS at
                              FROM `{$box['table']}` ORDER BY `{$box['date']}` DESC LIMIT 8") as $r) {
            $r['title'] = mb_substr((string) $r['title'], 0, 120);
            $recent[]   = ['type' => $type] + $r;
        }
    }
    usort($recent, fn($x, $y) => strcmp((string) $y['at'], (string) $x['at']));
    $content = $pdo->query('SELECT type, COUNT(*) FROM content_items GROUP BY type')->fetchAll(PDO::FETCH_KEY_PAIR);
    $edited  = $pdo->query('SELECT id, type, data, updated_at AS at FROM content_items WHERE updated_at > created_at ORDER BY updated_at DESC LIMIT 5')->fetchAll();
    foreach ($edited as &$e) {
        $d = json_decode($e['data'], true);
        $e['title'] = $d['title'] ?? $d['name'] ?? $d['question'] ?? $d['caption'] ?? '';
        unset($e['data']);
    }
    unset($e);
    respond(['success' => true, 'counts' => $counts, 'recent' => array_slice($recent, 0, 8), 'content' => $content, 'edited' => $edited]);

// ── Inbox ───────────────────────────────────────────────────
case 'inbox_list':
    $box = inbox((string) ($b['type'] ?? ''));
    [$where, $args] = inboxFilter($box, $b);
    $page = max(1, (int) ($b['page'] ?? 1));
    $size = 25;
    $st = $pdo->prepare("SELECT COUNT(*) FROM `{$box['table']}` WHERE $where");
    $st->execute($args);
    $total = (int) $st->fetchColumn();
    $st = $pdo->prepare("SELECT * FROM `{$box['table']}` WHERE $where ORDER BY `{$box['date']}` DESC LIMIT $size OFFSET " . ($page - 1) * $size);
    $st->execute($args);
    $rows = $st->fetchAll();
    if ($box['file']) {
        foreach ($rows as &$r) {
            $stored = $r[$box['file']];
            $r['has_file'] = $stored ? (privateFilePath($stored) ? 'yes' : 'missing') : 'no';
        }
        unset($r);
    }
    respond(['success' => true, 'rows' => $rows, 'total' => $total, 'pages' => max(1, (int) ceil($total / $size))]);

case 'inbox_status':
    $box = inbox((string) ($b['type'] ?? ''));
    $ids = idList($b);
    if (!in_array($b['status'] ?? '', STATUSES, true)) fail('Unknown status');
    $in = implode(',', array_fill(0, count($ids), '?'));
    $pdo->prepare("UPDATE `{$box['table']}` SET status = ? WHERE id IN ($in)")->execute([$b['status'], ...$ids]);
    respond(['success' => true]);

case 'inbox_delete':
    $box = inbox((string) ($b['type'] ?? ''));
    $ids = idList($b);
    $in  = implode(',', array_fill(0, count($ids), '?'));
    $files = [];
    if ($box['file']) {
        $st = $pdo->prepare("SELECT `{$box['file']}` FROM `{$box['table']}` WHERE id IN ($in)");
        $st->execute($ids);
        $files = $st->fetchAll(PDO::FETCH_COLUMN);
    }
    $pdo->prepare("DELETE FROM `{$box['table']}` WHERE id IN ($in)")->execute($ids);
    // The attached CV or receipt belongs to the deleted entry, so it goes too.
    foreach ($files as $f) {
        if ($p = privateFilePath($f)) @unlink($p);
    }
    respond(['success' => true]);

case 'donation_public':
    $pdo->prepare("UPDATE donation SET is_public = ? WHERE id = ? AND kind = 'donation'")->execute([empty($b['on']) ? 0 : 1, (int) ($b['id'] ?? 0)]);
    respond(['success' => true]);

// ── Website content ─────────────────────────────────────────
case 'items_list':
    if (!isset(CONTENT[$b['type'] ?? ''])) fail('Unknown content type');
    $st = $pdo->prepare('SELECT id, data, published, updated_at FROM content_items WHERE type = ? ORDER BY sort_order, id');
    $st->execute([$b['type']]);
    $items = array_map(fn($r) => ['id' => (int) $r['id'], 'published' => (bool) $r['published'],
        'data' => json_decode($r['data'], true), 'updated_at' => $r['updated_at']], $st->fetchAll());
    respond(['success' => true, 'items' => $items]);

case 'item_save':
    $type = (string) ($b['type'] ?? '');
    if (!isset(CONTENT[$type])) fail('Unknown content type');
    $in   = (array) ($b['data'] ?? []);
    $data = [];
    foreach (CONTENT[$type] as $k => $kind) $data[$k] = cleanValue($kind, $in[$k] ?? '');
    $req = REQUIRED[$type] ?? 'title';
    if (empty($data[$req])) fail("Please fill in: $req.");
    if ($type === 'event' && !$data['event_date']) fail('Please choose the event date.');
    if ($type === 'focus' && !$data['slug']) $data['slug'] = cleanValue('slug', $data['title']);
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    $pub  = empty($b['published']) ? 0 : 1;
    if ($id = (int) ($b['id'] ?? 0)) {
        $st = $pdo->prepare('SELECT 1 FROM content_items WHERE id = ? AND type = ?');
        $st->execute([$id, $type]);
        if (!$st->fetch()) fail('This item no longer exists. Please reload the page.', 404);
        $pdo->prepare('UPDATE content_items SET data = ?, published = ? WHERE id = ?')->execute([$json, $pub, $id]);
    } else {
        $st = $pdo->prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM content_items WHERE type = ?');
        $st->execute([$type]);
        $pdo->prepare('INSERT INTO content_items (type, data, sort_order, published) VALUES (?,?,?,?)')
            ->execute([$type, $json, (int) $st->fetchColumn(), $pub]);
        $id = (int) $pdo->lastInsertId();
    }
    respond(['success' => true, 'id' => $id]);

case 'item_delete':
    $pdo->prepare('DELETE FROM content_items WHERE id = ? AND type = ?')->execute([(int) ($b['id'] ?? 0), (string) ($b['type'] ?? '')]);
    respond(['success' => true]);

case 'item_move':
    // Swap with the neighbour, then number the whole list again.
    $st = $pdo->prepare('SELECT id FROM content_items WHERE type = ? ORDER BY sort_order, id');
    $st->execute([(string) ($b['type'] ?? '')]);
    $ids = array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
    $i = array_search((int) ($b['id'] ?? 0), $ids, true);
    $j = $i === false ? -1 : $i + (($b['dir'] ?? '') === 'up' ? -1 : 1);
    if (isset($ids[$j])) {
        [$ids[$i], $ids[$j]] = [$ids[$j], $ids[$i]];
        $pdo->beginTransaction();
        $up = $pdo->prepare('UPDATE content_items SET sort_order = ?, updated_at = updated_at WHERE id = ?');
        foreach ($ids as $n => $x) $up->execute([$n + 1, $x]);
        $pdo->commit();
    }
    respond(['success' => true]);

case 'settings_get':
    $s = [];
    foreach ($pdo->query("SELECT k, v FROM site_settings WHERE k <> 'schema_version'") as $r) $s[$r['k']] = json_decode($r['v'], true);
    respond(['success' => true, 'settings' => $s]);

case 'settings_save':
    $k = (string) ($b['key'] ?? '');
    if (!in_array($k, SETTINGS, true) || !is_array($b['value'] ?? null)) fail('Unknown setting');
    $pdo->prepare('REPLACE INTO site_settings (k, v) VALUES (?, ?)')
        ->execute([$k, json_encode(cleanSetting($b['value']), JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE)]);
    respond(['success' => true]);

case 'upload':
    $isPdf = ($b['kind'] ?? '') === 'pdf';
    $path  = $isPdf
        ? saveUpload($_FILES['file'] ?? [], 'site', 'doc', ['pdf'], 20)
        : saveUpload($_FILES['file'] ?? [], 'site', 'img', ['jpg', 'jpeg', 'png', 'gif', 'webp'], 8);
    respond(['success' => true, 'url' => '/backend/uploads/' . $path]);

// ── Volunteer login accounts ────────────────────────────────
case 'volunteers_list':
    respond(['success' => true, 'rows' => $pdo->query(
        'SELECT id, name, email, phone, address, district, gender, skills, photo_url, status, created_at,
                (password IS NOT NULL AND password <> \'\') AS has_password FROM volunteers ORDER BY created_at DESC')->fetchAll()]);

case 'volunteer_save':
    $name   = field($b, 'name');
    $email  = field($b, 'email');
    $status = in_array($b['status'] ?? '', ['pending', 'approved', 'rejected'], true) ? $b['status'] : 'pending';
    $pass   = trim((string) ($b['password'] ?? ''));
    $id     = field($b, 'id', 36);
    if (!$name || !$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a name and a valid email address.');
    if ($pass !== '' && strlen($pass) < 6) fail('The password must have at least 6 characters.');
    $st = $pdo->prepare('SELECT 1 FROM volunteers WHERE email = ? AND id <> ?');
    $st->execute([$email, $id ?? '']);
    if ($st->fetch()) fail('Another account already uses this email address.');
    if ($id) {
        $pdo->prepare('UPDATE volunteers SET name = ?, email = ?, phone = ?, photo_url = ?, status = ? WHERE id = ?')
            ->execute([$name, $email, field($b, 'phone', 30), cleanUrl($b['photo_url'] ?? '') ?: null, $status, $id]);
    } else {
        if ($pass === '') fail('Please choose a password for the new account.');
        $id = uuid4();
        $pdo->prepare('INSERT INTO volunteers (id, name, email, phone, status) VALUES (?,?,?,?,?)')->execute([$id, $name, $email, field($b, 'phone', 30), $status]);
    }
    if ($pass !== '') $pdo->prepare('UPDATE volunteers SET password = ? WHERE id = ?')->execute([password_hash($pass, PASSWORD_DEFAULT), $id]);
    respond(['success' => true]);

case 'volunteer_delete':
    $pdo->prepare('DELETE FROM volunteers WHERE id = ?')->execute([(string) ($b['id'] ?? '')]);
    respond(['success' => true]);
}
fail('Unknown action');
