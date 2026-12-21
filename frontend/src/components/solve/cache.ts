'use client';
import { fetchProblem, fetchProblems, type ProblemDetail, type ProblemRef, type ProblemStatus, type SkillTotals } from '@/lib/api';

/**
 * In-memory caches for the solve screen, so moving between problems swaps the
 * content in place instead of flashing a skeleton:
 *  - problems: one problem's payload, prefetched for the next one;
 *  - paths: the topic's problems in order, for the progress path.
 * Keyed by learner too, because status is per learner. Entries are only a
 * head start: the page still refreshes anything older than FRESH.
 */
const FRESH = 60_000;

type ProblemData = { problem: ProblemDetail; totals: SkillTotals };
const problems = new Map<string, { at: number; uid: string; data: ProblemData }>();

const pKey = (module: string, exercise: string, lang: string) => `${module}/${exercise}|${lang}`;

export function cachedProblem(module: string, exercise: string, lang: string, uid: string): { data: ProblemData; fresh: boolean } | null {
  const hit = problems.get(pKey(module, exercise, lang));
  if (!hit || hit.uid !== uid) return null;
  return { data: hit.data, fresh: Date.now() - hit.at < FRESH };
}

export function storeProblem(module: string, exercise: string, lang: string, uid: string, data: ProblemData) {
  problems.set(pKey(module, exercise, lang), { at: Date.now(), uid, data });
  if (problems.size > 80) problems.delete(problems.keys().next().value as string);
}

/** Fetches a neighbour in the background unless a fresh copy is already here. */
const inflight = new Set<string>();
export function prefetchProblem(ref: ProblemRef | null, lang: string, uid: string) {
  if (!ref || cachedProblem(ref.module_slug, ref.exercise_id, lang, uid)?.fresh) return;
  const key = `${pKey(ref.module_slug, ref.exercise_id, lang)}|${uid}`;
  if (inflight.has(key)) return;
  inflight.add(key);
  fetchProblem(ref.module_slug, ref.exercise_id, lang)
    .then(d => storeProblem(ref.module_slug, ref.exercise_id, lang, uid, d))
    .catch(() => { /* a prefetch may fail quietly */ })
    .finally(() => inflight.delete(key));
}

/* ── The progress path ──────────────────────────────────────────────────── */

export interface PathItem extends ProblemRef {
  status: ProblemStatus;
  module_title: string;
  /** Position inside its lesson, from 1. */
  number: number;
}

const paths = new Map<string, { at: number; items: PathItem[] }>();
const tKey = (domain: string, lang: string, uid: string) => `${domain}|${lang}|${uid}`;
export const refKey = (r: ProblemRef) => `${r.module_slug}/${r.exercise_id}`;

export function cachedPath(domain: string, lang: string, uid: string): { items: PathItem[]; fresh: boolean } | null {
  const hit = paths.get(tKey(domain, lang, uid));
  return hit ? { items: hit.items, fresh: Date.now() - hit.at < FRESH * 2 } : null;
}

/** Every problem of a topic, in the order the solve screen steps through them. */
export async function loadPath(domain: string, lang: string, uid: string): Promise<PathItem[]> {
  const items: PathItem[] = [];
  for (let page = 0; page < 10; page++) {
    const d = await fetchProblems({ lang, domain, limit: 60, offset: items.length });
    items.push(...d.problems.map(p => ({ module_slug: p.module_slug, exercise_id: p.exercise_id, status: p.status, module_title: p.module_title, number: p.number })));
    if (!d.has_more || !d.problems.length) break;
  }
  paths.set(tKey(domain, lang, uid), { at: Date.now(), items });
  return items;
}

/** Applies a verdict to the cached path; returns the new list (or null). */
export function markPath(domain: string, lang: string, uid: string, ref: ProblemRef, status: ProblemStatus): PathItem[] | null {
  const key = tKey(domain, lang, uid);
  const hit = paths.get(key);
  if (!hit) return null;
  const k = refKey(ref);
  const items = hit.items.map(x => (refKey(x) !== k || x.status === 'solved' ? x : { ...x, status }));
  paths.set(key, { at: hit.at, items });
  return items;
}

/* ── Direction and scroll memory between problems ───────────────────────── */

let last: { domain: string; position: number; dir: -1 | 0 | 1 } | null = null;

/**
 * -1 when we came back, 1 when we moved on, 0 on arrival from elsewhere.
 * Asking twice for the same problem gives the same answer (StrictMode runs
 * effects twice).
 */
export function directionTo(domain: string, position: number): -1 | 0 | 1 {
  if (last && last.domain === domain && last.position === position) return last.dir;
  const dir: -1 | 0 | 1 = last && last.domain === domain ? (position > last.position ? 1 : -1) : 0;
  last = { domain, position, dir };
  return dir;
}

export const pathScroll = new Map<string, number>();
