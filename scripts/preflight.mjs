import { execSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';

// Pre-clean coverage with retries to avoid transient Windows/OneDrive directory locks during Vitest rerun.
if (existsSync('coverage')) {
  rmSync('coverage', { recursive: true, force: true, maxRetries: 6, retryDelay: 150 });
}

const STEPS = [
  { name: 'TypeScript strict check', cmd: 'npm run typecheck' },
  { name: 'ESLint strict check (0 errors/warnings)', cmd: 'npm run lint' },
  { name: 'Prettier format check', cmd: 'npm run format:check' },
  { name: 'Unused production dependency scan', cmd: 'npm run check:deps' },
  { name: 'WCAG AA contrast token check', cmd: 'npm run check:contrast' },
  { name: 'Vitest unit & integration suite with coverage floor', cmd: 'npm run test:coverage' },
  { name: 'Production client & server build', cmd: 'npm run build' },
  { name: 'Bundle & asset budget check', cmd: 'npm run check:bundle' },
  { name: 'Client & source secret leak scan', cmd: 'npm run check:secrets' },
  { name: 'Repository total size (< 10 MB) check', cmd: 'npm run check:repo-size' },
];

for (const step of STEPS) {
  console.log(`\n==> [preflight] ${step.name}`);
  try {
    execSync(step.cmd, { stdio: 'inherit' });
  } catch (err) {
    console.error(`\n✖ Preflight failed at step: ${step.name}`);
    process.exit(1);
  }
}

console.log('\n✔ All AarogyaAir preflight gates passed.');
