/**
 * Integration test for the adaptive interview's answer guard: of concurrent
 * submits for the same item, exactly one is stored.
 *
 * Requires a DISPOSABLE Postgres database and is skipped unless TEST_DATABASE_URL
 * is set, so `npm test` stays green without one and can never touch the app DB.
 *
 *   TEST_DATABASE_URL=postgres://user:pass@localhost:5432/cq_test \
 *     cd backend && npm test
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const iv = require('../lib/interview');

const url = process.env.TEST_DATABASE_URL;
const skip = url ? false : 'set TEST_DATABASE_URL to a disposable database to run';

test('adaptive answers: compare-and-set on the current item', { skip }, async () => {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: url, max: 6 });
  let userId;
  try {
    await pool.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        display_name TEXT NOT NULL DEFAULT 'test',
        created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
    // Mirrors the DDL in setup.js.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS interview_sessions (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        role_slug   TEXT NOT NULL,
        plan        JSONB NOT NULL,
        answers     JSONB,
        score       INTEGER,
        dims        JSONB,
        started_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
        deadline_at TIMESTAMPTZ NOT NULL,
        finished_at TIMESTAMPTZ
      )`);
    ({ rows: [{ id: userId }] } = await pool.query(`INSERT INTO users (display_name) VALUES ('iv-adaptive-test') RETURNING id`));

    const role = iv.ROLES[0];
    const { plan, state } = iv.startAdaptive(role);
    const insert = deadline =>
      pool
        .query(
          `INSERT INTO interview_sessions (user_id, role_slug, plan, answers, deadline_at)
           VALUES ($1, $2, $3::jsonb, $4::jsonb, now() + make_interval(secs => $5)) RETURNING id`,
          [userId, role.slug, JSON.stringify(plan), JSON.stringify(state), deadline]
        )
        .then(r => r.rows[0].id);

    // 1. Five concurrent submits of the current item: one wins.
    const id = await insert(3600);
    const def = iv.resolveItem(role, plan, state.current).def;
    const attempts = [0, 1, 2, 3, 0].map(choice => {
      const out = iv.applyAnswer(role, plan, state, { item: state.current, choice, confidence: 2, ms: 100 });
      return iv.saveAnswer(pool, { id, userId, expected: state.current, state: out.state });
    });
    const saved = (await Promise.all(attempts)).filter(Boolean);
    assert.equal(saved.length, 1);
    const { rows: [row] } = await pool.query(`SELECT ${iv.SESSION_COLS} FROM interview_sessions WHERE id = $1`, [id]);
    assert.equal(row.answers.log.length, 1);
    assert.equal(row.answers.log[0].item, state.current);
    assert.equal(row.answers.log[0].correct, row.answers.log[0].choice === def.answer);
    assert.notEqual(row.answers.current, state.current);

    // 2. Re-sending the old item after it was answered is refused.
    const stale = iv.applyAnswer(role, plan, state, { item: state.current, choice: 0, confidence: 2, ms: 1 });
    assert.equal(await iv.saveAnswer(pool, { id, userId, expected: state.current, state: stale.state }), null);

    // 3. A finished session takes no answers.
    const next = iv.applyAnswer(role, plan, row.answers, { item: row.answers.current, choice: 0, confidence: 2, ms: 1 });
    await pool.query(`UPDATE interview_sessions SET finished_at = now() WHERE id = $1`, [id]);
    assert.equal(await iv.saveAnswer(pool, { id, userId, expected: row.answers.current, state: next.state }), null);

    // 4. Neither does one past its deadline.
    const late = await insert(-1);
    const out = iv.applyAnswer(role, plan, state, { item: state.current, choice: 0, confidence: 2, ms: 1 });
    assert.equal(await iv.saveAnswer(pool, { id: late, userId, expected: state.current, state: out.state }), null);
    // ...except a skip, so the room can flush the remaining items when time is up.
    const skip = iv.applyAnswer(role, plan, state, { item: state.current, choice: null, confidence: 1, ms: 1 });
    const flushed = await iv.saveAnswer(pool, { id: late, userId, expected: state.current, state: skip.state, late: true });
    assert.ok(flushed);
    assert.equal(flushed.answers.log[0].choice, null);
    assert.equal(flushed.answers.log[0].correct, false);
    const { rows: [expired] } = await pool.query(`SELECT ${iv.SESSION_COLS} FROM interview_sessions WHERE id = $1`, [late]);
    assert.equal(expired.expired, true);
  } finally {
    if (userId) await pool.query(`DELETE FROM users WHERE id = $1`, [userId]).catch(() => {});
    await pool.end();
  }
});
