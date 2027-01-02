import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import worker from '../worker/index.js';
import { encryptApiKey, decryptApiKey } from '../worker/crypto.js';

class FakeD1 {
  constructor() {
    this.sqlite = new DatabaseSync(':memory:');
    this.sqlite.exec('PRAGMA foreign_keys=ON');
  }
  async migrate() {
    for (const file of [
      '0001_initial.sql',
      '0002_security_and_checkpoint_snapshots.sql',
      '0003_query_indexes.sql',
      '0004_fallback_metadata.sql',
      '0005_multi_user_auth_and_vault.sql',
    ]) {
      this.sqlite.exec(await readFile(new URL(`../migrations/${file}`, import.meta.url), 'utf8'));
    }
  }
  prepare(sql) {
    const db = this.sqlite;
    return {
      bind(...values) {
        return {
          async run() { return db.prepare(sql).run(...values); },
          async first() { return db.prepare(sql).get(...values) || null; },
          async all() { return { results: db.prepare(sql).all(...values) }; },
        };
      },
    };
  }
}

class FakeKV {
  constructor() { this.items = new Map(); }
  async put(key, value, options = {}) {
    const bytes = value instanceof ArrayBuffer ? new Uint8Array(value) : new Uint8Array(value);
    this.items.set(key, { bytes: bytes.slice(), metadata: options.metadata || {} });
  }
  async getWithMetadata(key, type = 'text') {
    const item = this.items.get(key);
    if (!item) return { value: null, metadata: null };
    const bytes = item.bytes.slice();
    if (type === 'arrayBuffer') return { value: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), metadata: item.metadata };
    return { value: new TextDecoder().decode(bytes), metadata: item.metadata };
  }
  async delete(key) { this.items.delete(key); }
}

const DB = new FakeD1();
await DB.migrate();
const FILE_KV = new FakeKV();
const env = {
  APP_NAME: 'AITHERIX Multi-User Test',
  SESSION_SECRET: 'test-session-secret-more-than-32-chars-long',
  API_VAULT_SECRET: 'test-vault-secret-more-than-32-chars-long!!',
  BREVO_API_KEY: 'mock-brevo-key',
  BREVO_FROM_EMAIL: 'noreply@example.com',
  ADMIN_NOTIFICATION_EMAIL: 'admin@example.com',
  GEMINI_API_KEY: 'mock-gemini-server-key',
  TURNSTILE_SECRET: 'mock-turnstile-secret',
  TURNSTILE_SITE_KEY: 'mock-turnstile-sitekey',
  TURNSTILE_HOSTNAMES: 'workspace.test',
  DB,
  FILE_KV,
  AI: null,
};

const base = 'https://workspace.test';
const waitTasks = [];
const ctx = { waitUntil(p) { waitTasks.push(p); } };
const call = (path, options = {}, cookie = '') => worker.fetch(
  new Request(base + path, {
    ...options,
    headers: { 'content-type': 'application/json', ...(options.headers || {}), ...(cookie ? { cookie } : {}) },
  }),
  env,
  ctx
);

// Intercept external calls (Turnstile, Brevo, Gemini).
const sentEmails = [];
let seenGeminiUrl = '';
let seenGeminiHeaderKey = '';
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (u.includes('challenges.cloudflare.com/turnstile/v0/siteverify')) {
    const body = String(init.body || '');
    const token = new URLSearchParams(body).get('response');
    if (token === 'valid-token') {
      const actionMatch = env._expectedAction || 'signup';
      return new Response(JSON.stringify({ success: true, hostname: 'workspace.test', action: actionMatch }), { status: 200 });
    }
    return new Response(JSON.stringify({ success: false }), { status: 200 });
  }
  if (u.includes('api.brevo.com/v3/smtp/email')) {
    sentEmails.push(JSON.parse(init.body));
    return new Response(JSON.stringify({ messageId: 'mock-msg-id' }), { status: 201 });
  }
  if (u.includes('generativelanguage.googleapis.com')) {
    seenGeminiUrl = u;
    const hdrs = new Headers(init.headers);
    seenGeminiHeaderKey = hdrs.get('x-goog-api-key') || '';
    if (u.includes('streamGenerateContent')) {
      if (env._failGuestStream) {
        return new Response(JSON.stringify({ error: { message: 'Temporary failure' } }), { status: 503 });
      }
      const sse = [
        `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Hello ' }] } }] })}\n\n`,
        `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: 'from guest stream!' }] } }] })}\n\n`,
      ].join('');
      return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } });
    }
    return new Response(JSON.stringify({ models: [{ name: 'models/gemini-3.5-flash-lite', displayName: 'Gemini 3.5 Flash-Lite', supportedGenerationMethods: ['generateContent'] }] }), { status: 200 });
  }
  return originalFetch(url, init);
};

// 1. AES-256-GCM encryption round-trip & AAD binding.
const enc = await encryptApiKey(env, 'sk-super-secret-1234', 'u1:openai:k1');
assert.equal(enc.last4, '1234');
assert.equal(await decryptApiKey(env, enc.encryptedKey, enc.iv, 'u1:openai:k1'), 'sk-super-secret-1234');
await assert.rejects(() => decryptApiKey(env, enc.encryptedKey, enc.iv, 'u2:openai:k1'));

// 2. Turnstile blocks signup without valid token.
env._expectedAction = 'signup';
const blockedSignup = await call('/api/auth/register', {
  method: 'POST',
  body: JSON.stringify({ name: 'Alice', email: 'alice@example.com', password: 'password123', turnstileToken: 'bad' }),
});
assert.equal(blockedSignup.status, 403);

// 3. Register User A (first user becomes owner) and User B.
const regA = await call('/api/auth/register', {
  method: 'POST',
  body: JSON.stringify({ name: 'Alice', email: 'alice@example.com', password: 'password123', turnstileToken: 'valid-token' }),
});
assert.equal(regA.status, 201);
const cookieA = regA.headers.get('set-cookie').split(';')[0];

const dupA = await call('/api/auth/register', {
  method: 'POST',
  body: JSON.stringify({ name: 'Alice2', email: 'ALICE@EXAMPLE.COM', password: 'password123', turnstileToken: 'valid-token' }),
});
assert.equal(dupA.status, 409, 'Duplicate emails (case-insensitive) must be rejected.');

const regB = await call('/api/auth/register', {
  method: 'POST',
  body: JSON.stringify({ name: 'Bob', email: 'bob@example.com', password: 'password456', turnstileToken: 'valid-token' }),
});
assert.equal(regB.status, 201);
const cookieB = regB.headers.get('set-cookie').split(';')[0];
await Promise.all(waitTasks);

// Admin notification email AND user login/welcome email should have fired silently via Brevo in IST.
assert.ok(sentEmails.some(e => e.to[0].email === 'admin@example.com' && e.subject.includes('alice@example.com')));
assert.ok(sentEmails.some(e => e.to[0].email === 'admin@example.com' && e.subject.includes('bob@example.com')));
assert.ok(sentEmails.some(e => e.to[0].email === 'alice@example.com' && /Welcome to AITHERIX/i.test(e.subject) && e.textContent.includes('IST')));
assert.ok(sentEmails.some(e => e.to[0].email === 'bob@example.com' && /Welcome to AITHERIX/i.test(e.subject) && e.htmlContent.includes('AITHERIX')));

// 4. Cross-user isolation: User B cannot access User A's project or vault key.
const projA = (await (await call('/api/projects', { method: 'POST', body: JSON.stringify({ name: 'Alice Secret' }) }, cookieA)).json()).project;
const listB = (await (await call('/api/projects', {}, cookieB)).json()).projects;
assert.equal(listB.length, 0, 'User B must not see User A projects.');
const patchB = await call(`/api/projects/${projA.id}`, { method: 'PATCH', body: JSON.stringify({ name: 'Hacked' }) }, cookieB);
assert.equal(patchB.status, 404, 'User B must not modify User A project.');

// 5. Encrypted API Key Vault: save multiple keys, mask key on GET, reject SSRF URL.
const badUrl = await call('/api/vault', {
  method: 'POST',
  body: JSON.stringify({ provider: 'custom', apiKey: 'sk-test', baseUrl: 'http://127.0.0.1:8080/v1', defaultModel: 'evil' }),
}, cookieA);
assert.equal(badUrl.status, 400);

const saveKey = await call('/api/vault', {
  method: 'POST',
  body: JSON.stringify({ provider: 'openai', label: 'My Paid OpenAI', apiKey: 'sk-proj-verysecret9988', defaultModel: 'gpt-4o', isPaid: true }),
}, cookieA);
assert.equal(saveKey.status, 201);
const vaultListA = await (await call('/api/vault', {}, cookieA)).json();
assert.equal(vaultListA.keys.length, 1);
assert.equal(vaultListA.keys[0].last4, '9988');
assert.equal(JSON.stringify(vaultListA).includes('verysecret'), false, 'Decrypted API key must never be returned.');
const vaultListB = await (await call('/api/vault', {}, cookieB)).json();
assert.equal(vaultListB.keys.length, 0, 'User B must not see User A vault keys.');

// 6. Custom models CRUD.
const addModel = await call('/api/custom-models', {
  method: 'POST',
  body: JSON.stringify({ provider: 'openai', modelId: 'gpt-4o', displayName: 'GPT-4o', tier: 'paid', vision: true }),
}, cookieA);
assert.equal(addModel.status, 201);
const cmId = (await addModel.json()).model.id;
assert.equal((await call(`/api/custom-models/${cmId}`, { method: 'PATCH', body: JSON.stringify({ displayName: 'GPT-4o Pro' }) }, cookieA)).status, 200);
assert.equal((await call(`/api/custom-models/${cmId}`, { method: 'DELETE' }, cookieB)).status, 403, 'User B cannot delete User A model.');
assert.equal((await call(`/api/custom-models/${cmId}`, { method: 'DELETE' }, cookieA)).status, 200);

// 7. Gemini API key must be sent in x-goog-api-key header, NEVER in URL query string.
await call('/api/models?provider=gemini', {}, cookieA);
assert.equal(seenGeminiUrl.includes('key='), false, 'Gemini API key must never appear in request URL.');
assert.equal(seenGeminiHeaderKey, 'mock-gemini-server-key');

// 8. Prompts & Global Search.
const pr = await call('/api/prompts', { method: 'POST', body: JSON.stringify({ title: 'Audit', category: 'Coding', content: 'Find bugs in this code.' }) }, cookieA);
assert.equal(pr.status, 201);
const convA = (await (await call(`/api/projects/${projA.id}/conversations`, { method: 'POST', body: '{}' }, cookieA)).json()).conversation;
await DB.prepare("INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES ('m1', ?, 'user', 'uniqueNeedlePhrase987', ?)").bind(convA.id, new Date().toISOString()).run();
const searchA = await (await call('/api/search?q=uniqueNeedlePhrase987', {}, cookieA)).json();
assert.equal(searchA.messages.length, 1);
const searchB = await (await call('/api/search?q=uniqueNeedlePhrase987', {}, cookieB)).json();
assert.equal(searchB.messages.length, 0, 'Global search must be isolated per user.');

// 9. Admin overview restricted to owner/admin.
assert.equal((await call('/api/admin/overview', {}, cookieB)).status, 403);
assert.equal((await call('/api/admin/overview', {}, cookieA)).status, 200);

// 10. Password change revokes other sessions.
env._expectedAction = 'login';
const loginA2 = await call('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: 'alice@example.com', password: 'password123', turnstileToken: 'valid-token' }),
});
assert.equal(loginA2.status, 200);
const cookieA2 = loginA2.headers.get('set-cookie').split(';')[0];
assert.equal((await call('/api/auth/password/change', {
  method: 'POST',
  body: JSON.stringify({ currentPassword: 'password123', newPassword: 'newpassword999' }),
}, cookieA)).status, 200);
assert.equal((await call('/api/projects', {}, cookieA2)).status, 401, 'Other session must be revoked after password change.');
assert.equal((await call('/api/projects', {}, cookieA)).status, 200, 'Current session stays active.');

// 11. Users with their own API key have NO chat limit even after exhausting the daily shared quota.
env.DAILY_SERVER_CHAT_LIMIT = '1';
const projB = (await (await call('/api/projects', { method: 'POST', body: JSON.stringify({ name: 'Bob Project' }) }, cookieB)).json()).project;
const bobUser = await DB.prepare("SELECT id FROM users WHERE email=?").bind('bob@example.com').first();
await DB.prepare("INSERT INTO usage_events (id, user_id, provider, model, feature, key_source, status, latency_ms, created_at) VALUES (?, ?, 'gemini', 'gemini-3.5-flash-lite', 'chat', 'server', 'ok', 10, ?)").bind('u-limit-1', bobUser.id, new Date().toISOString()).run();
const blockedShared = await call('/api/chat', {
  method: 'POST',
  body: JSON.stringify({ projectId: projB.id, text: 'Hello', provider: 'gemini', model: 'gemini-3.5-flash-lite', autoFallback: false }),
}, cookieB);
assert.equal(blockedShared.status, 401, 'Shared server key should stop at daily limit.');
await call('/api/vault', {
  method: 'POST',
  body: JSON.stringify({ provider: 'gemini', label: 'Bob Key', apiKey: 'AIzaBobOwnKey1234', defaultModel: 'gemini-3.5-flash-lite' }),
}, cookieB);
const usageB = await (await call('/api/usage', {}, cookieB)).json();
assert.equal(usageB.hasOwnKeys, true);
assert.equal(usageB.unlimitedWithOwnKeys, true);

// 12. check-email endpoint for email-first login/signup.
const ceExists = await (await call('/api/auth/check-email', { method: 'POST', body: JSON.stringify({ email: 'alice@example.com' }) })).json();
assert.equal(ceExists.exists, true);
const ceMissing = await (await call('/api/auth/check-email', { method: 'POST', body: JSON.stringify({ email: 'nobody@example.com' }) })).json();
assert.equal(ceMissing.exists, false);
assert.equal((await call('/api/auth/check-email', { method: 'POST', body: JSON.stringify({ email: 'bad' }) })).status, 400);

// 13. Profile update rejects SVG data URLs, requires current password to change email, and resets email_verified.
const badAvatar = await call('/api/user/profile', {
  method: 'PATCH',
  body: JSON.stringify({ name: 'Bob', email: 'bob@example.com', avatarUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' }),
}, cookieB);
assert.equal(badAvatar.status, 400, 'SVG avatar data URLs must be rejected.');
await DB.prepare('UPDATE users SET email_verified = 1 WHERE email = ?').bind('bob@example.com').run();
const unauthEmailChange = await call('/api/user/profile', {
  method: 'PATCH',
  body: JSON.stringify({ name: 'Bobby', email: 'bobby-new@example.com', avatarUrl: '' }),
}, cookieB);
assert.equal(unauthEmailChange.status, 401, 'Changing email without currentPassword must be rejected.');
const changedProfile = await call('/api/user/profile', {
  method: 'PATCH',
  body: JSON.stringify({ name: 'Bobby', email: 'bobby-new@example.com', avatarUrl: '', currentPassword: 'password456' }),
}, cookieB);
assert.equal(changedProfile.status, 200);
const changedUser = (await changedProfile.json()).user;
assert.equal(changedUser.name, 'Bobby');
assert.equal(changedUser.email, 'bobby-new@example.com');
assert.equal(changedUser.emailVerified, false, 'Changing email must clear email_verified.');

// 13b. Cross-user vaultKeyId on custom-models must be rejected.
const bobVault = await (await call('/api/vault', {}, cookieB)).json();
const crossVaultModel = await call('/api/custom-models', {
  method: 'POST',
  body: JSON.stringify({ provider: 'gemini', modelId: 'stolen-model', vaultKeyId: bobVault.keys[0].id }),
}, cookieA);
assert.equal(crossVaultModel.status, 404, 'Users must not reference another user vault key.');

// 14. Guest chat streaming: failed upstream does not burn a free message, then allows exactly 3 messages.
env._failGuestStream = true;
const failedGuest = await call('/api/guest/chat/stream', {
  method: 'POST',
  body: JSON.stringify({ text: 'Hi', provider: 'gemini', model: 'gemini-3.5-flash-lite', autoFallback: false }),
});
assert.equal(failedGuest.status, 502);
assert.equal(failedGuest.headers.get('set-cookie'), null, 'Failed guest chat must not increment guest cookie.');
env._failGuestStream = false;

let guestCookie = '';
for (let i = 1; i <= 3; i++) {
  const res = await call('/api/guest/chat/stream', {
    method: 'POST',
    body: JSON.stringify({ text: `Guest msg ${i}`, provider: 'gemini', model: 'gemini-3.5-flash-lite', autoFallback: false }),
  }, guestCookie);
  assert.equal(res.status, 200, `Guest message ${i} should succeed.`);
  const text = await res.text();
  assert.match(text, /Hello /);
  assert.match(text, /from guest stream!/);
  assert.match(text, /event: done/);
  const sc = res.headers.get('set-cookie');
  assert.ok(sc, 'Successful guest reply must set guest cookie.');
  guestCookie = sc.split(';')[0];
}
const fourthGuest = await call('/api/guest/chat/stream', {
  method: 'POST',
  body: JSON.stringify({ text: 'Guest msg 4', provider: 'gemini', model: 'gemini-3.5-flash-lite', autoFallback: false }),
}, guestCookie);
assert.equal(fourthGuest.status, 401, '4th guest message must require login.');
assert.equal((await fourthGuest.json()).requireAuth, true);

globalThis.fetch = originalFetch;
DB.sqlite.close();
console.log('Multi-user tests passed: Turnstile, Brevo emails, isolation, AES-GCM vault, model CRUD, Gemini header key, search, admin guard, session revocation, email check, profile security, and guest 3-message stream.');
