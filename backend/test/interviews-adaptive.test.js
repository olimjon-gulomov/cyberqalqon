/**
 * Adaptive interview (version 2): content shape, the item engine, scoring,
 * calibration and the report. Pure functions only, no database.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const iv = require('../lib/interview');

const LANGS = ['uz', 'ru'];
const first = () => 0; // deterministic rng: always the first candidate

function bilingual(o, where) {
  for (const l of LANGS) assert.ok(typeof o?.[l] === 'string' && o[l].trim(), `${where}: missing ${l}`);
}
function choiceShape(q, where) {
  bilingual(q.q, `${where} q`);
  bilingual(q.why, `${where} why`);
  assert.equal(q.options.uz.length, 4, `${where}: 4 options`);
  assert.equal(q.options.ru.length, q.options.uz.length, `${where}: option counts differ`);
  for (const l of LANGS) assert.ok(q.options[l].every(o => typeof o === 'string' && o.trim()), `${where}: empty option`);
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.uz.length, `${where}: answer out of range`);
}

/* ── content ─────────────────────────────────────────────────────────── */

test('adaptive content: levels, probes, evidence and consequences are complete', () => {
  for (const role of iv.ROLES) {
    const perLevel = { 1: 0, 2: 0, 3: 0 };
    for (const q of role.concepts) {
      assert.ok([1, 2, 3].includes(q.level), `${q.id}: level must be 1..3`);
      perLevel[q.level]++;
      assert.equal(q.id.includes(':'), false, `${q.id}: ids must not contain ':'`);
      choiceShape(q, q.id);
      assert.ok(q.probe, `${q.id}: every concept needs a "why?" probe`);
      choiceShape(q.probe, `${q.id} probe`);
    }
    for (const l of [1, 2, 3]) assert.ok(perLevel[l] >= 3, `${role.slug}: needs 3+ concepts at level ${l}, has ${perLevel[l]}`);
    // A flawless run climbs 2, 3, 3, 3, 3, 3: without enough level-3 items it could not score 100.
    assert.ok(perLevel[3] >= iv.PICK - 1, `${role.slug}: needs ${iv.PICK - 1}+ level-3 concepts`);
    assert.ok(new Set(role.concepts.map(q => q.probe.answer)).size >= 3, `${role.slug}: probe keys too predictable`);

    for (const s of role.scenarios) {
      assert.equal(s.id.includes(':'), false);
      assert.equal(s.steps.length, 4, `${s.id}: four steps`);
      s.steps.forEach((step, i) => {
        const where = `${s.id}:${i}`;
        choiceShape(step, where);
        assert.ok('evidence' in step, `${where}: evidence must be set (null allowed)`);
        if (step.evidence !== null) bilingual(step.evidence, `${where} evidence`);
        if (i === 0) assert.equal(step.consequence ?? null, null, `${where}: the first step has no previous step`);
        else bilingual(step.consequence, `${where} consequence`);
      });
    }
  }
});

/* ── helpers ─────────────────────────────────────────────────────────── */

function fresh(role, rng = first) {
  const { plan, state } = iv.startAdaptive(role, rng);
  return { role, plan, state };
}
/** Answer the current item: right, wrong, or skip (null). */
function answer(s, how, confidence = 2, rng = first) {
  const r = iv.resolveItem(s.role, s.plan, s.state.current);
  assert.ok(r, `current item ${s.state.current} must resolve`);
  const choice = how === 'skip' ? null : how === 'right' ? r.def.answer : (r.def.answer + 1) % r.def.options.uz.length;
  const out = iv.applyAnswer(s.role, s.plan, s.state, { item: s.state.current, choice, confidence, ms: 1000 }, rng);
  assert.ok(!out.error, JSON.stringify(out.error));
  s.state = out.state;
  return out.verdict;
}
const view = (s, lang = 'uz') =>
  iv.adaptiveSession({ id: 's1', role_slug: s.role.slug, plan: s.plan, answers: s.state, started_at: 't0', deadline_at: 't1' }, lang);
const kind = id => (id.endsWith(':why') ? 'probe' : id.includes(':') ? 'step' : 'concept');
const levelOf = (role, id) => role.concepts.find(q => q.id === id).level;
const servedLevels = s => s.state.log.filter(e => kind(e.item) === 'concept').map(e => levelOf(s.role, e.item));

/* ── engine ──────────────────────────────────────────────────────────── */

test('a new session starts in the concept round with a level-2 question', () => {
  for (const role of iv.ROLES) {
    for (let i = 0; i < 10; i++) {
      const s = fresh(role, Math.random);
      assert.equal(s.plan.v, 2);
      assert.ok(role.scenarios.some(x => x.id === s.plan.scenario));
      const v = view(s);
      assert.equal(v.version, 2);
      assert.equal(v.stage, 'concepts');
      assert.equal(v.current.kind, 'concept');
      assert.equal(v.current.level, 2);
      assert.deepEqual(v.history, []);
      assert.deepEqual(v.progress, { concepts_done: 0, concepts_total: iv.PICK, scenario_done: 0, scenario_total: 4, level: 2 });
      assert.equal(v.rounds.length, 3);
      assert.equal(v.rounds[2].task.tests.length, role.task.tests.length);
    }
  }
});

test('the client never sees keys or explanations, before or after answering', () => {
  for (const role of iv.ROLES) {
    const s = fresh(role, Math.random);
    const seen = [JSON.stringify(view(s))];
    while (s.state.current) {
      answer(s, Math.random() < 0.5 ? 'right' : 'wrong', 2, Math.random);
      seen.push(JSON.stringify(view(s, 'ru')));
    }
    for (const json of seen) assert.equal(/"answer"|"why"|"reference"|"correct"/.test(json), false, json.slice(0, 200));
  }
});

test('a flawless run: 2 then 3s, a probe after every concept, then 4 steps, then coding', () => {
  const role = iv.ROLES[0];
  const s = fresh(role);
  const kinds = [];
  while (s.state.current) {
    kinds.push(kind(s.state.current));
    assert.equal(answer(s, 'right', 3), 'right');
  }
  assert.deepEqual(servedLevels(s), [2, 3, 3, 3, 3, 3]);
  assert.deepEqual(kinds, [...Array(iv.PICK).fill(['concept', 'probe']).flat(), 'step', 'step', 'step', 'step']);
  // Every probe follows its own concept.
  s.state.log.forEach((e, i) => {
    if (kind(e.item) === 'probe') assert.equal(e.item, `${s.state.log[i - 1].item}:why`);
  });
  const v = view(s);
  assert.equal(v.stage, 'coding');
  assert.equal(v.current, null);
  assert.equal(v.progress.concepts_done, iv.PICK);
  assert.equal(v.progress.scenario_done, 4);
  assert.equal(v.progress.level, 3);
  assert.equal(v.history.length, iv.PICK * 2 + 4);
  assert.ok(v.history.every(h => h.verdict === 'right'));
  // No step shows a consequence when nothing went wrong.
  assert.ok(v.history.filter(h => h.item.kind === 'step').every(h => h.item.consequence === null));
});

test('a run of wrong answers: 2 then 1s, no probes, every later step shows a consequence', () => {
  const role = iv.ROLES[1];
  const s = fresh(role);
  while (s.state.current) answer(s, 'wrong', 3);
  assert.deepEqual(servedLevels(s), [2, 1, 1, 1, 1, 1]);
  assert.equal(s.state.log.some(e => kind(e.item) === 'probe'), false);
  const steps = view(s).history.filter(h => h.item.kind === 'step');
  assert.equal(steps.length, 4);
  assert.equal(steps[0].item.consequence, null);
  for (const h of steps.slice(1)) assert.ok(h.item.consequence && h.item.consequence.length > 20);
});

test('probes come only after right answers and never move the level', () => {
  const role = iv.ROLES[2];
  const s = fresh(role);
  answer(s, 'right'); // L2 right → probe next
  assert.equal(kind(s.state.current), 'probe');
  const v = view(s);
  assert.equal(v.current.kind, 'probe');
  assert.equal(v.current.parent, s.state.log[0].item);
  assert.equal(v.stage, 'concepts');
  answer(s, 'wrong'); // probe wrong: level still goes up because the concept was right
  assert.equal(levelOf(role, s.state.current), 3);
  answer(s, 'wrong'); // L3 wrong → no probe, back to 2
  assert.equal(kind(s.state.current), 'concept');
  assert.equal(levelOf(role, s.state.current), 2);
  answer(s, 'skip'); // a skip counts as wrong
  assert.equal(kind(s.state.current), 'concept');
  assert.equal(levelOf(role, s.state.current), 1);
  assert.equal(iv.targetLevel(s.state.log), 1);
});

test('a concept with no free question at its level falls back to the nearest level', () => {
  const role = iv.ROLES[0];
  const used = new Set(role.concepts.filter(q => q.level === 3).map(q => q.id));
  const id = iv.pickConcept(role, 3, used, first);
  assert.equal(levelOf(role, id), 2);
  const all = new Set(role.concepts.map(q => q.id));
  assert.equal(iv.pickConcept(role, 2, all, first), null);
  // Never serves the same concept twice.
  for (let i = 0; i < 20; i++) {
    const s = fresh(role, Math.random);
    while (s.state.current) answer(s, Math.random() < 0.5 ? 'right' : 'wrong', 2, Math.random);
    const ids = s.state.log.map(e => e.item);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test('the scenario: a consequence appears only after a wrong previous step; evidence follows the step', () => {
  const role = iv.ROLES[0];
  const s = fresh(role);
  while (kind(s.state.current) !== 'step') answer(s, 'right');
  const scenario = role.scenarios.find(x => x.id === s.plan.scenario);
  let v = view(s);
  assert.equal(v.stage, 'scenario');
  assert.equal(v.current.id, `${scenario.id}:0`);
  assert.equal(v.current.index, 0);
  assert.equal(v.current.consequence, null);
  answer(s, 'right');
  v = view(s, 'ru');
  assert.equal(v.current.consequence, null);
  assert.equal(v.current.evidence, scenario.steps[1].evidence?.ru ?? null);
  answer(s, 'wrong');
  v = view(s, 'ru');
  assert.equal(v.current.index, 2);
  assert.equal(v.current.consequence, scenario.steps[2].consequence.ru);
  answer(s, 'right');
  assert.equal(view(s).current.consequence, null);
});

test('answers are checked against the current item (stale and double submits)', () => {
  const role = iv.ROLES[0];
  const s = fresh(role);
  const item = s.state.current;
  const before = s.state;
  answer(s, 'right');
  // The same item again (double click, second tab) is stale.
  const again = iv.applyAnswer(role, s.plan, s.state, { item, choice: 0, confidence: 2, ms: 5 });
  assert.equal(again.error.status, 409);
  assert.equal(again.error.code, 'STALE_ITEM');
  // Some other valid-looking id is stale too.
  assert.equal(iv.applyAnswer(role, s.plan, s.state, { item: 'soc-c3', choice: 0, confidence: 2, ms: 5 }).error.code, 'STALE_ITEM');
  // Applying is pure: the old state was not touched.
  assert.equal(before.log.length, 0);
  assert.equal(before.current, item);
  // Out of range for a 4-option item.
  const bad = iv.applyAnswer(role, s.plan, s.state, { item: s.state.current, choice: 7, confidence: 2, ms: 5 });
  assert.equal(bad.error.status, 400);
  // Coding stage: there is no current item.
  while (s.state.current) answer(s, 'right');
  assert.equal(iv.applyAnswer(role, s.plan, s.state, { item: `${s.plan.scenario}:3`, choice: 0, confidence: 2, ms: 5 }).error.code, 'STALE_ITEM');
});

test('answer bodies are validated and ms is capped', () => {
  const ok = { item: 'soc-c1', choice: 1, confidence: 3, ms: 2500 };
  assert.deepEqual(iv.validateAnswerBody(ok), { body: ok });
  assert.equal(iv.validateAnswerBody({ ...ok, choice: null }).body.choice, null);
  assert.equal(iv.validateAnswerBody({ ...ok, item: 'soc-s1:3' }).body.item, 'soc-s1:3');
  assert.equal(iv.validateAnswerBody({ ...ok, item: 'soc-c1:why' }).body.item, 'soc-c1:why');
  assert.equal(iv.validateAnswerBody({ ...ok, ms: 10 ** 9 }).body.ms, iv.MAX_ITEM_MS);
  for (const bad of [
    null,
    {},
    { ...ok, item: '' },
    { ...ok, item: 'x'.repeat(200) },
    { ...ok, item: "soc-c1'; drop" },
    { ...ok, choice: -1 },
    { ...ok, choice: 1.5 },
    { ...ok, choice: '1' },
    { ...ok, confidence: 0 },
    { ...ok, confidence: 4 },
    { ...ok, confidence: '3' },
    { ...ok, ms: -1 },
    { ...ok, ms: 1.2 },
    { ...ok, ms: '100' },
  ]) {
    assert.ok(iv.validateAnswerBody(bad).problem, JSON.stringify(bad));
  }
});

test('time-up flush: skips count as wrong, queue no probe, and advance every stage to coding', () => {
  for (const role of iv.ROLES) {
    // Flush from the very start, from mid-concepts after a right answer, and from mid-scenario.
    for (const before of [0, 1, 2 * iv.PICK + 1]) {
      const s = fresh(role, Math.random);
      for (let i = 0; i < before; i++) answer(s, 'right', 2, Math.random);
      const flushed = [];
      while (s.state.current) {
        flushed.push(s.state.current);
        assert.equal(answer(s, 'skip', 1, Math.random), 'wrong');
      }
      assert.equal(flushed.some(id => kind(id) === 'probe' && !id.startsWith(s.state.log[before - 1]?.item ?? '#')), false, 'no probe after a skip');
      const v = view(s);
      assert.equal(v.stage, 'coding');
      assert.equal(v.progress.concepts_done, iv.PICK);
      assert.equal(v.progress.scenario_done, 4);
      // The report path keeps skipped items, chosen: null, for the calibration grid.
      const r = iv.report(finishedRow(s, { coding: null, round_seconds: [480, 600, 0] }), 'uz');
      const skipped = r.adaptive.path.filter(p => p.chosen === null);
      assert.equal(skipped.length, flushed.length);
      assert.ok(skipped.every(p => p.correct === false && p.confidence === 1));
    }
  }
});

/* ── scoring ─────────────────────────────────────────────────────────── */

const fullCoding = role => ({ passed: role.task.tests.length, total: role.task.tests.length, code: 'def solve(x): pass' });
const onTime = () => iv.FORMAT.map(r => r.minutes * 60 - 30);

test('scoring: a flawless run is 100, a blank one 0, and the verdicts are unchanged', () => {
  for (const role of iv.ROLES) {
    const s = fresh(role, Math.random);
    while (s.state.current) answer(s, 'right', 3, Math.random);
    const best = iv.scoreAdaptive(role, s.plan, { ...s.state, coding: fullCoding(role), round_seconds: onTime() });
    assert.equal(best.overall, 100, role.slug);
    assert.deepEqual(best.dims, { knowledge: 100, analysis: 100, practical: 100, time: 100 });
  }
  const role = iv.ROLES[0];
  const s = fresh(role);
  const blank = iv.scoreAdaptive(role, s.plan, { ...s.state, coding: null, round_seconds: [9999, 9999, 9999] });
  assert.equal(blank.overall, 0);
  assert.deepEqual(blank.dims, { knowledge: 0, analysis: 0, practical: 0, time: 0 });
  assert.equal(iv.verdictOf(80), 'ready');
  assert.equal(iv.verdictOf(60), 'close');
  assert.equal(iv.verdictOf(59), 'notyet');
});

test('knowledge rewards harder questions and depth; unanswered slots earn nothing', () => {
  const role = iv.ROLES[0];
  const knowledge = s => iv.scoreAdaptive(role, s.plan, { ...s.state, coding: null, round_seconds: [0, 0, 0] }).dims.knowledge;
  assert.equal(iv.PERFECT_WEIGHT, 1.5 + 5 * 2);

  // Right answers whose probes all fail: half credit.
  const guessed = fresh(role);
  while (kind(guessed.state.current) !== 'step') answer(guessed, kind(guessed.state.current) === 'probe' ? 'wrong' : 'right');
  assert.equal(knowledge(guessed), 50);

  // Alternating at the top (2 ✓, 3 ✗, 2 ✓, 3 ✗ …) beats alternating at the bottom (2 ✗, 1 ✓ …).
  const high = fresh(role);
  const low = fresh(role);
  for (let i = 0; i < iv.PICK; i++) {
    answer(high, i % 2 === 0 ? 'right' : 'wrong');
    if (kind(high.state.current) === 'probe') answer(high, 'right');
    answer(low, i % 2 === 0 ? 'wrong' : 'right');
    if (kind(low.state.current) === 'probe') answer(low, 'right');
  }
  assert.deepEqual(servedLevels(high), [2, 3, 2, 3, 2, 3]);
  assert.deepEqual(servedLevels(low), [2, 1, 2, 1, 2, 1]);
  assert.equal(knowledge(high), Math.round((3 * 1.5 / 11.5) * 100)); // 39
  assert.equal(knowledge(low), Math.round((3 * 1 / 11.5) * 100)); // 26
  assert.ok(knowledge(high) > knowledge(low));

  // Time ran out after two concepts: the four missing slots count as wrong.
  const short = fresh(role);
  answer(short, 'right');
  answer(short, 'right');
  answer(short, 'right');
  answer(short, 'right');
  assert.equal(knowledge(short), Math.round(((1.5 + 2) / 11.5) * 100)); // 30
  // A probe left unanswered when time ran out does not count as held.
  const cut = fresh(role);
  answer(cut, 'right');
  assert.equal(knowledge(cut), Math.round((0.75 / 11.5) * 100));
});

test('analysis counts scenario steps, unanswered steps as wrong', () => {
  const role = iv.ROLES[2];
  const s = fresh(role);
  while (kind(s.state.current) !== 'step') answer(s, 'right');
  answer(s, 'right');
  answer(s, 'wrong');
  answer(s, 'right');
  const score = iv.scoreAdaptive(role, s.plan, { ...s.state, coding: null, round_seconds: [0, 0, 0] });
  assert.equal(score.dims.analysis, 50);
});

test('calibration: 100 minus penalties for confident misses and unsure hits', () => {
  const e = (confidence, correct, choice = 0) => ({ confidence, correct, choice });
  assert.deepEqual(iv.calibrationOf([e(3, true), e(1, false), e(2, true), e(2, false)]), { score: 100, confident_wrong: 0, unsure_right: 0 });
  assert.deepEqual(iv.calibrationOf([e(3, false), e(3, true), e(3, true), e(3, true)]), { score: 75, confident_wrong: 1, unsure_right: 0 });
  assert.deepEqual(iv.calibrationOf([e(1, true), e(3, true)]), { score: 75, confident_wrong: 0, unsure_right: 1 });
  // (1 + 0.5) / 4 = 37.5 % penalty
  assert.deepEqual(iv.calibrationOf([e(3, false), e(1, true), e(3, true), e(1, false)]), { score: 63, confident_wrong: 1, unsure_right: 1 });
  assert.deepEqual(iv.calibrationOf([e(3, false), e(3, false)]), { score: 0, confident_wrong: 2, unsure_right: 0 });
  // Skips (time ran out) are not judged; nothing answered scores 0.
  assert.deepEqual(iv.calibrationOf([e(3, false, null), e(3, true)]), { score: 100, confident_wrong: 0, unsure_right: 0 });
  assert.deepEqual(iv.calibrationOf([]), { score: 0, confident_wrong: 0, unsure_right: 0 });
});

/* ── report ──────────────────────────────────────────────────────────── */

function finishedRow(s, extra) {
  const answers = { ...s.state, ...extra };
  const { overall, dims } = iv.scoreAdaptive(s.role, s.plan, answers);
  return { id: 'r1', role_slug: s.role.slug, plan: s.plan, answers, score: overall, dims, started_at: 't0', finished_at: 't1', late: false };
}

test('the adaptive report keeps every v1 field and adds the path, calibration and depth', () => {
  const role = iv.ROLES[0];
  const s = fresh(role);
  const plan = ['right', 'right', 'right', 'wrong', 'wrong', 'right', 'wrong', 'right', 'right', 'wrong', 'right', 'right', 'wrong', 'right'];
  const confs = [3, 3, 1, 3, 2, 2, 3, 1, 2, 2, 3, 3, 3, 2];
  plan.forEach((how, i) => s.state.current && answer(s, how, confs[i]));
  while (s.state.current) answer(s, 'right', 2);
  const r = iv.report(finishedRow(s, { coding: null, round_seconds: [100, 200, 0] }), 'ru');

  for (const key of ['id', 'role', 'started_at', 'finished_at', 'duration_s', 'late', 'overall', 'verdict', 'dims', 'rounds', 'skills', 'adaptive']) {
    assert.ok(key in r, key);
  }
  assert.equal(r.duration_s, 300);
  assert.deepEqual(r.rounds.map(x => x.kind), ['concepts', 'scenario', 'coding']);
  assert.equal(r.rounds[0].items.length, iv.PICK);
  assert.equal(r.rounds[1].items.length, 4);
  assert.equal(r.rounds[2].attempted, false);
  for (const it of [...r.rounds[0].items, ...r.rounds[1].items]) {
    assert.deepEqual(Object.keys(it).sort(), ['answer', 'chosen', 'correct', 'options', 'q', 'skill', 'why']);
  }
  // Weakest first; the unattempted coding task shows up as Python at 0.
  assert.deepEqual(r.skills.map(x => x.score), [...r.skills.map(x => x.score)].sort((x, y) => x - y));
  assert.equal(r.skills.find(x => x.key === 'python').score, 0);

  const a = r.adaptive;
  assert.equal(a.path.length, s.state.log.length);
  assert.deepEqual(a.path.map(p => p.item), s.state.log.map(e => e.item));
  for (const p of a.path) {
    assert.ok(['concept', 'probe', 'step'].includes(p.kind));
    assert.equal(p.level === null, p.kind !== 'concept');
    assert.equal(p.parent === null, p.kind !== 'probe');
    assert.ok(p.q && p.why && p.skill_label && p.options.length === 4);
    assert.ok([1, 2, 3].includes(p.confidence) && p.ms === 1000);
  }
  // Russian text came back in Russian.
  const firstConcept = role.concepts.find(q => q.id === a.path[0].item);
  assert.equal(a.path[0].q, firstConcept.q.ru);
  const probes = a.path.filter(p => p.kind === 'probe');
  assert.deepEqual(a.depth, { asked: probes.length, right: probes.filter(p => p.correct).length });
  assert.ok(a.depth.asked > 0);
  assert.equal(a.peak_level, Math.max(...a.path.filter(p => p.kind === 'concept').map(p => p.level)));
  assert.deepEqual(a.calibration, iv.calibrationOf(s.state.log));
});

test('finishing mid-interview: the open concept and missing steps count as wrong', () => {
  const role = iv.ROLES[1];
  const s = fresh(role);
  answer(s, 'wrong');
  answer(s, 'wrong');
  assert.equal(kind(s.state.current), 'concept');
  const r = iv.report(finishedRow(s, { coding: fullCoding(role), round_seconds: [480, 0, 0] }), 'uz');
  assert.equal(r.rounds[0].items.length, 3);
  assert.deepEqual(r.rounds[0].items.map(i => i.chosen === null), [false, false, true]);
  assert.ok(r.rounds[0].items.every(i => !i.correct));
  assert.ok(r.rounds[1].items.every(i => i.chosen === null && !i.correct));
  assert.equal(r.adaptive.path.length, 2);
  assert.equal(r.adaptive.peak_level, 2);
  assert.equal(r.dims.knowledge, 0);
  assert.equal(r.dims.practical, 100);
  assert.equal(r.overall, 30);
});

test('adaptive finish payloads are validated', () => {
  const role = iv.ROLES[0];
  assert.equal(iv.validateAdaptiveFinish(role, { coding: null, round_seconds: [1, 2, 3] }), null);
  assert.equal(iv.validateAdaptiveFinish(role, { coding: fullCoding(role), round_seconds: [1, 2, 3] }), null);
  assert.match(iv.validateAdaptiveFinish(role, { coding: null, round_seconds: [1, 2] }), /round_seconds/);
  assert.match(iv.validateAdaptiveFinish(role, { coding: { passed: 99, total: role.task.tests.length, code: '' }, round_seconds: [1, 2, 3] }), /coding/);
  assert.match(iv.validateAdaptiveFinish(role, { coding: 'x', round_seconds: [1, 2, 3] }), /coding/);
  assert.ok(iv.validateAdaptiveFinish(role, null));
});

/* ── version 1 still works ───────────────────────────────────────────── */

test('v1 sessions are not adaptive and keep their paper, scoring and report', () => {
  const role = iv.ROLES[0];
  const plan = iv.makePlan(role);
  assert.equal(iv.isAdaptive(plan), false);
  assert.equal(iv.isAdaptive({ v: 2, scenario: 'x' }), true);
  const p = iv.paper(role, plan, 'uz');
  assert.equal(p.rounds[0].questions.length, iv.FORMAT[0].pick);
  const byId = new Map(role.concepts.map(q => [q.id, q]));
  const answers = {
    concepts: Object.fromEntries(plan.concepts.map(id => [id, byId.get(id).answer])),
    scenario: role.scenarios.find(s => s.id === plan.scenario).steps.map(s => s.answer),
    coding: null,
    round_seconds: [60, 60, 60],
  };
  const { overall, dims } = iv.score(role, plan, answers);
  assert.equal(overall, 70);
  const r = iv.report({ id: 'v1', role_slug: role.slug, plan, answers, score: overall, dims, late: false }, 'uz');
  assert.equal('adaptive' in r, false);
  assert.equal(r.rounds[0].items.length, plan.concepts.length);
  // A v1 session cannot take adaptive answers: it has no current item.
  assert.equal(iv.applyAnswer(role, plan, null, { item: plan.concepts[0], choice: 0, confidence: 2, ms: 0 }).error.code, 'STALE_ITEM');
});
