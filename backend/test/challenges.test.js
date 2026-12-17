const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const {
  CHALLENGES, SKILLS, LANGUAGES, DIFFICULTIES, MAX_CODE_BYTES, EDITORIALS, EDITORIAL_AFTER, DATABASE,
  bySlug, summary, detail, neighbours, editorialOpen, validateReport,
} = require('../lib/challenges');
const PYTHON = CHALLENGES.filter(c => c.language === 'python');
const SQL = CHALLENGES.filter(c => c.language === 'sql');
const { loadModules } = require('../curriculum');

const hasPython = spawnSync('python3', ['--version']).status === 0;
const skipPy = hasPython ? false : 'python3 not available';

test('challenge content is complete, bilingual and well-formed', () => {
  const slugs = new Set();
  const moduleSlugs = new Set(loadModules().map(m => m.slug));
  for (const c of CHALLENGES) {
    assert.match(c.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.equal(slugs.has(c.slug), false, `duplicate ${c.slug}`);
    slugs.add(c.slug);
    assert.ok(DIFFICULTIES.includes(c.difficulty), c.slug);
    assert.ok(Number.isInteger(c.points) && c.points > 0);
    assert.ok(c.tags.length >= 1);
    assert.ok(LANGUAGES.includes(c.language), c.slug);
    assert.equal(c.needs_review, true, `${c.slug}: drafts must stay flagged`);
    assert.ok(moduleSlugs.has(c.module), `${c.slug}: unknown module ${c.module}`);
    for (const l of ['uz', 'ru']) {
      assert.ok(c.title[l] && c.statement[l] && c.constraints[l], `${c.slug} ${l}`);
    }
    // A SQL test is a whole data set, so one open and two hidden ones are enough.
    const [open, hidden] = c.language === 'sql' ? [1, 2] : [2, 3];
    if (c.language === 'python') assert.match(c.starter, new RegExp(`def ${c.entry}\\(`));
    assert.ok(detail(c, 'ru').examples.length >= 1);
    assert.ok(c.tests.filter(t => !t.hidden).length >= open, `${c.slug}: needs >=${open} visible tests`);
    assert.ok(c.tests.filter(t => t.hidden).length >= hidden, `${c.slug}: needs >=${hidden} hidden tests`);
    for (const l of ['uz', 'ru']) assert.ok(EDITORIALS[c.slug]?.[l]?.length > 60, `${c.slug}: no ${l} write-up`);
    for (const t of c.tests) assert.deepEqual(JSON.parse(JSON.stringify(t)), t, 'tests must be plain JSON');
  }
  assert.ok(CHALLENGES.length >= 12);
  for (const d of DIFFICULTIES) assert.ok(CHALLENGES.some(c => c.difficulty === d), `no ${d} challenge`);
});

const RUN = `
import json, sys
spec = json.load(sys.stdin)
ns = {}
exec(spec["code"], ns)
fn = ns[spec["entry"]]
bad = []
for i, t in enumerate(spec["tests"]):
    try:
        got = json.loads(json.dumps(fn(*t["args"])))
    except Exception as e:
        got = "EXC:" + type(e).__name__
    if got != t["expected"]:
        bad.append(i)
print(json.dumps(bad))
`;
function runPython(code, c) {
  const r = spawnSync('python3', ['-I', '-c', RUN], {
    input: JSON.stringify({ code, entry: c.entry, tests: c.tests }),
    encoding: 'utf8',
    timeout: 10_000,
  });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}

test('every reference solution passes every test (independent python3 check)', { skip: skipPy }, () => {
  for (const c of PYTHON) assert.deepEqual(runPython(c.reference, c), [], c.slug);
});

test('the starter code does NOT already solve the challenge', { skip: skipPy }, () => {
  for (const c of PYTHON) assert.ok(runPython(c.starter, c).length > 0, `${c.slug} starter already passes`);
});

const RUN_SQL = `
import json, sqlite3, sys
spec = json.load(sys.stdin)
out = []
for t in spec["tests"]:
    db = sqlite3.connect(":memory:")
    db.executescript(spec["setups"][t["args"][0]])
    out.append([list(r) for r in db.execute(spec["code"]).fetchall()])
print(json.dumps(out))
`;

test('every reference query returns the expected rows on every data set', { skip: skipPy }, () => {
  for (const c of SQL) {
    const r = spawnSync('python3', ['-I', '-c', RUN_SQL], {
      input: JSON.stringify({ code: c.reference, tests: c.tests, setups: DATABASE.setups }), encoding: 'utf8', timeout: 10_000,
    });
    assert.equal(r.status, 0, `${c.slug}: ${r.stderr}`);
    assert.deepEqual(JSON.parse(r.stdout), c.tests.map(t => t.expected), c.slug);
    // The open answer typed in by hand must not pass on the hidden sets.
    assert.ok(c.tests.some(t => t.hidden && JSON.stringify(t.expected) !== JSON.stringify(c.tests[0].expected)), c.slug);
  }
});

test('every challenge sits in exactly one subtopic of its own skill, with a real lesson', () => {
  const lessons = new Set(loadModules().map(m => m.slug));
  const listed = SKILLS.flatMap(s => s.groups.flatMap(g => g.challenges));
  assert.equal(new Set(listed).size, listed.length, 'a challenge is listed twice');
  const authored = [...require('../curriculum/challenges'), ...require('../curriculum/challenges-more'), ...require('../curriculum/challenges-sql').CHALLENGES];
  assert.deepEqual([...listed].sort(), authored.map(c => c.slug).sort());
  for (const s of SKILLS) {
    for (const g of s.groups) {
      assert.ok(lessons.has(g.lesson), `${s.slug}/${g.slug}: lesson ${g.lesson}`);
      for (const slug of g.challenges) assert.equal(bySlug.get(slug).language, s.slug, slug);
    }
  }
});

test('previous and next stay inside one skill', () => {
  const first = neighbours(PYTHON[0]);
  assert.deepEqual([first.number, first.prev, first.next], [1, null, PYTHON[1].slug]);
  assert.equal(neighbours(PYTHON.at(-1)).next, null);
  assert.equal(neighbours(SQL[0]).prev, null);
});

test('the write-up opens after solving or after enough tries', () => {
  assert.equal(editorialOpen(undefined), false);
  assert.equal(editorialOpen({ solved: false, attempts: EDITORIAL_AFTER - 1 }), false);
  assert.equal(editorialOpen({ solved: false, attempts: EDITORIAL_AFTER }), true);
  assert.equal(editorialOpen({ solved: true, attempts: 1 }), true);
});

test('API shapes never contain the reference solution', () => {
  for (const c of CHALLENGES) {
    for (const lang of ['uz', 'ru']) {
      const json = JSON.stringify([summary(c, lang), detail(c, lang)]);
      assert.equal(json.includes('"reference"'), false);
      // The line that does the work; trivial one-line bodies can repeat the statement.
      const line = c.language === 'sql' ? c.reference : c.reference.split('\n').at(-1).trim();
      if (line.length > 12) assert.equal(json.includes(JSON.stringify(line).slice(1, -1)), false, `${c.slug} leaks solution text`);
      assert.equal(json.includes(EDITORIALS[c.slug][lang].slice(0, 40)), false, `${c.slug} leaks its write-up`);
    }
    assert.equal(JSON.stringify(summary(c, 'uz')).includes('"tests"'), false, 'list rows carry no tests');
  }
});

test('submit validation: counts are checked, solved is derived', () => {
  const c = bySlug.get('reverse-string');
  const n = c.tests.length;
  assert.deepEqual(validateReport(c, { passed: n, total: n, code: 'x=1' }), { ok: true, solved: true });
  assert.deepEqual(validateReport(c, { passed: n - 1, total: n, code: 'x=1' }), { ok: true, solved: false });
  assert.equal(validateReport(c, { passed: n, total: n + 1, code: 'x' }).ok, false, 'wrong total');
  assert.equal(validateReport(c, { passed: n + 1, total: n, code: 'x' }).ok, false, 'passed > total');
  assert.equal(validateReport(c, { passed: -1, total: n, code: 'x' }).ok, false);
  assert.equal(validateReport(c, { passed: 1.5, total: n, code: 'x' }).ok, false);
  assert.equal(validateReport(c, { passed: n, total: n, code: '   ' }).ok, false);
  assert.equal(validateReport(c, { passed: n, total: n, code: 'a'.repeat(MAX_CODE_BYTES + 1) }).ok, false);
  assert.equal(validateReport(c, null).ok, false);
  assert.equal(validateReport(c, { solved: true, code: 'x' }).ok, false, 'a bare solved flag is not accepted');
});
