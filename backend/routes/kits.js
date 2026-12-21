const { Router } = require('express');
const pool = require('../db');
const { pickLang } = require('../lib/lang');
const { optionalAuth } = require('../middleware/auth');
const { KITS, kitFor, NOTHING } = require('../lib/kits');

const router = Router();

/** GET /kits - prep kits with the signed-in learner's progress. */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const lang = pickLang(req.query);
    let mine = NOTHING;
    if (req.user) {
      const id = [req.user.id];
      const [done, solved, passed, best] = await Promise.all([
        pool.query(`SELECT m.slug FROM user_progress up JOIN modules m ON m.id = up.module_id WHERE up.user_id = $1 AND up.is_completed`, id),
        pool.query(`SELECT challenge_slug AS slug FROM challenge_progress WHERE user_id = $1 AND solved`, id),
        pool.query(`SELECT DISTINCT assessment_slug AS slug FROM assessment_attempts WHERE user_id = $1 AND passed`, id),
        pool.query(`SELECT role_slug AS slug, MAX(score)::int AS best FROM interview_sessions WHERE user_id = $1 AND finished_at IS NOT NULL GROUP BY role_slug`, id),
      ]);
      const set = r => new Set(r.rows.map(x => x.slug));
      mine = { done: set(done), solved: set(solved), passed: set(passed), best: new Map(best.rows.map(r => [r.slug, r.best])) };
    }
    res.json({ kits: KITS.map(k => kitFor(k, lang, mine)) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
