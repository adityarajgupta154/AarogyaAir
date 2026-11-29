import fs from 'node:fs';
import path from 'node:path';

const TOKENS_PATH = path.resolve('src/styles/tokens.css');
const css = fs.readFileSync(TOKENS_PATH, 'utf8');

const tokens = {};
for (const match of css.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\b/g)) {
  tokens[match[1]] = match[2];
}

function linearize(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrast(fgHex, bgHex) {
  const l1 = luminance(fgHex);
  const l2 = luminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const CHECKS = [
  ['text-primary', 'surface-primary', 4.5],
  ['text-primary', 'surface-base', 4.5],
  ['text-primary', 'surface-mint', 4.5],
  ['text-primary', 'surface-sky', 4.5],
  ['text-primary', 'surface-elevated', 4.5],
  ['text-primary', 'accent-amber-surface', 4.5],
  ['text-primary', 'accent-severe-surface', 4.5],
  ['text-heading', 'surface-primary', 4.5],
  ['text-heading', 'surface-base', 4.5],
  ['text-heading', 'surface-mint', 4.5],
  ['text-heading', 'surface-sky', 4.5],
  ['text-secondary', 'surface-primary', 4.5],
  ['text-secondary', 'surface-base', 4.5],
  ['text-secondary', 'surface-mint', 4.5],
  ['text-muted', 'surface-primary', 4.5],
  ['text-muted', 'surface-base', 4.5],
  ['text-muted', 'surface-elevated', 4.5],
  ['text-muted', 'surface-mint', 4.5],
  ['text-on-teal', 'accent-teal', 4.5],
  ['text-on-teal', 'accent-teal-solid', 4.5],
  ['text-on-amber', 'accent-amber-fill', 4.5],
  ['accent-amber', 'surface-primary', 4.5],
  ['accent-amber', 'accent-amber-surface', 4.5],
  ['accent-severe', 'surface-primary', 4.5],
  ['accent-severe', 'accent-severe-surface', 4.5],
  ['accent-success', 'surface-primary', 4.5],
  ['accent-success', 'accent-success-surface', 4.5],
  ['accent-info', 'surface-primary', 4.5],
  ['accent-info', 'surface-sky', 4.5],
  ['focus-ring', 'surface-base', 3.0],
  ['focus-ring', 'surface-primary', 3.0],
];

const failures = [];
const rows = [];

for (const [fg, bg, minRatio] of CHECKS) {
  const fgHex = tokens[fg];
  const bgHex = tokens[bg];
  if (!fgHex || !bgHex) {
    failures.push(`Missing CSS variable for pair (${fg}, ${bg})`);
    continue;
  }
  const ratio = contrast(fgHex, bgHex);
  const ok = ratio >= minRatio;
  rows.push({ pair: `${fg} on ${bg}`, fgHex, bgHex, ratio: ratio.toFixed(2), minRatio, ok });
  if (!ok) {
    failures.push(`${fg} (${fgHex}) on ${bg} (${bgHex}) = ${ratio.toFixed(2)}:1 < ${minRatio}:1`);
  }
}

console.table(rows);

if (failures.length > 0) {
  console.error('Contrast audit FAILED:\n' + failures.map((f) => ` - ${f}`).join('\n'));
  process.exit(1);
}

console.log(`Contrast audit passed for all ${CHECKS.length} semantic token pairs.`);
