/**
 * Makes the sharp versions of the photos in public/.   Run: npm run images
 *
 * For every photo: WebP copies 400, 800 and 1600 px wide plus the full original width
 * (never larger than the original), a JPG/PNG of at most 1600 px for old browsers and
 * link previews, and its size in src/data/images.json.
 *
 * The source is the widest file found in _originals/photos/<same path as in public/>,
 * the backup of the old site, or public/ itself. Originals are only read, never changed.
 * Photos uploaded in the admin do not need this: backend/images.php does the same for them.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const STEPS = [400, 800, 1600];
const QUALITY = 82;
const ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const MANIFEST = path.join(ROOT, "src/data/images.json");
const BACKUP = path.join(ROOT, "_originals/live-site-backup-2026-12-25");
// Logos and the QR code stay exactly as they are.
const SKIP = /^(logos|lovable-uploads)\/|(^|\/)(logo|paypalQR|ela|share)\.\w+$/;

const old = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const only = process.argv.slice(2);
const files = fs.readdirSync(PUBLIC, { recursive: true }).map((f) => String(f).replaceAll("\\", "/"));
const photos = files.filter((f) => /\.(jpe?g|png)$/i.test(f) && !SKIP.test(f)).sort();
const stem = (f) => f.replace(/\.\w+$/, "");

/** Width and height as seen, after the rotation stored by the camera. */
async function measure(file) {
  const { width, height, orientation = 1 } = await sharp(file).metadata();
  return orientation >= 5 ? { file, w: height, h: width } : { file, w: width, h: height };
}

async function make(rel) {
  const key = `/${rel}`;
  const target = path.join(PUBLIC, rel);
  const places = [path.join(ROOT, "_originals/photos", rel), path.join(BACKUP, rel.replace(/^media\//, "")), target];
  const found = await Promise.all(places.filter((p) => fs.existsSync(p)).map(measure));
  const src = found.reduce((a, b) => (b.w > a.w ? b : a));
  // Without the originals at hand, keep the larger versions made earlier.
  const before = old[key];
  if (before && before.w > src.w && fs.existsSync(`${path.join(PUBLIC, stem(rel))}-${before.w}.webp`)) return [key, { w: before.w, h: before.h }];

  const widths = [...STEPS.filter((s) => s < src.w), src.w];
  for (const f of files) {
    const m = f.startsWith(`${stem(rel)}-`) && f.slice(stem(rel).length).match(/^-(\d+)\.webp$/);
    if (m && !widths.includes(Number(m[1]))) fs.rmSync(path.join(PUBLIC, f));
  }
  const input = fs.readFileSync(src.file);
  await Promise.all(widths.map((w) => sharp(input).rotate().resize({ width: w }).webp({ quality: QUALITY, effort: 5 }).toFile(`${path.join(PUBLIC, stem(rel))}-${w}.webp`)));
  if (src.file !== target) {
    const img = sharp(input).rotate().resize({ width: 1600, withoutEnlargement: true });
    await (/png$/i.test(rel) ? img.png({ compressionLevel: 9 }) : img.jpeg({ quality: QUALITY, mozjpeg: true })).toFile(target);
  }
  return [key, { w: src.w, h: src.h }];
}

const seen = new Set();
const jobs = [];
// Two photos with one name (usman.jpg, usman.jpeg) would share their copies: the .jpg gets them.
for (const f of [...photos].sort((a, b) => Number(/\.jpeg$/i.test(a)) - Number(/\.jpeg$/i.test(b)))) {
  if (seen.has(stem(f))) continue;
  seen.add(stem(f));
  if (!only.length || only.some((o) => f.includes(o))) jobs.push(f);
}
const out = only.length ? { ...old } : {};
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let f; (f = jobs.shift()); ) {
    const [key, info] = await make(f);
    out[key] = info;
  }
}));
fs.writeFileSync(MANIFEST, JSON.stringify(Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)))));
console.log(`${Object.keys(out).length} photos ready`);
