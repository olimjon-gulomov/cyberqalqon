const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const pool = require('../db');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { isUnder13 } = require('../curriculum/ageGroups');
const iv = require('../lib/interview');

const router = Router();
const startLimiter = rateLimit({ windowMs: 10 * 60_000, max: 12, standardHeaders: true, legacyHeaders: false });
const finishLimiter = rateLimit({ windowMs: 60_000, max: 20, standardHeaders: true, legacyHeaders: false });
// A sitting is ~16 answers; this leaves room for retries without allowing scripted hammering.
const answerLimiter = rateLimit({ windowMs: 60_000, max: 60, standardHeaders: true, legacyHeaders: false });

const notFound = (res, what = 'Interview') =>
  res.status(404).json({ error: { code: 'INTERVIEW_NOT_FOUND', message: `${what} not found.` } });
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fail = (res, status, code, message) => res.status(status).json({ error: { code, message } });

/* Error codes of the adaptive answer endpoint:
 *   400 VALIDATION_ERROR   malformed body, or choice out of range for the item
 *   404 INTERVIEW_NOT_FOUND
 *   409 NOT_ADAPTIVE       a version-1 (fixed paper) session: start a new one
 *   409 SESSION_FINISHED   already finished: GET the session for the report
 *   409 STALE_ITEM         `item` is not the current item (double submit, other tab): refetch
 *   410 SESSION_EXPIRED    past deadline_at (which already includes the grace period) and the
 *                          answer has a choice: call finish. Skips (choice null) are still
 *                          accepted after the deadline so the room can flush remaining items.
 * Finish (v2) adds 400 VALIDATION_ERROR for a bad { coding, round_seconds } and,
 * only if answers keep landing during three finish attempts, 409 FINISH_CONFLICT.
 * Finishing twice returns the stored report, as in v1; finishing late is allowed.
 */

async function ageRestricted(userId) {
  const { rows } = await pool.query('SELECT age_group FROM users WHERE id = $1', [userId]);
  return isUnder13(rows[0]?.age_group);
}

/* ── GET /interviews - roles, the learner's best per role, recent sessions ─ */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const lang = iv.pickLang(req.query.lang);
    let best = new Map();
    let history = [];
    if (req.user) {
      const { rows } = await pool.query(
        `SELECT role_slug, MAX(score) AS best, COUNT(*)::int AS attempts
           FROM interview_sessions WHERE user_id = $1 AND finished_at IS NOT NULL GROUP BY role_slug`,
        [req.user.id]
      );
      best = new Map(rows.map(r => [r.role_slug, { best: r.best, attempts: r.attempts }]));
      const { rows: recent } = await pool.query(
        `SELECT id, role_slug, score, dims, finished_at FROM interview_sessions
          WHERE user_id = $1 AND finished_at IS NOT NULL ORDER BY finished_at DESC LIMIT 10`,
        [req.user.id]
      );
      history = recent
        .filter(r => iv.bySlug.has(r.role_slug))
        .map(r => ({
          id: r.id,
          role: r.role_slug,
          title: iv.bySlug.get(r.role_slug).title[lang],
          score: r.score,
          verdict: iv.verdictOf(r.score),
          dims: r.dims,
          finished_at: r.finished_at,
        }));
    }
    res.json({
      roles: iv.ROLES.map(r => ({ ...iv.roleSummary(r, lang), mine: best.get(r.slug) ?? null })),
      history,
    });
  } catch (err) {
    next(err);
  }
});

/* ── GET /interviews/roles/:slug - prep page ───────────────────────────── */
router.get('/roles/:slug', (req, res) => {
  const role = iv.bySlug.get(req.params.slug);
  if (!role) return notFound(res, 'Role');
  res.json({ role: iv.roleDetail(role, iv.pickLang(req.query.lang)) });
});

/* ── POST /interviews/roles/:slug/start - a fresh paper ────────────────── */
router.post('/roles/:slug/start', startLimiter, requireAuth, async (req, res, next) => {
  try {
    const role = iv.bySlug.get(req.params.slug);
    if (!role) return notFound(res, 'Role');
    if (await ageRestricted(req.user.id)) {
      return res.status(403).json({ error: { code: 'AGE_RESTRICTED', message: 'Mock interviews are not available for this age group.' } });
    }
    // Every new session is adaptive (v2); v1 sessions are only read and finished.
    const { plan, state } = iv.startAdaptive(role);
    const { rows } = await pool.query(
      `INSERT INTO interview_sessions (user_id, role_slug, plan, answers, deadline_at)
       VALUES ($1, $2, $3::jsonb, $4::jsonb, now() + make_interval(secs => $5))
       RETURNING ${iv.SESSION_COLS}`,
      [req.user.id, role.slug, JSON.stringify(plan), JSON.stringify(state), iv.TOTAL_S + iv.GRACE_S]
    );
    res.status(201).json({ session: iv.adaptiveSession(rows[0], iv.pickLang(req.query.lang)) });
  } catch (err) {
    next(err);
  }
});

async function ownSession(id, userId) {
  if (!UUID_RE.test(id)) return null;
  const { rows } = await pool.query(`SELECT ${iv.SESSION_COLS} FROM interview_sessions WHERE id = $1 AND user_id = $2`, [id, userId]);
  return rows[0] && iv.bySlug.has(rows[0].role_slug) ? rows[0] : null;
}

/* ── GET /interviews/sessions/:id - scorecard, or the paper to resume ──── */
router.get('/sessions/:id', requireAuth, async (req, res, next) => {
  try {
    const lang = iv.pickLang(req.query.lang);
    const row = await ownSession(req.params.id, req.user.id);
    if (!row) return notFound(res, 'Session');
    if (row.finished_at) return res.json({ report: iv.report(row, lang) });
    if (iv.isAdaptive(row.plan)) return res.json({ session: iv.adaptiveSession(row, lang) });
    // An unfinished v1 session keeps its old paper shape.
    const role = iv.bySlug.get(row.role_slug);
    res.json({
      session: { version: 1, id: row.id, started_at: row.started_at, deadline_at: row.deadline_at, ...iv.paper(role, row.plan, lang) },
    });
  } catch (err) {
    next(err);
  }
});

/* ── POST /interviews/sessions/:id/answer - one adaptive answer ────────── */
router.post('/sessions/:id/answer', answerLimiter, requireAuth, async (req, res, next) => {
  try {
    const lang = iv.pickLang(req.query.lang);
    const { body, problem } = iv.validateAnswerBody(req.body);
    if (problem) return fail(res, 400, 'VALIDATION_ERROR', problem);
    const row = await ownSession(req.params.id, req.user.id);
    if (!row) return notFound(res, 'Session');
    const late = body.choice === null;
    const closed = blocked(row, late);
    if (closed) return fail(res, ...closed);

    const role = iv.bySlug.get(row.role_slug);
    const out = iv.applyAnswer(role, row.plan, row.answers, body);
    if (out.error) return fail(res, out.error.status, out.error.code, out.error.message);

    // Compare-and-set on the current item: a double submit or a second tab loses here.
    const saved = await iv.saveAnswer(pool, { id: row.id, userId: req.user.id, expected: body.item, state: out.state, late });
    if (!saved) {
      const now = await ownSession(row.id, req.user.id);
      const why = now ? blocked(now, late) : null;
      return why ? fail(res, ...why) : fail(res, 409, 'STALE_ITEM', 'This item is no longer the current one. Refetch the session.');
    }
    res.json({ result: { item: body.item, verdict: out.verdict }, session: iv.adaptiveSession(saved, lang) });
  } catch (err) {
    next(err);
  }
});

/** Why an adaptive session cannot take this answer, as [status, code, message], or null. */
function blocked(row, skip = false) {
  if (!iv.isAdaptive(row.plan)) return [409, 'NOT_ADAPTIVE', 'This session is a fixed paper; start a new interview.'];
  if (row.finished_at) return [409, 'SESSION_FINISHED', 'This interview is already finished.'];
  if (row.expired && !skip) return [410, 'SESSION_EXPIRED', 'Time is up for this interview; finish it to see the report.'];
  return null;
}

/* ── POST /interviews/sessions/:id/finish - grade once, return scorecard ─ */
router.post('/sessions/:id/finish', finishLimiter, requireAuth, async (req, res, next) => {
  try {
    const lang = iv.pickLang(req.query.lang);
    const row = await ownSession(req.params.id, req.user.id);
    if (!row) return notFound(res, 'Session');
    // Finishing twice (double click, retry after a timeout) returns the same result.
    if (row.finished_at) return res.json({ report: iv.report(row, lang) });

    const role = iv.bySlug.get(row.role_slug);
    if (iv.isAdaptive(row.plan)) return finishAdaptive(req, res, row, role, lang);

    const problem = iv.validateAnswers(role, row.plan, req.body);
    if (problem) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: problem } });

    const answers = {
      concepts: req.body.concepts,
      scenario: req.body.scenario,
      coding: req.body.coding ? { passed: req.body.coding.passed, total: req.body.coding.total, code: req.body.coding.code } : null,
      round_seconds: req.body.round_seconds,
    };
    const { overall, dims } = iv.score(role, row.plan, answers);
    const { rows } = await pool.query(
      `UPDATE interview_sessions
          SET answers = $3, score = $4, dims = $5, finished_at = now()
        WHERE id = $1 AND user_id = $2 AND finished_at IS NULL
        RETURNING id, role_slug, plan, answers, score, dims, started_at, deadline_at, finished_at,
                  (finished_at > deadline_at) AS late`,
      [row.id, req.user.id, answers, overall, dims]
    );
    // Lost a race with a concurrent finish: report what was stored.
    const saved = rows[0] ?? (await ownSession(row.id, req.user.id));
    res.json({ report: iv.report(saved, lang) });
  } catch (err) {
    next(err);
  }
});

/**
 * Finish an adaptive session: { coding, round_seconds }. Unanswered items
 * count as wrong. The UPDATE is guarded on the stored answers being exactly
 * what was scored, so an answer landing mid-finish is never overwritten; on a
 * lost race the row is re-read and scored again.
 */
async function finishAdaptive(req, res, row, role, lang) {
  const problem = iv.validateAdaptiveFinish(role, req.body);
  if (problem) return fail(res, 400, 'VALIDATION_ERROR', problem);
  const { coding, round_seconds } = req.body;
  const extra = {
    coding: coding ? { passed: coding.passed, total: coding.total, code: coding.code } : null,
    round_seconds,
  };
  let current = row;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (current.finished_at) return res.json({ report: iv.report(current, lang) });
    const answers = { ...(current.answers ?? { log: [], current: null }), ...extra };
    const { overall, dims } = iv.scoreAdaptive(role, current.plan, answers);
    const { rows } = await pool.query(
      `UPDATE interview_sessions
          SET answers = $3::jsonb, score = $4, dims = $5::jsonb, finished_at = now()
        WHERE id = $1 AND user_id = $2 AND finished_at IS NULL AND answers IS NOT DISTINCT FROM $6::jsonb
        RETURNING ${iv.SESSION_COLS}`,
      [current.id, req.user.id, JSON.stringify(answers), overall, JSON.stringify(dims), current.answers === null ? null : JSON.stringify(current.answers)]
    );
    if (rows[0]) return res.json({ report: iv.report(rows[0], lang) });
    current = await ownSession(row.id, req.user.id);
    if (!current) return notFound(res, 'Session');
  }
  return fail(res, 409, 'FINISH_CONFLICT', 'The interview changed while finishing. Try again.');
}

module.exports = router;
