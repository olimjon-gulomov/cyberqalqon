/**
 * Sign-in with Google and GitHub (OAuth 2.0 authorization-code flow).
 *
 * The browser is sent to the provider by GET /v1/auth/oauth/:provider/start
 * and comes back to /callback with a one-time code, which the server swaps for
 * a token using the client secret, so the secret never reaches the browser.
 * A random `state`, kept in a signed, short-lived, HttpOnly cookie, ties the
 * callback to the browser that started it (CSRF protection); Google also gets
 * PKCE. The pure parts live here so they can be tested without a network.
 */
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const STATE_COOKIE = 'cq_oauth';
const STATE_TTL_S = 10 * 60;
const COOKIE_PATH = '/v1/auth/oauth';

const PROVIDERS = {
  google: {
    id: 'GOOGLE_CLIENT_ID',
    secret: 'GOOGLE_CLIENT_SECRET',
    authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    pkce: true,
    extra: { prompt: 'select_account' },
  },
  github: {
    id: 'GITHUB_CLIENT_ID',
    secret: 'GITHUB_CLIENT_SECRET',
    authorize: 'https://github.com/login/oauth/authorize',
    token: 'https://github.com/login/oauth/access_token',
    scope: 'read:user user:email',
    pkce: false,
    extra: { allow_signup: 'true' },
  },
};

const isProvider = p => Object.prototype.hasOwnProperty.call(PROVIDERS, p);

function credentials(provider, env = process.env) {
  const spec = PROVIDERS[provider];
  const clientId = env[spec.id];
  const clientSecret = env[spec.secret];
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

/** Providers with both a client id and a secret set: the only ones offered. */
function enabledProviders(env = process.env) {
  return Object.keys(PROVIDERS).filter(p => credentials(p, env));
}

/** Where the frontend lives (same rule as password-reset links). */
const appUrl = (env = process.env) =>
  (env.APP_URL || (env.CORS_ORIGIN || '').split(',')[0] || 'http://localhost:3000').replace(/\/$/, '');

/**
 * Only same-origin, root-relative paths may follow a sign-in (mirrors
 * frontend/src/lib/redirect.ts): no absolute or protocol-relative URLs,
 * backslashes or control characters.
 */
function safeNext(raw) {
  if (typeof raw !== 'string' || !raw || raw.length > 512) return '/';
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return '/';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

const safeLang = l => (['uz', 'ru', 'en'].includes(l) ? l : 'uz');

const b64url = buf => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** A fresh state (and PKCE verifier) for one sign-in attempt. */
function newAttempt(provider, { next, lang }) {
  return {
    p: provider,
    s: b64url(crypto.randomBytes(24)),
    v: PROVIDERS[provider].pkce ? b64url(crypto.randomBytes(32)) : undefined,
    n: safeNext(next),
    l: safeLang(lang),
  };
}

const challengeOf = verifier => b64url(crypto.createHash('sha256').update(verifier).digest());

function authorizeUrl(provider, { clientId, redirectUri, attempt }) {
  const spec = PROVIDERS[provider];
  const q = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: spec.scope,
    state: attempt.s,
    ...spec.extra,
  });
  if (attempt.v) {
    q.set('code_challenge', challengeOf(attempt.v));
    q.set('code_challenge_method', 'S256');
  }
  return `${spec.authorize}?${q}`;
}

function sealAttempt(attempt, secret) {
  return jwt.sign({ ...attempt, purpose: 'oauth' }, secret, { expiresIn: STATE_TTL_S });
}

/** The attempt this callback belongs to, or null if the cookie is missing, forged, stale or for another provider/state. */
function openAttempt(cookieValue, { secret, provider, state }) {
  if (!cookieValue || typeof state !== 'string' || !state) return null;
  let a;
  try {
    a = jwt.verify(cookieValue, secret);
  } catch {
    return null;
  }
  if (a.purpose !== 'oauth' || a.p !== provider) return null;
  const want = Buffer.from(String(a.s));
  const got = Buffer.from(state);
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
  return a;
}

function readCookie(header, name) {
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

function stateCookie(value, { secure }) {
  const attrs = [`${STATE_COOKIE}=${encodeURIComponent(value)}`, `Path=${COOKIE_PATH}`, 'HttpOnly', 'SameSite=Lax', `Max-Age=${value ? STATE_TTL_S : 0}`];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

/* ── Profiles: the provider's answer, reduced to what an account needs ──── */

const cleanName = s => (typeof s === 'string' ? s.trim().replace(/\s+/g, ' ').slice(0, 40) : '');

/** Google's userinfo. The email counts only when Google says it is verified. */
function googleProfile(info) {
  if (!info || !info.sub) throw new Error('google: no subject');
  const verified = info.email_verified === true || info.email_verified === 'true';
  const email = verified && typeof info.email === 'string' ? info.email.toLowerCase() : null;
  return {
    provider: 'google',
    id: String(info.sub),
    email,
    name: cleanName(info.name) || cleanName(info.given_name) || (email ? email.split('@')[0] : 'Google user'),
  };
}

/** GitHub's /user plus /user/emails: the primary verified address, else any verified one. */
function githubProfile(user, emails) {
  if (!user || user.id == null) throw new Error('github: no user id');
  const list = Array.isArray(emails) ? emails : [];
  const pick = list.find(e => e.primary && e.verified) ?? list.find(e => e.verified);
  return {
    provider: 'github',
    id: String(user.id),
    email: pick && typeof pick.email === 'string' ? pick.email.toLowerCase() : null,
    name: cleanName(user.name) || cleanName(user.login) || 'GitHub user',
  };
}

/* ── Network: swap the code for a token, then read the profile ───────────── */

const TIMEOUT_MS = 10_000;

async function getJson(url, init) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return body;
}

async function exchangeCode(provider, { code, redirectUri, verifier, clientId, clientSecret }) {
  const form = new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code' });
  if (verifier) form.set('code_verifier', verifier);
  const body = await getJson(PROVIDERS[provider].token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: form,
  });
  if (!body.access_token) throw new Error(`${provider}: no access token (${body.error || 'unknown'})`);
  return body.access_token;
}

async function fetchProfile(provider, token) {
  if (provider === 'google') {
    return googleProfile(await getJson('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${token}` } }));
  }
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'CyberQalqon' };
  const [user, emails] = await Promise.all([
    getJson('https://api.github.com/user', { headers }),
    getJson('https://api.github.com/user/emails', { headers }).catch(() => []),
  ]);
  return githubProfile(user, emails);
}

module.exports = {
  PROVIDERS,
  STATE_COOKIE,
  isProvider,
  credentials,
  enabledProviders,
  appUrl,
  safeNext,
  safeLang,
  newAttempt,
  challengeOf,
  authorizeUrl,
  sealAttempt,
  openAttempt,
  readCookie,
  stateCookie,
  googleProfile,
  githubProfile,
  exchangeCode,
  fetchProfile,
};
