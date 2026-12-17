/**
 * Coding challenges — content lives in curriculum/challenges*.js, not in the DB
 * or in components. This module shapes it for the API.
 *
 * Trust model (read this before relying on a result): challenges run in the
 * LEARNER'S BROWSER (Pyodide in a Web Worker), because this project does not
 * execute user code on its servers. The server therefore cannot verify a
 * "solved" claim, and hidden-test data has to be sent to the client for the
 * runner to use. Results are recorded as self-reported progress; challenge
 * points are shown on the profile but are deliberately NOT added to XP or the
 * leaderboard. A server-side judge (Judge0 or similar) would change that.
 */
const SKILLS = require('../curriculum/challengeGroups');
const SQL = require('../curriculum/challenges-sql');
const EDITORIALS = require('../curriculum/editorials');

const all = new Map(
  [...require('../curriculum/challenges'), ...require('../curriculum/challenges-more'), ...SQL.CHALLENGES].map(c => [c.slug, c])
);

/** Every challenge in solving order, with its skill and subtopic attached. */
const CHALLENGES = SKILLS.flatMap(skill =>
  skill.groups.flatMap(group => group.challenges.map(slug => ({ ...all.get(slug), group: group.slug })))
);

const DIFFICULTIES = ['easy', 'medium', 'hard'];
const LANGUAGES = SKILLS.map(s => s.slug);

/** Submissions after which an unsolved challenge's write-up opens. */
const EDITORIAL_AFTER = 3;
const MAX_CODE_BYTES = 12_000; // below the 16 kb JSON body limit so this check is reachable

const bySlug = new Map(CHALLENGES.map(c => [c.slug, c]));

const pickLang = q => (q === 'ru' ? 'ru' : 'uz');

/** Row for the challenge list: no tests, no solution. */
function summary(c, lang) {
  return {
    slug: c.slug,
    title: c.title[lang],
    difficulty: c.difficulty,
    points: c.points,
    tags: c.tags,
    language: c.language,
    group: c.group,
    module: c.module,
    needs_review: Boolean(c.needs_review),
    tests_total: c.tests.length,
  };
}

/** Full challenge for the solve page. The reference solution is never included. */
function detail(c, lang) {
  return {
    ...summary(c, lang),
    statement: c.statement[lang],
    constraints: c.constraints[lang],
    starter: c.starter,
    entry: c.entry,
    examples: c.examples ?? c.tests.filter(t => !t.hidden).map(t => ({ args: t.args, expected: t.expected })),
    // The browser runner needs every case. `hidden` only controls what the UI
    // shows; see the trust model above.
    tests: c.tests.map(t => ({ args: t.args, expected: t.expected, hidden: t.hidden })),
    ...(c.language === 'sql' ? { database: DATABASE } : {}),
  };
}

const literal = v => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);

/** CREATE + INSERT script for one data set. */
const setupSql = data =>
  Object.entries(SQL.COLUMNS)
    .flatMap(([table, columns]) => [
      `CREATE TABLE ${table} (${columns.join(', ')});`,
      ...(data[table].length ? [`INSERT INTO ${table} VALUES ${data[table].map(r => `(${r.map(literal).join(', ')})`).join(', ')};`] : []),
    ])
    .join('\n');

/** What the browser needs to run SQL: the tables to show, and a script per set. */
const DATABASE = {
  tables: Object.entries(SQL.COLUMNS).map(([name, columns]) => ({ name, columns, rows: SQL.DATA.main[name] })),
  setups: Object.fromEntries(Object.entries(SQL.DATA).map(([name, data]) => [name, setupSql(data)])),
};

/** A code skill's subtopics for one language. */
const groupsOf = (skill, lang) => skill.groups.map(g => ({ slug: g.slug, title: g.title[lang], lesson: g.lesson }));

/** Previous and next challenge inside the same skill. */
function neighbours(c) {
  const list = CHALLENGES.filter(x => x.language === c.language);
  const i = list.findIndex(x => x.slug === c.slug);
  return { number: i + 1, total: list.length, prev: list[i - 1]?.slug ?? null, next: list[i + 1]?.slug ?? null };
}

/** The write-up opens once the task is solved, or after a few honest tries. */
const editorialOpen = p => Boolean(p && (p.solved || Number(p.attempts) >= EDITORIAL_AFTER));
const editorial = (c, lang) => ({ text: EDITORIALS[c.slug][lang], code: c.reference });

/**
 * Validate a self-reported result. Counts must be sane relative to the
 * challenge; `solved` is derived from them, never taken on trust as a flag.
 */
function validateReport(c, body) {
  const { passed, total, code } = body ?? {};
  if (!Number.isInteger(passed) || !Number.isInteger(total)) return { ok: false, message: 'passed and total must be integers' };
  if (total !== c.tests.length) return { ok: false, message: 'total must equal the number of tests' };
  if (passed < 0 || passed > total) return { ok: false, message: 'passed out of range' };
  if (typeof code !== 'string' || !code.trim()) return { ok: false, message: 'code is required' };
  if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) return { ok: false, message: 'code is too long' };
  return { ok: true, solved: passed === total };
}

module.exports = {
  CHALLENGES, SKILLS, LANGUAGES, DIFFICULTIES, MAX_CODE_BYTES, EDITORIAL_AFTER, EDITORIALS, DATABASE,
  bySlug, pickLang, summary, detail, groupsOf, neighbours, editorialOpen, editorial, validateReport,
};
