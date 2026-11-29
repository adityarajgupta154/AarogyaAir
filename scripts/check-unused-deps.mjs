import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

const deps = Object.keys(pkg.dependencies ?? {});
const codeFiles = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx|js|mjs|css|html)$/.test(entry.name)) codeFiles.push(full);
  }
}

walk(path.join(ROOT, 'src'));
walk(path.join(ROOT, 'server'));

const corpus = codeFiles.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
const unused = deps.filter((dep) => {
  const escaped = dep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return !new RegExp(`['"\`]${escaped}(?:/[^'"\`]+)?['"\`]`).test(corpus);
});

if (unused.length > 0) {
  console.error('Unused production dependencies detected:', unused.join(', '));
  process.exit(1);
}

console.log(`All ${deps.length} production dependencies are actively referenced.`);
