/**
 * Admin session handling.
 *
 * The admin password never reaches the browser. `/api/auth/login` compares the
 * submitted credentials against the environment and, on success, sets an
 * HttpOnly cookie containing an HMAC-signed, expiring token. Both the Node
 * runtime (API routes) and the Edge runtime (middleware) can verify that token,
 * because it only uses Web Crypto.
 */

export const SESSION_COOKIE = 'turag_admin_session';

/** Session lifetime: 8 hours. */
export const SESSION_MAX_AGE = 60 * 60 * 8;

const encoder = new TextEncoder();

function base64UrlEncode(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(value) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, '='));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/**
 * The signing secret. Required in production; in development a stable
 * placeholder keeps `npm run dev` working straight after `git clone`.
 */
export function getSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;

  if (process.env.NODE_ENV === 'production') return null;
  return 'development-only-insecure-session-secret';
}

async function importKey(secret) {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

/** Creates a signed `<payload>.<signature>` session token. */
export async function createSessionToken(username, { maxAge = SESSION_MAX_AGE } = {}) {
  const secret = getSessionSecret();
  if (!secret) return null;

  const payload = base64UrlEncode(
    encoder.encode(
      JSON.stringify({
        sub: username,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + maxAge,
      })
    )
  );

  const key = await importKey(secret);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return `${payload}.${base64UrlEncode(new Uint8Array(signature))}`;
}

/**
 * Verifies a session token.
 * @returns the payload when valid and unexpired, otherwise `null`.
 */
export async function verifySessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;

  const secret = getSessionSecret();
  if (!secret) return null;

  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;

  try {
    const key = await importKey(secret);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlDecode(signature),
      encoder.encode(payload)
    );
    if (!valid) return null;

    const claims = JSON.parse(new TextDecoder().decode(base64UrlDecode(payload)));
    if (typeof claims.exp !== 'number' || claims.exp * 1000 < Date.now()) return null;
    return claims;
  } catch {
    return null;
  }
}

/** Reads and verifies the session from an incoming request. */
export async function getSessionFromRequest(request) {
  const token = request.cookies?.get?.(SESSION_COOKIE)?.value;
  return token ? verifySessionToken(token) : null;
}

/** Constant-time string comparison, so a wrong password leaks no timing signal. */
export function safeEqual(a, b) {
  const left = encoder.encode(String(a ?? ''));
  const right = encoder.encode(String(b ?? ''));
  let diff = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i += 1) {
    diff |= (left[i] ?? 0) ^ (right[i] ?? 0);
  }
  return diff === 0;
}

/** Validates submitted credentials against the environment. */
export function checkCredentials(username, password) {
  const expectedUser = process.env.ADMIN_USERNAME || 'admin';
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedPassword) {
    if (process.env.NODE_ENV === 'production') {
      return { ok: false, reason: 'not-configured' };
    }
    // Development fallback so a fresh clone can open the admin panel.
    return {
      ok: safeEqual(username, expectedUser) && safeEqual(password, 'admin'),
      reason: 'dev-default',
    };
  }

  const userMatches = safeEqual(String(username ?? '').trim(), expectedUser);
  const passwordMatches = safeEqual(password, expectedPassword);
  return { ok: userMatches && passwordMatches, reason: 'env' };
}

/** Cookie options shared by the login and logout routes. */
export function sessionCookieOptions(maxAge = SESSION_MAX_AGE) {
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}
