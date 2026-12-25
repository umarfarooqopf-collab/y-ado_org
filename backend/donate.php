<?php
// ============================================================
//  Donations
//    GET  – public list of confirmed donations
//    POST – kind=donation (amount + receipt) or kind=inquiry (question)
// ============================================================
require_once __DIR__ . '/db.php';
apiStart();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $pdo   = getDB();
    $where = dbReady($pdo) ? "WHERE is_public = 1 AND kind = 'donation'" : ''; // before the update all are public
    $rows  = $pdo->query(
        "SELECT id, name, amount, created_at FROM donation $where ORDER BY id DESC LIMIT 200"
    )->fetchAll();
    respond(['success' => true, 'data' => $rows]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

rejectBots($_POST);
$kind    = ($_POST['kind'] ?? 'donation') === 'inquiry' ? 'inquiry' : 'donation';
$name    = field($_POST, 'name');
$email   = field($_POST, 'email');
$phone   = field($_POST, 'phone', 30);
$message = field($_POST, 'message', 10000);
$amount  = field($_POST, 'amount', 20);
$receipt = null;
$pdo     = getDB(); // make sure the database is reachable before storing the file
requireReady($pdo);

if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.');

if ($kind === 'inquiry') {
    if (!$name || !$email || !$message) fail('Please fill in your name, email and question.');
    $amount = null;
} else {
    if (!$amount || !is_numeric($amount) || (float) $amount <= 0 || (float) $amount > 99999999) fail('Please enter a valid amount.');
    if (empty($_FILES['screenshot']['name'])) fail('Please attach a screenshot of your payment.');
    $receipt = saveUpload($_FILES['screenshot'], 'private', 'donation', ['jpg', 'jpeg', 'png', 'gif', 'webp'], 5);
}

$pdo->prepare(
    'INSERT INTO donation (kind, name, email, phone, message, amount, ss_url) VALUES (?,?,?,?,?,?,?)'
)->execute([$kind, $name, $email, $phone, $message, $amount, $receipt]);
respond(['success' => true]);
