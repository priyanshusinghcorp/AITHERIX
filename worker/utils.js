export const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), geolocation=(), payment=()',
  'content-security-policy': [
    "default-src 'self'",
    "script-src 'self' https://challenges.cloudflare.com https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https://challenges.cloudflare.com https://cdn.jsdelivr.net",
    "frame-src https://challenges.cloudflare.com",
    "worker-src 'self' blob: https://cdn.jsdelivr.net",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
};

export const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  ...SECURITY_HEADERS,
};

export const VALID_EFFORTS = new Set(['minimal', 'low', 'medium', 'high', 'xhigh', 'max']);
export const BUILTIN_PROVIDERS = ['groq', 'gemini', 'openrouter', 'cloudflare'];
export const VAULT_PROVIDERS = new Set([
  'groq', 'gemini', 'openrouter', 'custom',
  'openai', 'anthropic', 'deepseek', 'mistral', 'together', 'fireworks', 'cerebras',
]);
export const VALID_PROVIDERS = new Set([
  'gemini', 'groq', 'openrouter', 'cloudflare', 'custom',
  'openai', 'deepseek', 'mistral', 'together', 'fireworks', 'cerebras',
]);

export const PROVIDER_LABELS = {
  gemini: 'Google Gemini',
  groq: 'Groq',
  openrouter: 'OpenRouter',
  cloudflare: 'Cloudflare Workers AI',
  custom: 'Custom API',
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  deepseek: 'DeepSeek',
  mistral: 'Mistral',
  together: 'Together AI',
  fireworks: 'Fireworks AI',
  cerebras: 'Cerebras',
};

// Default OpenAI-compatible base URLs for popular paid & free providers.
export const PROVIDER_BASE_URLS = {
  groq: 'https://api.groq.com/openai/v1',
  openrouter: 'https://openrouter.ai/api/v1',
  openai: 'https://api.openai.com/v1',
  deepseek: 'https://api.deepseek.com/v1',
  mistral: 'https://api.mistral.ai/v1',
  together: 'https://api.together.xyz/v1',
  fireworks: 'https://api.fireworks.ai/inference/v1',
  cerebras: 'https://api.cerebras.ai/v1',
};

export const now = () => new Date().toISOString();
export const id = () => crypto.randomUUID();

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...headers } });

export const textResponse = (body, status = 200, headers = {}) =>
  new Response(body, { status, headers });

export async function readJson(request) {
  try { return await request.json(); } catch { return {}; }
}

export function encode64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = '';
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function decode64(value) {
  const padded = String(value || '').replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function decodeBase64ToBytes(b64) {
  const clean = String(b64 || '').replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function safeName(name) {
  return String(name || 'file').replace(/[\\/"';\r\n\0-\x1f]/g, '_').replace(/\.\./g, '_').trim().slice(0, 140) || 'file';
}

export function contentDisposition(name) {
  const safe = safeName(name);
  return `attachment; filename="${safe}"; filename*=UTF-8''${encodeURIComponent(safe)}`;
}

export function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(k)) headers.set(k, v);
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export function isSameOrigin(request) {
  const origin = request.headers.get('Origin');
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite && !['same-origin', 'none'].includes(fetchSite)) return false;
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

export function getCookie(request, name) {
  const cookie = request.headers.get('Cookie') || '';
  const part = cookie.split(';').map(v => v.trim()).find(v => v.startsWith(`${name}=`));
  return part ? part.slice(name.length + 1) : '';
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function isValidEmail(email) {
  const e = normalizeEmail(email);
  return e.length >= 5 && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
}

// Block localhost, link-local, private/alternate-encoded IPs, and non-HTTPS URLs to prevent SSRF.
export function isSafeCustomBaseUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
    if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || host.endsWith('.localhost')) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(host)) return false;
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) return false;
    if (/^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) return false; // integer / hex IP bypass
    // Block octal or hex dotted quads (e.g. 0177.0.0.1, 0x7f.0.0.1).
    if (/^((0x[0-9a-f]+|0[0-7]+|\d+)\.){1,3}(0x[0-9a-f]+|0[0-7]+|\d+)$/i.test(host)) {
      const octets = host.split('.');
      if (octets.some(o => /^0x/i.test(o) || (o.length > 1 && o.startsWith('0')))) return false;
    }
    if (host.startsWith('[')) {
      const inner = host.slice(1, -1);
      if (inner === '::1' || inner === '::' || /^0*:0*:0*:0*:0*:0*:0*:0*1?$/.test(inner) || /^(fc|fd|fe[89ab]|::ffff:)/i.test(inner)) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export function getClientIp(request) {
  return request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() || 'local';
}

export function escapeHtmlServer(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

export function isTextLike(name, contentType) {
  return /^(text\/|application\/(json|xml|javascript|x-sh|sql))/.test(contentType || '')
    || /\.(txt|md|markdown|json|csv|tsv|html?|css|js|jsx|ts|tsx|mjs|cjs|py|java|c|cpp|h|hpp|cs|go|rs|php|rb|sh|sql|yaml|yml|toml|ini|xml|svg|env|gitignore|log)$/i.test(name || '');
}

export function isRasterImageAttachment(file) {
  if (!file?.dataUrl) return false;
  const type = String(file.type || '').toLowerCase();
  if (type === 'image/svg+xml') return false;
  return /^image\/(png|jpeg|jpg|webp|gif)$/i.test(type) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(file.dataUrl);
}

export function normalizeImageDataUrl(file) {
  const raw = String(file?.dataUrl || '');
  const match = raw.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  let mime = match[1].toLowerCase();
  if (mime === 'image/jpg') mime = 'image/jpeg';
  return { mime, data: match[2], dataUrl: `data:${mime};base64,${match[2]}` };
}
