const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const o = require('../lib/oauth');

const SECRET = 'test-secret-that-is-long-enough-1234567890';

test('only providers with both an id and a secret are offered', () => {
  assert.deepEqual(o.enabledProviders({}), []);
  assert.deepEqual(o.enabledProviders({ GOOGLE_CLIENT_ID: 'a' }), []);
  assert.deepEqual(o.enabledProviders({ GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b' }), ['google']);
  assert.deepEqual(
    o.enabledProviders({ GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b', GITHUB_CLIENT_ID: 'c', GITHUB_CLIENT_SECRET: 'd' }),
    ['google', 'github']
  );
  assert.equal(o.isProvider('google'), true);
  assert.equal(o.isProvider('__proto__'), false);
  assert.equal(o.isProvider('facebook'), false);
});

test('the page after sign-in is always a same-origin path', () => {
  assert.equal(o.safeNext('/learn?x=1'), '/learn?x=1');
  for (const bad of ['https://evil.com', '//evil.com', '/\\evil.com', 'javascript:alert(1)', '/a\nb', '', undefined, ['/x'], 'x'.repeat(600)]) {
    assert.equal(o.safeNext(bad), '/', String(bad));
  }
});

test('the authorize URL carries state, scope and (for Google) a PKCE challenge', () => {
  const g = o.newAttempt('google', { next: '/learn', lang: 'ru' });
  const url = new URL(o.authorizeUrl('google', { clientId: 'cid', redirectUri: 'https://api.example.com/cb', attempt: g }));
  assert.equal(url.origin + url.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  assert.equal(url.searchParams.get('state'), g.s);
  assert.equal(url.searchParams.get('scope'), 'openid email profile');
  assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
  const expected = crypto.createHash('sha256').update(g.v).digest('base64url');
  assert.equal(url.searchParams.get('code_challenge'), expected);
  assert.equal(g.n, '/learn');
  assert.equal(g.l, 'ru');

  const h = o.newAttempt('github', { next: 'https://evil.com', lang: 'xx' });
  const gh = new URL(o.authorizeUrl('github', { clientId: 'cid', redirectUri: 'https://api.example.com/cb', attempt: h }));
  assert.equal(gh.host, 'github.com');
  assert.equal(gh.searchParams.get('scope'), 'read:user user:email');
  assert.equal(gh.searchParams.has('code_challenge'), false);
  assert.equal(h.n, '/');
  assert.equal(h.l, 'uz');
});

test('a callback is accepted only with its own sealed state', () => {
  const a = o.newAttempt('google', { next: '/x', lang: 'uz' });
  const sealed = o.sealAttempt(a, SECRET);
  assert.equal(o.openAttempt(sealed, { secret: SECRET, provider: 'google', state: a.s }).n, '/x');
  assert.equal(o.openAttempt(sealed, { secret: SECRET, provider: 'google', state: a.s + 'x' }), null, 'wrong state');
  assert.equal(o.openAttempt(sealed, { secret: SECRET, provider: 'github', state: a.s }), null, 'other provider');
  assert.equal(o.openAttempt(sealed, { secret: 'another-secret', provider: 'google', state: a.s }), null, 'forged');
  assert.equal(o.openAttempt(null, { secret: SECRET, provider: 'google', state: a.s }), null, 'no cookie');
  assert.equal(o.openAttempt(sealed, { secret: SECRET, provider: 'google', state: undefined }), null, 'no state');
});

test('the state cookie is HttpOnly, Lax, scoped to the OAuth routes and can be cleared', () => {
  const c = o.stateCookie('abc', { secure: true });
  assert.match(c, /^cq_oauth=abc; Path=\/v1\/auth\/oauth; HttpOnly; SameSite=Lax; Max-Age=600; Secure$/);
  assert.match(o.stateCookie('', { secure: false }), /Max-Age=0$/);
  assert.equal(o.readCookie('a=1; cq_oauth=x%2By; b=2', 'cq_oauth'), 'x+y');
  assert.equal(o.readCookie(undefined, 'cq_oauth'), null);
});

test('Google: an email counts only when verified', () => {
  assert.deepEqual(o.googleProfile({ sub: '42', email: 'A@Example.com', email_verified: true, name: ' Ali  Valiyev ' }), {
    provider: 'google', id: '42', email: 'a@example.com', name: 'Ali Valiyev',
  });
  assert.equal(o.googleProfile({ sub: '42', email: 'a@example.com', email_verified: false }).email, null);
  assert.throws(() => o.googleProfile({ email: 'a@example.com' }));
});

test('GitHub: primary verified email first, any verified next, never an unverified one', () => {
  const user = { id: 7, login: 'octo', name: null };
  assert.equal(o.githubProfile(user, [{ email: 'x@example.com', primary: false, verified: true }, { email: 'P@example.com', primary: true, verified: true }]).email, 'p@example.com');
  assert.equal(o.githubProfile(user, [{ email: 'x@example.com', primary: true, verified: false }, { email: 'y@example.com', primary: false, verified: true }]).email, 'y@example.com');
  assert.equal(o.githubProfile(user, [{ email: 'x@example.com', primary: true, verified: false }]).email, null);
  assert.deepEqual(o.githubProfile(user, null), { provider: 'github', id: '7', email: null, name: 'octo' });
  assert.equal(o.githubProfile({ id: 7, login: 'octo', name: 'x'.repeat(80) }, []).name.length, 40);
});
