import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { AGE_SLUGS } from './ageGroups.ts';
import { GOALS, LEVELS, MINUTES, STAGES, buildPlan, parseSaved } from './plan.ts';

const require = createRequire(import.meta.url);
require('../../../backend/curriculum/english').install();
const { domains, modules } = require('../../../backend/curriculum').seedData() as {
  domains: { slug: string; title: Record<'uz' | 'ru' | 'en', string> }[];
  modules: { slug: string; domain: string; order_index: number }[];
};

test('every plan stage matches the curriculum: domain, lesson count and first lesson', () => {
  for (const s of Object.values(STAGES)) {
    assert.ok(domains.some(d => d.slug === s.domain), `${s.domain} is a domain`);
    const own = modules.filter(m => m.domain === s.domain).sort((a, b) => a.order_index - b.order_index);
    assert.equal(own.length, s.lessons, `${s.domain} lesson count`);
    assert.equal(own[0].slug, s.first, `${s.domain} first lesson`);
    for (const l of ['uz', 'ru', 'en'] as const) assert.ok(s.title[l] && s.outcome[l], `${s.domain} ${l} copy`);
  }
});

test('every combination of answers gives a non-empty plan that starts at a real lesson', () => {
  for (const age of AGE_SLUGS)
    for (const level of LEVELS)
      for (const goal of GOALS)
        for (const minutes of MINUTES) {
          const p = buildPlan({ age, level, goal, minutes });
          assert.ok(p.milestones.length > 0);
          assert.ok(modules.some(m => `/modules/${m.slug}` === p.firstHref), p.firstHref);
          assert.ok(p.weeks >= 1);
          // Weeks never go backwards and stages follow one another.
          p.milestones.forEach((m, i) => {
            assert.ok(m.toWeek >= m.fromWeek);
            if (i) assert.ok(m.fromWeek >= p.milestones[i - 1].toWeek - 1);
          });
        }
});

test('the plan adapts to the answers', () => {
  const beginner = buildPlan({ age: '18+', level: 'new', goal: 'career', minutes: 10 });
  const pro = buildPlan({ age: '18+', level: 'security', goal: 'career', minutes: 10 });
  assert.equal(beginner.milestones[0].domain, 'fundamentals');
  assert.ok(!pro.milestones.some(m => ['fundamentals', 'networking', 'linux'].includes(m.domain)));
  assert.ok(beginner.interview);

  // Protecting yourself starts with scams, whatever you know.
  assert.equal(buildPlan({ age: '18+', level: 'security', goal: 'protect', minutes: 5 }).milestones[0].domain, 'phishing-awareness');
  assert.equal(buildPlan({ age: '13-17', goal: 'curious', minutes: 10 }).milestones[0].domain, 'teens-digital');
  assert.equal(buildPlan({ age: '1-4', minutes: 5 }).milestones[0].domain, 'parents-early');

  // More time a day, fewer weeks.
  const slow = buildPlan({ age: '18+', level: 'new', goal: 'career', minutes: 5 });
  const fast = buildPlan({ age: '18+', level: 'new', goal: 'career', minutes: 30 });
  assert.ok(fast.weeks < slow.weeks);
  assert.equal(fast.goalXp, 50);
});

test('a saved plan is read back only when it is well formed', () => {
  assert.equal(parseSaved(null), null);
  assert.equal(parseSaved('{'), null);
  assert.equal(parseSaved(JSON.stringify({ v: 1, age: '18+', minutes: 7 })), null);
  assert.equal(parseSaved(JSON.stringify({ v: 1, age: '18+', minutes: 10, goal: 'fame' })), null);
  assert.deepEqual(parseSaved(JSON.stringify({ v: 1, age: '18+', minutes: 10, goal: 'protect', at: 'x' }))?.goal, 'protect');
});
