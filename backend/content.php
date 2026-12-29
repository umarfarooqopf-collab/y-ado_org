<?php
// ============================================================
//  Public website content  →  GET /backend/content.php
// ============================================================
require_once __DIR__ . '/db.php';

/** Everything a visitor may see: settings, published items and sizes of uploaded pictures. */
function publicContent(PDO $pdo): array {
    if (!dbReady($pdo)) { // before the database update: the built-in texts
        $seed = seedContent();
        return ['settings' => $seed['settings'], 'items' => array_values(array_map(
            fn($i) => ['id' => $i['id'], 'type' => $i['type'], 'data' => $i['data']],
            array_filter($seed['items'], fn($i) => $i['published']))), 'images' => (object) []];
    }
    $settings = [];
    foreach ($pdo->query("SELECT k, v FROM site_settings WHERE k <> 'schema_version'") as $r) {
        $settings[$r['k']] = json_decode($r['v'], true);
    }
    // Donations go to the YADO bank account only: older saved payment details stay private.
    unset($settings['donate']['easypaisa_no'], $settings['donate']['easypaisa_name'], $settings['donate']['paypal_qr']);
    $items = [];
    foreach ($pdo->query('SELECT id, type, data FROM content_items WHERE published = 1 ORDER BY sort_order, id') as $r) {
        $items[] = ['id' => (int) $r['id'], 'type' => $r['type'], 'data' => json_decode($r['data'], true)];
    }
    return ['settings' => $settings, 'items' => $items, 'images' => (object) uploadedImages([$settings, $items])];
}

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'content.php') {
    apiStart();
    respond(['success' => true] + publicContent(getDB()));
}
