const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { KITS, kitFor, NOTHING } = require('../lib/kits');
const { ROLES } = require('../curriculum/interviews');
const ASSESSMENTS = Object.values(require('../curriculum/assessments')).find(Array.isArray);

test('every interview role has one kit, and every reference resolves', () => {
  assert.deepEqual(KITS.map(k => k.role).sort(), ROLES.map(r => r.slug).sort());
  const tests = new Set(ASSESSMENTS.map(a => a.slug));
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'frontend', 'src', 'lib', 'blocks.ts'), 'utf8');
  const labs = new Set([...src.match(/LAB_IDS = \[([^\]]+)\]/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]));
  for (const k of KITS) {
    for (const a of k.assessments) assert.ok(tests.has(a), `${k.role}: assessment ${a}`);
    for (const l of k.labs) assert.ok(labs.has(l), `${k.role}: lab ${l}`);
    for (const lang of ['uz', 'ru']) {
      const kit = kitFor(k, lang, NOTHING);
      assert.equal(kit.done, 0);
      assert.ok(kit.lessons.length >= 5);
      for (const x of [...kit.lessons, ...kit.challenges, ...kit.assessments]) assert.ok(x.title, `${k.role}: ${x.slug}`);
    }
  }
});

test('progress counts finished items, and the next lesson is one that is open', () => {
  const kit = kitFor(KITS[0], 'ru', NOTHING);
  // logging-and-monitoring is not first in its domain, so its prerequisite comes first.
  assert.equal(kit.lessons[0].slug, 'logging-and-monitoring');
  assert.equal(kit.next_lesson.slug, 'defense-in-depth');
  const mine = { done: new Set(['defense-in-depth', 'logging-and-monitoring']), solved: new Set(['valid-ipv4']), passed: new Set(['incident-response']), best: new Map([['soc-analyst', 85]]) };
  const after = kitFor(KITS[0], 'ru', mine);
  assert.equal(after.done, 4);
  assert.notEqual(after.next_lesson.slug, 'defense-in-depth');
  assert.equal(kitFor(KITS[0], 'ru', { ...mine, best: new Map([['soc-analyst', 79]]) }).done, 3);
});
