<?php
// Event registration  →  POST /backend/event_reg.php
require_once __DIR__ . '/db.php';
apiStart();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

$b = getJsonBody();
rejectBots($b);
$name  = field($b, 'full_name');
$phone = field($b, 'phone', 30);
$email = field($b, 'email');
$event = field($b, 'event_name');
$dob   = field($b, 'date_of_birth', 10);

if (!$name || !$phone || !$email || !$event) fail('Please fill in your name, phone, email and the event.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.');
if ($dob && !(preg_match('/^(\d{4})-(\d\d)-(\d\d)$/', $dob, $m) && checkdate((int) $m[2], (int) $m[3], (int) $m[1]))) {
    fail('Please enter a valid date of birth.');
}
if (empty($b['agree'])) fail('Please agree to the terms before submitting.');

getDB()->prepare(
    'INSERT INTO eventreg (full_name, phone, email, address, current_college, date_of_birth, cnic, event_name, agree)
     VALUES (?,?,?,?,?,?,?,?,1)'
)->execute([$name, $phone, $email, field($b, 'address', 500), field($b, 'current_college'), $dob, field($b, 'cnic', 20), $event]);
respond(['success' => true]);
