/**
 * Points and stars, the same rule for every skill.
 *
 * A skill's points come only from tasks the learner solved, so they cannot be
 * farmed by repeating. Stars are shares of the points available in that skill:
 * the first star is close (10%), the fifth needs everything. Thresholds are
 * rounded up to 5, the smallest amount a task can give.
 */
const { DIFFICULTIES } = require('./difficulty');

const TASK_POINTS = { beginner: 5, intermediate: 10, advanced: 20 };
const STAR_SHARES = [0.1, 0.25, 0.5, 0.75, 1];

/** Learners who must have tried a task before its success rate is shown. */
const MIN_LEARNERS = 5;

const pointsFor = difficulty => TASK_POINTS[DIFFICULTIES.includes(difficulty) ? difficulty : 'beginner'];

/** Points needed for each of the five stars. */
function starSteps(max) {
  return STAR_SHARES.map((share, i) => (i === STAR_SHARES.length - 1 ? max : Math.min(max, Math.ceil((max * share) / 5) * 5)));
}

/** @returns {{stars: number, prev_at: number, next_at: number|null}} */
function starsFor(points, max) {
  if (max <= 0) return { stars: 0, prev_at: 0, next_at: null };
  const steps = starSteps(max);
  const stars = steps.filter(s => points >= s).length;
  return { stars, prev_at: stars ? steps[stars - 1] : 0, next_at: stars < steps.length ? steps[stars] : null };
}

/** Roll tasks (`{points, status}`) up into a skill's totals. */
function skillTotals(tasks) {
  const solved = tasks.filter(t => t.status === 'solved');
  const sum = list => list.reduce((n, t) => n + t.points, 0);
  const points = sum(solved);
  const points_max = sum(tasks);
  return { solved: solved.length, total: tasks.length, points, points_max, ...starsFor(points, points_max) };
}

/** Percent of learners who solved a task, or null while too few have tried it. */
const successRate = row => (row && Number(row.tried) >= MIN_LEARNERS ? Math.round((Number(row.solved) / Number(row.tried)) * 100) : null);

module.exports = { TASK_POINTS, MIN_LEARNERS, pointsFor, starSteps, starsFor, skillTotals, successRate };
