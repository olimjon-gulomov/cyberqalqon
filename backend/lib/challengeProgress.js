/** A learner's own challenge rows, and the success rate across learners. */
const pool = require('../db');
const { successRate } = require('./skills');

async function progressFor(userId) {
  const map = new Map();
  if (!userId) return map;
  const { rows } = await pool.query(
    `SELECT challenge_slug, solved, best_passed, attempts FROM challenge_progress WHERE user_id = $1`,
    [userId]
  );
  for (const r of rows) map.set(r.challenge_slug, r);
  return map;
}

async function challengeRates() {
  const { rows } = await pool.query(
    `SELECT challenge_slug, COUNT(*) AS tried, COUNT(*) FILTER (WHERE solved) AS solved
       FROM challenge_progress GROUP BY challenge_slug`
  );
  return new Map(rows.map(r => [r.challenge_slug, successRate(r)]));
}

const statusOf = p => (!p ? 'new' : p.solved ? 'solved' : 'attempted');

module.exports = { progressFor, challengeRates, statusOf };
