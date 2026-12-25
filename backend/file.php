<?php
// ============================================================
//  Sends public pictures and PDFs from the private uploads folder.
//  /backend/uploads/... is routed here by backend/.htaccess.
//  CVs and payment receipts are never sent: admins open those
//  through admin.php.
// ============================================================
require_once __DIR__ . '/db.php';
ini_set('display_errors', '0');

function refuse(int $status): void {
    http_response_code($status);
    header('Content-Type: text/plain; charset=UTF-8');
    exit($status === 403 ? 'Not allowed' : 'File not found');
}

$types = ['jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'gif' => 'image/gif', 'webp' => 'image/webp', 'pdf' => 'application/pdf'];
$f = is_string($_GET['f'] ?? null) ? $_GET['f'] : '';

// "site/" and "volunteers/" are public. Files directly in uploads/ come from the old website:
// there only volunteer photos are public, not cv_... and ..._donation files.
if (!preg_match('#^(?:(site|volunteers)/)?[A-Za-z0-9_-]+\.([a-z]+)$#D', $f, $m) || !isset($types[$m[2]])) refuse(403);
if ($m[1] === '' && ($m[2] === 'pdf' || preg_match('/^cv_|_donation\./i', $f))) refuse(403);

$path  = UPLOAD_DIR . $f;
$cache = 2592000;
if (!is_file($path)) {
    // A smaller WebP copy, e.g. site/img_ab12-800.webp: find its picture, make the copy if needed.
    if (!preg_match('/^(.+)-(\d{1,5})\.webp$/D', $f, $c) || preg_match('/_donation$/i', $c[1])) refuse(404);
    $rel = null;
    foreach (['jpg', 'jpeg', 'png', 'webp'] as $x) {
        if (is_file(UPLOAD_DIR . "$c[1].$x")) { $rel = "$c[1].$x"; break; }
    }
    $info = $rel ? imageInfo(UPLOAD_DIR . $rel) : null;
    if (!$info || !in_array((int) $c[2], imageWidths($info['w']), true) || $c[2] !== (string) (int) $c[2]) refuse(404);
    $path = imageSizePath($rel, (int) $c[2]);
    if (!is_file($path) && !makeImageSizes($rel, [(int) $c[2]], $info)) {
        $path  = UPLOAD_DIR . $rel; // cannot be resized here: the original is still sharp
        $m[2]  = pathinfo($rel, PATHINFO_EXTENSION);
        $cache = 3600;
    }
}
$changed = filemtime($path);
header('Content-Type: ' . $types[$m[2]]);
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=' . $cache);
header('Last-Modified: ' . gmdate('D, d M Y H:i:s', $changed) . ' GMT');
if (strtotime($_SERVER['HTTP_IF_MODIFIED_SINCE'] ?? '') >= $changed) {
    http_response_code(304);
    exit;
}
header('Content-Length: ' . filesize($path));
readfile($path);
