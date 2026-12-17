/**
 * Every practice question, flattened from the lessons: one source for the
 * problem list, the solve page and the skill totals. It is a view over the
 * curriculum, so practice can never show more than the lesson already does.
 */
const pool = require('../db');
const { TYPES } = require('./grade');
const { difficultyForModule } = require('./difficulty');
const { pointsFor, successRate } = require('./skills');
const { trackOfModule } = require('../curriculum/tracks');
const { DEFAULT_GROUP } = require('../curriculum/ageGroups');

const TRACK_OF = trackOfModule();

/** Published modules in learning order, each with its derived difficulty. */
async function loadCatalog(lang) {
  const { rows } = await pool.query(
    `SELECT m.id, m.slug, m.kind, m.order_index, m.exercises,
            m.title_${lang} AS module_title,
            d.slug  AS domain_slug,
            d.icon  AS domain_icon,
            d.title_${lang} AS domain_title,
            d.description_${lang} AS domain_description,
            p.slug  AS path_slug,
            p.age_group AS path_age,
            p.title_${lang} AS path_title
       FROM modules m
       JOIN domains d ON d.id = m.domain_id
       JOIN paths   p ON p.slug = d.path_slug
      WHERE m.is_published
      ORDER BY p.order_index, d.order_index, m.order_index, m.created_at`
  );

  const byDomain = new Map();
  for (const m of rows) {
    if (!byDomain.has(m.domain_slug)) byDomain.set(m.domain_slug, []);
    byDomain.get(m.domain_slug).push(m);
  }
  return [...byDomain.values()].flatMap(list =>
    list.map((m, i) => ({
      ...m,
      path_age: m.path_age ?? DEFAULT_GROUP,
      difficulty: difficultyForModule({ kind: m.kind, position: i + 1, total: list.length }),
    }))
  );
}

/** The learner's counters, keyed by `moduleId::exerciseId`. */
async function loadMistakes(userId) {
  const map = new Map();
  if (!userId) return map;
  const { rows } = await pool.query(
    `SELECT module_id, exercise_id, wrong_count, correct_count FROM mistakes WHERE user_id = $1`,
    [userId]
  );
  for (const r of rows) map.set(`${r.module_id}::${r.exercise_id}`, r);
  return map;
}

// Success rates are shared by everyone and move slowly, so one minute of reuse
// saves an aggregate on every page view.
const RATES_TTL = 60_000;
let rates = { at: 0, map: new Map() };
async function loadRates() {
  if (Date.now() - rates.at < RATES_TTL) return rates.map;
  const { rows } = await pool.query(
    `SELECT module_id, exercise_id, COUNT(*) AS tried, COUNT(*) FILTER (WHERE correct_count > 0) AS solved
       FROM mistakes GROUP BY module_id, exercise_id`
  );
  rates = { at: Date.now(), map: new Map(rows.map(r => [`${r.module_id}::${r.exercise_id}`, successRate(r)])) };
  return rates.map;
}

function statusOf(row) {
  if (!row) return 'new';
  if (Number(row.correct_count) > 0) return 'solved';
  if (Number(row.wrong_count) > 0) return 'attempted';
  return 'new';
}

/** One row per question, in learning order. */
function flatten(modules, { lang, mistakes, rates: rateOf }) {
  const out = [];
  for (const m of modules) {
    const exercises = Array.isArray(m.exercises) ? m.exercises : [];
    exercises.forEach((ex, i) => {
      if (!ex || typeof ex !== 'object' || typeof ex.id !== 'string') return;
      if (!TYPES.includes(ex.type) || !ex.q || !ex.q[lang]) return;
      const key = `${m.id}::${ex.id}`;
      out.push({
        module_slug: m.slug,
        exercise_id: ex.id,
        number: i + 1,
        type: ex.type,
        question: ex.q[lang],
        domain_slug: m.domain_slug,
        domain_title: m.domain_title,
        domain_icon: m.domain_icon,
        path_slug: m.path_slug,
        path_title: m.path_title,
        track_slug: TRACK_OF.get(m.slug) ?? null,
        module_title: m.module_title,
        module_kind: m.kind,
        difficulty: m.difficulty,
        points: pointsFor(m.difficulty),
        success_rate: rateOf?.get(key) ?? null,
        status: statusOf(mistakes?.get(key)),
      });
    });
  }
  return out;
}

module.exports = { loadCatalog, loadMistakes, loadRates, flatten, statusOf };
