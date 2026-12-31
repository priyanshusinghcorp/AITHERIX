import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import worker from '../worker/index.js';

const sqlite = new DatabaseSync(':memory:');
for (const file of ['0001_initial.sql', '0002_security_and_checkpoint_snapshots.sql', '0003_query_indexes.sql', '0004_fallback_metadata.sql', '0005_multi_user_auth_and_vault.sql']) {
  sqlite.exec(await readFile(new URL(`../migrations/${file}`, import.meta.url), 'utf8'));
}
const DB = {
  prepare(sql) {
    return {
      bind(...values) {
        return {
          async run() { return sqlite.prepare(sql).run(...values); },
          async first() { return sqlite.prepare(sql).get(...values) || null; },
          async all() { return { results: sqlite.prepare(sql).all(...values) }; }
        };
      }
    };
  }
};

const env = {
  APP_NAME: 'AITHERIX test',
  APP_PASSWORD: 'test-password-only',
  SESSION_SECRET: 'test-session-secret-with-more-than-32-characters',
  GEMINI_API_KEY: '',
  GROQ_API_KEY: '',
  OPENROUTER_API_KEY: '',
  AI: null,
  DB,
  FILE_KV: null,
};

const health = await worker.fetch(new Request('https://workspace.test/api/health'), env);
assert.equal(health.status, 200);
assert.equal((await health.json()).authRequired, true);

const unauthenticated = await worker.fetch(new Request('https://workspace.test/api/projects'), env);
assert.equal(unauthenticated.status, 401);

const login = await worker.fetch(new Request('https://workspace.test/api/auth/login', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'test-password-only' }),
}), env);
assert.equal(login.status, 200);
const cookie = login.headers.get('set-cookie');
assert.ok(cookie?.includes('maw_session='));
assert.ok(cookie?.includes('HttpOnly'));
assert.ok(cookie?.includes('Secure'));

const token = cookie.split(';')[0];
const status = await worker.fetch(new Request('https://workspace.test/api/auth/status', { headers: { cookie: token } }), env);
assert.equal(status.status, 200);
assert.equal((await status.json()).authenticated, true);

for (let attempt = 1; attempt <= 10; attempt++) {
  const wrongLogin = await worker.fetch(new Request('https://workspace.test/api/auth/login', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'wrong-password' }),
  }), env);
  assert.equal(wrongLogin.status, attempt === 10 ? 429 : 401, `Unexpected result on failed login ${attempt}`);
}
const blockedLogin = await worker.fetch(new Request('https://workspace.test/api/auth/login', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'test-password-only' }),
}), env);
assert.equal(blockedLogin.status, 429, 'A correct password must not bypass an active login lockout.');

sqlite.close();
console.log('Smoke tests passed: health, signed sessions, API protection and persistent login throttling.');
