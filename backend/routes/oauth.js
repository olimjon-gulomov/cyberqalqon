const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const pool = require('../db');
const { signToken } = require('../lib/authToken');
const oauth = require('../lib/oauth');
const { accountFor } = require('../lib/oauthAccount');

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => res.redirect(302, `${oauth.appUrl()}/auth/?oauth_error=rate_limited`),
});

/** The public base of this API, for the redirect URI registered with each provider. */
const apiBase = req => (process.env.API_PUBLIC_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
const redirectUri = (req, provider) => `${apiBase(req)}/v1/auth/oauth/${provider}/callback`;
const secureCookies = req => req.secure || process.env.NODE_ENV === 'production';
const fail = (res, code) => res.redirect(302, `${oauth.appUrl()}/auth/?oauth_error=${code}`);

// GET /auth/oauth/providers — which buttons the sign-in screen should show.
router.get('/providers', (_req, res) => {
  res.json({ providers: oauth.enabledProviders() });
});

// GET /auth/oauth/:provider/start?next=/learn&lang=uz — off to the provider.
router.get('/:provider/start', limiter, (req, res) => {
  const { provider } = req.params;
  if (!oauth.isProvider(provider)) return fail(res, 'unknown_provider');
  const creds = oauth.credentials(provider);
  if (!creds) return fail(res, 'unavailable');

  const attempt = oauth.newAttempt(provider, { next: req.query.next, lang: req.query.lang });
  res.setHeader('Set-Cookie', oauth.stateCookie(oauth.sealAttempt(attempt, process.env.JWT_SECRET), { secure: secureCookies(req) }));
  res.setHeader('Cache-Control', 'no-store');
  res.redirect(302, oauth.authorizeUrl(provider, { clientId: creds.clientId, redirectUri: redirectUri(req, provider), attempt }));
});

// GET /auth/oauth/:provider/callback?code&state — back from the provider.
router.get('/:provider/callback', limiter, async (req, res) => {
  const { provider } = req.params;
  res.setHeader('Set-Cookie', oauth.stateCookie('', { secure: secureCookies(req) })); // one use only
  res.setHeader('Cache-Control', 'no-store');
  if (!oauth.isProvider(provider)) return fail(res, 'unknown_provider');
  if (req.query.error) return fail(res, req.query.error === 'access_denied' ? 'cancelled' : 'failed');

  const creds = oauth.credentials(provider);
  if (!creds) return fail(res, 'unavailable');
  const attempt = oauth.openAttempt(oauth.readCookie(req.headers.cookie, oauth.STATE_COOKIE), {
    secret: process.env.JWT_SECRET,
    provider,
    state: req.query.state,
  });
  if (!attempt) return fail(res, 'expired');
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  if (!code || code.length > 2048) return fail(res, 'failed');

  try {
    const token = await oauth.exchangeCode(provider, { code, redirectUri: redirectUri(req, provider), verifier: attempt.v, ...creds });
    const profile = await oauth.fetchProfile(provider, token);
    const { user, isNew } = await accountFor(pool, profile, attempt.l);
    // The session token travels in the fragment: it never reaches a server log or a Referer header.
    const hash = new URLSearchParams({ token: signToken(user), next: attempt.n, ...(isNew ? { new: '1' } : {}) });
    res.redirect(302, `${oauth.appUrl()}/auth/callback/#${hash}`);
  } catch (err) {
    if (err.code === 'EMAIL_IN_USE') return fail(res, 'email_in_use');
    console.error(`oauth ${provider} sign-in failed:`, err.message);
    fail(res, 'failed');
  }
});

module.exports = router;
