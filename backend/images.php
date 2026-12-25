<?php
// ============================================================
//  Sharp versions of uploaded pictures
//
//  Every public picture gets WebP copies 400, 800 and 1600 px
//  wide plus its full width, never larger than the original
//  (the same rule as scripts/images.mjs and src/components/Img.tsx).
//  Copies are kept in uploads/sizes/. Originals are only read.
//  They are made at upload; for older uploads, at the first visit.
// ============================================================

const IMAGE_STEPS   = [400, 800, 1600];
const IMAGE_QUALITY = 82;

/** Width and height as seen (after camera rotation), or null when no copies can be made. */
function imageInfo(string $path): ?array {
    if (!function_exists('imagewebp') || !is_file($path) || !($i = @getimagesize($path))) return null;
    if (!in_array($i[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) return null; // GIFs may move
    if ($i[2] === IMAGETYPE_WEBP && strpos((string) file_get_contents($path, false, null, 0, 64), 'ANIM') !== false) return null;
    $turn = $i[2] === IMAGETYPE_JPEG && function_exists('exif_read_data') ? (int) (@exif_read_data($path)['Orientation'] ?? 1) : 1;
    [$w, $h] = $turn >= 5 ? [$i[1], $i[0]] : [$i[0], $i[1]];
    // WebP allows at most 16383 px; the memory guard is in makeImageSize().
    return $w > 0 && $h > 0 && max($w, $h) <= 16383 ? ['w' => $w, 'h' => $h, 'type' => $i[2], 'turn' => $turn] : null;
}

function imageWidths(int $w): array {
    return [...array_filter(IMAGE_STEPS, fn($s) => $s < $w), $w];
}

/** Where a copy is kept: uploads/site/a.jpg at 800 → uploads/sizes/site/a-800.webp */
function imageSizePath(string $rel, int $width): string {
    return UPLOAD_DIR . 'sizes/' . preg_replace('/\.[a-z]+$/', '', $rel) . "-$width.webp";
}

/** Makes the missing copies of one upload. False when the picture is too big for the server. */
function makeImageSizes(string $rel, array $widths, array $info): bool {
    $widths = array_filter($widths, fn($w) => !is_file(imageSizePath($rel, $w)));
    if (!$widths) return true;
    // GD needs about 5 bytes per pixel, twice while turning or resizing.
    $need  = $info['w'] * $info['h'] * 10 + 64 * 1048576;
    $limit = ini_parse_quantity((string) ini_get('memory_limit'));
    if ($limit > 0 && $limit < $need && ($need > 1024 * 1048576 || @ini_set('memory_limit', (string) $need) === false)) return false;
    @set_time_limit(60);

    $path = UPLOAD_DIR . $rel;
    $img  = match ($info['type']) {
        IMAGETYPE_JPEG => @imagecreatefromjpeg($path),
        IMAGETYPE_PNG  => @imagecreatefrompng($path),
        IMAGETYPE_WEBP => @imagecreatefromwebp($path),
    };
    if (!$img) return false;
    imagepalettetotruecolor($img);
    $angle = [3 => 180, 4 => 180, 5 => 270, 6 => 270, 7 => 90, 8 => 90][$info['turn']] ?? 0;
    if ($angle) $img = imagerotate($img, $angle, 0);
    if (in_array($info['turn'], [2, 4, 5, 7], true)) imageflip($img, IMG_FLIP_HORIZONTAL);

    $dir = dirname(imageSizePath($rel, 1));
    if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) return false;
    foreach ($widths as $w) {
        $copy = $img;
        if ($w !== $info['w']) {
            $h    = max(1, (int) round($info['h'] * $w / $info['w']));
            $copy = imagecreatetruecolor($w, $h);
            imagealphablending($copy, false);
            imagecopyresampled($copy, $img, 0, 0, 0, 0, $w, $h, $info['w'], $info['h']);
        }
        imagesavealpha($copy, true);
        // Written under another name first, so nobody ever gets half a picture.
        $tmp = "$dir/." . bin2hex(random_bytes(6));
        $done = @imagewebp($copy, $tmp, IMAGE_QUALITY) && filesize($tmp) && @rename($tmp, imageSizePath($rel, $w));
        if (!$done) {
            @unlink($tmp);
            clearstatcache();
            if (!is_file(imageSizePath($rel, $w))) return false; // else another visitor's request just made it
        }
    }
    return true;
}

/** Sizes of all uploaded pictures used in the content: ['/backend/uploads/site/a.jpg' => ['w' => .., 'h' => ..]] */
function uploadedImages(array $content): array {
    $out = [];
    array_walk_recursive($content, function ($v) use (&$out) {
        if (is_string($v) && !isset($out[$v]) && preg_match('#^/backend/uploads/((?:(?:site|volunteers)/)?[A-Za-z0-9_-]+\.(?:jpe?g|png|webp))$#D', $v, $m)
            && ($i = imageInfo(UPLOAD_DIR . $m[1]))) {
            $out[$v] = ['w' => $i['w'], 'h' => $i['h']];
        }
    });
    return $out;
}
