const { Router } = require('express');
const pool = require('../db');
const { optionalAuth, requireAuth } = require('../middleware/auth');
const { localizeExercise, TYPES } = require('../lib/grade');
const { DIFFICULTIES } = require('../lib/difficulty');
const { TRACKS } = require('../curriculum/tracks');
const { searchKey } = require('../lib/uzText');
const { isAgeGroup, DEFAULT_GROUP } = require('../curriculum/ageGroups');
const { loadCatalog, loadMistakes, loadRates, flatten } = require('../lib/catalog');
const { skillTotals } = require('../lib/skills');

const router = Router();

const LANGS = ['uz', 'ru'];
const STATUSES = ['new', 'attempted', 'solved'];
const MAX_LIMIT = 60;
const DEFAULT_LIMIT = 24;
const MAX_QUERY = 80;
const MAX_ATTEMPTS = 30;

const pickLang = q => (LANGS.includes(q.lang) ? q.lang : 'uz');
const clampInt = (v, min, max, fallback) => {
  const n = Number.parseInt(v, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};
const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

/** "a,b" → the known values in it. An unknown value is dropped, not an error. */
const pickMany = (v, allowed) => text(v, 200).split(',').filter(x => allowed.includes(x));

/* ── GET /problems — practice questions, filtered and paginated ────────────
   Public: the catalogue is readable signed out, `status` then is always "new".
   A status filter without a session is rejected rather than ignored, so the UI
   can never imply personal filtering that did not happen. */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const lang = pickLang(req.query);
    const domain = text(req.query.domain, 60);
    const track = TRACKS.find(t => t.slug === req.query.track) ?? null;
    const types = pickMany(req.query.type, TYPES);
    const difficulties = pickMany(req.query.difficulty, DIFFICULTIES);
    const statuses = pickMany(req.query.status, STATUSES);
    const lessons = text(req.query.lesson, 800).split(',').filter(Boolean);
    const query = searchKey(text(req.query.q, 200).trim().slice(0, MAX_QUERY));
    const limit = clampInt(req.query.limit, 1, MAX_LIMIT, DEFAULT_LIMIT);
    const offset = clampInt(req.query.offset, 0, 100000, 0);

    if (statuses.length && !req.user) {
      return res.status(401).json({
        error: { code: 'AUTH_REQUIRED', message: 'Sign in to filter by your progress.' },
      });
    }

    const [catalog, mistakes, rates] = await Promise.all([loadCatalog(lang), loadMistakes(req.user?.id), loadRates()]);
    // A topic belongs to one age group already. Without one, the list shows the
    // learner's own group: a child never browses the adult course.
    const age = isAgeGroup(req.query.age) ? req.query.age : DEFAULT_GROUP;
    const modules = catalog.filter(m => (domain ? m.domain_slug === domain : m.path_age === age));
    if (domain && !modules.length) {
      return res.status(404).json({ error: { code: 'TOPIC_NOT_FOUND', message: 'Topic not found.' } });
    }

    const scope = flatten(modules, { lang, mistakes, rates }).filter(p => !track || p.track_slug === track.slug);
    const filtered = scope.filter(
      p =>
        (!lessons.length || lessons.includes(p.module_slug)) &&
        (!types.length || types.includes(p.type)) &&
        (!difficulties.length || difficulties.includes(p.difficulty)) &&
        (!statuses.length || statuses.includes(p.status)) &&
        (!query || searchKey(`${p.question} ${p.module_title} ${p.domain_title}`).includes(query))
    );

    // Facet counts describe the whole topic, so they hold still while filtering.
    const count = (key, values) => values.map(v => ({ key: v, count: scope.filter(p => p[key] === v).length })).filter(f => f.count > 0);
    const page = filtered.slice(offset, offset + limit);
    const head = modules[0];

    res.json({
      problems: page,
      total: filtered.length,
      limit,
      offset,
      has_more: offset + page.length < filtered.length,
      topic: domain
        ? { slug: domain, title: head.domain_title, description: head.domain_description }
        : track
          ? { slug: track.slug, title: track.title[lang], description: '' }
          : null,
      totals: skillTotals(scope),
      facets: {
        lessons: domain
          ? modules.map(m => {
              const tasks = scope.filter(p => p.module_slug === m.slug);
              return { slug: m.slug, title: m.module_title, count: tasks.length, solved: tasks.filter(p => p.status === 'solved').length };
            }).filter(l => l.count > 0)
          : [],
        difficulties: count('difficulty', DIFFICULTIES),
        types: count('type', TYPES),
        statuses: req.user ? count('status', STATUSES) : [],
      },
    });
  } catch (err) {
    next(err);
  }
});

/* ── GET /problems/:slug/:exerciseId — one question ────────────────────────
   The exercise exactly as the lesson serves it (answers stripped), with its
   neighbours in the same topic. Grading stays in POST /modules/:slug/check. */
router.get('/:slug/:exerciseId', optionalAuth, async (req, res, next) => {
  try {
    const lang = pickLang(req.query);
    const { slug, exerciseId } = req.params;
    const [catalog, mistakes, rates] = await Promise.all([loadCatalog(lang), loadMistakes(req.user?.id), loadRates()]);

    const m = catalog.find(x => x.slug === slug);
    if (!m) {
      return res.status(404).json({ error: { code: 'MODULE_NOT_FOUND', message: 'Module not found.' } });
    }
    const tasks = flatten(catalog.filter(x => x.domain_slug === m.domain_slug), { lang, mistakes, rates });
    const index = tasks.findIndex(t => t.module_slug === slug && t.exercise_id === exerciseId);
    if (index === -1) {
      return res.status(404).json({ error: { code: 'EXERCISE_NOT_FOUND', message: 'Exercise not found.' } });
    }
    const link = t => (t ? { module_slug: t.module_slug, exercise_id: t.exercise_id } : null);

    res.json({
      problem: {
        ...tasks[index],
        wrong_attempts: Number(mistakes.get(`${m.id}::${exerciseId}`)?.wrong_count ?? 0),
        exercise: localizeExercise(m.exercises.find(e => e.id === exerciseId), lang),
        position: index + 1,
        total: tasks.length,
        prev: link(tasks[index - 1]),
        next: link(tasks[index + 1]),
      },
      totals: skillTotals(tasks),
    });
  } catch (err) {
    next(err);
  }
});

/* ── GET /problems/:slug/:exerciseId/attempts — the learner's own history ── */
router.get('/:slug/:exerciseId/attempts', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.correct, a.answered_at
         FROM exercise_attempts a JOIN modules m ON m.id = a.module_id
        WHERE a.user_id = $1 AND m.slug = $2 AND a.exercise_id = $3
        ORDER BY a.answered_at DESC, a.seq DESC, a.id DESC
        LIMIT $4`,
      [req.user.id, req.params.slug, req.params.exerciseId, MAX_ATTEMPTS]
    );
    res.json({ attempts: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
