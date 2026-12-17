const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const pool = require('../db');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { isUnder13 } = require('../curriculum/ageGroups');
const {
  CHALLENGES, SKILLS, LANGUAGES, DIFFICULTIES, EDITORIAL_AFTER,
  bySlug, pickLang, summary, detail, groupsOf, neighbours, editorialOpen, editorial, validateReport,
} = require('../lib/challenges');
const { progressFor, challengeRates, statusOf } = require('../lib/challengeProgress');
const { skillTotals } = require('../lib/skills');

const router = Router();
const submitLimiter = rateLimit({ windowMs: 60_000, max: 20, standardHeaders: true, legacyHeaders: false });
const MAX_SUBMISSIONS = 30;

const NOT_FOUND = { error: { code: 'CHALLENGE_NOT_FOUND', message: 'Challenge not found.' } };

/* ── GET /challenges — every challenge, or one language with its subtopics ──
   The whole list is small, so the client filters it; the server only adds the
   learner's status and the shared success rates. */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const lang = pickLang(req.query.lang);
    const language = LANGUAGES.includes(req.query.language) ? req.query.language : '';
    const [progress, rates] = await Promise.all([progressFor(req.user?.id), challengeRates()]);

    const challenges = CHALLENGES.filter(c => !language || c.language === language).map(c => ({
      ...summary(c, lang),
      status: statusOf(progress.get(c.slug)),
      success_rate: rates.get(c.slug) ?? null,
    }));
    const skill = SKILLS.find(s => s.slug === language);

    res.json({
      challenges,
      skill: skill
        ? { slug: skill.slug, title: skill.title[lang], description: skill.description[lang], groups: groupsOf(skill, lang) }
        : null,
      // Self-reported (browser-run), see lib/challenges.js. Not part of XP.
      totals: skillTotals(challenges),
    });
  } catch (err) {
    next(err);
  }
});

/* ── GET /challenges/:slug ──────────────────────────────────────────────── */
router.get('/:slug', optionalAuth, async (req, res, next) => {
  try {
    const c = bySlug.get(req.params.slug);
    if (!c) return res.status(404).json(NOT_FOUND);
    const lang = pickLang(req.query.lang);
    const [progress, rates] = await Promise.all([progressFor(req.user?.id), challengeRates()]);
    const p = progress.get(c.slug);
    const skill = SKILLS.find(s => s.slug === c.language);
    res.json({
      challenge: {
        ...detail(c, lang),
        ...neighbours(c),
        skill_title: skill.title[lang],
        group_title: skill.groups.find(g => g.slug === c.group).title[lang],
        success_rate: rates.get(c.slug) ?? null,
      },
      progress: req.user
        ? { status: statusOf(p), best_passed: p?.best_passed ?? 0, attempts: p?.attempts ?? 0, editorial_open: editorialOpen(p) }
        : null,
      editorial_after: EDITORIAL_AFTER,
    });
  } catch (err) {
    next(err);
  }
});

/* ── GET /challenges/:slug/submissions — the learner's own code, newest first */
router.get('/:slug/submissions', requireAuth, async (req, res, next) => {
  try {
    if (!bySlug.has(req.params.slug)) return res.status(404).json(NOT_FOUND);
    const { rows } = await pool.query(
      `SELECT id, passed, total, solved, code, created_at FROM challenge_submissions
        WHERE user_id = $1 AND challenge_slug = $2 ORDER BY created_at DESC, id DESC LIMIT $3`,
      [req.user.id, req.params.slug, MAX_SUBMISSIONS]
    );
    res.json({ submissions: rows });
  } catch (err) {
    next(err);
  }
});

/* ── GET /challenges/:slug/editorial — the write-up and reference solution ── */
router.get('/:slug/editorial', requireAuth, async (req, res, next) => {
  try {
    const c = bySlug.get(req.params.slug);
    if (!c) return res.status(404).json(NOT_FOUND);
    const p = (await progressFor(req.user.id)).get(c.slug);
    if (!editorialOpen(p)) {
      return res.status(403).json({ error: { code: 'EDITORIAL_LOCKED', message: `Solve the task or submit it ${EDITORIAL_AFTER} times first.` } });
    }
    res.json({ editorial: editorial(c, pickLang(req.query.lang)) });
  } catch (err) {
    next(err);
  }
});

/* ── POST /challenges/:slug/submit — record a browser-run result ────────── */
router.post('/:slug/submit', submitLimiter, requireAuth, async (req, res, next) => {
  try {
    const c = bySlug.get(req.params.slug);
    if (!c) return res.status(404).json(NOT_FOUND);
    const { rows: who } = await pool.query('SELECT age_group FROM users WHERE id = $1', [req.user.id]);
    if (isUnder13(who[0]?.age_group)) {
      return res.status(403).json({ error: { code: 'AGE_RESTRICTED', message: 'Code challenges are not available for this age group.' } });
    }
    const v = validateReport(c, req.body);
    if (!v.ok) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: v.message } });

    const { passed } = req.body;
    await pool.query(
      `INSERT INTO challenge_submissions (user_id, challenge_slug, passed, total, solved, code)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, c.slug, passed, c.tests.length, v.solved, req.body.code]
    );
    // first_solved_at is set once (COALESCE), so repeats never re-award points.
    const { rows } = await pool.query(
      `INSERT INTO challenge_progress (user_id, challenge_slug, solved, best_passed, attempts, first_solved_at)
       VALUES ($1, $2, $3, $4, 1, CASE WHEN $3 THEN now() END)
       ON CONFLICT (user_id, challenge_slug) DO UPDATE SET
         attempts = challenge_progress.attempts + 1,
         best_passed = GREATEST(challenge_progress.best_passed, EXCLUDED.best_passed),
         solved = challenge_progress.solved OR EXCLUDED.solved,
         first_solved_at = COALESCE(challenge_progress.first_solved_at, EXCLUDED.first_solved_at)
       RETURNING solved, best_passed, attempts`,
      [req.user.id, c.slug, v.solved, passed]
    );
    const r = rows[0];
    const progress = await progressFor(req.user.id);
    const tasks = CHALLENGES.filter(x => x.language === c.language).map(x => ({ points: x.points, status: statusOf(progress.get(x.slug)) }));
    res.json({
      solved: r.solved,
      best_passed: r.best_passed,
      attempts: r.attempts,
      total: c.tests.length,
      points: r.solved ? c.points : 0,
      editorial_open: editorialOpen(r),
      totals: skillTotals(tasks),
      verified: false,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
