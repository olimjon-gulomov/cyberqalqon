'use client';
import { useSyncExternalStore } from 'react';

/**
 * This practice session (one browser tab), kept in sessionStorage so it lives
 * across problems and reloads but not across days:
 *  - combo: answers in a row that were right on the first try this session;
 *  - best: the longest combo so far;
 *  - points: points from problems solved for the first time this session;
 *  - per topic: which problems were tried, which were right first time.
 * Display only. The server stays the source of truth for points and progress.
 */
export interface TopicRun {
  /** Problems checked at least once this session ("module/exercise"). */
  seen: string[];
  /** Of those, the ones whose first check this session was right. */
  first: string[];
  points: number;
}

export interface PracticeSession {
  combo: number;
  best: number;
  points: number;
  topics: Record<string, TopicRun>;
}

const KEY = 'cq_practice_session';
const EMPTY: PracticeSession = { combo: 0, best: 0, points: 0, topics: {} };
let state: PracticeSession | null = null;
const listeners = new Set<() => void>();

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(-500) : []);

function parse(raw: string | null): PracticeSession {
  if (!raw) return EMPTY;
  try {
    const o = JSON.parse(raw) as Partial<PracticeSession>;
    const topics: Record<string, TopicRun> = {};
    if (o.topics && typeof o.topics === 'object') {
      for (const [k, t] of Object.entries(o.topics)) {
        if (t && typeof t === 'object') topics[k] = { seen: strings(t.seen), first: strings(t.first), points: num(t.points) };
      }
    }
    return { combo: num(o.combo), best: num(o.best), points: num(o.points), topics };
  } catch {
    return EMPTY;
  }
}

function read(): PracticeSession {
  if (state) return state;
  try {
    state = parse(sessionStorage.getItem(KEY));
  } catch {
    state = EMPTY;
  }
  return state;
}

function write(next: PracticeSession) {
  state = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch { /* kept in memory only */ }
  listeners.forEach(l => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** The session, live. Empty on the server and before hydration. */
export function useSession(): PracticeSession {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const runOf = (s: PracticeSession, topic: string): TopicRun => s.topics[topic] ?? { seen: [], first: [], points: 0 };

/** The last change recordCheck made, for the top bar to animate (not stored). */
export let lastEvent: { at: number; combo: 'up' | 'break' | 'same'; points: boolean } | null = null;

/**
 * Records one graded answer. Only a problem's first check this session can
 * grow the combo; any wrong answer breaks it. `points` is what a first-ever
 * solve earned (0 otherwise).
 */
export function recordCheck({ topic, key, correct, points }: { topic: string; key: string; correct: boolean; points: number }) {
  const s = read();
  const run = runOf(s, topic);
  const isFirst = !run.seen.includes(key);
  const combo = correct ? (isFirst ? s.combo + 1 : s.combo) : 0;
  lastEvent = { at: Date.now(), combo: combo > s.combo ? 'up' : combo < s.combo ? 'break' : 'same', points: points > 0 };
  write({
    combo,
    best: Math.max(s.best, combo),
    points: s.points + points,
    topics: {
      ...s.topics,
      [topic]: {
        seen: isFirst ? [...run.seen, key] : run.seen,
        first: isFirst && correct ? [...run.first, key] : run.first,
        points: run.points + points,
      },
    },
  });
  return { firstTry: isFirst && correct, combo };
}
