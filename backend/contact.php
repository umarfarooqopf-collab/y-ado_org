<?php
// Contact form  →  POST /backend/contact.php
require_once __DIR__ . '/db.php';
apiStart();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

$body = getJsonBody();
rejectBots($body);
$name    = field($body, 'name');
$email   = field($body, 'email');
$subject = field($body, 'subject', 500);
$message = field($body, 'message', 10000);

if (!$name || !$email || !$subject || !$message) fail('Please fill in all fields.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.');

getDB()->prepare("INSERT INTO contact_us (name, email, subject, message, status) VALUES (?,?,?,?,'new')")
       ->execute([$name, $email, $subject, $message]);
respond(['success' => true]);
