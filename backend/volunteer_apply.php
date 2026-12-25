<?php
// Volunteer application  →  POST /backend/volunteer_apply.php  (JSON, or multipart with a CV)
require_once __DIR__ . '/db.php';
apiStart();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

$isMultipart = stripos($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/form-data') !== false;
$b = $isMultipart ? $_POST : getJsonBody();
rejectBots($b);
$name       = field($b, 'name');
$email      = field($b, 'email');
$motivation = field($b, 'motivation', 10000);

if (!$name || !$email || !$motivation) fail('Please fill in your name, email and motivation.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.');

$pdo = getDB(); // make sure the database is reachable before storing the file
requireReady($pdo);
$cv  = null;
if (!empty($_FILES['cv']['name'])) {
    $cv = saveUpload($_FILES['cv'], 'private', 'cv', ['pdf', 'doc', 'docx', 'txt', 'rtf', 'png', 'jpg', 'jpeg'], 10);
}

$pdo->prepare(
    'INSERT INTO volunteer_applications (id, name, email, phone, address, skills, motivation, cv_url) VALUES (?,?,?,?,?,?,?,?)'
)->execute([uuid4(), $name, $email, field($b, 'phone', 30), field($b, 'address', 500), field($b, 'skills', 5000), $motivation, $cv]);

// ── Send Automated Confirmation Email ────────────────────────
try {
    $safeName  = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
    $safeEmail = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
    $subject  = "Thank you for applying as a volunteer - YADO";

    $htmlMessage = <<<HTML
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Thank you for applying as a volunteer</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #222; background-color: #f9fafb; margin: 0; padding: 24px;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 1px solid #e5e7eb;">
          <!-- Header -->
          <tr>
            <td style="background-color: #14532d; padding: 28px 32px; text-align: center; color: #ffffff;">
              <h1 style="margin: 0; font-size: 22px; font-weight: 700; letter-spacing: 0.5px;">Youth Awareness and Development Organization</h1>
              <p style="margin: 6px 0 0; font-size: 14px; opacity: 0.9;">Empowering Youth & Building Peaceful Communities</p>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="padding: 36px 32px;">
              <p style="font-size: 16px; margin-top: 0;">Dear <strong>{$safeName}</strong>,</p>
              <p style="font-size: 15px; color: #374151; margin-bottom: 20px;">
                Thank you for applying as a volunteer in <strong>Youth Awareness and Development Organization (YADO)</strong>.
              </p>
              <div style="background-color: #f0fdf4; border-left: 4px solid #15803d; padding: 14px 18px; margin: 20px 0; border-radius: 4px;">
                <p style="margin: 0; font-size: 15px; color: #166534;">
                  Our team is reviewing your application and we will contact you soon.
                </p>
              </div>
              <p style="font-size: 15px; color: #4b5563; margin-top: 28px; margin-bottom: 4px;">Warm regards,</p>
              <p style="font-size: 16px; font-weight: 700; color: #14532d; margin: 0;">Team YADO</p>
              <p style="font-size: 13px; color: #6b7280; margin: 6px 0 0;">
                <a href="https://y-ado.org" style="color: #15803d; text-decoration: none;">www.y-ado.org</a> | 
                <a href="mailto:info@y-ado.org" style="color: #15803d; text-decoration: none;">info@y-ado.org</a>
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 16px 32px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb;">
              This is an automated confirmation sent to {$safeEmail}. If you have any questions, please contact us at info@y-ado.org.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;

    $headers = [
        'MIME-Version: 1.0',
        'Content-type: text/html; charset=UTF-8',
        'From: Youth Awareness and Development Organization <info@y-ado.org>',
        'Reply-To: info@y-ado.org',
        'Return-Path: info@y-ado.org',
        
    ];

    @mail($email, $subject, $htmlMessage, implode("\r\n", $headers), '-finfo@y-ado.org');
} catch (Throwable $mailEx) {
    // Keep application successful even if mail service has a hiccup
    error_log("Confirmation email sending error: " . $mailEx->getMessage());
}

respond(['success' => true]);
