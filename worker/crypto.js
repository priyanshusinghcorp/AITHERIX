import { encode64, decode64 } from './utils.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

// Constant-time string/byte comparison.
export function timingSafeEqual(a, b) {
  const left = typeof a === 'string' ? encoder.encode(a) : new Uint8Array(a);
  const right = typeof b === 'string' ? encoder.encode(b) : new Uint8Array(b);
  let diff = left.length ^ right.length;
  const len = Math.max(left.length, right.length);
  for (let i = 0; i < len; i++) diff |= (left[i] || 0) ^ (right[i] || 0);
  return diff === 0;
}

export async function sha256Base64(input) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(String(input ?? '')));
  return encode64(digest);
}

export async function sha256Hex(input) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(String(input ?? '')));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function randomToken(byteLength = 32) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return encode64(bytes);
}

export function randomOtpCode(digits = 6) {
  const max = 10 ** digits;
  const limit = Math.floor(0xffffffff / max) * max;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return String(buf[0] % max).padStart(digits, '0');
}

export async function signHmac(value, secret) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return encode64(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
}

export async function verifyHmac(value, signature, secret) {
  if (!value || !signature || !secret) return false;
  const expected = await signHmac(value, secret);
  return timingSafeEqual(expected, signature);
}

// PBKDF2-SHA256 password hashing (100,000 iterations is the Workers WebCrypto max).
const PBKDF2_ITERATIONS = 100000;

export async function hashPassword(password) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(String(password)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${encode64(salt)}$${encode64(derived)}`;
}

export async function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 1000 || iterations > 100000) return false;
  let salt, expected;
  try {
    salt = decode64(parts[2]);
    expected = decode64(parts[3]);
  } catch {
    return false;
  }
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(String(password)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    keyMaterial,
    expected.length * 8
  );
  return timingSafeEqual(new Uint8Array(derived), expected);
}

// AES-256-GCM encryption for the API key vault.
// Master key comes from API_VAULT_SECRET (or derived via HKDF-like SHA-256 from SESSION_SECRET if unset).
async function deriveVaultKey(env) {
  const source = env.API_VAULT_SECRET || (env.SESSION_SECRET ? `vault:${env.SESSION_SECRET}` : '');
  if (!source) throw new Error('API vault encryption secret is not configured. Set API_VAULT_SECRET or SESSION_SECRET.');
  const raw = await crypto.subtle.digest('SHA-256', encoder.encode(source));
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encryptApiKey(env, plainKey, aadString) {
  const key = await deriveVaultKey(env);
  const iv = new Uint8Array(12); // 96-bit IV for AES-GCM
  crypto.getRandomValues(iv);
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: encoder.encode(aadString) },
    key,
    encoder.encode(plainKey)
  );
  const clean = String(plainKey || '').trim();
  const last4 = clean.length >= 4 ? clean.slice(-4) : '••••';
  return {
    encryptedKey: encode64(cipher),
    iv: encode64(iv),
    keyVersion: 1,
    last4,
  };
}

export async function decryptApiKey(env, encryptedKey, ivB64, aadString) {
  const key = await deriveVaultKey(env);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: decode64(ivB64), additionalData: encoder.encode(aadString) },
    key,
    decode64(encryptedKey)
  );
  return decoder.decode(plain);
}
