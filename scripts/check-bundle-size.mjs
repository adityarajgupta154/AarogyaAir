import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ASSETS_DIR = path.resolve('dist/assets');
const MAX_INIT_JS_GZIP_BYTES = 180 * 1024;
const MAX_LAZY_CHUNK_GZIP_BYTES = 120 * 1024;

if (!fs.existsSync(ASSETS_DIR)) {
  console.error('dist/assets not found — run npm run build before check-bundle-size.');
  process.exit(1);
}

const files = fs.readdirSync(ASSETS_DIR).filter((f) => /\.(js|mjs|css)$/.test(f));
const report = [];
const failures = [];

for (const file of files) {
  const full = path.join(ASSETS_DIR, file);
  const raw = fs.readFileSync(full);
  const gzipBytes = zlib.gzipSync(raw, { level: 9 }).length;
  const isCss = file.endsWith('.css');
  const isEntry = /^index-/.test(file);
  report.push({
    file,
    rawKb: (raw.length / 1024).toFixed(1),
    gzipKb: (gzipBytes / 1024).toFixed(1),
    kind: isCss ? 'css' : isEntry ? 'init-js' : 'lazy-js',
  });

  if (isEntry && gzipBytes > MAX_INIT_JS_GZIP_BYTES) {
    failures.push(`${file} (init JS) exceeds 180 KB gzip: ${(gzipBytes / 1024).toFixed(1)} KB`);
  }
  if (!isCss && !isEntry && gzipBytes > MAX_LAZY_CHUNK_GZIP_BYTES) {
    failures.push(`${file} (lazy chunk) exceeds 120 KB gzip: ${(gzipBytes / 1024).toFixed(1)} KB`);
  }
}

console.table(report);

const heroPath = path.resolve('public/images/hero-family-scene.webp');
if (!fs.existsSync(heroPath)) {
  failures.push('public/images/hero-family-scene.webp missing (convert hero asset to WebP)');
} else if (fs.statSync(heroPath).size > 150 * 1024) {
  failures.push(
    `hero-family-scene.webp exceeds 150 KB: ${(fs.statSync(heroPath).size / 1024).toFixed(1)} KB`,
  );
}

if (failures.length > 0) {
  console.error('Bundle/asset budget FAILED:\n' + failures.map((f) => ` - ${f}`).join('\n'));
  process.exit(1);
}

console.log('Bundle and image asset budgets passed.');
