const { test } = require('node:test');
const assert = require('node:assert/strict');
const { TASK_POINTS, MIN_LEARNERS, pointsFor, starSteps, starsFor, skillTotals, successRate } = require('../lib/skills');
const { flatten } = require('../lib/catalog');

test('harder questions are worth more', () => {
  assert.ok(pointsFor('beginner') < pointsFor('intermediate') && pointsFor('intermediate') < pointsFor('advanced'));
  assert.equal(pointsFor('unknown'), TASK_POINTS.beginner);
});

test('star steps rise to the full total, and the last star needs everything', () => {
  for (const max of [40, 115, 355, 770]) {
    const steps = starSteps(max);
    assert.equal(steps.length, 5);
    assert.equal(steps.at(-1), max);
    for (let i = 1; i < steps.length; i++) assert.ok(steps[i] > steps[i - 1], `${max}: ${steps}`);
  }
});

test('stars and the distance to the next one', () => {
  const [first, second] = starSteps(355);
  assert.deepEqual(starsFor(0, 355), { stars: 0, prev_at: 0, next_at: first });
  assert.deepEqual(starsFor(first - 1, 355), { stars: 0, prev_at: 0, next_at: first });
  assert.deepEqual(starsFor(first, 355), { stars: 1, prev_at: first, next_at: second });
  assert.deepEqual(starsFor(355, 355), { stars: 5, prev_at: 355, next_at: null });
  assert.equal(starsFor(0, 0).stars, 0, 'an empty skill has no stars');
});

test('only solved tasks give points', () => {
  const t = skillTotals([{ points: 5, status: 'solved' }, { points: 10, status: 'attempted' }, { points: 20, status: 'new' }]);
  assert.deepEqual([t.solved, t.total, t.points, t.points_max], [1, 3, 5, 35]);
});

test('a success rate waits for enough learners', () => {
  assert.equal(successRate(undefined), null);
  assert.equal(successRate({ tried: MIN_LEARNERS - 1, solved: 4 }), null);
  assert.equal(successRate({ tried: '8', solved: '6' }), 75);
});

test('questions are numbered, scored and carry the learner status, never the answer', () => {
  const module = {
    id: 'm1', slug: 'dns', difficulty: 'intermediate', domain_slug: 'networking',
    exercises: [
      { id: 'a', type: 'tf', q: { uz: 'S', ru: 'В' }, answer: 'true' },
      { id: 'b', type: 'nope', q: { uz: 'S', ru: 'В' } },
      { id: 'c', type: 'mc', q: { uz: 'S2', ru: 'В2' }, answer: 'x' },
    ],
  };
  const rows = flatten([module], { lang: 'ru', mistakes: new Map([['m1::a', { wrong_count: 2, correct_count: 1 }], ['m1::c', { wrong_count: 1, correct_count: 0 }]]) });
  assert.deepEqual(rows.map(r => [r.exercise_id, r.status, r.points]), [['a', 'solved', 10], ['c', 'attempted', 10]]);
  assert.equal(JSON.stringify(rows).includes('answer'), false);
});
