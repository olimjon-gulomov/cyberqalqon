const { test } = require('node:test');
const assert = require('node:assert/strict');
const english = require('../curriculum/english');

english.install();
const { seedData } = require('../curriculum');
const { localizeExercise } = require('../lib/grade');
const { ROLES } = require('../curriculum/interviews');
const { pickLang } = require('../lib/lang');

const CYRILLIC = /[\u0400-\u04FF]/;

test('every curriculum string has an English translation', () => {
  // `missing` collects every pair that fell back to Russian during install().
  const ids = [...english.missing.keys()];
  assert.deepEqual(ids, [], `untranslated: ${ids.length}; run node scripts/i18n-extract.js`);
});

test('lessons carry English titles, content and exercises', () => {
  const { modules, paths, domains } = seedData();
  for (const p of [...paths, ...domains]) {
    assert.ok(p.title.en && !CYRILLIC.test(p.title.en), `${p.slug}: title.en`);
  }
  for (const m of modules) {
    assert.ok(m.title.en && !CYRILLIC.test(m.title.en), `${m.slug}: title.en`);
    assert.ok(m.content.en, `${m.slug}: content.en`);
    assert.notEqual(m.content.en, m.content.ru, `${m.slug}: content.en is the Russian fallback`);
    for (const ex of m.exercises) {
      const pub = localizeExercise(ex, 'en');
      assert.equal(typeof pub.q, 'string', `${m.slug}/${ex.id}: q.en`);
      assert.ok(!CYRILLIC.test(pub.q), `${m.slug}/${ex.id}: q.en has Cyrillic`);
      for (const o of pub.options ?? []) assert.equal(typeof o.text, 'string', `${m.slug}/${ex.id}: option`);
      assert.equal(typeof ex.explain.en, 'string', `${m.slug}/${ex.id}: explain.en`);
    }
  }
});

test('interview roles speak English', () => {
  for (const role of ROLES) {
    assert.ok(role.title.en && !CYRILLIC.test(role.title.en), `${role.slug}: title.en`);
    for (const c of role.concepts) {
      assert.ok(Array.isArray(c.options.en) && c.options.en.length === c.options.ru.length, `${c.id}: options.en`);
    }
  }
});

test('pickLang accepts English and falls back to Uzbek', () => {
  assert.equal(pickLang('en'), 'en');
  assert.equal(pickLang({ lang: 'ru' }), 'ru');
  assert.equal(pickLang('de'), 'uz');
  assert.equal(pickLang(undefined), 'uz');
});
