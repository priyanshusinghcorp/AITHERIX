import {
  id, now, json, readJson, getCookie, getClientIp, normalizeEmail, isValidEmail,
  encode64, decode64,
} from './utils.js';
import {
  timingSafeEqual, sha256Base64, randomToken, randomOtpCode, signHmac, verifyHmac,
  hashPassword, verifyPassword,
} from './crypto.js';
import {
  isBrevoConfigured, sendOtpEmail, sendPasswordResetEmail, notifyAdminLoginEvent, notifyUserLoginSuccess,
} from './email.js';

const SESSION_COOKIE = 'maw_session';
const OAUTH_STATE_COOKIE = 'aitherix_oauth_state';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_FAILURES = 10;
const OTP_TTL_MS = 10 * 60 * 1000;
const RESET_TTL_MS = 15 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const REQUEST_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const REQUEST_MAX_ATTEMPTS = 6;

function cookieAttrs(request, maxAgeSec) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAgeSec}${secure}`;
}

export function clearSessionCookie(request) {
  return `${SESSION_COOKIE}=; ${cookieAttrs(request, 0)}`;
}

function setSessionCookie(request, rawToken) {
  return `${SESSION_COOKIE}=${rawToken}; ${cookieAttrs(request, Math.floor(SESSION_TTL_MS / 1000))}`;
}

export function getPublicAuthConfig(env) {
  const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  const githubEnabled = Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET);
  const emailEnabled = isBrevoConfigured(env);
  const turnstileSiteKey = env.TURNSTILE_SITE_KEY || '';
  const turnstileEnabled = Boolean(env.TURNSTILE_SECRET && turnstileSiteKey);
  const legacyPasswordEnabled = Boolean(env.APP_PASSWORD);
  const authEnabled = Boolean(env.SESSION_SECRET && (env.DB || legacyPasswordEnabled));
  const inviteOnly = Boolean((env.ALLOWED_EMAILS || '').trim());

  return {
    authEnabled,
    authRequired: Boolean(env.APP_PASSWORD || (env.DB && (googleEnabled || githubEnabled || env.MULTI_USER !== 'false'))),
    googleEnabled,
    githubEnabled,
    emailEnabled,
    turnstileEnabled,
    turnstileSiteKey: turnstileEnabled ? turnstileSiteKey : '',
    legacyPasswordEnabled,
    inviteOnly,
  };
}

function isEmailAllowedByEnv(env, email) {
  const raw = String(env.ALLOWED_EMAILS || '').trim();
  if (!raw) return true;
  const allow = new Set(raw.split(',').map(e => normalizeEmail(e)).filter(Boolean));
  return allow.has(normalizeEmail(email));
}

// Persistent D1 rate limiter scoped to any key (IP hash, email hash, OTP bucket, etc.).
export async function checkRateLimit(env, bucketKey, maxFailures = LOGIN_MAX_FAILURES, windowMs = LOGIN_WINDOW_MS) {
  if (!env.DB) throw new Error('The D1 database is not available for rate limiting.');
  const keyHash = await sha256Base64(bucketKey);
  const row = await env.DB.prepare('SELECT failures, window_started_at, blocked_until FROM login_rate_limits WHERE key_hash = ?').bind(keyHash).first();
  if (Math.random() < 0.05) {
    await env.DB.prepare('DELETE FROM login_rate_limits WHERE updated_at < ?').bind(Date.now() - 24 * 60 * 60 * 1000).run().catch(() => {});
  }
  const currentTime = Date.now();
  if (!row) return { keyHash, blocked: false, failures: 0 };
  if (Number(row.blocked_until || 0) > currentTime) return { keyHash, blocked: true, failures: Number(row.failures || 0) };
  if (currentTime - Number(row.window_started_at || 0) >= windowMs) {
    await env.DB.prepare('DELETE FROM login_rate_limits WHERE key_hash = ?').bind(keyHash).run();
    return { keyHash, blocked: false, failures: 0 };
  }
  return { keyHash, blocked: Number(row.failures || 0) >= maxFailures, failures: Number(row.failures || 0) };
}

export async function recordRateHit(env, keyHash, maxFailures = LOGIN_MAX_FAILURES, windowMs = LOGIN_WINDOW_MS) {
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
    keyHash, currentTime, currentTime,
    currentTime, windowMs,
    currentTime, windowMs, currentTime,
    currentTime, windowMs, maxFailures, currentTime + windowMs,
    currentTime
  ).run();
  const row = await env.DB.prepare('SELECT failures FROM login_rate_limits WHERE key_hash = ?').bind(keyHash).first();
  return Number(row?.failures || 0);
}

export async function clearRateLimit(env, keyHash) {
  await env.DB.prepare('DELETE FROM login_rate_limits WHERE key_hash = ?').bind(keyHash).run();
}

// Cloudflare Turnstile verification (fails closed when TURNSTILE_SECRET is set).
export async function verifyTurnstile(request, env, token, expectedAction) {
  if (!env.TURNSTILE_SECRET) return { ok: true, skipped: true };
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    return { ok: false, error: 'Please complete the security check and try again.' };
  }

  const reqHost = new URL(request.url).hostname.toLowerCase();
  const configuredHosts = String(env.TURNSTILE_HOSTNAMES || '')
    .split(',')
    .map(h => h.trim().toLowerCase())
    .filter(Boolean);
  const allowedHosts = new Set(configuredHosts.length ? configuredHosts : [reqHost]);

  let result;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: getClientIp(request),
      }),
    });
    if (!res.ok) throw new Error(`siteverify ${res.status}`);
    result = await res.json();
  } catch {
    return { ok: false, error: 'Security verification could not be completed. Please try again.' };
  }

  const hostOk = !result.hostname || allowedHosts.has(String(result.hostname).toLowerCase());
  const actionOk = !expectedAction || !result.action || result.action === expectedAction;
  if (!result.success || !hostOk || !actionOk) {
    return { ok: false, error: 'Security verification failed. Please retry.' };
  }
  return { ok: true };
}

async function recordLoginEvent(env, { userId = null, email = '', method, request, success, reason = '' }) {
  if (!env.DB) return;
  try {
    const ipHash = await sha256Base64(getClientIp(request));
    const ua = String(request.headers.get('User-Agent') || '').slice(0, 220);
    await env.DB.prepare(
      'INSERT INTO login_events (id, user_id, email, auth_method, ip_hash, user_agent, success, reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(id(), userId, normalizeEmail(email), method, ipHash, ua, success ? 1 : 0, String(reason).slice(0, 120), now()).run();
  } catch { /* non-fatal */ }
}

// Check if multi-user schema exists on this DB (keeps older minimal test DBs working cleanly).
// Only cache true so a transient D1 error never permanently disables auth on an isolate.
const dbHasUsersTable = new WeakMap();
export async function hasMultiUserSchema(env) {
  if (!env.DB) return false;
  if (dbHasUsersTable.get(env.DB) === true) return true;
  try {
    const row = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").bind().first();
    if (row) {
      dbHasUsersTable.set(env.DB, true);
      return true;
    }
    return false;
  } catch (err) {
    console.error('hasMultiUserSchema check failed:', err?.message || err);
    throw err;
  }
}

// Ensure the owner user row exists and owns any legacy rows with NULL user_id.
export async function ensureOwnerAccount(env) {
  if (!(await hasMultiUserSchema(env))) return null;
  const ownerEmail = normalizeEmail(env.OWNER_EMAIL || env.ADMIN_NOTIFICATION_EMAIL || 'owner@aitherix.local');
  let owner = await env.DB.prepare("SELECT * FROM users WHERE role = 'owner' LIMIT 1").bind().first();
  if (!owner) {
    owner = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(ownerEmail).first();
  }
  const timestamp = now();
  if (!owner) {
    const ownerId = id();
    await env.DB.prepare(
      "INSERT INTO users (id, email, name, role, email_verified, status, created_at, updated_at) VALUES (?, ?, ?, 'owner', 1, 'active', ?, ?)"
    ).bind(ownerId, ownerEmail, env.OWNER_NAME || 'Owner', timestamp, timestamp).run();
    owner = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(ownerId).first();
  } else if (owner.role !== 'owner') {
    await env.DB.prepare("UPDATE users SET role = 'owner', updated_at = ? WHERE id = ?").bind(timestamp, owner.id).run();
    owner.role = 'owner';
  }
  await claimLegacyRowsForUser(env, owner.id);
  return owner;
}

export async function claimLegacyRowsForUser(env, userId) {
  if (!env.DB || !userId) return;
  for (const table of ['projects', 'conversations', 'files', 'checkpoints']) {
    try {
      await env.DB.prepare(`UPDATE ${table} SET user_id = ? WHERE user_id IS NULL`).bind(userId).run();
    } catch { /* ignore if column missing on legacy test schema */ }
  }
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name || user.email.split('@')[0],
    avatarUrl: user.avatar_url || '',
    role: user.role || 'user',
    emailVerified: Boolean(user.email_verified),
    hasPassword: Boolean(user.password_hash),
    createdAt: user.created_at,
    lastLoginAt: user.last_login_at,
  };
}

export async function createSession(env, user, request, authMethod = 'password') {
  const rawToken = randomToken(32);
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const timestamp = now();
  if (await hasMultiUserSchema(env)) {
    const sessionId = id();
    const tokenHash = await sha256Base64(rawToken);
    const ipHash = await sha256Base64(getClientIp(request));
    const ua = String(request.headers.get('User-Agent') || '').slice(0, 220);
    await env.DB.prepare(
      'INSERT INTO sessions (id, user_id, token_hash, auth_method, ip_hash, user_agent, created_at, last_seen_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(sessionId, user.id, tokenHash, authMethod, ipHash, ua, timestamp, timestamp, expiresAt).run();
    await env.DB.prepare('UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?').bind(timestamp, timestamp, user.id).run();
    return { token: `s_${rawToken}`, sessionId, cookie: setSessionCookie(request, `s_${rawToken}`) };
  }

  // Fallback signed cookie for legacy single-user deployments without migration 0005.
  if (!env.SESSION_SECRET) throw new Error('SESSION_SECRET is missing.');
  const payload = encode64(new TextEncoder().encode(JSON.stringify({ exp: expiresAt })));
  const signature = await signHmac(payload, env.SESSION_SECRET);
  return { token: `${payload}.${signature}`, sessionId: 'legacy', cookie: setSessionCookie(request, `${payload}.${signature}`) };
}

export async function getAuthSession(request, env) {
  const token = getCookie(request, SESSION_COOKIE);
  let multiUser = false;
  try {
    multiUser = await hasMultiUserSchema(env);
  } catch {
    // Fail closed if the database cannot verify schema state.
    return null;
  }

  if (!token) {
    if (!env.APP_PASSWORD && !multiUser) {
      return { authenticated: true, user: { id: 'local', email: 'local@aitherix.local', name: 'Local', role: 'owner' }, sessionId: 'local' };
    }
    return null;
  }

  // New D1-backed revocable session token.
  if (token.startsWith('s_') && multiUser) {
    const raw = token.slice(2);
    const tokenHash = await sha256Base64(raw);
    const row = await env.DB.prepare(`
      SELECT s.id AS session_id, s.expires_at, s.revoked_at, s.auth_method, u.*
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?
    `).bind(tokenHash).first();
    if (!row || row.revoked_at || Number(row.expires_at) <= Date.now() || row.status !== 'active') return null;
    // Update last_seen gently at most every 5 min (fire and forget ignored if unavailable).
    return {
      authenticated: true,
      sessionId: row.session_id,
      authMethod: row.auth_method,
      user: row,
    };
  }

  // Legacy HMAC session cookie fallback.
  if (env.SESSION_SECRET && token.includes('.')) {
    const [payload, signature] = token.split('.');
    if (!payload || !signature || !(await verifyHmac(payload, signature, env.SESSION_SECRET))) return null;
    try {
      const parsed = JSON.parse(new TextDecoder().decode(decode64(payload)));
      if (parsed.exp <= Date.now()) return null;
      const owner = (await hasMultiUserSchema(env)) ? await ensureOwnerAccount(env) : { id: 'owner', email: 'owner@aitherix.local', name: 'Owner', role: 'owner' };
      return { authenticated: true, sessionId: 'legacy', authMethod: 'password', user: owner };
    } catch {
      return null;
    }
  }
  return null;
}

export async function revokeCurrentSession(request, env) {
  const token = getCookie(request, SESSION_COOKIE);
  if (token?.startsWith('s_') && (await hasMultiUserSchema(env))) {
    const tokenHash = await sha256Base64(token.slice(2));
    await env.DB.prepare('UPDATE sessions SET revoked_at = ? WHERE token_hash = ?').bind(Date.now(), tokenHash).run();
  }
}

export async function revokeAllUserSessions(env, userId, exceptSessionId = null) {
  if (!(await hasMultiUserSchema(env)) || !userId) return;
  if (exceptSessionId) {
    await env.DB.prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND id != ? AND revoked_at IS NULL')
      .bind(Date.now(), userId, exceptSessionId).run();
  } else {
    await env.DB.prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL')
      .bind(Date.now(), userId).run();
  }
}

async function createEmailToken(env, { userId = null, email, purpose, code, ttlMs }) {
  const tokenHash = await sha256Base64(`${purpose}:${normalizeEmail(email)}:${code}`);
  // Invalidate prior unused tokens for the same email + purpose.
  await env.DB.prepare('UPDATE email_tokens SET consumed_at = ? WHERE email = ? AND purpose = ? AND consumed_at IS NULL')
    .bind(Date.now(), normalizeEmail(email), purpose).run();
  const tokenId = id();
  await env.DB.prepare(
    'INSERT INTO email_tokens (id, user_id, email, purpose, token_hash, attempts, expires_at, created_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?)'
  ).bind(tokenId, userId, normalizeEmail(email), purpose, tokenHash, Date.now() + ttlMs, now()).run();
  return tokenId;
}

async function verifyEmailToken(env, { email, purpose, code }) {
  const cleanEmail = normalizeEmail(email);
  const row = await env.DB.prepare(
    'SELECT * FROM email_tokens WHERE email = ? AND purpose = ? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1'
  ).bind(cleanEmail, purpose).first();
  if (!row) return { ok: false, error: 'Code is invalid or expired. Please request a new one.' };
  if (Number(row.expires_at) <= Date.now()) return { ok: false, error: 'Code has expired. Please request a new one.' };
  if (Number(row.attempts) >= OTP_MAX_ATTEMPTS) return { ok: false, error: 'Too many incorrect attempts. Request a new code.' };

  const suppliedHash = await sha256Base64(`${purpose}:${cleanEmail}:${String(code || '').trim()}`);
  if (!timingSafeEqual(suppliedHash, row.token_hash)) {
    await env.DB.prepare('UPDATE email_tokens SET attempts = attempts + 1 WHERE id = ?').bind(row.id).run();
    return { ok: false, error: 'Incorrect code.' };
  }
  await env.DB.prepare('UPDATE email_tokens SET consumed_at = ? WHERE id = ?').bind(Date.now(), row.id).run();
  return { ok: true, token: row };
}

function validatePasswordStrength(password) {
  const p = String(password || '');
  if (p.length < 8) return 'Password must be at least 8 characters long.';
  if (p.length > 128) return 'Password is too long.';
  return null;
}

async function getOAuthStateSecret(env) {
  const s = env.SESSION_SECRET || env.API_VAULT_SECRET;
  if (!s) throw new Error('SESSION_SECRET is required for OAuth.');
  return s;
}

// Handle all /api/auth/* routes. Returns null if path isn't handled here.
export async function handleAuthRoute(request, env, ctx, session) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  if (path === '/api/auth/config' && method === 'GET') {
    return json(getPublicAuthConfig(env));
  }

  if (path === '/api/auth/status' && method === 'GET') {
    const cfg = getPublicAuthConfig(env);
    return json({
      ...cfg,
      authenticated: Boolean(session?.authenticated),
      user: sanitizeUser(session?.user),
    });
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    await revokeCurrentSession(request, env);
    return json({ ok: true }, 200, { 'set-cookie': clearSessionCookie(request) });
  }

  // Check whether an email already exists so the UI can show login password or signup name.
  if (path === '/api/auth/check-email' && method === 'POST') {
    if (!(await hasMultiUserSchema(env))) return json({ error: 'Database migrations are required. Run npm run db:remote.' }, 503);
    const body = await readJson(request);
    const email = normalizeEmail(body.email);
    if (!isValidEmail(email)) return json({ error: 'Enter a valid email address.' }, 400);

    const ipKey = `check_email:ip:${getClientIp(request)}`;
    const ipLimit = await checkRateLimit(env, ipKey, 40, REQUEST_LIMIT_WINDOW_MS);
    if (ipLimit.blocked) return json({ error: 'Too many requests. Please wait a few minutes.' }, 429);
    await recordRateHit(env, ipLimit.keyHash, 40, REQUEST_LIMIT_WINDOW_MS);

    const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    return json({ ok: true, exists: Boolean(existing) });
  }

  // Register (email + password)
  if (path === '/api/auth/register' && method === 'POST') {
    if (!(await hasMultiUserSchema(env))) return json({ error: 'Database migrations are required. Run npm run db:remote.' }, 503);
    const body = await readJson(request);
    const email = normalizeEmail(body.email);
    const name = String(body.name || '').trim().slice(0, 80);
    const password = String(body.password || '');

    const turnstile = await verifyTurnstile(request, env, body.turnstileToken, 'signup');
    if (!turnstile.ok) return json({ error: turnstile.error }, 403);

    const ipKey = `signup:ip:${getClientIp(request)}`;
    const ipLimit = await checkRateLimit(env, ipKey, REQUEST_MAX_ATTEMPTS * 2, REQUEST_LIMIT_WINDOW_MS);
    if (ipLimit.blocked) return json({ error: 'Too many registration attempts. Please wait 10 minutes.' }, 429);

    if (!isValidEmail(email)) return json({ error: 'Enter a valid email address.' }, 400);
    if (!isEmailAllowedByEnv(env, email)) return json({ error: 'This workspace is currently invite-only.' }, 403);
    const pwErr = validatePasswordStrength(password);
    if (pwErr) return json({ error: pwErr }, 400);

    await recordRateHit(env, ipLimit.keyHash, REQUEST_MAX_ATTEMPTS * 2, REQUEST_LIMIT_WINDOW_MS);

    const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    if (existing) {
      return json({ error: 'An account with this email already exists. Sign in instead.' }, 409);
    }

    const userId = id();
    const timestamp = now();
    const passwordHash = await hashPassword(password);
    const verified = isBrevoConfigured(env) ? 0 : 1;
    const ownerEmail = env.OWNER_EMAIL ? normalizeEmail(env.OWNER_EMAIL) : '';
    const roleExpr = ownerEmail
      ? "CASE WHEN ? = ? AND NOT EXISTS(SELECT 1 FROM users WHERE role = 'owner') THEN 'owner' ELSE 'user' END"
      : "CASE WHEN NOT EXISTS(SELECT 1 FROM users WHERE role = 'owner') THEN 'owner' ELSE 'user' END";
    const roleBinds = ownerEmail ? [email, ownerEmail] : [];

    await env.DB.prepare(
      `INSERT INTO users (id, email, name, password_hash, role, email_verified, status, created_at, updated_at) VALUES (?, ?, ?, ?, ${roleExpr}, ?, ?, ?, ?)`
    ).bind(userId, email, name || email.split('@')[0], passwordHash, ...roleBinds, verified, 'active', timestamp, timestamp).run();

    const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
    if (user?.role === 'owner') await claimLegacyRowsForUser(env, userId);
    await recordLoginEvent(env, { userId, email, method: 'email_signup', request, success: true });
    notifyAdminLoginEvent(env, ctx, { eventType: 'signup', user, method: 'email', userAgent: request.headers.get('User-Agent') });
    notifyUserLoginSuccess(env, ctx, { eventType: 'signup', user, method: 'email', userAgent: request.headers.get('User-Agent') });

    if (isBrevoConfigured(env)) {
      const code = randomOtpCode(6);
      await createEmailToken(env, { userId, email, purpose: 'verify_email', code, ttlMs: OTP_TTL_MS });
      await sendOtpEmail(env, email, code, 'verify_email').catch(err => {
        console.error('Verification email send failed:', err?.message || err);
      });
    }

    const createdSession = await createSession(env, user, request, 'email');
    return json({
      ok: true,
      user: sanitizeUser(user),
      verificationRequired: !verified,
    }, 201, { 'set-cookie': createdSession.cookie });
  }

  // Login (email + password, or legacy owner password)
  if (path === '/api/auth/login' && method === 'POST') {
    const body = await readJson(request);
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');

    // Legacy single-password owner login (kept for backward compatibility & existing tests).
    if (!email) {
      if (!env.APP_PASSWORD) return json({ ok: true, authRequired: false, message: 'Password protection is not configured.' });
      if (!env.SESSION_SECRET) return json({ error: 'SESSION_SECRET is missing. Configure it before enabling password login.' }, 500);
      let rateLimit;
      try {
        rateLimit = await checkRateLimit(env, `ip:${getClientIp(request)}`, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
      } catch {
        return json({ error: 'Login protection is unavailable because the rate-limit database is not ready. Apply the latest D1 migrations and try again.' }, 503);
      }
      if (rateLimit.blocked) return json({ error: 'Too many failed login attempts. Please wait 10 minutes before trying again.' }, 429);
      if (!timingSafeEqual(password, env.APP_PASSWORD)) {
        const failures = await recordRateHit(env, rateLimit.keyHash, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
        await recordLoginEvent(env, { email: 'owner', method: 'password', request, success: false, reason: 'bad_password' });
        return failures >= LOGIN_MAX_FAILURES
          ? json({ error: 'Too many failed login attempts. Please wait 10 minutes before trying again.' }, 429)
          : json({ error: 'Incorrect password.' }, 401);
      }
      await clearRateLimit(env, rateLimit.keyHash);
      const owner = (await hasMultiUserSchema(env))
        ? await ensureOwnerAccount(env)
        : { id: 'owner', email: env.OWNER_EMAIL || 'owner@aitherix.local', name: 'Owner', role: 'owner' };
      const created = await createSession(env, owner, request, 'password');
      await recordLoginEvent(env, { userId: owner.id, email: owner.email, method: 'password', request, success: true });
      notifyAdminLoginEvent(env, ctx, { eventType: 'login', user: owner, method: 'workspace_password', userAgent: request.headers.get('User-Agent') });
      notifyUserLoginSuccess(env, ctx, { eventType: 'login', user: owner, method: 'workspace_password', userAgent: request.headers.get('User-Agent') });
      return json({ ok: true, authRequired: true, user: sanitizeUser(owner) }, 200, { 'set-cookie': created.cookie });
    }

    // Email + password login.
    if (!(await hasMultiUserSchema(env))) return json({ error: 'Database migrations are required. Run npm run db:remote.' }, 503);
    const turnstile = await verifyTurnstile(request, env, body.turnstileToken, 'login');
    if (!turnstile.ok) return json({ error: turnstile.error }, 403);

    const ipLimit = await checkRateLimit(env, `login:ip:${getClientIp(request)}`, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
    const emailLimit = await checkRateLimit(env, `login:email:${email}`, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
    if (ipLimit.blocked || emailLimit.blocked) {
      return json({ error: 'Too many failed login attempts. Please wait 10 minutes before trying again.' }, 429);
    }

    const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    if (!user || !user.password_hash || !(await verifyPassword(password, user.password_hash))) {
      await recordRateHit(env, ipLimit.keyHash, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
      await recordRateHit(env, emailLimit.keyHash, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
      await recordLoginEvent(env, { userId: user?.id || null, email, method: 'email', request, success: false, reason: 'invalid_credentials' });
      return json({ error: 'Invalid email or password.' }, 401);
    }
    if (user.status !== 'active') return json({ error: 'This account has been suspended.' }, 403);

    await clearRateLimit(env, ipLimit.keyHash);
    await clearRateLimit(env, emailLimit.keyHash);
    const created = await createSession(env, user, request, 'email');
    await recordLoginEvent(env, { userId: user.id, email: user.email, method: 'email', request, success: true });
    notifyAdminLoginEvent(env, ctx, { eventType: 'login', user, method: 'email', userAgent: request.headers.get('User-Agent') });
    notifyUserLoginSuccess(env, ctx, { eventType: 'login', user, method: 'email', userAgent: request.headers.get('User-Agent') });
    return json({ ok: true, authRequired: true, user: sanitizeUser(user) }, 200, { 'set-cookie': created.cookie });
  }

  // Request email OTP (passwordless sign-in or email verification)
  if (path === '/api/auth/otp/request' && method === 'POST') {
    if (!(await hasMultiUserSchema(env))) return json({ error: 'Database migrations are required.' }, 503);
    if (!isBrevoConfigured(env)) return json({ error: 'Email OTP is not configured on this server yet.' }, 503);
    const body = await readJson(request);
    const purpose = body.purpose === 'verify_email' ? 'verify_email' : 'login_otp';
    const email = purpose === 'verify_email' && session?.user?.email
      ? normalizeEmail(session.user.email)
      : normalizeEmail(body.email);

    const turnstile = await verifyTurnstile(request, env, body.turnstileToken, 'otp');
    if (!turnstile.ok) return json({ error: turnstile.error }, 403);
    if (!isValidEmail(email)) return json({ error: 'Enter a valid email address.' }, 400);
    if (!isEmailAllowedByEnv(env, email)) return json({ error: 'This workspace is currently invite-only.' }, 403);

    const limitKey = `otp:${getClientIp(request)}:${email}`;
    const emailLimitKey = `otp:email:${email}`;
    const [limit, emailLimit] = await Promise.all([
      checkRateLimit(env, limitKey, REQUEST_MAX_ATTEMPTS, REQUEST_LIMIT_WINDOW_MS),
      checkRateLimit(env, emailLimitKey, REQUEST_MAX_ATTEMPTS * 2, REQUEST_LIMIT_WINDOW_MS),
    ]);
    if (limit.blocked || emailLimit.blocked) return json({ error: 'Too many OTP requests. Please wait 10 minutes.' }, 429);
    await Promise.all([
      recordRateHit(env, limit.keyHash, REQUEST_MAX_ATTEMPTS, REQUEST_LIMIT_WINDOW_MS),
      recordRateHit(env, emailLimit.keyHash, REQUEST_MAX_ATTEMPTS * 2, REQUEST_LIMIT_WINDOW_MS),
    ]);

    const user = await env.DB.prepare('SELECT id, email, status FROM users WHERE email = ?').bind(email).first();
    if (user && user.status !== 'active') return json({ ok: true, message: 'If the account is eligible, a code has been sent.' });
    const code = randomOtpCode(6);
    await createEmailToken(env, { userId: user?.id || null, email, purpose, code, ttlMs: OTP_TTL_MS });
    await sendOtpEmail(env, email, code, purpose);
    return json({ ok: true, message: 'A 6-digit verification code has been sent to your email.' });
  }

  // Verify email OTP
  if (path === '/api/auth/otp/verify' && method === 'POST') {
    if (!(await hasMultiUserSchema(env))) return json({ error: 'Database migrations are required.' }, 503);
    const body = await readJson(request);
    const purpose = body.purpose === 'verify_email' ? 'verify_email' : 'login_otp';
    const email = purpose === 'verify_email' && session?.user?.email
      ? normalizeEmail(session.user.email)
      : normalizeEmail(body.email);
    const code = String(body.code || '').trim();
    if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
      return json({ error: 'Enter a valid email and 6-digit code.' }, 400);
    }

    const verifyKey = `otp_verify:${getClientIp(request)}:${email}`;
    const verifyLimit = await checkRateLimit(env, verifyKey, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
    if (verifyLimit.blocked) return json({ error: 'Too many verification attempts. Please wait 10 minutes.' }, 429);

    const check = await verifyEmailToken(env, { email, purpose, code });
    if (!check.ok) {
      await recordRateHit(env, verifyLimit.keyHash, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
      return json({ error: check.error }, 400);
    }
    await clearRateLimit(env, verifyLimit.keyHash);

    let user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    if (purpose === 'verify_email') {
      if (!user) return json({ error: 'Account not found.' }, 404);
      await env.DB.prepare('UPDATE users SET email_verified = 1, updated_at = ? WHERE id = ?').bind(now(), user.id).run();
      user.email_verified = 1;
      return json({ ok: true, user: sanitizeUser(user) });
    }

    let isNew = false;
    if (!user) {
      if (!isEmailAllowedByEnv(env, email)) return json({ error: 'This workspace is currently invite-only.' }, 403);
      const ownerExists = await env.DB.prepare("SELECT id FROM users WHERE role = 'owner' LIMIT 1").bind().first();
      const isOwner = !ownerExists && (!env.OWNER_EMAIL || normalizeEmail(env.OWNER_EMAIL) === email);
      const userId = id();
      const timestamp = now();
      await env.DB.prepare(
        'INSERT INTO users (id, email, name, role, email_verified, status, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?, ?)'
      ).bind(userId, email, email.split('@')[0], isOwner ? 'owner' : 'user', 'active', timestamp, timestamp).run();
      if (isOwner) await claimLegacyRowsForUser(env, userId);
      user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
      isNew = true;
    } else {
      if (user.status !== 'active') return json({ error: 'This account has been suspended.' }, 403);
      if (!user.email_verified) {
        await env.DB.prepare('UPDATE users SET email_verified = 1, updated_at = ? WHERE id = ?').bind(now(), user.id).run();
        user.email_verified = 1;
      }
    }

    const created = await createSession(env, user, request, 'email_otp');
    await recordLoginEvent(env, { userId: user.id, email: user.email, method: 'email_otp', request, success: true });
    notifyAdminLoginEvent(env, ctx, { eventType: isNew ? 'signup' : 'login', user, method: 'email_otp', userAgent: request.headers.get('User-Agent') });
    notifyUserLoginSuccess(env, ctx, { eventType: isNew ? 'signup' : 'login', user, method: 'email_otp', userAgent: request.headers.get('User-Agent') });
    return json({ ok: true, user: sanitizeUser(user) }, 200, { 'set-cookie': created.cookie });
  }

  // Forgot password
  if (path === '/api/auth/password/forgot' && method === 'POST') {
    if (!(await hasMultiUserSchema(env))) return json({ error: 'Database migrations are required.' }, 503);
    if (!isBrevoConfigured(env)) return json({ error: 'Password reset emails are not configured yet.' }, 503);
    const body = await readJson(request);
    const email = normalizeEmail(body.email);

    const turnstile = await verifyTurnstile(request, env, body.turnstileToken, 'reset');
    if (!turnstile.ok) return json({ error: turnstile.error }, 403);
    if (!isValidEmail(email)) return json({ error: 'Enter a valid email address.' }, 400);

    const limitKey = `reset:${getClientIp(request)}:${email}`;
    const emailLimitKey = `reset:email:${email}`;
    const [limit, emailLimit] = await Promise.all([
      checkRateLimit(env, limitKey, REQUEST_MAX_ATTEMPTS, REQUEST_LIMIT_WINDOW_MS),
      checkRateLimit(env, emailLimitKey, REQUEST_MAX_ATTEMPTS * 2, REQUEST_LIMIT_WINDOW_MS),
    ]);
    if (limit.blocked || emailLimit.blocked) return json({ error: 'Too many reset requests. Please wait 10 minutes.' }, 429);
    await Promise.all([
      recordRateHit(env, limit.keyHash, REQUEST_MAX_ATTEMPTS, REQUEST_LIMIT_WINDOW_MS),
      recordRateHit(env, emailLimit.keyHash, REQUEST_MAX_ATTEMPTS * 2, REQUEST_LIMIT_WINDOW_MS),
    ]);

    const user = await env.DB.prepare('SELECT id, email, status FROM users WHERE email = ?').bind(email).first();
    if (user && user.status === 'active') {
      const code = randomOtpCode(6);
      await createEmailToken(env, { userId: user.id, email, purpose: 'reset_password', code, ttlMs: RESET_TTL_MS });
      const resetUrl = `${url.origin}/?reset=1&email=${encodeURIComponent(email)}`;
      await sendPasswordResetEmail(env, email, code, resetUrl).catch(err => {
        console.error('Password reset email error:', err?.message || err);
      });
    }
    // Always return the same message to prevent account enumeration.
    return json({ ok: true, message: 'If an account exists for that email, a 6-digit reset code has been sent.' });
  }

  // Reset password with code
  if (path === '/api/auth/password/reset' && method === 'POST') {
    if (!(await hasMultiUserSchema(env))) return json({ error: 'Database migrations are required.' }, 503);
    const body = await readJson(request);
    const email = normalizeEmail(body.email);
    const code = String(body.code || '').trim();
    const newPassword = String(body.password || '');

    if (!isValidEmail(email) || !/^\d{6}$/.test(code)) return json({ error: 'Enter your email and the 6-digit reset code.' }, 400);
    const pwErr = validatePasswordStrength(newPassword);
    if (pwErr) return json({ error: pwErr }, 400);

    const resetKey = `reset_verify:${getClientIp(request)}:${email}`;
    const resetLimit = await checkRateLimit(env, resetKey, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
    if (resetLimit.blocked) return json({ error: 'Too many reset attempts. Please wait 10 minutes.' }, 429);

    const check = await verifyEmailToken(env, { email, purpose: 'reset_password', code });
    if (!check.ok) {
      await recordRateHit(env, resetLimit.keyHash, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
      return json({ error: check.error }, 400);
    }
    await clearRateLimit(env, resetLimit.keyHash);

    const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    if (!user || user.status !== 'active') return json({ error: 'Account not found or suspended.' }, 403);
    const passwordHash = await hashPassword(newPassword);
    await env.DB.prepare('UPDATE users SET password_hash = ?, email_verified = 1, updated_at = ? WHERE id = ?')
      .bind(passwordHash, now(), user.id).run();
    await env.DB.prepare("UPDATE email_tokens SET consumed_at = ? WHERE email = ? AND purpose = 'reset_password' AND consumed_at IS NULL")
      .bind(Date.now(), email).run();
    // Kill all existing sessions on password reset.
    await revokeAllUserSessions(env, user.id);
    const created = await createSession(env, user, request, 'password_reset');
    return json({ ok: true, user: sanitizeUser({ ...user, password_hash: passwordHash, email_verified: 1 }) }, 200, { 'set-cookie': created.cookie });
  }

  // Start Google / GitHub OAuth (?mode=link links to the signed-in account)
  const oauthStart = path.match(/^\/api\/auth\/oauth\/(google|github)$/);
  if (oauthStart && method === 'GET') {
    const provider = oauthStart[1];
    const mode = url.searchParams.get('mode') === 'link' ? 'link' : 'login';
    if (mode === 'link' && !session?.authenticated) {
      return json({ error: 'Sign in first before linking an account.' }, 401);
    }
    if (provider === 'google' && (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET)) {
      return json({ error: 'Google OAuth is not configured on this server yet.' }, 503);
    }
    if (provider === 'github' && (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET)) {
      return json({ error: 'GitHub OAuth is not configured on this server yet.' }, 503);
    }
    const secret = await getOAuthStateSecret(env);
    const nonce = randomToken(16);
    const verifier = randomToken(32);
    const stateObj = {
      p: provider,
      m: mode,
      u: mode === 'link' ? session.user.id : null,
      n: nonce,
      exp: Date.now() + 10 * 60 * 1000,
    };
    const encodedState = encode64(new TextEncoder().encode(JSON.stringify(stateObj)));
    const stateSig = await signHmac(encodedState, secret);
    const stateParam = `${encodedState}.${stateSig}`;
    const redirectUri = `${url.origin}/api/auth/oauth/${provider}/callback`;

    const cookiePayload = encode64(new TextEncoder().encode(JSON.stringify({ n: nonce, v: verifier })));
    const cookieSig = await signHmac(cookiePayload, secret);
    const stateCookie = `${OAUTH_STATE_COOKIE}=${cookiePayload}.${cookieSig}; ${cookieAttrs(request, 600)}`;

    let authUrl;
    if (provider === 'google') {
      const challenge = await sha256Base64(verifier);
      const params = new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        state: stateParam,
        code_challenge: challenge,
        code_challenge_method: 'S256',
        prompt: 'select_account',
      });
      authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    } else {
      const params = new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID,
        redirect_uri: redirectUri,
        scope: 'read:user user:email',
        state: stateParam,
      });
      authUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;
    }
    return new Response(null, { status: 302, headers: { location: authUrl, 'set-cookie': stateCookie } });
  }

  // OAuth callback (Google / GitHub)
  const oauthCallback = path.match(/^\/api\/auth\/oauth\/(google|github)\/callback$/);
  if (oauthCallback && method === 'GET') {
    const provider = oauthCallback[1];
    const clearState = `${OAUTH_STATE_COOKIE}=; ${cookieAttrs(request, 0)}`;
    const failRedirect = code => new Response(null, {
      status: 302,
      headers: { location: `/?auth_error=${encodeURIComponent(code)}`, 'set-cookie': clearState },
    });

    try {
      const code = url.searchParams.get('code');
      const stateParam = url.searchParams.get('state') || '';
      const rawCookie = getCookie(request, OAUTH_STATE_COOKIE);
      if (!code || !stateParam || !rawCookie) return failRedirect('oauth_invalid_state');

      const secret = await getOAuthStateSecret(env);
      const [encState, stateSig] = stateParam.split('.');
      const [encCookie, cookieSig] = rawCookie.split('.');
      if (!encState || !stateSig || !(await verifyHmac(encState, stateSig, secret))) return failRedirect('oauth_invalid_state');
      if (!encCookie || !cookieSig || !(await verifyHmac(encCookie, cookieSig, secret))) return failRedirect('oauth_invalid_state');

      const stateData = JSON.parse(new TextDecoder().decode(decode64(encState)));
      const cookieData = JSON.parse(new TextDecoder().decode(decode64(encCookie)));
      if (stateData.p !== provider || stateData.n !== cookieData.n || Number(stateData.exp) < Date.now()) {
        return failRedirect('oauth_expired');
      }

      const redirectUri = `${url.origin}/api/auth/oauth/${provider}/callback`;
      let profile;
      if (provider === 'google') {
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'content-type': 'application/x-www-form-urlencoded' },
          signal: AbortSignal.timeout(10000),
          body: new URLSearchParams({
            client_id: env.GOOGLE_CLIENT_ID,
            client_secret: env.GOOGLE_CLIENT_SECRET,
            code,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code',
            code_verifier: cookieData.v,
          }),
        });
        const tokenData = await tokenRes.json().catch(() => ({}));
        if (!tokenRes.ok || !tokenData.access_token) return failRedirect('oauth_token_failed');
        const infoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
          signal: AbortSignal.timeout(10000),
        });
        const info = await infoRes.json().catch(() => ({}));
        if (!infoRes.ok || !info.sub || !info.email || !info.email_verified) return failRedirect('oauth_email_unverified');
        profile = {
          providerUserId: String(info.sub),
          email: normalizeEmail(info.email),
          name: String(info.name || info.email.split('@')[0]).slice(0, 80),
          avatarUrl: String(info.picture || '').slice(0, 500),
          emailVerified: true,
        };
      } else {
        const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
          method: 'POST',
          headers: { accept: 'application/json', 'content-type': 'application/json' },
          signal: AbortSignal.timeout(10000),
          body: JSON.stringify({
            client_id: env.GITHUB_CLIENT_ID,
            client_secret: env.GITHUB_CLIENT_SECRET,
            code,
            redirect_uri: redirectUri,
          }),
        });
        const tokenData = await tokenRes.json().catch(() => ({}));
        if (!tokenRes.ok || !tokenData.access_token) return failRedirect('oauth_token_failed');
        const ghHeaders = {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'AITHERIX',
        };
        const [userRes, emailsRes] = await Promise.all([
          fetch('https://api.github.com/user', { headers: ghHeaders, signal: AbortSignal.timeout(10000) }),
          fetch('https://api.github.com/user/emails', { headers: ghHeaders, signal: AbortSignal.timeout(10000) }),
        ]);
        const ghUser = await userRes.json().catch(() => ({}));
        const ghEmails = await emailsRes.json().catch(() => []);
        if (!userRes.ok || !ghUser.id) return failRedirect('oauth_profile_failed');
        const verifiedList = Array.isArray(ghEmails) ? ghEmails.filter(e => e.verified && e.email) : [];
        const realList = verifiedList.filter(e => !/@users\.noreply\.github\.com$/i.test(e.email));
        const chosen = realList.find(e => e.primary) || realList[0] || verifiedList.find(e => e.primary) || verifiedList[0];
        if (!chosen) return failRedirect('oauth_email_unverified');
        profile = {
          providerUserId: String(ghUser.id),
          email: normalizeEmail(chosen.email),
          name: String(ghUser.name || ghUser.login || chosen.email.split('@')[0]).slice(0, 80),
          avatarUrl: String(ghUser.avatar_url || '').slice(0, 500),
          emailVerified: true,
        };
      }

      if (!(await hasMultiUserSchema(env))) return failRedirect('db_not_migrated');

      // Explicit link mode for an already authenticated user.
      if (stateData.m === 'link') {
        if (!session?.authenticated || session.user.id !== stateData.u) return failRedirect('link_session_mismatch');
        const existingLink = await env.DB.prepare(
          'SELECT user_id FROM oauth_accounts WHERE provider = ? AND provider_user_id = ?'
        ).bind(provider, profile.providerUserId).first();
        if (existingLink && existingLink.user_id !== session.user.id) {
          return failRedirect('oauth_already_linked_other');
        }
        if (!existingLink) {
          await env.DB.prepare(
            'INSERT INTO oauth_accounts (id, user_id, provider, provider_user_id, email, created_at) VALUES (?, ?, ?, ?, ?, ?)'
          ).bind(id(), session.user.id, provider, profile.providerUserId, profile.email, now()).run();
        }
        return new Response(null, {
          status: 302,
          headers: { location: `/?linked=${provider}`, 'set-cookie': clearState },
        });
      }

      // Standard sign-in / sign-up.
      const linked = await env.DB.prepare(
        'SELECT u.* FROM oauth_accounts oa JOIN users u ON u.id = oa.user_id WHERE oa.provider = ? AND oa.provider_user_id = ?'
      ).bind(provider, profile.providerUserId).first();

      let user = linked;
      let isNew = false;
      if (!user) {
        // Prevent insecure automatic merging if an account with the same email already exists!
        const sameEmailUser = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(profile.email).first();
        if (sameEmailUser) {
          return failRedirect('account_exists_link_required');
        }
        if (!isEmailAllowedByEnv(env, profile.email)) {
          return failRedirect('invite_only');
        }
        const ownerExists = await env.DB.prepare("SELECT id FROM users WHERE role = 'owner' LIMIT 1").bind().first();
        const isOwner = !ownerExists && (!env.OWNER_EMAIL || normalizeEmail(env.OWNER_EMAIL) === profile.email);
        const userId = id();
        const timestamp = now();
        await env.DB.prepare(
          'INSERT INTO users (id, email, name, avatar_url, role, email_verified, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)'
        ).bind(userId, profile.email, profile.name, profile.avatarUrl, isOwner ? 'owner' : 'user', 'active', timestamp, timestamp).run();
        await env.DB.prepare(
          'INSERT INTO oauth_accounts (id, user_id, provider, provider_user_id, email, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        ).bind(id(), userId, provider, profile.providerUserId, profile.email, timestamp).run();
        if (isOwner) await claimLegacyRowsForUser(env, userId);
        user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
        isNew = true;
      } else if (user.status !== 'active') {
        return failRedirect('account_suspended');
      }

      const created = await createSession(env, user, request, provider);
      await recordLoginEvent(env, { userId: user.id, email: user.email || profile.email, method: provider, request, success: true });
      notifyAdminLoginEvent(env, ctx, { eventType: isNew ? 'signup' : 'login', user, method: provider, userAgent: request.headers.get('User-Agent'), oauthEmail: profile.email });
      notifyUserLoginSuccess(env, ctx, { eventType: isNew ? 'signup' : 'login', user, method: provider, userAgent: request.headers.get('User-Agent') });

      const headers = new Headers();
      headers.append('set-cookie', clearState);
      headers.append('set-cookie', created.cookie);
      headers.set('location', '/');
      return new Response(null, { status: 302, headers });
    } catch (err) {
      console.error('OAuth callback failed:', err?.message || err);
      return failRedirect('oauth_failed');
    }
  }

  // Signed-in account management routes
  if (!session?.authenticated) return json({ error: 'Please sign in to continue.' }, 401);

  if (path === '/api/auth/logout-all' && method === 'POST') {
    await revokeAllUserSessions(env, session.user.id);
    return json({ ok: true }, 200, { 'set-cookie': clearSessionCookie(request) });
  }

  if (path === '/api/auth/password/change' && method === 'POST') {
    if (!(await hasMultiUserSchema(env))) return json({ error: 'Database migrations are required.' }, 503);
    const body = await readJson(request);
    const currentPassword = String(body.currentPassword || '');
    const newPassword = String(body.newPassword || '');
    const pwErr = validatePasswordStrength(newPassword);
    if (pwErr) return json({ error: pwErr }, 400);

    const pwChangeKey = `pw_change:${session.user.id}:${getClientIp(request)}`;
    const pwChangeLimit = await checkRateLimit(env, pwChangeKey, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
    if (pwChangeLimit.blocked) return json({ error: 'Too many failed password attempts. Please wait 10 minutes.' }, 429);

    const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(session.user.id).first();
    if (!user) return json({ error: 'Account not found.' }, 404);
    if (user.password_hash) {
      const ok = await verifyPassword(currentPassword, user.password_hash);
      if (!ok) {
        await recordRateHit(env, pwChangeLimit.keyHash, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);
        return json({ error: 'Current password is incorrect.' }, 401);
      }
    }
    await clearRateLimit(env, pwChangeLimit.keyHash);
    const newHash = await hashPassword(newPassword);
    await env.DB.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
      .bind(newHash, now(), user.id).run();
    await env.DB.prepare("UPDATE email_tokens SET consumed_at = ? WHERE email = ? AND purpose = 'reset_password' AND consumed_at IS NULL")
      .bind(Date.now(), normalizeEmail(user.email)).run();
    // Revoke every other session after a password change.
    await revokeAllUserSessions(env, user.id, session.sessionId);
    return json({ ok: true, hasPassword: true });
  }

  if (path === '/api/auth/accounts' && method === 'GET') {
    if (!(await hasMultiUserSchema(env))) return json({ accounts: [], hasPassword: true });
    const rows = await env.DB.prepare(
      'SELECT provider, email, created_at FROM oauth_accounts WHERE user_id = ? ORDER BY created_at ASC'
    ).bind(session.user.id).all();
    const user = await env.DB.prepare('SELECT password_hash FROM users WHERE id = ?').bind(session.user.id).first();
    return json({ accounts: rows.results || [], hasPassword: Boolean(user?.password_hash) });
  }

  const unlinkMatch = path.match(/^\/api\/auth\/accounts\/(google|github)$/);
  if (unlinkMatch && method === 'DELETE') {
    if (!(await hasMultiUserSchema(env))) return json({ error: 'Database migrations are required.' }, 503);
    const provider = unlinkMatch[1];
    const [oauthRows, userRow] = await Promise.all([
      env.DB.prepare('SELECT id, provider FROM oauth_accounts WHERE user_id = ?').bind(session.user.id).all(),
      env.DB.prepare('SELECT password_hash FROM users WHERE id = ?').bind(session.user.id).first(),
    ]);
    const list = oauthRows.results || [];
    const remaining = list.filter(a => a.provider !== provider).length + (userRow?.password_hash ? 1 : 0);
    if (remaining < 1) {
      return json({ error: 'Set a password or link another account before unlinking your last sign-in method.' }, 400);
    }
    await env.DB.prepare('DELETE FROM oauth_accounts WHERE user_id = ? AND provider = ?').bind(session.user.id, provider).run();
    return json({ ok: true });
  }

  if (path === '/api/auth/sessions' && method === 'GET') {
    if (!(await hasMultiUserSchema(env))) return json({ sessions: [] });
    const rows = await env.DB.prepare(
      'SELECT id, auth_method, user_agent, created_at, last_seen_at, expires_at FROM sessions WHERE user_id = ? AND revoked_at IS NULL AND expires_at > ? ORDER BY created_at DESC LIMIT 30'
    ).bind(session.user.id, Date.now()).all();
    return json({
      sessions: (rows.results || []).map(s => ({ ...s, current: s.id === session.sessionId })),
    });
  }

  const sessionDel = path.match(/^\/api\/auth\/sessions\/([^/]+)$/);
  if (sessionDel && method === 'DELETE') {
    if (!(await hasMultiUserSchema(env))) return json({ error: 'Database migrations are required.' }, 503);
    await env.DB.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ? AND user_id = ?')
      .bind(Date.now(), sessionDel[1], session.user.id).run();
    return json({ ok: true });
  }

  if (path === '/api/auth/login-history' && method === 'GET') {
    if (!(await hasMultiUserSchema(env))) return json({ events: [] });
    const rows = await env.DB.prepare(
      'SELECT id, auth_method, user_agent, success, reason, created_at FROM login_events WHERE user_id = ? ORDER BY created_at DESC LIMIT 25'
    ).bind(session.user.id).all();
    return json({ events: rows.results || [] });
  }

  return null;
}
