import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const MAX_REPO_MB = 10;
const MAX_REPO_BYTES = MAX_REPO_MB * 1024 * 1024;
const SKIP_DIRS = new Set(['node_modules', 'dist', 'coverage', '.git', 'test-results', 'playwright-report']);

function dirBytes(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += dirBytes(full);
    else total += fs.statSync(full).size;
  }
  return total;
}

const sourceBytes = dirBytes(process.cwd());
const sourceMb = sourceBytes / (1024 * 1024);

let gitSizeLine = '';
try {
  const tracked = execSync('git ls-files', { encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);
  let trackedBytes = 0;
  for (const rel of tracked) {
    if (fs.existsSync(rel)) trackedBytes += fs.statSync(rel).size;
  }
  const trackedMb = trackedBytes / (1024 * 1024);
  gitSizeLine = `Tracked git files: ${trackedMb.toFixed(2)} MB (${tracked.length} files)`;
  if (trackedBytes >= MAX_REPO_BYTES) {
    console.error(`Tracked files exceed ${MAX_REPO_MB} MB limit: ${trackedMb.toFixed(2)} MB`);
    process.exit(1);
  }
} catch {
  gitSizeLine = 'Git tracked scan skipped';
}

console.log(`Source tree size (excl. ignored artifacts): ${sourceMb.toFixed(2)} MB`);
console.log(gitSizeLine);

if (sourceBytes >= MAX_REPO_BYTES) {
  console.error(`Source tree exceeds ${MAX_REPO_MB} MB limit: ${sourceMb.toFixed(2)} MB`);
  process.exit(1);
}
