<?php
// ============================================================
//  Serves every page of the website.
//  Sends the React app (index.html) with the right title,
//  description, 404 status and the current content built in,
//  so pages open fast and Google / Facebook can read them.
// ============================================================
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/content.php';
ini_set('display_errors', '0');

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = strtolower(rtrim(rawurldecode($path), '/')) ?: '/';

// A missing picture or file is a plain 404, not a web page.
if (preg_match('/\.[a-z0-9]{2,5}$/', $path) && $path !== '/index.html') {
    http_response_code(404);
    header('Content-Type: text/plain; charset=UTF-8');
    exit('File not found');
}
if ($path === '/index.html') $path = '/';

$html = (string) file_get_contents(dirname(__DIR__) . '/index.html');
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');

$isAdmin = $path === '/admin' || strpos($path, '/admin/') === 0;
$content = null;
if (!$isAdmin) {
    try {
        $content = publicContent(getDB());
    } catch (Throwable $e) {
        // Database down: the site still opens, using the content built into the app.
        error_log('[YADO] page.php: ' . $e->getMessage());
    }
}

$org   = 'YADO';
$meta  = [
    '/'                    => ['YADO | Youth Awareness and Development Organization', 'YADO is a nonprofit in Peshawar, Pakistan, working with young people on peace, education, climate awareness and sustainable development.'],
    '/about'               => ['About us', 'The story, mission, vision and values of the Youth Awareness and Development Organization.'],
    '/team'                => ['Our team', 'Meet the people who lead YADO.'],
    '/events'              => ['Projects and events', 'Seminars, awareness sessions, relief drives and youth events by YADO.'],
    '/publications'        => ['Publications and news', 'Reports, resources and news from YADO.'],
    '/gallery'             => ['Gallery', 'Photos from YADO seminars, school sessions and relief work.'],
    '/volunteers'          => ['Our volunteers', 'Meet the volunteers behind the work of YADO.'],
    '/contact'             => ['Contact us', 'Email, call or visit YADO in Peshawar, or send us a message.'],
    '/donate'              => ['Donate', 'Support YADO by bank transfer, Easypaisa or PayPal.'],
    '/event/reg'           => ['Event registration', 'Register for an upcoming YADO event.'],
    '/volunteer/register'  => ['Become a volunteer', 'Apply to volunteer with YADO.'],
    '/volunteer/login'     => ['Volunteer login', ''],
    '/volunteer/dashboard' => ['Volunteer dashboard', ''],
];
$noindex = $isAdmin || in_array($path, ['/volunteer/login', '/volunteer/dashboard'], true);
$image   = '/share.jpg';
$found   = true;

if ($isAdmin) {
    [$title, $desc] = ['Admin', ''];
} elseif (isset($meta[$path])) {
    [$title, $desc] = $meta[$path];
} else {
    $found = false;
    [$title, $desc] = ['Page not found', ''];
    if (preg_match('#^/(events|news|focus)/([a-z0-9-]+)$#', $path, $m)) {
        if ($content === null) {
            $found = true; // cannot check without the database
            $title = $org;
        } else {
            $type = ['events' => 'event', 'news' => 'news', 'focus' => 'focus'][$m[1]];
            foreach ($content['items'] as $it) {
                if ($it['type'] === $type && ($type === 'focus' ? $it['data']['slug'] : (string) $it['id']) === $m[2]) {
                    $found = true;
                    $title = $it['data']['title'];
                    $desc  = mb_substr($it['data']['summary'] ?? $it['data']['description'] ?? '', 0, 200);
                    $image = ($it['data']['images'][0] ?? null) ?: ($it['data']['image'] ?? '') ?: $image;
                }
            }
        }
    }
}
if (!$found) {
    http_response_code(404);
    $noindex = true;
}

$e     = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
$full  = $path === '/' || $title === $org ? $title : "$title | $org";
$url   = SITE_ORIGIN . ($path === '/' ? '/' : $path);
$image = strpos($image, '/') === 0 ? SITE_ORIGIN . $image : $image;

$head  = '<title>' . $e($full) . "</title>\n";
if ($desc !== '') $head .= '<meta name="description" content="' . $e($desc) . "\">\n";
if ($noindex) {
    $head .= "<meta name=\"robots\" content=\"noindex\">\n";
} else {
    $head .= '<link rel="canonical" href="' . $e($url) . "\">\n"
        . '<meta property="og:site_name" content="YADO"><meta property="og:type" content="website">'
        . '<meta property="og:title" content="' . $e($full) . '"><meta property="og:description" content="' . $e($desc) . '">'
        . '<meta property="og:url" content="' . $e($url) . '"><meta property="og:image" content="' . $e($image) . '">'
        . "<meta name=\"twitter:card\" content=\"summary_large_image\">\n";
}
$json = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_INVALID_UTF8_SUBSTITUTE;
if ($content !== null) {
    if ($path === '/') {
        $c = $content['settings']['contact'] ?? [];
        $head .= '<script type="application/ld+json">' . json_encode([
            '@context' => 'https://schema.org', '@type' => 'NGO',
            'name' => 'Youth Awareness and Development Organization', 'alternateName' => 'YADO',
            'url' => SITE_ORIGIN . '/', 'logo' => SITE_ORIGIN . '/logo.png',
            'email' => $c['email'] ?? '', 'telephone' => $c['phone'] ?? '', 'address' => $c['address'] ?? '',
            'sameAs' => array_values(array_filter([$c['facebook'] ?? '', $c['instagram'] ?? '', $c['linkedin'] ?? '', $c['twitter'] ?? '', $c['youtube'] ?? ''])),
        ], $json) . "</script>\n";
    }
    $head .= '<script>window.__YADO__=' . json_encode($content, $json) . "</script>\n";
}

// str_replace-style splice: the content may contain "$" signs, so no regex replacement here.
$a = strpos($html, '<!--head-->');
$z = strpos($html, '<!--/head-->');
echo $a !== false && $z !== false ? substr($html, 0, $a) . $head . substr($html, $z + 12) : $html;
