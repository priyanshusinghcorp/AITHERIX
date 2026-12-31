import { readFile, writeFile, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import process from 'node:process';

const wranglerConfig = await readFile('wrangler.jsonc', 'utf8').catch(() => '');
if (wranglerConfig.includes('REPLACE_WITH_KV_NAMESPACE_ID')) {
  console.error('wrangler.jsonc still contains REPLACE_WITH_KV_NAMESPACE_ID. Create the FILE_KV namespace and set its real ID before deploying.');
  process.exit(1);
}

const sourceFile = '.env.production';
const temporaryFile = '.worker-secrets';
let content;
try {
  content = await readFile(sourceFile, 'utf8');
} catch {
  console.error('Missing .env.production. Copy .env.production.example, fill in your secrets, then run npm run deploy.');
  process.exit(1);
}

// Never upload Cloudflare CLI deployment credentials into the Worker's runtime environment.
const EXCLUDED_RUNTIME_KEYS = new Set([
  'CLOUDFLARE_API_TOKEN',
  'CLOUDFLARE_ACCOUNT_ID',
  'CLOUDFLARE_EMAIL',
  'CLOUDFLARE_API_KEY',
]);

const values = new Map();
for (const rawLine of content.split(/\r?\n/)) {
  const line = rawLine.trim();
  if (!line || line.startsWith('#')) continue;
  const separator = line.indexOf('=');
  if (separator < 1) continue;
  const key = line.slice(0, separator).trim();
  if (EXCLUDED_RUNTIME_KEYS.has(key)) continue;
  let value = line.slice(separator + 1).trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
  if (value) values.set(key, value);
}

for (const required of ['SESSION_SECRET']) {
  if (!values.get(required)) {
    console.error(`The ${required} value must not be blank. Deployment stopped to avoid publishing an unprotected workspace.`);
    process.exit(1);
  }
}

const secrets = [...values.entries()].map(([key, value]) => `${key}=${value}`).join('\n') + '\n';
await writeFile(temporaryFile, secrets, { mode: 0o600 });
try {
  const wranglerBin = join(process.cwd(), 'node_modules', 'wrangler', 'bin', 'wrangler.js');
  const result = spawnSync(process.execPath, [wranglerBin, 'deploy', '--secrets-file', temporaryFile], { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  await rm(temporaryFile, { force: true });
}
