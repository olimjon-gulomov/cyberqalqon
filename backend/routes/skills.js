const { Router } = require('express');
const { optionalAuth } = require('../middleware/auth');
const { isAgeGroup, isUnder13, DEFAULT_GROUP } = require('../curriculum/ageGroups');
const { loadCatalog, loadMistakes, flatten } = require('../lib/catalog');
const { skillTotals } = require('../lib/skills');
const { CHALLENGES, SKILLS, pickLang } = require('../lib/challenges');
const { progressFor, statusOf } = require('../lib/challengeProgress');

const router = Router();

/* ── GET /skills — every skill with points, stars and the next open task ────
   Topics are the curriculum's domains; Python and SQL are the code skills.
   Signed out, the same list comes back with nothing solved. */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const lang = pickLang(req.query.lang);
    const age = isAgeGroup(req.query.age) ? req.query.age : DEFAULT_GROUP;
    const [catalog, mistakes, progress] = await Promise.all([
      loadCatalog(lang),
      loadMistakes(req.user?.id),
      progressFor(req.user?.id),
    ]);

    const topics = new Map();
    for (const m of catalog) {
      if (m.path_age !== age) continue;
      if (!topics.has(m.domain_slug)) {
        topics.set(m.domain_slug, { slug: m.domain_slug, title: m.domain_title, description: m.domain_description, modules: [] });
      }
      topics.get(m.domain_slug).modules.push(m);
    }

    const skills = [...topics.values()].map(({ modules, ...topic }) => {
      const tasks = flatten(modules, { lang, mistakes });
      const open = tasks.find(t => t.status !== 'solved');
      return {
        kind: 'topic',
        ...topic,
        ...skillTotals(tasks),
        next: open ? { module_slug: open.module_slug, exercise_id: open.exercise_id } : null,
      };
    });

    // Code challenges are not offered under 13.
    const code = isUnder13(age) ? [] : SKILLS.map(s => {
      const tasks = CHALLENGES.filter(c => c.language === s.slug).map(c => ({ slug: c.slug, points: c.points, status: statusOf(progress.get(c.slug)) }));
      return {
        kind: 'code',
        slug: s.slug,
        title: s.title[lang],
        description: s.description[lang],
        ...skillTotals(tasks),
        next: tasks.find(t => t.status !== 'solved')?.slug ?? null,
      };
    });

    res.json({ skills: [...code, ...skills] });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
