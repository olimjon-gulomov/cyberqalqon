/**
 * Integration test for Google / GitHub account resolution (lib/oauthAccount.js).
 *
 * Requires a DISPOSABLE Postgres database and is skipped unless TEST_DATABASE_URL
 * is set, so `npm test` stays green without one and can never touch the app DB.
 *
 *   TEST_DATABASE_URL=postgres://user:pass@localhost:5432/cq_test \
 *     cd backend && npm test
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { accountFor } = require('../lib/oauthAccount');

const url = process.env.TEST_DATABASE_URL;
const skip = url ? false : 'set TEST_DATABASE_URL to a disposable database to run';

test('oauth sign-in: link, reuse, create, and never join a password account', { skip }, async () => {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: url });
  try {
    await pool.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);
    // Mirrors the columns setup.js gives users, and its user_identities DDL.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email          TEXT UNIQUE,
        password_hash  TEXT,
        display_name   TEXT NOT NULL,
        lang           TEXT NOT NULL DEFAULT 'uz',
        total_xp       INTEGER NOT NULL DEFAULT 0,
        age_group      TEXT,
        token_version  INTEGER NOT NULL DEFAULT 0,
        last_active_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_identities (
        provider         TEXT NOT NULL,
        provider_user_id TEXT NOT NULL,
        user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        email            TEXT,
        created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
        PRIMARY KEY (provider, provider_user_id)
      )`);
    await pool.query(`TRUNCATE user_identities, users CASCADE`);

    // A new Google account creates a user and links it.
    const g = { provider: 'google', id: 'g-1', email: 'ali@example.com', name: 'Ali' };
    const first = await accountFor(pool, g, 'ru');
    assert.equal(first.isNew, true);
    assert.equal(first.user.lang, 'ru');
    assert.equal(first.user.display_name, 'Ali');

    // Signing in again reuses it.
    const again = await accountFor(pool, g, 'uz');
    assert.equal(again.isNew, false);
    assert.equal(again.user.id, first.user.id);

    // GitHub with the same verified email joins the same (password-less) account.
    const gh = await accountFor(pool, { provider: 'github', id: '77', email: 'ali@example.com', name: 'ali' }, 'uz');
    assert.equal(gh.isNew, false);
    assert.equal(gh.user.id, first.user.id);
    const { rows: links } = await pool.query(`SELECT provider FROM user_identities WHERE user_id = $1 ORDER BY provider`, [first.user.id]);
    assert.deepEqual(links.map(r => r.provider), ['github', 'google']);

    // An account registered with a password (email never verified) is not joined.
    await pool.query(`INSERT INTO users (email, password_hash, display_name) VALUES ('vali@example.com', 'x', 'Vali')`);
    await assert.rejects(
      accountFor(pool, { provider: 'google', id: 'g-2', email: 'vali@example.com', name: 'Vali' }, 'uz'),
      e => e.code === 'EMAIL_IN_USE'
    );
    const { rows: none } = await pool.query(`SELECT 1 FROM user_identities WHERE provider_user_id = 'g-2'`);
    assert.equal(none.length, 0);

    // No verified email: still a working account, just without an address.
    const bare = await accountFor(pool, { provider: 'github', id: '99', email: null, name: 'octo' }, 'uz');
    assert.equal(bare.isNew, true);
    assert.equal(bare.user.email, null);

    // Two callbacks for the same identity at once make exactly one user.
    const twin = { provider: 'google', id: 'g-3', email: null, name: 'Twin' };
    const [a, b] = await Promise.all([accountFor(pool, twin, 'uz'), accountFor(pool, twin, 'uz')]);
    assert.equal(a.user.id, b.user.id);
    const { rows: twins } = await pool.query(`SELECT count(*)::int AS n FROM users WHERE display_name = 'Twin'`);
    assert.equal(twins[0].n, 1);
  } finally {
    await pool.end();
  }
});
