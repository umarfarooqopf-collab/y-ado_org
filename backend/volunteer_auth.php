<?php
// ============================================================
//  Volunteer accounts  →  POST /backend/volunteer_auth.php
//    login, logout, me, update_profile, update_password,
//    submit_idea (JSON) and upload_photo (multipart)
//  The volunteer is identified by the login session only.
// ============================================================
require_once __DIR__ . '/db.php';
apiStart();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);
requireSameSite();

$pdo    = getDB();
$b      = $_POST ?: getJsonBody();
$action = $b['action'] ?? '';
startSession();

function volunteer(PDO $pdo, string $id): ?array {
    $st = $pdo->prepare(
        "SELECT id, name, email, phone, address, district, gender, skills, photo_url, status, created_at
         FROM volunteers WHERE id = ? AND status = 'approved'"
    );
    $st->execute([$id]);
    return $st->fetch() ?: null;
}

if ($action === 'login') {
    $email    = field($b, 'email');
    $password = trim((string) ($b['password'] ?? ''));
    if (!$email || $password === '') fail('Please enter your email and password.');

    $key = loginKey('volunteer', $email);
    checkLoginLimit($key);
    $st = $pdo->prepare('SELECT id, password, status FROM volunteers WHERE email = ? LIMIT 1');
    $st->execute([$email]);
    $v = $st->fetch();
    if (!$v || !passwordMatches($password, $v['password'])) {
        noteFailedLogin($key);
        fail('Invalid email or password.', 401);
    }
    if ($v['status'] !== 'approved') {
        fail('Your account is not approved yet. Please wait for YADO to approve it.', 403);
    }
    // Not before the database update, so that going back to the old site stays possible.
    if (needsHash($v['password']) && dbReady($pdo)) {
        $pdo->prepare('UPDATE volunteers SET password = ? WHERE id = ?')->execute([password_hash($password, PASSWORD_DEFAULT), $v['id']]);
    }
    clearFailedLogins($key);
    session_regenerate_id(true);
    $_SESSION['volunteer_id'] = $v['id'];
    respond(['success' => true, 'volunteer' => volunteer($pdo, $v['id'])]);
}

if ($action === 'logout') {
    unset($_SESSION['volunteer_id']);
    respond(['success' => true]);
}

$me = empty($_SESSION['volunteer_id']) ? null : volunteer($pdo, $_SESSION['volunteer_id']);
if ($action === 'me') respond(['success' => true, 'volunteer' => $me]);
if (!$me) fail('Please log in again.', 401);
$id = $me['id'];

if ($action === 'upload_photo') {
    $path = saveUpload($_FILES['photo'] ?? [], 'volunteers', 'photo', ['jpg', 'jpeg', 'png', 'gif', 'webp'], 5);
    $pdo->prepare('UPDATE volunteers SET photo_url = ? WHERE id = ?')->execute(['/backend/uploads/' . $path, $id]);
    respond(['success' => true, 'volunteer' => volunteer($pdo, $id)]);
}

if ($action === 'update_profile') {
    $email = field($b, 'email');
    if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.');
    $st = $pdo->prepare('SELECT 1 FROM volunteers WHERE email = ? AND id <> ?');
    $st->execute([$email, $id]);
    if ($st->fetch()) fail('Another account already uses this email address.');
    $pdo->prepare('UPDATE volunteers SET email = ?, phone = ?, address = ?, skills = ?, district = ? WHERE id = ?')
        ->execute([$email, field($b, 'phone', 30), field($b, 'address', 2000), field($b, 'skills', 5000), field($b, 'district'), $id]);
    respond(['success' => true, 'volunteer' => volunteer($pdo, $id)]);
}

if ($action === 'update_password') {
    $new = trim((string) ($b['new_password'] ?? ''));
    if (strlen($new) < 6) fail('The password must have at least 6 characters.');
    $pdo->prepare('UPDATE volunteers SET password = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $id]);
    respond(['success' => true]);
}

if ($action === 'submit_idea') {
    $title = field($b, 'idea_title', 500);
    if (!$title) fail('Please enter a title for your idea.');
    $pdo->prepare("INSERT INTO ideas (id, idea_title, description, volunteer_id, status) VALUES (?,?,?,?,'new')")
        ->execute([uuid4(), $title, field($b, 'description', 10000), $id]);
    respond(['success' => true]);
}

fail('Unknown action');
