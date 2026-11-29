import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function loadDotEnvMap() {
  const envFile = path.join(ROOT, '.env');
  const map = {};
  if (!fs.existsSync(envFile)) return map;
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const eq = trimmed.indexOf('=');
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    map[key] = val;
  }
  return map;
}

const dotEnv = loadDotEnvMap();
const publicFirebaseWebApiKey = dotEnv.VITE_FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || '';
const serverGenAiSecret = dotEnv.GENAI_API_KEY || process.env.GENAI_API_KEY || '';

const CLIENT_FORBIDDEN = [
  { name: 'GENAI_API_KEY reference', pattern: /\bGENAI_API_KEY\b/ },
  { name: 'GEMINI_API_KEY reference', pattern: /\bGEMINI_API_KEY\b/ },
  { name: 'Private key PEM block', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'Service account private_key_id', pattern: /"private_key_id"\s*:/ },
  { name: 'Bearer JWT literal', pattern: /Bearer\s+eyJ[A-Za-z0-9_-]{15,}/ },
];

const SERVER_FORBIDDEN = [
  { name: 'Hardcoded Google API key literal', pattern: /['"`]AIza[0-9A-Za-z_-]{20,}['"`]/ },
  { name: 'Private key PEM block', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
];

function collectFiles(dir, extensions) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectFiles(full, extensions));
    else if (extensions.test(entry.name)) results.push(full);
  }
  return results;
}

const findings = [];

for (const file of collectFiles(path.join(ROOT, 'src'), /\.(ts|tsx|js|jsx|mjs)$/)) {
  const content = fs.readFileSync(file, 'utf8');
  for (const rule of [...CLIENT_FORBIDDEN, { name: 'Hardcoded Google API key literal', pattern: /['"`]AIza[0-9A-Za-z_-]{20,}['"`]/ }]) {
    if (rule.pattern.test(content)) findings.push(`${path.relative(ROOT, file)}: matched ${rule.name}`);
  }
}

for (const file of collectFiles(path.join(ROOT, 'dist', 'assets'), /\.(js|mjs)$/)) {
  let content = fs.readFileSync(file, 'utf8');
  if (serverGenAiSecret && content.includes(serverGenAiSecret)) {
    findings.push(`${path.relative(ROOT, file)}: leaked GENAI_API_KEY value into client bundle!`);
  }
  if (publicFirebaseWebApiKey) {
    content = content.split(publicFirebaseWebApiKey).join('__PUBLIC_FIREBASE_WEB_KEY__');
  }
  for (const rule of [...CLIENT_FORBIDDEN, { name: 'Unexpected Google API key literal', pattern: /['"`]AIza[0-9A-Za-z_-]{20,}['"`]/ }]) {
    if (rule.pattern.test(content)) {
      findings.push(`${path.relative(ROOT, file)}: built client bundle matched ${rule.name}`);
    }
  }
}

for (const file of collectFiles(path.join(ROOT, 'server'), /\.(ts|js|mjs)$/)) {
  const content = fs.readFileSync(file, 'utf8');
  for (const rule of SERVER_FORBIDDEN) {
    if (rule.pattern.test(content)) findings.push(`${path.relative(ROOT, file)}: matched ${rule.name}`);
  }
}

const gitignore = fs.existsSync(path.join(ROOT, '.gitignore')) ? fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8') : '';
if (!/^\.env$/m.test(gitignore)) findings.push('.gitignore does not explicitly ignore .env');

if (findings.length > 0) {
  console.error('Security secret scan FAILED:\n' + findings.map((f) => ` - ${f}`).join('\n'));
  process.exit(1);
}

console.log('Secret & bundle scan passed: 0 secret leaks or hardcoded API keys.');
