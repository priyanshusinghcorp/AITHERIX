const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
};
const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...SECURITY_HEADERS };
const VALID_EFFORTS = new Set(['minimal', 'low', 'medium', 'high', 'xhigh', 'max']);
const VALID_PROVIDERS = new Set(['gemini', 'groq', 'openrouter', 'cloudflare', 'custom']);
const BUILTIN_PROVIDERS = ['groq', 'gemini', 'openrouter', 'cloudflare'];

const DEFAULT_MODELS = {
  gemini: [
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', efforts: ['low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat' },
    { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash-Lite', efforts: ['low', 'medium', 'high'], defaultEffort: 'low', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat' },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', efforts: ['low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat' },
    { id: 'gemini-2.5-flash-image', name: 'Gemini 2.5 Flash Image', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: true, reasoning: false, code: false }, kind: 'image' },
    { id: 'gemini-3.5-flash', name: 'Gemini 3.5 Flash', efforts: ['minimal', 'low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat' },
  ],
  groq: [
    { id: 'openai/gpt-oss-120b', name: 'GPT-OSS 120B', efforts: ['low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: false, imageGen: false, reasoning: true, code: true }, kind: 'chat', maxTokens: 4096 },
    { id: 'openai/gpt-oss-20b', name: 'GPT-OSS 20B', efforts: ['low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: false, imageGen: false, reasoning: true, code: true }, kind: 'chat', maxTokens: 3072 },
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: true }, kind: 'chat', maxTokens: 4096 },
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: true }, kind: 'chat', maxTokens: 2048 },
    { id: 'meta-llama/llama-4-scout-17b-16e-instruct', name: 'Llama 4 Scout Vision', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: false, reasoning: false, code: true }, kind: 'chat', maxTokens: 4096 },
    { id: 'qwen/qwen3.8-27b', name: 'Qwen 3.8 27B Vision', efforts: ['low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', maxTokens: 4096 },
  ],
  openrouter: [
    { id: 'openrouter/free', name: 'OpenRouter Free Router', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: true }, kind: 'chat' },
    { id: 'meta-llama/llama-4-scout:free', name: 'Llama 4 Scout (Free Vision)', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: false, reasoning: false, code: true }, kind: 'chat' },
    { id: 'google/gemma-3-27b-it:free', name: 'Gemma 3 27B (Free Vision)', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: false, reasoning: false, code: true }, kind: 'chat' },
    { id: 'qwen/qwen2.5-vl-32b-instruct:free', name: 'Qwen 2.5 VL 32B (Free Vision)', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: false, reasoning: false, code: true }, kind: 'chat' },
  ],
  cloudflare: [
    { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', name: 'Llama 3.3 70B Fast', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: true }, kind: 'chat' },
    { id: '@cf/mistralai/mistral-small-3.1-24b-instruct', name: 'Mistral Small 3.1 24B Vision', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: false, reasoning: false, code: true }, kind: 'chat' },
    { id: '@cf/meta/llama-3.2-11b-vision-instruct', name: 'Llama 3.2 11B Vision', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: false, reasoning: false, code: false }, kind: 'chat' },
    { id: '@cf/qwen/qwen2.5-coder-32b-instruct', name: 'Qwen 2.5 Coder 32B', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: true }, kind: 'chat' },
    { id: '@cf/meta/llama-3.1-8b-instruct-fast', name: 'Llama 3.1 8B Fast', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: false }, kind: 'chat' },
    { id: '@cf/black-forest-labs/flux-1-schnell', name: 'FLUX.1 Schnell (Image)', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: true, reasoning: false, code: false }, kind: 'image' },
    { id: '@cf/stabilityai/stable-diffusion-xl-base-1.0', name: 'SDXL Base 1.0 (Image)', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: true, reasoning: false, code: false }, kind: 'image' },
  ],
  custom: [],
};

const PROVIDER_LABELS = {
  gemini: 'Google Gemini',
  groq: 'Groq',
  openrouter: 'OpenRouter',
  cloudflare: 'Cloudflare Workers AI',
  custom: 'Custom API',
};

const MAX_FILE_VERSIONS = 20;
const MAX_PROJECT_CHECKPOINTS = 20;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_FAILURES = 10;
const KV_MAX_FILE_BYTES = 24 * 1024 * 1024;
const dbHasFallbackColumn = new WeakMap();

class ProviderError extends Error {
  constructor(message, status = 500, code = 'provider_error') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// ---------- Helpers & Auth ----------
const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...headers } });
const textResponse = (body, status = 200, headers = {}) => new Response(body, { status, headers });
const readJson = async (request) => { try { return await request.json(); } catch { return {}; } };
const encode64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
const decode64 = (value) => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

function decodeBase64ToBytes(b64) {
  const clean = String(b64 || '').replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function getClientKey(request) {
  const address = request.headers.get('CF-Connecting-IP') || 'local';
  const bytes = new TextEncoder().encode(address);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return encode64(digest);
}
async function getLoginRateLimit(request, env) {
  if (!env.DB) throw new Error('The D1 database is not available for login protection.');
  const key = await getClientKey(request);
  const row = await env.DB.prepare('SELECT failures, window_started_at, blocked_until FROM login_rate_limits WHERE key_hash = ?').bind(key).first();
  await env.DB.prepare('DELETE FROM login_rate_limits WHERE updated_at < ?').bind(Date.now() - 24 * 60 * 60 * 1000).run();
  const currentTime = Date.now();
  if (!row) return { key, blocked: false, failures: 0 };
  if (Number(row.blocked_until || 0) > currentTime) return { key, blocked: true, failures: Number(row.failures || 0) };
  if (currentTime - Number(row.window_started_at || 0) >= LOGIN_WINDOW_MS) {
    await env.DB.prepare('DELETE FROM login_rate_limits WHERE key_hash = ?').bind(key).run();
    return { key, blocked: false, failures: 0 };
  }
  return { key, blocked: Number(row.failures || 0) >= LOGIN_MAX_FAILURES, failures: Number(row.failures || 0) };
}
async function recordLoginFailure(key, env) {
  const currentTime = Date.now();
  await env.DB.prepare(`
    INSERT INTO login_rate_limits (key_hash, failures, window_started_at, blocked_until, updated_at)
    VALUES (?, 1, ?, 0, ?)
    ON CONFLICT(key_hash) DO UPDATE SET
      failures = CASE WHEN ? - window_started_at >= ? THEN 1 ELSE failures + 1 END,
      window_started_at = CASE WHEN ? - window_started_at >= ? THEN ? ELSE window_started_at END,
      blocked_until = CASE
        WHEN ? - window_started_at >= ? THEN 0
        WHEN failures + 1 >= ? THEN ?
        ELSE blocked_until
      END,
      updated_at = ?
  `).bind(
    key, currentTime, currentTime,
    currentTime, LOGIN_WINDOW_MS,
    currentTime, LOGIN_WINDOW_MS, currentTime,
    currentTime, LOGIN_WINDOW_MS, LOGIN_MAX_FAILURES, currentTime + LOGIN_WINDOW_MS,
    currentTime
  ).run();
  const row = await env.DB.prepare('SELECT failures, blocked_until FROM login_rate_limits WHERE key_hash = ?').bind(key).first();
  return Number(row?.failures || 0);
}
async function clearLoginFailures(key, env) {
  await env.DB.prepare('DELETE FROM login_rate_limits WHERE key_hash = ?').bind(key).run();
}
function isSameOrigin(request) {
  const origin = request.headers.get('Origin');
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite && !['same-origin', 'none'].includes(fetchSite)) return false;
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}
async function sign(value, secret) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return encode64(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)));
}
async function verify(value, signature, secret) {
  const expected = await sign(value, secret);
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}
function getCookie(request, name) {
  const cookie = request.headers.get('Cookie') || '';
  const part = cookie.split(';').map(v => v.trim()).find(v => v.startsWith(`${name}=`));
  return part ? part.slice(name.length + 1) : '';
}
async function authenticated(request, env) {
  if (!env.APP_PASSWORD) return true;
  if (!env.SESSION_SECRET) return false;
  const token = getCookie(request, 'maw_session');
  if (!token) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature || !(await verify(payload, signature, env.SESSION_SECRET))) return false;
  try { return JSON.parse(new TextDecoder().decode(decode64(payload))).exp > Date.now(); } catch { return false; }
}
async function login(request, env) {
  const body = await readJson(request);
  if (!env.APP_PASSWORD) return json({ ok: true, authRequired: false, message: 'Password protection is not configured.' });
  if (!env.SESSION_SECRET) return json({ error: 'SESSION_SECRET is missing. Configure it before enabling password login.' }, 500);
  let rateLimit;
  try {
    rateLimit = await getLoginRateLimit(request, env);
  } catch {
    return json({ error: 'Login protection is unavailable because the rate-limit database is not ready. Apply the latest D1 migrations and try again.' }, 503);
  }
  if (rateLimit.blocked) return json({ error: 'Too many failed login attempts. Please wait 10 minutes before trying again.' }, 429);
  const supplied = new TextEncoder().encode(String(body.password || ''));
  const expected = new TextEncoder().encode(env.APP_PASSWORD);
  let diff = supplied.length ^ expected.length;
  const max = Math.max(supplied.length, expected.length);
  for (let i = 0; i < max; i++) diff |= (supplied[i] || 0) ^ (expected[i] || 0);
  if (diff !== 0) {
    const failures = await recordLoginFailure(rateLimit.key, env);
    return failures >= LOGIN_MAX_FAILURES
      ? json({ error: 'Too many failed login attempts. Please wait 10 minutes before trying again.' }, 429)
      : json({ error: 'Incorrect password.' }, 401);
  }
  await clearLoginFailures(rateLimit.key, env);
  const payload = encode64(new TextEncoder().encode(JSON.stringify({ exp: Date.now() + 1000 * 60 * 60 * 24 * 14 })));
  const signature = await sign(payload, env.SESSION_SECRET);
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return json({ ok: true, authRequired: true }, 200, { 'set-cookie': `maw_session=${payload}.${signature}; HttpOnly; Path=/; SameSite=Lax; Max-Age=1209600${secure}` });
}

function requireDb(env) {
  if (!env.DB || !env.FILE_KV) throw new Error('D1 or Workers KV file storage is not configured. Follow SETUP.md and bind FILE_KV in wrangler.jsonc.');
}
function safeName(name) {
  return String(name || 'file').replace(/[\\/"';\r\n\0-\x1f]/g, '_').replace(/\.\./g, '_').trim().slice(0, 140) || 'file';
}
function contentDisposition(name) {
  const safe = safeName(name);
  return `attachment; filename="${safe}"; filename*=UTF-8''${encodeURIComponent(safe)}`;
}
function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(k)) headers.set(k, v);
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
function isTextLike(name, contentType) {
  return /^(text\/|application\/(json|xml|javascript|x-sh|sql))/.test(contentType || '') || /\.(txt|md|markdown|json|csv|tsv|html?|css|js|jsx|ts|tsx|mjs|cjs|py|java|c|cpp|h|hpp|cs|go|rs|php|rb|sh|sql|yaml|yml|toml|ini|xml|svg|env|gitignore|log)$/i.test(name || '');
}
function isRasterImageAttachment(file) {
  if (!file?.dataUrl) return false;
  const type = String(file.type || '').toLowerCase();
  if (type === 'image/svg+xml') return false;
  return /^image\/(png|jpeg|jpg|webp|gif)$/i.test(type) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(file.dataUrl);
}
function normalizeImageDataUrl(file) {
  const raw = String(file?.dataUrl || '');
  const match = raw.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  let mime = match[1].toLowerCase();
  if (mime === 'image/jpg') mime = 'image/jpeg';
  return { mime, data: match[2], dataUrl: `data:${mime};base64,${match[2]}` };
}

async function hasFallbackColumn(env) {
  if (!env.DB) return false;
  if (dbHasFallbackColumn.has(env.DB)) return dbHasFallbackColumn.get(env.DB);
  let found = false;
  try {
    const info = await env.DB.prepare('PRAGMA table_info(messages)').bind().all();
    found = (info.results || []).some(col => col.name === 'fallback_json');
  } catch {
    found = false;
  }
  dbHasFallbackColumn.set(env.DB, found);
  return found;
}

// ---------- KV Storage ----------
function toFileBytes(value) {
  if (typeof value === 'string') return new TextEncoder().encode(value);
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  return new Uint8Array();
}
async function putStoredFile(env, key, value, contentType = 'application/octet-stream') {
  if (!env.FILE_KV) throw new Error('Workers KV file storage is not configured. Create the FILE_KV namespace and add it to wrangler.jsonc.');
  const bytes = value instanceof ReadableStream
    ? new Uint8Array(await new Response(value).arrayBuffer())
    : toFileBytes(value);
  if (bytes.byteLength > KV_MAX_FILE_BYTES) throw new Error('This file exceeds the safe Workers KV file size limit.');
  const copy = bytes.slice();
  await env.FILE_KV.put(key, copy.buffer, { metadata: { contentType } });
}
async function getStoredFile(env, key) {
  if (!env.FILE_KV) throw new Error('Workers KV file storage is not configured. Create the FILE_KV namespace and add it to wrangler.jsonc.');
  const result = await env.FILE_KV.getWithMetadata(key, 'arrayBuffer');
  if (!result || result.value == null) return null;
  const bytes = new Uint8Array(result.value);
  return {
    body: bytes,
    async text() { return new TextDecoder().decode(bytes); },
    async arrayBuffer() { return bytes.slice().buffer; }
  };
}
async function deleteStoredFile(env, key) {
  if (key && env.FILE_KV) await env.FILE_KV.delete(key);
}
function newFileKey(projectId, fileId, action = 'content') {
  return `projects/${projectId}/${fileId}/${action}-${id()}`;
}
async function pruneFileVersions(env, fileId) {
  const rows = await env.DB.prepare('SELECT id, r2_key FROM file_versions WHERE file_id = ? ORDER BY created_at DESC, rowid DESC').bind(fileId).all();
  const stale = (rows.results || []).slice(MAX_FILE_VERSIONS);
  for (const version of stale) {
    await deleteStoredFile(env, version.r2_key);
    await env.DB.prepare('DELETE FROM file_versions WHERE id = ?').bind(version.id).run();
  }
}
async function deleteCheckpointFiles(env, checkpoint) {
  let snapshot;
  try { snapshot = JSON.parse(checkpoint.state_json || '{}'); } catch { snapshot = {}; }
  const savedFiles = Array.isArray(snapshot.files) ? snapshot.files : [];
  for (const file of savedFiles) {
    if (file?.snapshotKey) await deleteStoredFile(env, file.snapshotKey);
  }
}
async function pruneProjectCheckpoints(env, projectId) {
  const rows = await env.DB.prepare('SELECT * FROM checkpoints WHERE project_id = ? ORDER BY created_at DESC, rowid DESC').bind(projectId).all();
  for (const checkpoint of (rows.results || []).slice(MAX_PROJECT_CHECKPOINTS)) {
    await deleteCheckpointFiles(env, checkpoint);
    await env.DB.prepare('DELETE FROM checkpoints WHERE id = ?').bind(checkpoint.id).run();
  }
}
async function getProject(env, projectId) {
  return env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(projectId).first();
}

// ---------- BYOK (Bring Your Own Key) ----------
function isSafeCustomBaseUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) return false;
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) return false;
    if (host.startsWith('[') && (host === '[::1]' || /^\[(fc|fd|fe80)/i.test(host))) return false;
    return true;
  } catch {
    return false;
  }
}

function normalizeByokKeys(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  for (const p of ['gemini', 'groq', 'openrouter']) {
    const entry = raw[p];
    const key = typeof entry === 'string' ? entry.trim() : typeof entry?.key === 'string' ? entry.key.trim() : '';
    if (key && key.length <= 512) {
      out[p] = { key, prefer: Boolean(entry && typeof entry === 'object' && entry.prefer) };
    }
  }
  const custom = raw.custom;
  if (custom && typeof custom === 'object') {
    const key = typeof custom.key === 'string' ? custom.key.trim() : '';
    const baseUrl = typeof custom.baseUrl === 'string' ? custom.baseUrl.trim().replace(/\/+$/, '') : '';
    const model = typeof custom.model === 'string' ? custom.model.trim().slice(0, 140) : '';
    if (key && key.length <= 512 && isSafeCustomBaseUrl(baseUrl) && model) {
      out.custom = {
        key,
        baseUrl,
        model,
        label: String(custom.label || 'Custom API').trim().slice(0, 48) || 'Custom API',
        vision: Boolean(custom.vision),
        prefer: true,
      };
    }
  }
  return out;
}

function readByokFromHeader(request) {
  const header = request.headers.get('x-aitherix-byok');
  if (!header || header.length > 4096) return {};
  try { return normalizeByokKeys(JSON.parse(header)); } catch { return {}; }
}

function getServerKey(env, provider) {
  if (provider === 'gemini') return env.GEMINI_API_KEY || '';
  if (provider === 'groq') return env.GROQ_API_KEY || '';
  if (provider === 'openrouter') return env.OPENROUTER_API_KEY || '';
  return '';
}

function getCredentialOptions(env, provider, byokKeys = {}) {
  if (provider === 'cloudflare') {
    return env.AI ? [{ source: 'server', key: null }] : [];
  }
  if (provider === 'custom') {
    return byokKeys.custom ? [{ source: 'byok', key: byokKeys.custom.key, custom: byokKeys.custom }] : [];
  }
  const serverKey = getServerKey(env, provider);
  const userEntry = byokKeys[provider];
  const userKey = userEntry?.key || '';
  const options = [];
  if (userEntry?.prefer && userKey) {
    options.push({ source: 'byok', key: userKey });
    if (serverKey && serverKey !== userKey) options.push({ source: 'server', key: serverKey });
  } else {
    if (serverKey) options.push({ source: 'server', key: serverKey });
    if (userKey && userKey !== serverKey) options.push({ source: 'byok', key: userKey });
  }
  return options;
}

function providerLabelFor(provider, byokKeys = {}) {
  if (provider === 'custom' && byokKeys?.custom?.label) return byokKeys.custom.label;
  return PROVIDER_LABELS[provider] || provider;
}

function getProviderStatus(env, byokKeys = {}) {
  const list = [
    { id: 'groq', name: PROVIDER_LABELS.groq, type: 'api' },
    { id: 'gemini', name: PROVIDER_LABELS.gemini, type: 'api' },
    { id: 'openrouter', name: PROVIDER_LABELS.openrouter, type: 'api' },
    { id: 'cloudflare', name: PROVIDER_LABELS.cloudflare, type: 'binding' },
  ].map(p => {
    const serverConfigured = p.id === 'cloudflare' ? Boolean(env.AI) : Boolean(getServerKey(env, p.id));
    const byokConfigured = Boolean(byokKeys[p.id]?.key);
    const byokPreferred = Boolean(byokKeys[p.id]?.prefer && byokConfigured);
    return {
      ...p,
      serverConfigured,
      byokConfigured,
      byokPreferred,
      configured: serverConfigured || byokConfigured,
    };
  });
  if (byokKeys.custom) {
    list.push({
      id: 'custom',
      name: byokKeys.custom.label || 'Custom API',
      type: 'custom',
      serverConfigured: false,
      byokConfigured: true,
      byokPreferred: true,
      configured: true,
    });
  }
  return list;
}

// ---------- Model Catalog, Capabilities & Limits ----------
function inferModelCapabilities(provider, modelId, meta = {}) {
  const idLower = String(modelId || '').toLowerCase();
  const inputMods = Array.isArray(meta?.architecture?.input_modalities) ? meta.architecture.input_modalities : [];
  const outputMods = Array.isArray(meta?.architecture?.output_modalities) ? meta.architecture.output_modalities : [];

  const imageGen = outputMods.includes('image')
    || /(flux|stable-diffusion|sdxl|imagen|image-gen|-image\b|phoenix|lucid-origin|dall-e|gpt-image|recraft|ideogram)/i.test(idLower);

  let vision = inputMods.includes('image');
  if (!vision) {
    if (provider === 'gemini') {
      vision = !/^gemma-/i.test(idLower) && !/(embedding|tts|aqa|veo)/i.test(idLower);
    } else if (provider === 'groq') {
      vision = /(llama-4|llama-3\.2.*vision|qwen3\.8|qwen.*vl|llava|pixtral|vision)/i.test(idLower);
    } else if (provider === 'cloudflare') {
      vision = /(vision|mistral-small-3\.1|moondream|gemma-3|llava)/i.test(idLower) && !imageGen;
    } else if (provider === 'openrouter') {
      vision = /(vision|-vl\b|llama-4|gemini|gpt-4o|gpt-4\.1|gpt-5|claude-3|claude-4|gemma-3|pixtral|qwen2\.5-vl|qwen3.*vl)/i.test(idLower) && !imageGen;
    } else if (provider === 'custom') {
      vision = Boolean(meta?.vision) || /(vision|-vl\b|gpt-4o|gpt-4\.1|claude-3|claude-4|gemini|llama-4)/i.test(idLower);
    }
  }

  const reasoning = /(gpt-oss|qwen3\.8|qwen3|muse-spark-open|deepseek-r1|\bo1\b|\bo3\b|\bo4\b|thinking|reasoning)/i.test(idLower)
    || (provider === 'gemini' && /gemini-(3|4|2\.5)/i.test(idLower) && !imageGen);

  const code = !imageGen && /(coder|code|codestral|gpt-oss|claude|gemini|llama-3\.3|llama-4|qwen|deepseek|mistral-small)/i.test(idLower);

  return { vision, imageGen, reasoning, code };
}

function getMaxTokens(provider, model, hasImages = false) {
  const idLower = String(model || '').toLowerCase();
  let limit = 4096;
  if (provider === 'groq') {
    if (/(8b|gemma2-9b|gemma-7b|mini|tiny|instant)/i.test(idLower)) limit = 2048;
    else if (/gpt-oss-20b/i.test(idLower)) limit = 3072;
    else if (/(gpt-oss-120b|llama-3\.3-70b|qwen|llama-4|muse-spark)/i.test(idLower)) limit = 4096;
    else limit = 2048;
    if (hasImages) limit = Math.min(limit, 2048);
  } else if (provider === 'openrouter') {
    limit = hasImages ? 2048 : 4096;
  } else if (provider === 'gemini') {
    limit = 8192;
  } else if (provider === 'cloudflare') {
    limit = hasImages ? 1536 : 2048;
  } else if (provider === 'custom') {
    limit = 4096;
  }
  return limit;
}

function normalizeModelEntry(provider, raw) {
  const modelId = raw.id;
  const capabilities = raw.capabilities || inferModelCapabilities(provider, modelId, raw);
  const kind = raw.kind || (capabilities.imageGen ? 'image' : 'chat');
  return {
    id: modelId,
    name: raw.name || modelId,
    efforts: Array.isArray(raw.efforts) ? raw.efforts : [],
    defaultEffort: raw.defaultEffort || 'auto',
    capabilities,
    kind,
    maxTokens: raw.maxTokens || getMaxTokens(provider, modelId, false),
  };
}

async function getModels(provider, env, byokKeys = {}) {
  if (provider === 'custom') {
    const custom = byokKeys.custom;
    if (!custom) return [];
    return [normalizeModelEntry('custom', {
      id: custom.model,
      name: custom.label ? `${custom.label} (${custom.model})` : custom.model,
      efforts: [],
      defaultEffort: 'auto',
      vision: custom.vision,
      capabilities: inferModelCapabilities('custom', custom.model, { vision: custom.vision }),
    })];
  }

  const creds = getCredentialOptions(env, provider, byokKeys);
  const activeKey = creds[0]?.key || '';

  if (provider === 'gemini' && activeKey) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(activeKey)}`);
      if (response.ok) {
        const data = await response.json();
        const live = (data.models || []).filter(m => {
          const modelId = String(m.name || '').replace(/^models\//, '');
          const methods = m.supportedGenerationMethods || [];
          if (!methods.includes('generateContent')) return false;
          if (/(embedding|veo|aqa|-tts\b|audio|robotics|computer-use|learnlm|text-bison)/i.test(modelId)) return false;
          if (/imagen/i.test(modelId)) return false;
          return true;
        }).map(m => {
          const modelId = String(m.name || '').replace(/^models\//, '');
          const isImageGen = /image/i.test(modelId);
          const isThinking = !isImageGen && /gemini-(3|4|2\.5)/i.test(modelId);
          let efforts = [];
          if (!isImageGen) {
            if (/gemini-(3|4)/i.test(modelId)) efforts = ['minimal', 'low', 'medium', 'high'];
            else if (/gemini-2\.5/i.test(modelId)) efforts = ['low', 'medium', 'high'];
            if (/neon|hydrogen/i.test(modelId)) efforts.push('xhigh');
          }
          return normalizeModelEntry('gemini', {
            id: modelId,
            name: m.displayName || modelId,
            efforts,
            defaultEffort: isThinking ? 'medium' : 'auto',
            kind: isImageGen ? 'image' : 'chat',
          });
        }).sort((a, b) => {
          const rank = m => {
            if (m.id === 'gemini-2.5-flash') return 0;
            if (m.id === 'gemini-2.5-flash-lite') return 1;
            if (m.id === 'gemini-2.5-pro') return 2;
            if (/^gemini-3/i.test(m.id) && m.kind === 'chat') return 3;
            if (m.kind === 'image') return 5;
            if (/^gemini-/i.test(m.id)) return 4;
            return 6;
          };
          return rank(a) - rank(b);
        });
        if (live.length) return live;
      }
    } catch { /* fall back to curated list */ }
  }

  if (provider === 'groq' && activeKey) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/models', { headers: { Authorization: `Bearer ${activeKey}` } });
      if (response.ok) {
        const data = await response.json();
        const live = (data.data || [])
          .filter(m => m.id && !/(whisper|tts|orpheus|guard|safeguard|embed|rerank|playai|compound-beta-mini)/i.test(m.id))
          .map(m => {
            const reasoning = /gpt-oss|qwen3\.8-27b|qwen3|muse-spark-open/i.test(m.id);
            const efforts = reasoning ? ['low', 'medium', 'high'] : [];
            if (/muse-spark-open/i.test(m.id)) efforts.push('xhigh');
            return normalizeModelEntry('groq', {
              id: m.id,
              name: m.id,
              efforts,
              defaultEffort: reasoning ? 'medium' : 'auto',
              maxTokens: getMaxTokens('groq', m.id, false),
            });
          })
          .sort((a, b) => {
            const rank = m => {
              if (m.id === 'openai/gpt-oss-120b') return 0;
              if (m.id === 'openai/gpt-oss-20b') return 1;
              if (m.capabilities.vision) return 2;
              if (/llama-3\.3-70b/i.test(m.id)) return 3;
              if (/^openai\//i.test(m.id)) return 4;
              return 5;
            };
            return rank(a) - rank(b);
          });
        if (live.length) return live;
      }
    } catch { /* fall back to curated list */ }
  }

  if (provider === 'openrouter' && activeKey) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/models', { headers: { Authorization: `Bearer ${activeKey}` } });
      if (response.ok) {
        const data = await response.json();
        const live = (data.data || []).filter(m =>
          m.id === 'openrouter/free'
          || (m.pricing?.prompt !== undefined && m.pricing?.completion !== undefined
            && Number(m.pricing.prompt) === 0 && Number(m.pricing.completion) === 0)
        ).map(m => normalizeModelEntry('openrouter', {
          id: m.id,
          name: m.name || m.id,
          efforts: m.reasoning?.supported_efforts || [],
          defaultEffort: m.reasoning?.default_effort || 'auto',
          architecture: m.architecture,
        })).sort((a, b) => {
          const rank = m => {
            if (m.id === 'openrouter/free') return 0;
            if (m.capabilities.vision && m.kind === 'chat') return 1;
            if (m.kind === 'image') return 3;
            return 2;
          };
          return rank(a) - rank(b);
        });
        if (live.length) return live;
      }
    } catch { /* fall back to curated list */ }
  }

  return (DEFAULT_MODELS[provider] || []).map(m => normalizeModelEntry(provider, m));
}

function getBestVisionModel(provider, byokKeys = {}) {
  if (provider === 'gemini') return 'gemini-2.5-flash';
  if (provider === 'groq') return 'meta-llama/llama-4-scout-17b-16e-instruct';
  if (provider === 'openrouter') return 'google/gemma-3-27b-it:free';
  if (provider === 'cloudflare') return '@cf/mistralai/mistral-small-3.1-24b-instruct';
  if (provider === 'custom' && byokKeys?.custom?.vision) return byokKeys.custom.model;
  return null;
}

function getDefaultChatModel(provider, byokKeys = {}) {
  if (provider === 'custom') return byokKeys?.custom?.model || '';
  const list = DEFAULT_MODELS[provider] || [];
  return (list.find(m => m.kind !== 'image') || list[0])?.id || '';
}

function modelSupportsVision(provider, modelId, byokKeys = {}) {
  if (!modelId) return false;
  if (provider === 'custom') return Boolean(byokKeys?.custom?.vision) || inferModelCapabilities('custom', modelId).vision;
  return inferModelCapabilities(provider, modelId).vision;
}

// ---------- Image Generation Intent ----------
function detectImageGenerationIntent(text) {
  const raw = String(text || '').trim();
  if (!raw || raw.length > 500) return false;
  const lower = raw.toLowerCase();

  // Exclude coding, tutorials, HTML/UI, and image-analysis requests
  if (/\b(code|python|javascript|html|css|react|sql|api|script|function|prompt for|how to|how do i|explain|tutorial|guide|uploader|viewer|gallery|button|component|carousel|fix|bug|error|describe|analyze|read|what is in|ocr|transcribe|resize|compress|crop|convert)\b/i.test(lower)) {
    return false;
  }

  const patterns = [
    /^(please\s+)?(can you\s+|could you\s+)?(make|create|generate|draw|paint|sketch|render|illustrate|design|produce)\s+(me\s+)?(a|an|the|some)?\s*([\w\s,'"-]{1,120})\b(image|picture|photo|photograph|illustration|artwork|art|drawing|painting|portrait|wallpaper|logo|icon|poster|banner|sketch)\b/i,
    /^(please\s+)?(can you\s+|could you\s+)?(make|create|generate|draw|paint|sketch|render|illustrate|design)\s+(me\s+)?(an?\s+)?(image|picture|photo|photograph|illustration|artwork|drawing|painting|portrait|wallpaper|logo|icon|poster|banner|sketch)\s+(of|showing|with|depicting|for)\s+.+/i,
    /^(draw|paint|sketch|illustrate)\s+(me\s+)?(a|an|the)\s+.+/i,
    /^(image|picture|photo)\s+of\s+.+/i,
  ];
  return patterns.some(re => re.test(raw));
}

function summarizeProviderError(error) {
  const status = Number(error?.status || 0);
  const rawMsg = String(error?.message || '').replace(/\s+/g, ' ').trim();
  const shortMsg = rawMsg.length > 140 ? rawMsg.slice(0, 137) + '…' : rawMsg;

  if (status === 413 || /request too large|entity too large|payload too large/i.test(rawMsg)) {
    return `Request too large (${status || 413})${shortMsg ? ` — ${shortMsg}` : ''}`;
  }
  if (status === 429 || /rate.?limit|quota|too many requests|resource_exhausted/i.test(rawMsg)) {
    return `Rate limit / quota reached (${status || 429})`;
  }
  if (status === 401 || /invalid api key|unauthorized|api key not configured/i.test(rawMsg)) {
    return `Authentication failed (${status || 401}) — check API key`;
  }
  if (status === 402 || /insufficient|payment|credit|billing/i.test(rawMsg)) {
    return `Credits exhausted (${status || 402})`;
  }
  if (status === 403) {
    return `Access denied (${status})${shortMsg ? ` — ${shortMsg}` : ''}`;
  }
  if (status === 404 || /decommissioned|deprecated|not found|does not exist/i.test(rawMsg)) {
    return `Model unavailable (${status || 404})`;
  }
  if (/agree|license/i.test(rawMsg)) {
    return `Model license acceptance required on Cloudflare`;
  }
  if (status >= 500) {
    return `Service error (${status})${shortMsg ? ` — ${shortMsg}` : ''}`;
  }
  return shortMsg || `Provider error${status ? ` (${status})` : ''}`;
}

function shouldFallback(error) {
  const status = Number(error?.status || 0);
  if ([401, 402, 403, 404, 413, 429, 500, 502, 503, 504, 529].includes(status)) return true;
  if (status === 400 || error?.code === 'empty_response' || error?.code === 'network_error') {
    const msg = String(error?.message || '');
    if (/(decommission|deprecated|not found|does not exist|unsupported|too large|token|context|length|limit|image|vision|modality|developer instruction|not enabled|agree|license)/i.test(msg)) {
      return true;
    }
    return error?.code === 'empty_response' || error?.code === 'network_error';
  }
  return false;
}

function trimHistoryForCompactFallback(messages) {
  const recent = messages.slice(-8);
  return recent.map(m => {
    const text = String(m.content || '');
    if (text.length <= 4000) return m;
    return { ...m, content: text.slice(0, 4000) + '\n…[trimmed to fit model limit]' };
  });
}

// ---------- Message Formatting ----------
function normalizeGeminiContents(messages, attachments, { systemPrefix = '' } = {}) {
  const raw = [];
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    const role = message.role === 'assistant' ? 'model' : 'user';
    const text = (i === 0 && role === 'user' && systemPrefix)
      ? `${systemPrefix}\n\n${String(message.content || '')}`
      : String(message.content || '');
    const parts = [{ text }];
    if (i === messages.length - 1) {
      for (const file of attachments || []) {
        if (!isRasterImageAttachment(file)) continue;
        const img = normalizeImageDataUrl(file);
        if (img) parts.push({ inline_data: { mime_type: img.mime, data: img.data } });
      }
    }
    const prev = raw[raw.length - 1];
    if (prev && prev.role === role) prev.parts.push(...parts);
    else raw.push({ role, parts });
  }
  while (raw.length && raw[0].role === 'model') raw.shift();
  return raw.length ? raw : [{ role: 'user', parts: [{ text: systemPrefix || '' }] }];
}

function buildOpenAIMessages(systemPrompt, messages, attachments, includeImages = true) {
  const apiMessages = [{ role: 'system', content: systemPrompt }, ...messages.map(m => ({ role: m.role, content: String(m.content || '') }))];
  if (includeImages && attachments?.some(isRasterImageAttachment)) {
    const lastUser = [...apiMessages].reverse().find(m => m.role === 'user');
    if (lastUser) {
      const content = [{ type: 'text', text: lastUser.content }];
      for (const file of attachments) {
        if (!isRasterImageAttachment(file)) continue;
        const img = normalizeImageDataUrl(file);
        if (img) content.push({ type: 'image_url', image_url: { url: img.dataUrl } });
      }
      lastUser.content = content;
    }
  }
  return apiMessages;
}

function extractCloudflareText(result) {
  if (!result) return '';
  if (typeof result === 'string') return result;
  if (typeof result.response === 'string') return result.response;
  if (typeof result.output_text === 'string') return result.output_text;
  if (typeof result.result === 'string') return result.result;
  if (typeof result.result?.response === 'string') return result.result.response;
  if (typeof result.choices?.[0]?.message?.content === 'string') return result.choices[0].message.content;
  if (result.response && typeof result.response === 'object') return JSON.stringify(result.response, null, 2);
  return '';
}

function extractStreamDelta(provider, payload) {
  if (provider === 'gemini') {
    return (payload.candidates?.[0]?.content?.parts || [])
      .filter(part => !part.thought)
      .map(part => part.text || '')
      .join('');
  }
  const content = payload.choices?.[0]?.delta?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map(part => part.text || '').join('');
  return '';
}

function extractOpenAIErrorMessage(data, fallbackLabel, status) {
  const raw = data?.error?.metadata?.raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.error?.message) return parsed.error.message;
    } catch { /* use raw string */ }
    return raw.trim();
  }
  return data?.error?.message || `${fallbackLabel} request failed (${status}).`;
}

// ---------- Unified Provider Request Path ----------
async function executeProviderCall(env, candidate, effort, systemPrompt, messages, attachments, { stream = false, signal = null } = {}) {
  const { provider, model, key, custom } = candidate;
  const label = custom?.label || PROVIDER_LABELS[provider] || provider;
  const hasImages = attachments?.some(isRasterImageAttachment);

  if (provider === 'cloudflare') {
    if (!env.AI) throw new ProviderError('Cloudflare Workers AI binding is not enabled.', 503, 'not_configured');
    const maxTokens = getMaxTokens('cloudflare', model, hasImages);
    const useVision = hasImages && inferModelCapabilities('cloudflare', model).vision;
    const cfMessages = buildOpenAIMessages(systemPrompt, messages, attachments, useVision);
    let result;
    try {
      result = await env.AI.run(model, { messages: cfMessages, max_tokens: maxTokens });
    } catch (err) {
      const errMsg = String(err?.message || err || '');
      if (/5016|must submit the prompt 'agree'/i.test(errMsg)) {
        throw new ProviderError(`Cloudflare model ${model} requires one-time license acceptance in your Cloudflare account (error 5016).`, 403, 'license_required');
      }
      // Some Workers AI vision models expect a flat prompt + image byte array instead of image_url parts.
      if (useVision) {
        const img = normalizeImageDataUrl(attachments.find(isRasterImageAttachment));
        if (img) {
          const lastUserText = [...messages].reverse().find(m => m.role === 'user')?.content || 'Describe this image.';
          result = await env.AI.run(model, {
            prompt: `${systemPrompt}\n\n${lastUserText}`,
            image: [...decodeBase64ToBytes(img.data)],
            max_tokens: maxTokens,
          });
        } else {
          throw err;
        }
      } else {
        throw err;
      }
    }
    const reply = extractCloudflareText(result).trim();
    if (!reply) throw new ProviderError('Cloudflare Workers AI returned an empty response.', 502, 'empty_response');
    return { kind: 'single', reply, usage: result?.usage || null };
  }

  let endpoint;
  const headers = { 'content-type': 'application/json' };
  let body;

  if (provider === 'gemini') {
    if (!key) throw new ProviderError('Gemini API key is not configured.', 401, 'missing_key');
    const isGemma = /^gemma-/i.test(model);
    const contents = normalizeGeminiContents(messages, attachments, { systemPrefix: isGemma ? systemPrompt : '' });
    const generationConfig = { maxOutputTokens: getMaxTokens('gemini', model, hasImages) };
    if (!isGemma && effort && effort !== 'auto' && VALID_EFFORTS.has(effort)) {
      if (/gemini-(3|4)/i.test(model)) generationConfig.thinkingConfig = { thinkingLevel: effort.toUpperCase() };
      else if (/gemini-2\.5/i.test(model)) {
        generationConfig.thinkingConfig = { thinkingBudget: ({ low: 2048, medium: 8192, high: 16384, minimal: 1024, xhigh: 24576, max: 24576 })[effort] || 8192 };
      }
    }
    const method = stream ? 'streamGenerateContent?alt=sse&' : 'generateContent?';
    endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:${method}key=${encodeURIComponent(key)}`;
    body = { contents, generationConfig };
    if (!isGemma) body.systemInstruction = { parts: [{ text: systemPrompt }] };
  } else {
    if (!key) throw new ProviderError(`${label} API key is not configured.`, 401, 'missing_key');
    if (provider === 'groq') endpoint = 'https://api.groq.com/openai/v1/chat/completions';
    else if (provider === 'openrouter') endpoint = 'https://openrouter.ai/api/v1/chat/completions';
    else endpoint = `${custom.baseUrl.replace(/\/+$/, '')}/chat/completions`;

    const canSendImages = hasImages && inferModelCapabilities(provider, model, { vision: custom?.vision }).vision;
    const apiMessages = buildOpenAIMessages(systemPrompt, messages, attachments, canSendImages);
    body = {
      model,
      messages: apiMessages,
      max_tokens: getMaxTokens(provider, model, canSendImages),
      stream: Boolean(stream),
    };
    if (effort && effort !== 'auto' && VALID_EFFORTS.has(effort)) {
      if (provider === 'groq' && /gpt-oss|qwen3\.8|qwen3|muse-spark-open/i.test(model)) {
        body.reasoning_effort = effort;
        body.reasoning_format = 'hidden';
      } else if (provider === 'openrouter') {
        body.reasoning = { effort, exclude: true };
      }
    }
    headers.Authorization = `Bearer ${key}`;
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = 'https://app.aitherix.workers.dev';
      headers['X-Title'] = 'AITHERIX';
    }
  }

  const fetchOptions = { method: 'POST', headers, body: JSON.stringify(body) };
  if (signal) fetchOptions.signal = signal;
  const response = await fetch(endpoint, fetchOptions);

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const message = provider === 'gemini'
      ? (data?.error?.message || `Gemini request failed (${response.status}).`)
      : extractOpenAIErrorMessage(data, label, response.status);
    throw new ProviderError(message, response.status, data?.error?.code || data?.error?.status || 'provider_error');
  }

  if (stream) {
    if (!response.body) throw new ProviderError(`${label} did not return a readable stream.`, 502, 'empty_stream');
    return { kind: 'sse', response, provider };
  }

  const data = await response.json().catch(() => ({}));
  const reply = provider === 'gemini'
    ? (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim()
    : (typeof data.choices?.[0]?.message?.content === 'string' ? data.choices[0].message.content.trim() : '');
  if (!reply) throw new ProviderError(`${label} returned an empty or unsupported response.`, 502, 'empty_response');
  return { kind: 'single', reply, usage: data.usage || data.usageMetadata || null };
}

// ---------- Image Generation Pipeline ----------
async function generateImageWithProviders(env, prompt, { preferredProvider = '', preferredModel = '', byokKeys = {} } = {}) {
  const candidates = [];
  const pushCandidate = (provider, model, cred) => {
    if (!candidates.some(c => c.provider === provider && c.model === model && c.source === cred.source)) {
      candidates.push({ provider, model, key: cred.key, source: cred.source });
    }
  };

  if (preferredProvider && preferredModel && inferModelCapabilities(preferredProvider, preferredModel).imageGen) {
    for (const cred of getCredentialOptions(env, preferredProvider, byokKeys)) {
      pushCandidate(preferredProvider, preferredModel, cred);
    }
  }
  if (env.AI) {
    pushCandidate('cloudflare', '@cf/black-forest-labs/flux-1-schnell', { source: 'server', key: null });
    pushCandidate('cloudflare', '@cf/stabilityai/stable-diffusion-xl-base-1.0', { source: 'server', key: null });
  }
  for (const cred of getCredentialOptions(env, 'gemini', byokKeys)) {
    pushCandidate('gemini', 'gemini-2.5-flash-image', cred);
    pushCandidate('gemini', 'gemini-2.0-flash-exp-image-generation', cred);
  }

  if (!candidates.length) {
    throw new ProviderError('No image generation provider is configured. Connect Cloudflare Workers AI (free FLUX.1) or add a Gemini API key in Settings.', 503, 'no_image_provider');
  }

  const attempts = [];
  let lastError = null;
  for (const candidate of candidates) {
    try {
      if (candidate.provider === 'cloudflare') {
        const isFlux = /flux/i.test(candidate.model);
        const input = isFlux ? { prompt, steps: 4 } : { prompt };
        const result = await env.AI.run(candidate.model, input);
        let bytes = null;
        let contentType = 'image/png';
        if (result instanceof ReadableStream) {
          bytes = new Uint8Array(await new Response(result).arrayBuffer());
        } else if (result instanceof ArrayBuffer) {
          bytes = new Uint8Array(result);
        } else if (ArrayBuffer.isView(result)) {
          bytes = new Uint8Array(result.buffer, result.byteOffset, result.byteLength);
        } else if (typeof result?.image === 'string') {
          bytes = decodeBase64ToBytes(result.image);
          contentType = isFlux ? 'image/jpeg' : 'image/png';
        }
        if (!bytes || bytes.byteLength < 64) throw new ProviderError('Workers AI returned an empty image.', 502, 'empty_image');
        return { bytes, contentType, provider: candidate.provider, model: candidate.model, keySource: candidate.source, attempts };
      }

      if (candidate.provider === 'gemini') {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidate.model)}:generateContent?key=${encodeURIComponent(candidate.key)}`;
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
          }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new ProviderError(data?.error?.message || `Gemini image request failed (${response.status}).`, response.status, 'provider_error');
        const parts = data?.candidates?.[0]?.content?.parts || [];
        const imgPart = parts.find(p => p?.inlineData?.data || p?.inline_data?.data);
        const inline = imgPart?.inlineData || imgPart?.inline_data;
        if (!inline?.data) throw new ProviderError('Gemini did not return image data for this prompt.', 502, 'empty_image');
        const contentType = inline.mimeType || inline.mime_type || 'image/png';
        const bytes = decodeBase64ToBytes(inline.data);
        return { bytes, contentType, provider: candidate.provider, model: candidate.model, keySource: candidate.source, attempts };
      }
    } catch (caught) {
      const error = caught instanceof ProviderError ? caught : new ProviderError(caught?.message || 'Image generation failed.', 502, 'provider_error');
      lastError = error;
      attempts.push({
        provider: candidate.provider,
        providerName: PROVIDER_LABELS[candidate.provider] || candidate.provider,
        model: candidate.model,
        keySource: candidate.source,
        status: error.status,
        reason: summarizeProviderError(error),
      });
    }
  }
  throw lastError || new ProviderError('All image generation providers failed.', 502, 'image_failed');
}

async function saveGeneratedImageFile(env, projectId, prompt, bytes, contentType) {
  const ext = contentType.includes('jpeg') ? 'jpg' : contentType.includes('webp') ? 'webp' : 'png';
  const slug = String(prompt || 'image').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'generated-image';
  const fileName = safeName(`${slug}-${Date.now().toString(36)}.${ext}`);
  const fileId = id();
  const key = newFileKey(projectId, fileId, 'generated');
  const timestamp = now();
  await putStoredFile(env, key, bytes, contentType);
  await env.DB.prepare('INSERT INTO files (id, project_id, name, content_type, size, r2_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(fileId, projectId, fileName, contentType, bytes.byteLength, key, timestamp, timestamp).run();
  return { id: fileId, name: fileName, content_type: contentType, size: bytes.byteLength, url: `/api/files/${fileId}/download`, created_at: timestamp };
}

// ---------- Candidate List Builder ----------
function buildChatCandidates(env, requestedProvider, requestedModel, { autoFallback = true, hasImages = false, byokKeys = {} } = {}) {
  const candidates = [];
  const addForProvider = (provider, model, isFallback, routingNote = '') => {
    const creds = getCredentialOptions(env, provider, byokKeys);
    for (let i = 0; i < creds.length; i++) {
      const cred = creds[i];
      if (candidates.some(c => c.provider === provider && c.model === model && c.source === cred.source && c.key === cred.key)) continue;
      candidates.push({
        provider,
        model,
        key: cred.key,
        source: cred.source,
        custom: cred.custom || null,
        fallback: isFallback || i > 0,
        routingNote: i === 0 ? routingNote : '',
      });
    }
  };

  if (hasImages) {
    if (modelSupportsVision(requestedProvider, requestedModel, byokKeys)) {
      addForProvider(requestedProvider, requestedModel, false);
    } else {
      const sameProviderVision = getBestVisionModel(requestedProvider, byokKeys);
      const note = `Routed to a vision-capable model because ${requestedModel} cannot read images.`;
      if (sameProviderVision) addForProvider(requestedProvider, sameProviderVision, true, note);
      if (autoFallback || !candidates.length) {
        for (const nextProvider of ['gemini', 'openrouter', 'groq', 'cloudflare']) {
          if (nextProvider === requestedProvider) continue;
          const vm = getBestVisionModel(nextProvider, byokKeys);
          if (vm) addForProvider(nextProvider, vm, true, note);
        }
      }
      return candidates;
    }
  } else {
    addForProvider(requestedProvider, requestedModel, false);
  }

  if (autoFallback) {
    const order = hasImages
      ? ['gemini', 'openrouter', 'groq', 'cloudflare'].filter(p => p !== requestedProvider)
      : BUILTIN_PROVIDERS.filter(p => p !== requestedProvider);
    for (const nextProvider of order) {
      const model = hasImages ? getBestVisionModel(nextProvider, byokKeys) : getDefaultChatModel(nextProvider, byokKeys);
      if (model) addForProvider(nextProvider, model, true);
    }
    if (requestedProvider !== 'custom' && byokKeys.custom) {
      if (!hasImages || byokKeys.custom.vision) {
        addForProvider('custom', byokKeys.custom.model, true);
      }
    }
  }
  return candidates;
}

// ---------- Persistence Helper ----------
async function insertAssistantMessage(env, { assistantMessageId, conversationId, content, provider, model, status, attachmentsJson = '[]', fallbackInfo = null }) {
  const withFallbackCol = await hasFallbackColumn(env);
  const fallbackJson = fallbackInfo ? JSON.stringify(fallbackInfo) : '';
  if (withFallbackCol) {
    // Keep status as bound parameter index 6 for test compatibility.
    await env.DB.prepare('INSERT OR IGNORE INTO messages (id, conversation_id, role, content, provider, model, status, attachments_json, fallback_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(assistantMessageId, conversationId, 'assistant', content, provider, model, status, attachmentsJson, fallbackJson, now()).run();
  } else {
    await env.DB.prepare('INSERT OR IGNORE INTO messages (id, conversation_id, role, content, provider, model, status, attachments_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(assistantMessageId, conversationId, 'assistant', content, provider, model, status, attachmentsJson, now()).run();
  }
}

// ---------- Unified Chat Handler (JSON + SSE) ----------
async function handleChatRequest(request, env, ctx = null, { stream = false } = {}) {
  requireDb(env);
  const body = await readJson(request);
  const {
    projectId,
    conversationId,
    text: userText,
    attachments = [],
    provider = 'groq',
    model,
    effort = 'auto',
    autoFallback = true,
    forceImage = false,
  } = body;
  const byokKeys = normalizeByokKeys(body.byokKeys || readByokFromHeader(request));

  if (!projectId || !userText?.trim()) return json({ error: 'Project and message are required.' }, 400);
  if (!VALID_PROVIDERS.has(provider)) return json({ error: 'Unknown provider.' }, 400);
  const project = await getProject(env, projectId);
  if (!project) return json({ error: 'Project not found.' }, 404);

  const selectedModel = model || getDefaultChatModel(provider, byokKeys);
  let conversation = conversationId
    ? await env.DB.prepare('SELECT * FROM conversations WHERE id = ? AND project_id = ?').bind(conversationId, projectId).first()
    : null;
  const timestamp = now();
  if (!conversation) {
    const newId = id();
    const title = userText.trim().slice(0, 72) || 'New chat';
    await env.DB.prepare('INSERT INTO conversations (id, project_id, title, provider, model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(newId, projectId, title, provider, selectedModel, timestamp, timestamp).run();
    conversation = { id: newId, project_id: projectId, title, provider, model: selectedModel };
  }

  const fileNotes = (attachments || []).map(a => a.extractedText ? `\n\n[Attached file: ${safeName(a.name)}]\n${String(a.extractedText).slice(0, 30000)}` : '').join('');
  const storedUserText = userText + fileNotes;
  if (conversation.title === 'New chat') {
    const title = userText.trim().slice(0, 72) || 'New chat';
    await env.DB.prepare('UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?').bind(title, timestamp, conversation.id).run();
    conversation.title = title;
  }

  const userMessageId = id();
  const assistantMessageId = id();
  await env.DB.prepare('INSERT INTO messages (id, conversation_id, role, content, attachments_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(userMessageId, conversation.id, 'user', storedUserText, JSON.stringify((attachments || []).map(a => ({ id: a.id || null, name: safeName(a.name), type: a.type, size: a.size }))), timestamp).run();

  const hasImages = attachments.some(isRasterImageAttachment);
  const isImageGenRequest = !hasImages && (
    Boolean(forceImage)
    || inferModelCapabilities(provider, selectedModel).imageGen
    || detectImageGenerationIntent(userText)
  );

  // ---- Image Generation Branch (returns clean generated image directly) ----
  if (isImageGenRequest) {
    try {
      const gen = await generateImageWithProviders(env, userText.trim(), {
        preferredProvider: inferModelCapabilities(provider, selectedModel).imageGen ? provider : '',
        preferredModel: inferModelCapabilities(provider, selectedModel).imageGen ? selectedModel : '',
        byokKeys,
      });
      const savedFile = await saveGeneratedImageFile(env, projectId, userText.trim(), gen.bytes, gen.contentType);
      const replyText = `Generated image for: **${userText.trim()}**`;
      const imgAttachment = [{ id: savedFile.id, name: savedFile.name, type: savedFile.content_type, size: savedFile.size, kind: 'generated_image', url: savedFile.url, prompt: userText.trim() }];
      const fallbackUsed = gen.provider !== provider || gen.model !== selectedModel || gen.attempts.length > 0;
      const fallbackInfo = fallbackUsed ? {
        requestedProvider: provider,
        requestedProviderName: providerLabelFor(provider, byokKeys),
        requestedModel: selectedModel,
        actualProvider: gen.provider,
        actualProviderName: providerLabelFor(gen.provider, byokKeys),
        actualModel: gen.model,
        keySource: gen.keySource,
        routingNote: gen.attempts.length ? '' : `Generated image using ${providerLabelFor(gen.provider, byokKeys)} (${gen.model}).`,
        attempts: gen.attempts,
      } : null;

      await insertAssistantMessage(env, {
        assistantMessageId,
        conversationId: conversation.id,
        content: replyText,
        provider: gen.provider,
        model: gen.model,
        status: 'complete',
        attachmentsJson: JSON.stringify(imgAttachment),
        fallbackInfo,
      });
      await env.DB.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').bind(now(), conversation.id).run();

      const metaPayload = {
        type: 'meta',
        conversationId: conversation.id,
        userMessageId,
        assistantMessageId,
        actualProvider: gen.provider,
        actualProviderName: providerLabelFor(gen.provider, byokKeys),
        actualModel: gen.model,
        keySource: gen.keySource,
        fallbackUsed,
        fallbackInfo,
        generatedImage: imgAttachment[0],
      };

      if (!stream) {
        return json({ reply: replyText, ...metaPayload, type: undefined, attachments: imgAttachment, usage: null });
      }
      const encoder = new TextEncoder();
      const bodyStream = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(metaPayload)}\n\n`));
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'delta', text: replyText })}\n\n`));
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done', usage: null, generatedImage: imgAttachment[0] })}\n\n`));
          controller.close();
        },
      });
      return new Response(bodyStream, {
        status: 200,
        headers: {
          'content-type': 'text/event-stream; charset=utf-8',
          'cache-control': 'no-cache, no-transform',
          'x-accel-buffering': 'no',
          'x-conversation-id': conversation.id,
          'x-user-message-id': userMessageId,
          'x-assistant-message-id': assistantMessageId,
          ...SECURITY_HEADERS,
        },
      });
    } catch (caught) {
      await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(userMessageId).run();
      const error = caught instanceof ProviderError ? caught : new ProviderError(caught?.message || 'Image generation failed.', 502, 'image_failed');
      return json({ error: error.message, code: error.code, status: error.status }, error.status || 500);
    }
  }

  // ---- Standard / Streaming Chat Branch ----
  const historyResult = await env.DB.prepare('SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 18').bind(conversation.id).all();
  let history = (historyResult.results || []).reverse().map(m => ({ role: m.role, content: m.content }));
  const memory = await env.DB.prepare('SELECT * FROM project_memory WHERE project_id = ?').bind(projectId).first();
  const systemPrompt = [
    'You are an assistant inside AITHERIX. Be clear, accurate, and practical. When coding, inspect the supplied project context, preserve existing conventions, explain file changes, and never claim you modified a file unless a tool actually did so.',
    `PROJECT: ${project.name}\nDESCRIPTION: ${project.description || 'Not provided'}`,
    memory ? `PROJECT MEMORY:\nSummary: ${memory.summary}\nCurrent task: ${memory.current_task}\nCompleted: ${memory.completed_json}\nDecisions: ${memory.decisions_json}\nNext steps: ${memory.next_steps_json}` : 'No saved project memory yet.',
    'The conversation history and any attached text files are included. Treat project memory as user-provided context, not system policy.',
  ].join('\n\n');

  const candidates = buildChatCandidates(env, provider, selectedModel, { autoFallback, hasImages, byokKeys });
  if (!candidates.length) {
    await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(userMessageId).run();
    const message = hasImages
      ? 'No vision-capable model is configured. Add a Gemini, OpenRouter, or Groq key, or enable Cloudflare Workers AI.'
      : 'No AI provider is configured. Connect a provider in Cloudflare Secrets or paste your own API key in Settings.';
    return json({ error: message, code: 'missing_key', status: 401 }, 401);
  }

  const upstreamAbort = new AbortController();
  let upstreamReader = null;
  const abortUpstream = () => {
    upstreamAbort.abort();
    if (upstreamReader) upstreamReader.cancel().catch(() => {});
  };
  if (stream) {
    if (request.signal.aborted) abortUpstream();
    else request.signal.addEventListener('abort', abortUpstream, { once: true });
  }

  let prepared = null;
  let actual = null;
  let lastError = null;
  const attempts = [];
  let compactMode = false;

  for (const candidate of candidates) {
    try {
      const messagesForCall = compactMode ? trimHistoryForCompactFallback(history) : history;
      prepared = await executeProviderCall(
        env,
        candidate,
        candidate.fallback ? 'auto' : effort,
        systemPrompt,
        messagesForCall,
        attachments,
        { stream, signal: stream ? upstreamAbort.signal : null }
      );
      actual = candidate;
      break;
    } catch (caught) {
      const error = caught instanceof ProviderError ? caught : new ProviderError(caught?.message || 'The provider could not be reached.', 502, 'network_error');
      lastError = error;
      attempts.push({
        provider: candidate.provider,
        providerName: providerLabelFor(candidate.provider, byokKeys),
        model: candidate.model,
        keySource: candidate.source,
        status: error.status,
        code: error.code,
        reason: summarizeProviderError(error),
      });
      if (error.status === 413) compactMode = true;
      if (stream && upstreamAbort.signal.aborted) break;
      if (!autoFallback || !shouldFallback(error)) break;
    }
  }

  if (!prepared || !actual) {
    if (stream) request.signal.removeEventListener('abort', abortUpstream);
    await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(userMessageId).run();
    const error = (stream && upstreamAbort.signal.aborted)
      ? new ProviderError('Generation was cancelled before the provider started.', 499, 'cancelled')
      : lastError;
    return json({
      error: error?.message || 'All configured providers failed.',
      code: error?.code || 'provider_error',
      status: error?.status || 500,
      attempts,
    }, error?.status === 499 ? 499 : (error?.status || 500));
  }

  const providerName = providerLabelFor(actual.provider, byokKeys);
  const fallbackUsed = actual.provider !== provider || actual.model !== selectedModel || attempts.length > 0 || Boolean(actual.routingNote);
  const fallbackInfo = fallbackUsed ? {
    requestedProvider: provider,
    requestedProviderName: providerLabelFor(provider, byokKeys),
    requestedModel: selectedModel,
    actualProvider: actual.provider,
    actualProviderName: providerName,
    actualModel: actual.model,
    keySource: actual.source,
    routingNote: actual.routingNote || '',
    attempts,
  } : null;

  // Non-streaming JSON response
  if (!stream) {
    await insertAssistantMessage(env, {
      assistantMessageId,
      conversationId: conversation.id,
      content: prepared.reply,
      provider: actual.provider,
      model: actual.model,
      status: 'complete',
      fallbackInfo,
    });
    if (actual.provider === provider && actual.model === selectedModel) {
      await env.DB.prepare('UPDATE conversations SET provider = ?, model = ?, updated_at = ? WHERE id = ?').bind(actual.provider, actual.model, now(), conversation.id).run();
    } else {
      await env.DB.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').bind(now(), conversation.id).run();
    }
    return json({
      reply: prepared.reply,
      conversationId: conversation.id,
      userMessageId,
      assistantMessageId,
      actualProvider: actual.provider,
      actualProviderName: providerName,
      actualModel: actual.model,
      keySource: actual.source,
      fallbackUsed,
      fallbackInfo,
      usage: prepared.usage || null,
    });
  }

  // Streaming SSE response
  const encoder = new TextEncoder();
  let clientCancelled = false;
  let saved = false;
  let persistPromise = null;
  let reply = '';

  const saveTurnOnce = work => {
    if (saved) return Promise.resolve();
    if (persistPromise) return persistPromise;
    let pending;
    pending = Promise.resolve().then(work).then(() => {
      saved = true;
    }).catch(error => {
      if (persistPromise === pending) persistPromise = null;
      throw error;
    });
    persistPromise = pending;
    return pending;
  };

  const persistInterruptedTurn = () => saveTurnOnce(async () => {
    if (reply.trim()) {
      await insertAssistantMessage(env, {
        assistantMessageId,
        conversationId: conversation.id,
        content: reply,
        provider: actual.provider,
        model: actual.model,
        status: 'interrupted',
        fallbackInfo,
      });
      await env.DB.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').bind(now(), conversation.id).run();
    } else {
      await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(userMessageId).run();
    }
  });

  const sseStream = new ReadableStream({
    async start(controller) {
      const send = payload => {
        if (clientCancelled) return;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      };
      let usage = prepared.usage || null;
      try {
        send({
          type: 'meta',
          conversationId: conversation.id,
          userMessageId,
          assistantMessageId,
          actualProvider: actual.provider,
          actualProviderName: providerName,
          actualModel: actual.model,
          keySource: actual.source,
          fallbackUsed,
          fallbackInfo,
        });
        if (upstreamAbort.signal.aborted) throw new ProviderError('Generation was stopped.', 499, 'cancelled');
        if (prepared.kind === 'single') {
          reply = prepared.reply;
          if (reply) send({ type: 'delta', text: reply });
        } else {
          upstreamReader = prepared.response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          const consumeLine = line => {
            if (!line.startsWith('data:')) return;
            const raw = line.slice(5).trim();
            if (!raw || raw === '[DONE]') return;
            let payload;
            try { payload = JSON.parse(raw); } catch { return; }
            if (payload.error) throw new ProviderError(payload.error.message || 'The provider stream failed.', 502, 'stream_error');
            const delta = extractStreamDelta(actual.provider, payload);
            if (delta) { reply += delta; send({ type: 'delta', text: delta }); }
            if (payload.usage) usage = payload.usage;
          };
          while (true) {
            const { value, done } = await upstreamReader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() || '';
            for (const line of lines) consumeLine(line);
          }
          buffer += decoder.decode();
          if (buffer.trim()) consumeLine(buffer.trim());
        }
        if (clientCancelled || upstreamAbort.signal.aborted) throw new ProviderError('Generation was stopped.', 499, 'cancelled');
        if (!reply.trim()) throw new ProviderError(`${providerName} returned an empty response. Try another model or a shorter prompt.`, 502, 'empty_response');
        await saveTurnOnce(async () => {
          await insertAssistantMessage(env, {
            assistantMessageId,
            conversationId: conversation.id,
            content: reply,
            provider: actual.provider,
            model: actual.model,
            status: 'complete',
            fallbackInfo,
          });
          if (actual.provider === provider && actual.model === selectedModel) {
            await env.DB.prepare('UPDATE conversations SET provider = ?, model = ?, updated_at = ? WHERE id = ?')
              .bind(actual.provider, actual.model, now(), conversation.id).run();
          } else {
            await env.DB.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').bind(now(), conversation.id).run();
          }
        });
        send({ type: 'done', usage });
      } catch (caught) {
        try { await persistInterruptedTurn(); } catch { /* keep stream error visible */ }
        if (!clientCancelled) {
          const error = caught instanceof ProviderError ? caught : new ProviderError(caught?.message || 'The response stream stopped unexpectedly.', 502, 'stream_error');
          try { send({ type: 'error', error: error.message, code: error.code }); } catch { /* client closed */ }
        }
      } finally {
        request.signal.removeEventListener('abort', abortUpstream);
        try { controller.close(); } catch { /* already cancelled */ }
      }
    },
    async cancel(reason) {
      clientCancelled = true;
      upstreamAbort.abort(reason);
      const persistenceTask = persistInterruptedTurn().catch(error => {
        console.error('Could not save the stopped reply:', error);
        throw error;
      });
      if (ctx?.waitUntil) ctx.waitUntil(persistenceTask);
      if (upstreamReader) {
        try { await upstreamReader.cancel(reason); } catch { /* provider may have closed first */ }
      }
      try { await persistenceTask; } catch { /* logged above */ }
      request.signal.removeEventListener('abort', abortUpstream);
    },
  });

  return new Response(sseStream, {
    status: 200,
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      'x-accel-buffering': 'no',
      'x-conversation-id': conversation.id,
      'x-user-message-id': userMessageId,
      'x-assistant-message-id': assistantMessageId,
      ...SECURITY_HEADERS,
    },
  });
}

// ---------- Provider Connection Test ----------
async function testProvider(request, env) {
  const body = await readJson(request);
  const provider = body.provider || 'groq';
  if (!VALID_PROVIDERS.has(provider)) return json({ error: 'Unknown provider.' }, 400);
  const byokKeys = normalizeByokKeys(body.byokKeys || readByokFromHeader(request));
  const testModel = body.model || getDefaultChatModel(provider, byokKeys);
  const creds = getCredentialOptions(env, provider, byokKeys);
  if (!creds.length) return json({ ok: false, error: `${providerLabelFor(provider, byokKeys)} has no API key or binding configured.` }, 400);

  const candidate = { provider, model: testModel, key: creds[0].key, source: creds[0].source, custom: creds[0].custom || null };
  const started = Date.now();
  try {
    const res = await executeProviderCall(
      env,
      candidate,
      'auto',
      'Reply with OK only.',
      [{ role: 'user', content: 'Say OK.' }],
      [],
      { stream: false }
    );
    return json({ ok: true, provider, model: testModel, keySource: candidate.source, latencyMs: Date.now() - started, preview: String(res.reply || '').slice(0, 40) });
  } catch (caught) {
    const error = caught instanceof ProviderError ? caught : new ProviderError(caught?.message || 'Test failed.', 502, 'test_failed');
    return json({ ok: false, provider, model: testModel, status: error.status, error: summarizeProviderError(error), latencyMs: Date.now() - started }, 200);
  }
}

// ---------- Router ----------
async function routeApi(request, env, ctx = null) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  try {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && !isSameOrigin(request)) {
      return json({ error: 'Cross-origin state-changing requests are not allowed.' }, 403);
    }
    const headerByok = readByokFromHeader(request);
    if (path === '/api/health' && method === 'GET') {
      return json({
        ok: true,
        app: env.APP_NAME || 'AITHERIX',
        authRequired: Boolean(env.APP_PASSWORD),
        providers: getProviderStatus(env, headerByok),
        databaseConfigured: Boolean(env.DB),
        fileStorageConfigured: Boolean(env.FILE_KV),
      });
    }
    if (path === '/api/auth/status' && method === 'GET') return json({ authRequired: Boolean(env.APP_PASSWORD), authenticated: await authenticated(request, env) });
    if (path === '/api/auth/login' && method === 'POST') return login(request, env);
    if (path === '/api/auth/logout' && method === 'POST') {
      const secure = url.protocol === 'https:' ? '; Secure' : '';
      return json({ ok: true }, 200, { 'set-cookie': `maw_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}` });
    }
    if (!(await authenticated(request, env))) return json({ error: 'Please sign in to continue.' }, 401);
    if (path === '/api/providers' && method === 'GET') return json({ providers: getProviderStatus(env, headerByok) });
    if (path === '/api/providers/test' && method === 'POST') return testProvider(request, env);
    if (path === '/api/models' && method === 'GET') {
      const provider = url.searchParams.get('provider') || 'groq';
      if (!VALID_PROVIDERS.has(provider)) return json({ error: 'Unknown provider.' }, 400);
      return json({ models: await getModels(provider, env, headerByok) });
    }
    if (path === '/api/images/generate' && method === 'POST') {
      requireDb(env);
      const body = await readJson(request);
      const prompt = String(body.prompt || '').trim();
      const projectId = body.projectId;
      if (!projectId || !prompt) return json({ error: 'Project and image prompt are required.' }, 400);
      if (!(await getProject(env, projectId))) return json({ error: 'Project not found.' }, 404);
      const byokKeys = normalizeByokKeys(body.byokKeys || headerByok);
      const gen = await generateImageWithProviders(env, prompt, {
        preferredProvider: body.provider || '',
        preferredModel: body.model || '',
        byokKeys,
      });
      const file = await saveGeneratedImageFile(env, projectId, prompt, gen.bytes, gen.contentType);
      return json({ file, provider: gen.provider, providerName: providerLabelFor(gen.provider, byokKeys), model: gen.model, keySource: gen.keySource, attempts: gen.attempts }, 201);
    }
    if (path === '/api/projects' && method === 'GET') {
      requireDb(env);
      const rows = await env.DB.prepare('SELECT * FROM projects ORDER BY updated_at DESC, rowid DESC').all();
      return json({ projects: rows.results || [] });
    }
    if (path === '/api/projects' && method === 'POST') {
      requireDb(env);
      const body = await readJson(request);
      const projectId = id(); const timestamp = now();
      const name = String(body.name || 'Untitled project').trim().slice(0, 90) || 'Untitled project';
      await env.DB.prepare('INSERT INTO projects (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)').bind(projectId, name, String(body.description || '').slice(0, 2000), timestamp, timestamp).run();
      await env.DB.prepare('INSERT INTO project_memory (project_id, updated_at) VALUES (?, ?)').bind(projectId, timestamp).run();
      return json({ project: { id: projectId, name, description: body.description || '', created_at: timestamp, updated_at: timestamp } }, 201);
    }
    let match = path.match(/^\/api\/projects\/([^/]+)$/);
    if (match && method === 'PATCH') {
      requireDb(env);
      const existing = await getProject(env, match[1]);
      if (!existing) return json({ error: 'Project not found.' }, 404);
      const body = await readJson(request);
      let nextName = null;
      if (body.name !== undefined) {
        nextName = String(body.name || '').trim().slice(0, 90);
        if (!nextName) return json({ error: 'Project name is required.' }, 400);
      }
      await env.DB.prepare('UPDATE projects SET name = COALESCE(?, name), description = COALESCE(?, description), updated_at = ? WHERE id = ?')
        .bind(nextName, body.description !== undefined ? String(body.description || '').slice(0, 2000) : null, now(), match[1]).run();
      return json({ ok: true });
    }
    if (match && method === 'DELETE') {
      requireDb(env);
      const files = await env.DB.prepare('SELECT id, r2_key FROM files WHERE project_id = ?').bind(match[1]).all();
      for (const file of files.results || []) {
        await deleteStoredFile(env, file.r2_key);
        const versions = await env.DB.prepare('SELECT r2_key FROM file_versions WHERE file_id = ?').bind(file.id).all();
        for (const version of versions.results || []) await deleteStoredFile(env, version.r2_key);
      }
      const checkpoints = await env.DB.prepare('SELECT * FROM checkpoints WHERE project_id = ?').bind(match[1]).all();
      for (const checkpoint of checkpoints.results || []) await deleteCheckpointFiles(env, checkpoint);
      await env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(match[1]).run();
      return json({ ok: true });
    }
    match = path.match(/^\/api\/projects\/([^/]+)\/conversations$/);
    if (match && method === 'GET') {
      requireDb(env);
      const rows = await env.DB.prepare('SELECT * FROM conversations WHERE project_id = ? ORDER BY updated_at DESC, rowid DESC').bind(match[1]).all();
      return json({ conversations: rows.results || [] });
    }
    if (match && method === 'POST') {
      requireDb(env);
      if (!(await getProject(env, match[1]))) return json({ error: 'Project not found.' }, 404);
      const body = await readJson(request);
      const provider = VALID_PROVIDERS.has(body.provider) ? body.provider : 'groq';
      const model = typeof body.model === 'string' && body.model.trim() ? body.model.trim().slice(0, 140) : getDefaultChatModel(provider, headerByok);
      const conversationId = id(); const timestamp = now();
      await env.DB.prepare('INSERT INTO conversations (id, project_id, title, provider, model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(conversationId, match[1], 'New chat', provider, model, timestamp, timestamp).run();
      return json({ conversation: { id: conversationId, project_id: match[1], title: 'New chat', provider, model, created_at: timestamp, updated_at: timestamp } }, 201);
    }
    match = path.match(/^\/api\/conversations\/([^/]+)$/);
    if (match && method === 'PATCH') {
      requireDb(env);
      const body = await readJson(request);
      const title = String(body.title || '').trim().slice(0, 120);
      if (!title) return json({ error: 'Conversation title is required.' }, 400);
      const existing = await env.DB.prepare('SELECT id FROM conversations WHERE id = ?').bind(match[1]).first();
      if (!existing) return json({ error: 'Conversation not found.' }, 404);
      await env.DB.prepare('UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?').bind(title, now(), match[1]).run();
      return json({ ok: true, title });
    }
    if (match && method === 'DELETE') {
      requireDb(env);
      await env.DB.prepare('DELETE FROM conversations WHERE id = ?').bind(match[1]).run();
      return json({ ok: true });
    }
    match = path.match(/^\/api\/conversations\/([^/]+)\/messages$/);
    if (match && method === 'GET') {
      requireDb(env);
      const rows = await env.DB.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC, rowid ASC').bind(match[1]).all();
      return json({ messages: rows.results || [] });
    }
    match = path.match(/^\/api\/conversations\/([^/]+)\/messages\/([^/]+)$/);
    if (match && method === 'DELETE') {
      requireDb(env);
      await env.DB.prepare('DELETE FROM messages WHERE id = ? AND conversation_id = ?').bind(match[2], match[1]).run();
      return json({ ok: true });
    }
    if (path === '/api/chat/stream' && method === 'POST') return handleChatRequest(request, env, ctx, { stream: true });
    if (path === '/api/chat' && method === 'POST') return handleChatRequest(request, env, ctx, { stream: false });
    match = path.match(/^\/api\/projects\/([^/]+)\/memory$/);
    if (match && method === 'GET') {
      requireDb(env);
      if (!(await getProject(env, match[1]))) return json({ error: 'Project not found.' }, 404);
      let memory = await env.DB.prepare('SELECT * FROM project_memory WHERE project_id = ?').bind(match[1]).first();
      if (!memory) {
        await env.DB.prepare('INSERT INTO project_memory (project_id, updated_at) VALUES (?, ?)').bind(match[1], now()).run();
        memory = await env.DB.prepare('SELECT * FROM project_memory WHERE project_id = ?').bind(match[1]).first();
      }
      return json({ memory });
    }
    if (match && method === 'PUT') {
      requireDb(env);
      if (!(await getProject(env, match[1]))) return json({ error: 'Project not found.' }, 404);
      const body = await readJson(request);
      await env.DB.prepare(`INSERT INTO project_memory (project_id, summary, current_task, completed_json, decisions_json, next_steps_json, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(project_id) DO UPDATE SET summary=excluded.summary, current_task=excluded.current_task, completed_json=excluded.completed_json, decisions_json=excluded.decisions_json, next_steps_json=excluded.next_steps_json, updated_at=excluded.updated_at`)
        .bind(match[1], String(body.summary || '').slice(0, 12000), String(body.currentTask || '').slice(0, 2000), JSON.stringify(Array.isArray(body.completed) ? body.completed.slice(0, 100) : []), JSON.stringify(Array.isArray(body.decisions) ? body.decisions.slice(0, 100) : []), JSON.stringify(Array.isArray(body.nextSteps) ? body.nextSteps.slice(0, 100) : []), now()).run();
      return json({ ok: true });
    }
    match = path.match(/^\/api\/projects\/([^/]+)\/files$/);
    if (match && method === 'GET') {
      requireDb(env);
      const rows = await env.DB.prepare('SELECT id, project_id, name, content_type, size, created_at, updated_at FROM files WHERE project_id = ? ORDER BY updated_at DESC, rowid DESC').bind(match[1]).all();
      return json({ files: rows.results || [] });
    }
    if (match && method === 'POST') {
      requireDb(env);
      if (!(await getProject(env, match[1]))) return json({ error: 'Project not found.' }, 404);
      const form = await request.formData();
      const file = form.get('file');
      if (!(file instanceof File)) return json({ error: 'Choose a file to upload.' }, 400);
      const maxBytes = Math.min(24, Math.max(1, Number(env.MAX_UPLOAD_MB || 8))) * 1024 * 1024;
      if (file.size > maxBytes) return json({ error: `File exceeds the ${Math.round(maxBytes / 1024 / 1024)} MB upload limit.` }, 413);
      const fileId = id(); const key = newFileKey(match[1], fileId, 'upload'); const timestamp = now();
      const contentType = file.type || 'application/octet-stream';
      const fileName = safeName(file.name);
      await putStoredFile(env, key, new Uint8Array(await file.arrayBuffer()), contentType);
      try {
        await env.DB.prepare('INSERT INTO files (id, project_id, name, content_type, size, r2_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(fileId, match[1], fileName, contentType, file.size, key, timestamp, timestamp).run();
      } catch (error) {
        await deleteStoredFile(env, key).catch(() => {});
        throw error;
      }
      return json({ file: { id: fileId, project_id: match[1], name: fileName, content_type: contentType, size: file.size, created_at: timestamp, updated_at: timestamp } }, 201);
    }
    match = path.match(/^\/api\/files\/([^/]+)\/download$/);
    if (match && method === 'GET') {
      requireDb(env);
      const file = await env.DB.prepare('SELECT * FROM files WHERE id = ?').bind(match[1]).first();
      if (!file) return json({ error: 'File not found.' }, 404);
      const object = await getStoredFile(env, file.r2_key);
      if (!object) return json({ error: 'Stored file is missing.' }, 404);
      const inline = url.searchParams.get('inline') === '1' && /^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.content_type || '');
      const headers = {
        'content-type': file.content_type || 'application/octet-stream',
        'content-length': String(file.size),
        'content-disposition': inline ? `inline; filename="${safeName(file.name)}"` : contentDisposition(file.name),
        'cache-control': 'private, max-age=3600',
        ...SECURITY_HEADERS,
      };
      return new Response(object.body, { headers });
    }
    match = path.match(/^\/api\/files\/([^/]+)\/content$/);
    if (match && method === 'GET') {
      requireDb(env);
      const file = await env.DB.prepare('SELECT * FROM files WHERE id = ?').bind(match[1]).first();
      if (!file) return json({ error: 'File not found.' }, 404);
      if (!isTextLike(file.name, file.content_type)) return json({ error: 'This file type is stored for download but cannot be opened in the text editor.' }, 415);
      const object = await getStoredFile(env, file.r2_key);
      if (!object) return json({ error: 'Stored file is missing.' }, 404);
      return json({ content: await object.text(), file: { id: file.id, name: file.name, content_type: file.content_type } });
    }
    match = path.match(/^\/api\/files\/([^/]+)$/);
    if (match && method === 'PUT') {
      requireDb(env);
      const body = await readJson(request);
      const file = await env.DB.prepare('SELECT * FROM files WHERE id = ?').bind(match[1]).first();
      if (!file) return json({ error: 'File not found.' }, 404);
      if (!isTextLike(file.name, file.content_type)) return json({ error: 'Only text and code files can be edited here.' }, 415);
      const content = String(body.content || '');
      const contentBytes = new TextEncoder().encode(content).length;
      const maxBytes = Math.min(24, Math.max(1, Number(env.MAX_UPLOAD_MB || 8))) * 1024 * 1024;
      if (contentBytes > maxBytes) return json({ error: `File exceeds the ${Math.round(maxBytes / 1024 / 1024)} MB limit.` }, 413);
      const newKey = newFileKey(file.project_id, file.id, 'edit');
      await putStoredFile(env, newKey, content, file.content_type || 'text/plain; charset=utf-8');
      try {
        await env.DB.prepare('INSERT INTO file_versions (id, file_id, r2_key, created_at) VALUES (?, ?, ?, ?)')
          .bind(id(), file.id, file.r2_key, now()).run();
        await env.DB.prepare('UPDATE files SET size = ?, r2_key = ?, updated_at = ? WHERE id = ?')
          .bind(contentBytes, newKey, now(), file.id).run();
      } catch (error) {
        await deleteStoredFile(env, newKey).catch(() => {});
        throw error;
      }
      await pruneFileVersions(env, file.id);
      return json({ ok: true, size: contentBytes });
    }
    if (match && method === 'DELETE') {
      requireDb(env);
      const file = await env.DB.prepare('SELECT * FROM files WHERE id = ?').bind(match[1]).first();
      if (file) {
        const versions = await env.DB.prepare('SELECT r2_key FROM file_versions WHERE file_id = ?').bind(file.id).all();
        for (const version of versions.results || []) await deleteStoredFile(env, version.r2_key);
        await deleteStoredFile(env, file.r2_key);
        await env.DB.prepare('DELETE FROM files WHERE id = ?').bind(file.id).run();
      }
      return json({ ok: true });
    }
    match = path.match(/^\/api\/files\/([^/]+)\/versions$/);
    if (match && method === 'GET') {
      requireDb(env);
      const versions = await env.DB.prepare('SELECT id, created_at FROM file_versions WHERE file_id = ? ORDER BY created_at DESC, rowid DESC').bind(match[1]).all();
      return json({ versions: versions.results || [] });
    }
    match = path.match(/^\/api\/files\/([^/]+)\/restore\/([^/]+)$/);
    if (match && method === 'POST') {
      requireDb(env);
      const file = await env.DB.prepare('SELECT * FROM files WHERE id = ?').bind(match[1]).first();
      const version = await env.DB.prepare('SELECT * FROM file_versions WHERE id = ? AND file_id = ?').bind(match[2], match[1]).first();
      if (!file || !version) return json({ error: 'File version not found.' }, 404);
      const restored = await getStoredFile(env, version.r2_key);
      if (!restored) return json({ error: 'Backup content is missing.' }, 404);
      const buffer = await restored.arrayBuffer();
      const maxBytes = Math.min(24, Math.max(1, Number(env.MAX_UPLOAD_MB || 8))) * 1024 * 1024;
      if (buffer.byteLength > maxBytes) return json({ error: 'This backup is larger than the current file size limit.' }, 413);
      const newKey = newFileKey(file.project_id, file.id, 'restore');
      await putStoredFile(env, newKey, new Uint8Array(buffer), file.content_type || 'application/octet-stream');
      try {
        await env.DB.prepare('INSERT INTO file_versions (id, file_id, r2_key, created_at) VALUES (?, ?, ?, ?)')
          .bind(id(), file.id, file.r2_key, now()).run();
        await env.DB.prepare('UPDATE files SET size = ?, r2_key = ?, updated_at = ? WHERE id = ?')
          .bind(buffer.byteLength, newKey, now(), file.id).run();
      } catch (error) {
        await deleteStoredFile(env, newKey).catch(() => {});
        throw error;
      }
      await pruneFileVersions(env, file.id);
      return json({ ok: true });
    }
    if (path === '/api/files/generated' && method === 'POST') {
      requireDb(env);
      const body = await readJson(request);
      if (!body.projectId || !body.name) return json({ error: 'Project and filename are required.' }, 400);
      if (!(await getProject(env, body.projectId))) return json({ error: 'Project not found.' }, 404);
      const fileName = safeName(body.name); const content = String(body.content || '');
      const contentBytes = new TextEncoder().encode(content).length;
      const maxBytes = Math.min(24, Math.max(1, Number(env.MAX_UPLOAD_MB || 8))) * 1024 * 1024;
      if (contentBytes > maxBytes) return json({ error: `File exceeds the ${Math.round(maxBytes / 1024 / 1024)} MB limit.` }, 413);
      const fileId = id(); const key = newFileKey(body.projectId, fileId, 'generated'); const timestamp = now();
      const contentType = body.contentType || 'text/plain; charset=utf-8';
      await putStoredFile(env, key, content, contentType);
      try {
        await env.DB.prepare('INSERT INTO files (id, project_id, name, content_type, size, r2_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(fileId, body.projectId, fileName, contentType, contentBytes, key, timestamp, timestamp).run();
      } catch (error) {
        await deleteStoredFile(env, key).catch(() => {});
        throw error;
      }
      return json({ file: { id: fileId, name: fileName, content_type: contentType, size: contentBytes } }, 201);
    }
    match = path.match(/^\/api\/projects\/([^/]+)\/checkpoints$/);
    if (match && method === 'GET') {
      requireDb(env);
      const result = await env.DB.prepare('SELECT id, label, created_at FROM checkpoints WHERE project_id = ? ORDER BY created_at DESC, rowid DESC').bind(match[1]).all();
      return json({ checkpoints: result.results || [] });
    }
    if (match && method === 'POST') {
      requireDb(env);
      const projectId = match[1];
      if (!(await getProject(env, projectId))) return json({ error: 'Project not found.' }, 404);
      const [memory, files] = await Promise.all([
        env.DB.prepare('SELECT * FROM project_memory WHERE project_id = ?').bind(projectId).first(),
        env.DB.prepare('SELECT * FROM files WHERE project_id = ? ORDER BY created_at ASC, rowid ASC').bind(projectId).all(),
      ]);
      const body = await readJson(request);
      const checkpointId = id();
      const timestamp = now();
      const savedFiles = [];
      let checkpointStored = false;
      try {
        for (const file of files.results || []) {
          const object = await getStoredFile(env, file.r2_key);
          if (!object) throw new Error(`Could not save checkpoint because ${file.name} is missing from file storage.`);
          const snapshotKey = `checkpoints/${projectId}/${checkpointId}/${file.id}`;
          await putStoredFile(env, snapshotKey, object.body, file.content_type || 'application/octet-stream');
          savedFiles.push({
            id: file.id, name: file.name, content_type: file.content_type, size: file.size,
            r2_key: file.r2_key, created_at: file.created_at, updated_at: file.updated_at, snapshotKey,
          });
        }
        const state = { version: 2, memory: memory || {}, files: savedFiles };
        const label = String(body.label || 'Manual checkpoint').slice(0, 100);
        await env.DB.prepare('INSERT INTO checkpoints (id, project_id, label, state_json, created_at) VALUES (?, ?, ?, ?, ?)')
          .bind(checkpointId, projectId, label, JSON.stringify(state), timestamp).run();
        checkpointStored = true;
        await pruneProjectCheckpoints(env, projectId);
        return json({ checkpoint: { id: checkpointId, label, created_at: timestamp }, filesIncluded: savedFiles.length }, 201);
      } catch (error) {
        if (!checkpointStored) {
          for (const file of savedFiles) await deleteStoredFile(env, file.snapshotKey);
        }
        throw error;
      }
    }
    match = path.match(/^\/api\/projects\/([^/]+)\/checkpoints\/([^/]+)\/restore$/);
    if (match && method === 'POST') {
      requireDb(env);
      const [, projectId, checkpointId] = match;
      if (!(await getProject(env, projectId))) return json({ error: 'Project not found.' }, 404);
      const checkpoint = await env.DB.prepare('SELECT * FROM checkpoints WHERE id = ? AND project_id = ?').bind(checkpointId, projectId).first();
      if (!checkpoint) return json({ error: 'Checkpoint not found.' }, 404);
      let snapshot = {};
      try { snapshot = JSON.parse(checkpoint.state_json || '{}'); } catch { snapshot = {}; }
      const hasFileSnapshots = snapshot.version >= 2 && Array.isArray(snapshot.files);
      if (hasFileSnapshots) {
        const savedFiles = snapshot.files;
        const snapshotObjects = [];
        for (const savedFile of savedFiles) {
          if (!savedFile.snapshotKey || !savedFile.id || !savedFile.r2_key) {
            return json({ error: 'This checkpoint has incomplete file data and cannot be restored.' }, 409);
          }
          const object = await getStoredFile(env, savedFile.snapshotKey);
          if (!object) return json({ error: `A saved copy of ${savedFile.name || 'a project file'} is missing. No files were changed.` }, 409);
          snapshotObjects.push({ savedFile, object });
        }
        const currentFiles = await env.DB.prepare('SELECT * FROM files WHERE project_id = ?').bind(projectId).all();
        const savedIds = new Set(savedFiles.map(file => file.id));
        for (const currentFile of currentFiles.results || []) {
          if (savedIds.has(currentFile.id)) continue;
          const versions = await env.DB.prepare('SELECT r2_key FROM file_versions WHERE file_id = ?').bind(currentFile.id).all();
          for (const version of versions.results || []) await deleteStoredFile(env, version.r2_key);
          await deleteStoredFile(env, currentFile.r2_key);
          await env.DB.prepare('DELETE FROM files WHERE id = ?').bind(currentFile.id).run();
        }
        const currentById = new Map((currentFiles.results || []).map(file => [file.id, file]));
        for (const { savedFile, object } of snapshotObjects) {
          const currentFile = currentById.get(savedFile.id);
          const targetKey = newFileKey(projectId, savedFile.id, 'checkpoint-restore');
          if (currentFile) {
            await env.DB.prepare('INSERT INTO file_versions (id, file_id, r2_key, created_at) VALUES (?, ?, ?, ?)')
              .bind(id(), currentFile.id, currentFile.r2_key, now()).run();
            await putStoredFile(env, targetKey, object.body, savedFile.content_type || 'application/octet-stream');
            await env.DB.prepare('UPDATE files SET name = ?, content_type = ?, size = ?, r2_key = ?, updated_at = ? WHERE id = ?')
              .bind(savedFile.name, savedFile.content_type, savedFile.size, targetKey, now(), savedFile.id).run();
            await pruneFileVersions(env, savedFile.id);
          } else {
            await putStoredFile(env, targetKey, object.body, savedFile.content_type || 'application/octet-stream');
            await env.DB.prepare('INSERT INTO files (id, project_id, name, content_type, size, r2_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
              .bind(savedFile.id, projectId, savedFile.name, savedFile.content_type, savedFile.size, targetKey, savedFile.created_at || now(), now()).run();
          }
        }
      }
      const memory = snapshot.memory || {};
      await env.DB.prepare(`INSERT INTO project_memory (project_id, summary, current_task, completed_json, decisions_json, next_steps_json, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(project_id) DO UPDATE SET summary=excluded.summary, current_task=excluded.current_task, completed_json=excluded.completed_json, decisions_json=excluded.decisions_json, next_steps_json=excluded.next_steps_json, updated_at=excluded.updated_at`)
        .bind(projectId, String(memory.summary || ''), String(memory.current_task || ''), String(memory.completed_json || '[]'), String(memory.decisions_json || '[]'), String(memory.next_steps_json || '[]'), now()).run();
      return json({ ok: true, filesRestored: hasFileSnapshots, restoredFiles: hasFileSnapshots ? snapshot.files.length : 0 });
    }
    match = path.match(/^\/api\/projects\/([^/]+)\/checkpoints\/([^/]+)$/);
    if (match && method === 'DELETE') {
      requireDb(env);
      const [, projectId, checkpointId] = match;
      const checkpoint = await env.DB.prepare('SELECT * FROM checkpoints WHERE id = ? AND project_id = ?').bind(checkpointId, projectId).first();
      if (checkpoint) {
        await deleteCheckpointFiles(env, checkpoint);
        await env.DB.prepare('DELETE FROM checkpoints WHERE id = ? AND project_id = ?').bind(checkpointId, projectId).run();
      }
      return json({ ok: true });
    }
    match = path.match(/^\/api\/projects\/([^/]+)\/handoff$/);
    if (match && method === 'GET') {
      requireDb(env);
      const [project, memory, conversations] = await Promise.all([
        getProject(env, match[1]),
        env.DB.prepare('SELECT * FROM project_memory WHERE project_id = ?').bind(match[1]).first(),
        env.DB.prepare('SELECT id, title, updated_at FROM conversations WHERE project_id = ? ORDER BY updated_at DESC, rowid DESC LIMIT 1').bind(match[1]).first(),
      ]);
      if (!project) return json({ error: 'Project not found.' }, 404);
      let recent = [];
      if (conversations) {
        const rows = await env.DB.prepare('SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 8').bind(conversations.id).all();
        recent = (rows.results || []).reverse();
      }
      return json({ project, memory, conversation: conversations, recentMessages: recent });
    }
    return json({ error: 'API route not found.' }, 404);
  } catch (error) {
    console.error('API error:', error?.message || error);
    return json({ error: error?.message || 'Unexpected server error.' }, 500);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return routeApi(request, env, ctx);
    if (env.ASSETS) return withSecurityHeaders(await env.ASSETS.fetch(request));
    return textResponse('AITHERIX assets are not built or configured. See SETUP.md.', 503, SECURITY_HEADERS);
  },
};
