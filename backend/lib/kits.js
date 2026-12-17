/** Shapes prep kits for the API. Pure: the route supplies the learner's records. */
const { KITS } = require('../curriculum/kits');
const { TRACKS } = require('../curriculum/tracks');
const { loadModules } = require('../curriculum');
const { bySlug: challengeBySlug } = require('./challenges');
const { bySlug: roleBySlug, roleDetail } = require('./interview');

const modules = loadModules();
const trackBySlug = new Map(TRACKS.map(t => [t.slug, t]));

/** The lesson that actually opens `slug`: lessons unlock in order inside a domain. */
function firstOpen(slug, done) {
  const domain = modules.find(m => m.slug === slug).domain;
  return modules.find(m => m.domain === domain && !done.has(m.slug)) ?? null;
}

/**
 * @param {{done:Set<string>, solved:Set<string>, passed:Set<string>, best:Map<string,number>}} mine
 */
function kitFor(kit, lang, mine) {
  const role = roleDetail(roleBySlug.get(kit.role), lang);
  const lessons = role.modules.map(m => ({ slug: m.slug, title: m.title, done: mine.done.has(m.slug) }));
  const challenges = kit.challenges.map(slug => {
    const c = challengeBySlug.get(slug);
    return { slug, title: c.title[lang], difficulty: c.difficulty, done: mine.solved.has(slug) };
  });
  const assessments = kit.assessments.map(slug => ({ slug, title: trackBySlug.get(slug).title[lang], done: mine.passed.has(slug) }));
  const best = mine.best.get(kit.role) ?? null;

  const pending = lessons.find(l => !l.done);
  const open = pending ? firstOpen(pending.slug, mine.done) : null;
  return {
    slug: kit.role,
    icon: role.icon,
    level: role.level,
    title: role.title,
    summary: role.summary,
    minutes: role.minutes,
    rounds: role.rounds,
    lessons,
    labs: kit.labs,
    challenges,
    assessments,
    interview: { best },
    next_lesson: open ? { slug: open.slug, title: open.title[lang] } : null,
    // Labs are remembered in the browser only, so the site adds them itself.
    done: [...lessons, ...challenges, ...assessments].filter(x => x.done).length + (best !== null && best >= 80 ? 1 : 0),
    total: lessons.length + challenges.length + assessments.length + 1,
  };
}

const NOTHING = { done: new Set(), solved: new Set(), passed: new Set(), best: new Map() };

module.exports = { KITS, kitFor, NOTHING };
