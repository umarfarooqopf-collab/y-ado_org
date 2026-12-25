<?php
// https://y-ado.org/sitemap.xml
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/content.php';
ini_set('display_errors', '0');

$urls = ['/', '/about', '/team', '/events', '/publications', '/gallery', '/volunteers', '/contact', '/donate', '/volunteer/register'];
try {
    foreach (publicContent(getDB())['items'] as $it) {
        if ($it['type'] === 'event') $urls[] = '/events/' . $it['id'];
        if ($it['type'] === 'news')  $urls[] = '/news/' . $it['id'];
        if ($it['type'] === 'focus') $urls[] = '/focus/' . $it['data']['slug'];
    }
} catch (Throwable $e) {
    error_log('[YADO] sitemap: ' . $e->getMessage());
}
header('Content-Type: application/xml; charset=UTF-8');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($urls as $u) echo '<url><loc>' . htmlspecialchars(SITE_ORIGIN . $u) . "</loc></url>\n";
echo '</urlset>';
