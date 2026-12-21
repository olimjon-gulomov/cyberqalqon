/**
 * Mock interviews: public shaping (answers never leave the server), grading
 * and the scorecard.
 *
 * Two session versions live side by side:
 * - v1 (plan has `concepts`): a fixed paper, every answer sent with finish.
 * - v2 (plan.v === 2): the adaptive interview. The server serves one item at
 *   a time, records each answer as it arrives and picks the next item:
 *   difficulty moves with the answers, a "why?" probe follows each right
 *   concept answer, and the incident scenario unfolds step by step.
 *
 * Trust model: concept, probe and scenario answers are graded here against
 * keys the client never sees; an answer gets a right/wrong verdict, never the
 * key, until the report. The coding round runs in the learner's browser (same
 * as code challenges, see lib/challenges.js), so its pass count is self-reported.
 */
const { ROLES, SKILLS, FORMAT } = require('../curriculum/interviews');
const { loadModules } = require('../curriculum');

const bySlug = new Map(ROLES.map(r => [r.slug, r]));
const pickLang = q => (q === 'ru' ? 'ru' : 'uz');
const MAX_CODE_BYTES = 12_000;
/** Seconds of slack on top of the format's total before a session counts as late. */
const GRACE_S = 180;
const TOTAL_S = FORMAT.reduce((n, r) => n + r.minutes * 60, 0);

let moduleTitles = null;
function moduleTitle(slug, lang) {
  if (!moduleTitles) moduleTitles = new Map(loadModules().map(m => [m.slug, m.title]));
  return moduleTitles.get(slug)?.[lang] ?? null;
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A fresh paper: which concept questions (in order) and which scenario. */
function makePlan(role) {
  const concepts = FORMAT.find(r => r.kind === 'concepts');
  return {
    concepts: shuffle(role.concepts).slice(0, concepts.pick).map(q => q.id),
    scenario: role.scenarios[Math.floor(Math.random() * role.scenarios.length)].id,
  };
}

const skillLabel = (key, lang) => SKILLS[key]?.[lang] ?? key;

/** List row for a role. */
function roleSummary(role, lang) {
  return {
    slug: role.slug,
    icon: role.icon,
    level: role.level,
    title: role.title[lang],
    summary: role.summary[lang],
    skills: role.skills.map(k => ({ key: k, label: skillLabel(k, lang) })),
    minutes: TOTAL_S / 60,
    rounds: FORMAT.map(r => ({ kind: r.kind, minutes: r.minutes })),
    needs_review: Boolean(role.needs_review),
  };
}

/** Prep page: the summary plus the study briefs and the bank sizes. */
function roleDetail(role, lang) {
  return {
    ...roleSummary(role, lang),
    brief: role.brief.map(b => ({ title: b.title[lang], body: b.body[lang] })),
    bank: { concepts: role.concepts.length, scenarios: role.scenarios.length },
    modules: [...new Set(role.skills.flatMap(k => SKILLS[k]?.modules ?? []))]
      .map(slug => ({ slug, title: moduleTitle(slug, lang) }))
      .filter(m => m.title),
  };
}

/** The paper the client renders. No answers, no explanations. */
function paper(role, plan, lang) {
  const byId = new Map(role.concepts.map(q => [q.id, q]));
  const scenario = role.scenarios.find(s => s.id === plan.scenario);
  const t = role.task;
  return {
    role: roleSummary(role, lang),
    rounds: FORMAT.map(r => {
      if (r.kind === 'concepts') {
        return {
          kind: r.kind,
          minutes: r.minutes,
          questions: plan.concepts.map(id => {
            const q = byId.get(id);
            return { id: q.id, skill: q.skill, q: q.q[lang], options: q.options[lang] };
          }),
        };
      }
      if (r.kind === 'scenario') {
        return {
          kind: r.kind,
          minutes: r.minutes,
          scenario: {
            id: scenario.id,
            title: scenario.title[lang],
            context: scenario.context[lang],
            steps: scenario.steps.map(s => ({ skill: s.skill, q: s.q[lang], options: s.options[lang] })),
          },
        };
      }
      return {
        kind: r.kind,
        minutes: r.minutes,
        task: {
          slug: t.slug,
          entry: t.entry,
          title: t.title[lang],
          statement: t.statement[lang],
          constraints: t.constraints[lang],
          starter: t.starter,
          // The browser runner needs every case (see the trust model above).
          tests: t.tests.map(c => ({ args: c.args, expected: c.expected, hidden: c.hidden })),
        },
      };
    }),
  };
}

const isChoice = v => v === null || (Number.isInteger(v) && v >= 0 && v < 8);

/** Validate a finish payload against the session's plan. */
function validateAnswers(role, plan, body) {
  const { concepts, scenario, coding, round_seconds: secs } = body ?? {};
  if (!concepts || typeof concepts !== 'object' || Array.isArray(concepts)) return 'concepts must be an object';
  for (const [id, v] of Object.entries(concepts)) {
    if (!plan.concepts.includes(id)) return `unknown question ${id}`;
    if (!isChoice(v)) return 'concept answers must be option indexes or null';
  }
  const steps = role.scenarios.find(s => s.id === plan.scenario).steps.length;
  if (!Array.isArray(scenario) || scenario.length > steps || !scenario.every(isChoice)) return 'scenario must be a list of option indexes';
  return codingProblem(role, coding) ?? secondsProblem(secs);
}

function codingProblem(role, coding) {
  if (coding === null || coding === undefined) return null;
  const total = role.task.tests.length;
  if (typeof coding !== 'object') return 'coding result out of range';
  if (!Number.isInteger(coding.passed) || coding.total !== total || coding.passed < 0 || coding.passed > total) return 'coding result out of range';
  if (typeof coding.code !== 'string' || Buffer.byteLength(coding.code, 'utf8') > MAX_CODE_BYTES) return 'code is missing or too long';
  return null;
}

function secondsProblem(secs) {
  if (!Array.isArray(secs) || secs.length !== FORMAT.length || !secs.every(n => Number.isInteger(n) && n >= 0 && n <= 4 * 3600)) {
    return 'round_seconds must list whole seconds per round';
  }
  return null;
}

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

/** Scores from stored answers. Language-free, so it is computed once at finish. */
function score(role, plan, answers) {
  const byId = new Map(role.concepts.map(q => [q.id, q]));
  const conceptOk = plan.concepts.filter(id => answers.concepts[id] === byId.get(id).answer).length;
  const steps = role.scenarios.find(s => s.id === plan.scenario).steps;
  const scenarioOk = steps.filter((s, i) => answers.scenario[i] === s.answer).length;
  const dims = {
    knowledge: pct(conceptOk, plan.concepts.length),
    analysis: pct(scenarioOk, steps.length),
    practical: practicalOf(answers.coding),
    time: timeOf(answers.round_seconds),
  };
  return { overall: overallOf(dims), dims };
}

const practicalOf = coding => (coding ? pct(coding.passed, coding.total) : 0);
const timeOf = secs => pct(FORMAT.filter((r, i) => secs[i] <= r.minutes * 60 + 15).length, FORMAT.length);
const overallOf = dims => Math.round(dims.knowledge * 0.35 + dims.analysis * 0.35 + dims.practical * 0.3);

const verdictOf = overall => (overall >= 80 ? 'ready' : overall >= 60 ? 'close' : 'notyet');

/** The full scorecard for a finished session, in the requested language. */
function report(row, lang) {
  if (isAdaptive(row.plan)) return adaptiveReport(row, lang);
  const role = bySlug.get(row.role_slug);
  const { plan, answers } = row;
  const byId = new Map(role.concepts.map(q => [q.id, q]));
  const scenario = role.scenarios.find(s => s.id === plan.scenario);

  const review = (q, chosen) => ({
    q: q.q[lang],
    options: q.options[lang],
    chosen: chosen ?? null,
    answer: q.answer,
    correct: chosen === q.answer,
    why: q.why[lang],
    skill: q.skill,
  });
  const conceptItems = plan.concepts.map(id => review(byId.get(id), answers.concepts[id]));
  const scenarioItems = scenario.steps.map((s, i) => review(s, answers.scenario[i]));

  const elapsed = answers.round_seconds.reduce((n, s) => n + s, 0);
  return {
    id: row.id,
    role: roleSummary(role, lang),
    started_at: row.started_at,
    finished_at: row.finished_at,
    duration_s: elapsed,
    late: Boolean(row.late),
    overall: row.score,
    verdict: verdictOf(row.score),
    dims: row.dims,
    rounds: [
      { kind: 'concepts', seconds: answers.round_seconds[0], limit_s: FORMAT[0].minutes * 60, items: conceptItems },
      { kind: 'scenario', seconds: answers.round_seconds[1], limit_s: FORMAT[1].minutes * 60, title: scenario.title[lang], context: scenario.context[lang], items: scenarioItems },
      codingRound(role, answers, lang),
    ],
    skills: skillRows(role, [...conceptItems, ...scenarioItems], answers.coding, lang),
  };
}

function codingRound(role, answers, lang) {
  return {
    kind: 'coding',
    seconds: answers.round_seconds[2],
    limit_s: FORMAT[2].minutes * 60,
    title: role.task.title[lang],
    passed: answers.coding?.passed ?? 0,
    total: role.task.tests.length,
    attempted: Boolean(answers.coding),
    code: answers.coding?.code ?? '',
    verified: false,
  };
}

/** Per-skill tally across the graded items, plus the coding task as Python. Weakest first. */
function skillRows(role, items, coding, lang) {
  const tally = new Map();
  const add = (key, ok, total) => {
    const t = tally.get(key) ?? { ok: 0, total: 0 };
    tally.set(key, { ok: t.ok + ok, total: t.total + total });
  };
  for (const it of items) add(it.skill, it.correct ? 1 : 0, 1);
  if (coding) add('python', coding.passed, coding.total);
  else add('python', 0, role.task.tests.length);

  return [...tally.entries()]
    .map(([key, t]) => {
      const ratio = t.total ? t.ok / t.total : 0;
      return {
        key,
        label: skillLabel(key, lang),
        ok: t.ok,
        total: t.total,
        score: Math.round(ratio * 100),
        status: ratio >= 0.75 ? 'strong' : ratio >= 0.5 ? 'ok' : 'focus',
        modules: (SKILLS[key]?.modules ?? [])
          .map(slug => ({ slug, title: moduleTitle(slug, lang) }))
          .filter(m => m.title)
          .slice(0, 2),
      };
    })
    .sort((a, b) => a.score - b.score);
}

/* ── Adaptive interview (version 2) ────────────────────────────────────────
 * Stored state (no extra columns):
 *   plan    = { v: 2, scenario }                       fixed at start
 *   answers = { log: Entry[], current: itemId | null }  updated per answer
 *             + { coding, round_seconds }              added at finish
 *   Entry   = { item, choice, confidence, ms, correct }
 * Everything else (difficulty, stage, progress) is replayed from the log, so
 * the stored state cannot drift out of step with itself.
 *
 * Item ids: concept "<conceptId>", probe "<conceptId>:why",
 * scenario step "<scenarioId>:<index>". An id is served at most once per
 * session, which is what makes "current item" a safe concurrency guard.
 */
const PICK = FORMAT.find(r => r.kind === 'concepts').pick;
const START_LEVEL = 2;
const MIN_LEVEL = 1;
const MAX_LEVEL = 3;
/** Knowledge weight per difficulty level. */
const LEVEL_WEIGHT = { 1: 1, 2: 1.5, 3: 2 };
/** A right concept answer whose "why?" probe fails (or is never answered) earns this share. */
const PROBE_MISS_CREDIT = 0.5;
/** Calibration penalty per answered item. */
const CALIBRATION_PENALTY = { confidentWrong: 1, unsureRight: 0.5 };
/** Time on one item beyond this is clamped (a tab left open overnight). */
const MAX_ITEM_MS = 15 * 60_000;
const ITEM_RE = /^[a-z0-9-]{1,40}(:(why|\d{1,2}))?$/;

const clampLevel = l => Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, l));
const nextLevel = (level, correct) => clampLevel(level + (correct ? 1 : -1));

/** Knowledge weight of a flawless run: the level climbs from START_LEVEL to the top. */
const PERFECT_WEIGHT = (() => {
  let level = START_LEVEL;
  let sum = 0;
  for (let i = 0; i < PICK; i++) {
    sum += LEVEL_WEIGHT[level];
    level = nextLevel(level, true);
  }
  return sum;
})();

const isAdaptive = plan => plan?.v === 2;
const conceptIndex = new Map(ROLES.map(r => [r.slug, new Map(r.concepts.map(q => [q.id, q]))]));
const scenarioOf = (role, plan) => role.scenarios.find(s => s.id === plan.scenario);

/** What an item id refers to in this session, or null. */
function resolveItem(role, plan, id) {
  if (typeof id !== 'string' || !ITEM_RE.test(id)) return null;
  const [base, tail] = id.split(':');
  const concept = conceptIndex.get(role.slug)?.get(base);
  if (concept) {
    if (tail === undefined) return { id, kind: 'concept', def: concept, skill: concept.skill, level: concept.level };
    if (tail === 'why' && concept.probe) return { id, kind: 'probe', def: concept.probe, skill: concept.skill, parent: concept.id };
    return null;
  }
  const scenario = scenarioOf(role, plan);
  if (scenario && base === scenario.id && tail !== undefined && /^\d+$/.test(tail)) {
    const index = Number(tail);
    const step = scenario.steps[index];
    if (step) return { id, kind: 'step', def: step, skill: step.skill, index };
  }
  return null;
}

const kindOf = id => (id.endsWith(':why') ? 'probe' : id.includes(':') ? 'step' : 'concept');

/** The concept level to aim for after this log: START_LEVEL, +1 per right concept, -1 per wrong. Probes do not move it. */
function targetLevel(log) {
  let level = START_LEVEL;
  for (const e of log) {
    if (kindOf(e.item) !== 'concept') continue;
    level = nextLevel(level, e.correct);
  }
  return level;
}

/** An unused concept at `level`, else at the nearest level; random among candidates. */
function pickConcept(role, level, used, rng = Math.random) {
  const free = role.concepts.filter(q => !used.has(q.id));
  for (let d = 0; d <= MAX_LEVEL - MIN_LEVEL; d++) {
    const at = free.filter(q => Math.abs(q.level - level) === d);
    if (at.length) return at[Math.floor(rng() * at.length)].id;
  }
  return null;
}

/** The item to serve after `log`, or null once only the coding round is left. */
function nextItem(role, plan, log, rng = Math.random) {
  const last = log[log.length - 1];
  if (last && kindOf(last.item) === 'concept' && last.correct) {
    const c = conceptIndex.get(role.slug).get(last.item);
    if (c?.probe) return `${c.id}:why`;
  }
  const used = new Set(log.filter(e => kindOf(e.item) === 'concept').map(e => e.item));
  if (used.size < PICK) {
    const id = pickConcept(role, targetLevel(log), used, rng);
    if (id) return id;
  }
  const scenario = scenarioOf(role, plan);
  const done = log.filter(e => kindOf(e.item) === 'step').length;
  return done < scenario.steps.length ? `${scenario.id}:${done}` : null;
}

/** A fresh adaptive session: the plan row and its initial state. */
function startAdaptive(role, rng = Math.random) {
  const plan = { v: 2, scenario: role.scenarios[Math.floor(rng() * role.scenarios.length)].id };
  const state = { log: [], current: nextItem(role, plan, [], rng) };
  return { plan, state };
}

const stateOf = answers => ({ log: Array.isArray(answers?.log) ? answers.log : [], current: answers?.current ?? null });

/** The public shape of an item: never the key or the explanation. */
function publicItem(role, plan, r, log, lang) {
  const base = { id: r.id, kind: r.kind, skill: r.skill, skill_label: skillLabel(r.skill, lang), q: r.def.q[lang], options: r.def.options[lang] };
  if (r.kind === 'concept') return { ...base, level: r.level };
  if (r.kind === 'probe') return { ...base, parent: r.parent };
  const prev = r.index > 0 ? log.find(e => e.item === `${plan.scenario}:${r.index - 1}`) : null;
  return {
    ...base,
    index: r.index,
    evidence: r.def.evidence?.[lang] ?? null,
    consequence: prev && !prev.correct ? r.def.consequence?.[lang] ?? null : null,
  };
}

/** The AdaptiveSession JSON (see frontend/src/lib/api.ts), history rebuilt in `lang`. */
function adaptiveSession(row, lang) {
  const role = bySlug.get(row.role_slug);
  const { plan } = row;
  const { log, current } = stateOf(row.answers);
  const scenario = scenarioOf(role, plan);
  const t = role.task;
  const cur = current ? resolveItem(role, plan, current) : null;

  const history = [];
  for (const e of log) {
    const r = resolveItem(role, plan, e.item);
    if (!r) continue;
    history.push({ item: publicItem(role, plan, r, log, lang), choice: e.choice, confidence: e.confidence, verdict: e.correct ? 'right' : 'wrong' });
  }
  const served = [...log.map(e => e.item), ...(cur ? [cur.id] : [])].filter(id => kindOf(id) === 'concept');
  const lastConcept = served.length ? conceptIndex.get(role.slug).get(served[served.length - 1]) : null;

  return {
    version: 2,
    id: row.id,
    started_at: row.started_at,
    deadline_at: row.deadline_at,
    role: roleSummary(role, lang),
    rounds: [
      { kind: 'concepts', minutes: FORMAT[0].minutes, total: PICK },
      { kind: 'scenario', minutes: FORMAT[1].minutes, total: scenario.steps.length, title: scenario.title[lang], context: scenario.context[lang] },
      {
        kind: 'coding',
        minutes: FORMAT[2].minutes,
        task: {
          slug: t.slug,
          entry: t.entry,
          title: t.title[lang],
          statement: t.statement[lang],
          constraints: t.constraints[lang],
          starter: t.starter,
          tests: t.tests.map(c => ({ args: c.args, expected: c.expected, hidden: c.hidden })),
        },
      },
    ],
    stage: !cur ? 'coding' : cur.kind === 'step' ? 'scenario' : 'concepts',
    current: cur ? publicItem(role, plan, cur, log, lang) : null,
    history,
    progress: {
      concepts_done: log.filter(e => kindOf(e.item) === 'concept').length,
      concepts_total: PICK,
      scenario_done: log.filter(e => kindOf(e.item) === 'step').length,
      scenario_total: scenario.steps.length,
      level: lastConcept?.level ?? START_LEVEL,
    },
  };
}

/** Check an answer body's shape. Returns { body } normalised, or { problem }. */
function validateAnswerBody(raw) {
  const { item, choice, confidence, ms } = raw ?? {};
  if (typeof item !== 'string' || !ITEM_RE.test(item)) return { problem: 'item must be an item id' };
  if (!isChoice(choice)) return { problem: 'choice must be an option index or null' };
  if (![1, 2, 3].includes(confidence)) return { problem: 'confidence must be 1, 2 or 3' };
  if (!Number.isSafeInteger(ms) || ms < 0) return { problem: 'ms must be a whole number of milliseconds' };
  return { body: { item, choice, confidence, ms: Math.min(ms, MAX_ITEM_MS) } };
}

/**
 * Apply one answer to the stored state (pure). Returns { state, verdict } or
 * { error: { status, code, message } }. The caller must persist `state` only
 * if the stored current item is still `body.item` (see saveAnswer).
 */
function applyAnswer(role, plan, answers, body, rng = Math.random) {
  const { log, current } = stateOf(answers);
  if (!current || body.item !== current) {
    return { error: { status: 409, code: 'STALE_ITEM', message: 'This item is no longer the current one. Refetch the session.' } };
  }
  const r = resolveItem(role, plan, current);
  if (!r) return { error: { status: 409, code: 'STALE_ITEM', message: 'This item is no longer available. Refetch the session.' } };
  if (body.choice !== null && body.choice >= r.def.options.uz.length) {
    return { error: { status: 400, code: 'VALIDATION_ERROR', message: 'choice is out of range' } };
  }
  const correct = body.choice === r.def.answer;
  const entry = { item: current, choice: body.choice, confidence: body.confidence, ms: body.ms, correct };
  const nextLog = [...log, entry];
  return { state: { log: nextLog, current: nextItem(role, plan, nextLog, rng) }, verdict: correct ? 'right' : 'wrong' };
}

const SESSION_COLS = `id, user_id, role_slug, plan, answers, score, dims, started_at, deadline_at, finished_at,
  (finished_at > deadline_at) AS late, (now() > deadline_at) AS expired`;

/**
 * Persist an answer with a compare-and-set on the current item: of two
 * concurrent submits for the same item, exactly one updates the row. Returns
 * the updated row, or null when the guard failed (finished, past deadline, or
 * the item is no longer current). `late: true` lets a skip (choice null) in
 * after the deadline: it can only count as wrong, and it lets the room flush
 * the remaining items when time is up.
 */
async function saveAnswer(db, { id, userId, expected, state, late = false }) {
  const { rows } = await db.query(
    `UPDATE interview_sessions SET answers = $3::jsonb
      WHERE id = $1 AND user_id = $2 AND finished_at IS NULL AND (now() <= deadline_at OR $5::boolean)
        AND answers->>'current' = $4
      RETURNING ${SESSION_COLS}`,
    [id, userId, JSON.stringify(state), expected, late]
  );
  return rows[0] ?? null;
}

/** Validate an adaptive finish body: { coding, round_seconds }. */
function validateAdaptiveFinish(role, body) {
  if (!body || typeof body !== 'object') return 'body must be an object';
  return codingProblem(role, body.coding) ?? secondsProblem(body.round_seconds);
}

/** Resolved log entries, dropping any whose item no longer exists in the content. */
function resolvedLog(role, plan, log) {
  return log.map(e => ({ ...e, r: resolveItem(role, plan, e.item) })).filter(e => e.r);
}

/**
 * Knowledge credit: each concept answered right earns its level's weight,
 * halved when its "why?" probe was missed. Unanswered slots earn nothing.
 * 100 = a flawless run (PERFECT_WEIGHT).
 */
function knowledgeOf(entries) {
  const concepts = entries.filter(e => e.r.kind === 'concept').slice(0, PICK);
  const probes = new Map(entries.filter(e => e.r.kind === 'probe').map(e => [e.r.parent, e]));
  let credit = 0;
  for (const c of concepts) {
    if (!c.correct) continue;
    const held = !c.r.def.probe || probes.get(c.r.def.id)?.correct;
    credit += LEVEL_WEIGHT[c.r.level] * (held ? 1 : PROBE_MISS_CREDIT);
  }
  return Math.min(100, pct(credit, PERFECT_WEIGHT));
}

/**
 * Calibration over answered items (skips excluded): penalty 1 for each
 * confidence-3 wrong answer, 0.5 for each confidence-1 right answer;
 * score = round(100 * (1 - penalty / answered)). Nothing answered = 0.
 */
function calibrationOf(entries) {
  const answered = entries.filter(e => e.choice !== null);
  const confident_wrong = answered.filter(e => e.confidence === 3 && !e.correct).length;
  const unsure_right = answered.filter(e => e.confidence === 1 && e.correct).length;
  const penalty = confident_wrong * CALIBRATION_PENALTY.confidentWrong + unsure_right * CALIBRATION_PENALTY.unsureRight;
  const score = answered.length ? Math.max(0, Math.round(100 * (1 - penalty / answered.length))) : 0;
  return { score, confident_wrong, unsure_right };
}

/** Scores for an adaptive session. Same dims and overall formula as v1. */
function scoreAdaptive(role, plan, answers) {
  const entries = resolvedLog(role, plan, stateOf(answers).log);
  const steps = scenarioOf(role, plan).steps.length;
  const stepsOk = entries.filter(e => e.r.kind === 'step' && e.correct).length;
  const dims = {
    knowledge: knowledgeOf(entries),
    analysis: pct(stepsOk, steps),
    practical: practicalOf(answers.coding),
    time: timeOf(answers.round_seconds),
  };
  return { overall: overallOf(dims), dims };
}

/** The scorecard for a finished adaptive session: every v1 field plus `adaptive`. */
function adaptiveReport(row, lang) {
  const role = bySlug.get(row.role_slug);
  const { plan, answers } = row;
  const { log, current } = stateOf(answers);
  const scenario = scenarioOf(role, plan);
  const entries = resolvedLog(role, plan, log);

  const reviewItem = (r, chosen, correct) => ({
    q: r.def.q[lang],
    options: r.def.options[lang],
    chosen: chosen ?? null,
    answer: r.def.answer,
    correct,
    why: r.def.why[lang],
    skill: r.skill,
  });
  const conceptItems = entries.filter(e => e.r.kind === 'concept').map(e => reviewItem(e.r, e.choice, e.correct));
  // A concept served but left unanswered when time ran out counts as wrong.
  const open = current ? resolveItem(role, plan, current) : null;
  if (open?.kind === 'concept') conceptItems.push(reviewItem(open, null, false));
  const probeItems = entries.filter(e => e.r.kind === 'probe').map(e => reviewItem(e.r, e.choice, e.correct));
  const scenarioItems = scenario.steps.map((s, i) => {
    const e = entries.find(x => x.item === `${scenario.id}:${i}`);
    return reviewItem({ def: s, skill: s.skill }, e?.choice ?? null, Boolean(e?.correct));
  });

  const path = entries.map(e => ({
    item: e.item,
    kind: e.r.kind,
    skill: e.r.skill,
    skill_label: skillLabel(e.r.skill, lang),
    level: e.r.kind === 'concept' ? e.r.level : null,
    parent: e.r.kind === 'probe' ? e.r.parent : null,
    q: e.r.def.q[lang],
    options: e.r.def.options[lang],
    chosen: e.choice,
    answer: e.r.def.answer,
    correct: e.correct,
    why: e.r.def.why[lang],
    confidence: e.confidence,
    ms: e.ms,
  }));
  const probes = entries.filter(e => e.r.kind === 'probe');
  const levels = entries.filter(e => e.r.kind === 'concept').map(e => e.r.level);
  const secs = answers.round_seconds;

  return {
    id: row.id,
    role: roleSummary(role, lang),
    started_at: row.started_at,
    finished_at: row.finished_at,
    duration_s: secs.reduce((n, s) => n + s, 0),
    late: Boolean(row.late),
    overall: row.score,
    verdict: verdictOf(row.score),
    dims: row.dims,
    rounds: [
      { kind: 'concepts', seconds: secs[0], limit_s: FORMAT[0].minutes * 60, items: conceptItems },
      { kind: 'scenario', seconds: secs[1], limit_s: FORMAT[1].minutes * 60, title: scenario.title[lang], context: scenario.context[lang], items: scenarioItems },
      codingRound(role, answers, lang),
    ],
    skills: skillRows(role, [...conceptItems, ...probeItems, ...scenarioItems], answers.coding, lang),
    adaptive: {
      path,
      calibration: calibrationOf(entries),
      depth: { asked: probes.length, right: probes.filter(e => e.correct).length },
      peak_level: levels.length ? Math.max(...levels) : START_LEVEL,
    },
  };
}

module.exports = {
  ROLES, FORMAT, TOTAL_S, GRACE_S, bySlug, pickLang, makePlan, roleSummary, roleDetail, paper, validateAnswers, score, verdictOf, report,
  // adaptive (v2)
  PICK, START_LEVEL, LEVEL_WEIGHT, PERFECT_WEIGHT, PROBE_MISS_CREDIT, MAX_ITEM_MS, SESSION_COLS,
  isAdaptive, resolveItem, targetLevel, pickConcept, nextItem, startAdaptive, adaptiveSession,
  validateAnswerBody, applyAnswer, saveAnswer, validateAdaptiveFinish, knowledgeOf, calibrationOf, scoreAdaptive, adaptiveReport,
};
