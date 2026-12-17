import type { ChallengeDifficulty, ChallengeLanguage, Difficulty, ExerciseType, ProblemRef, ProblemStatus } from './api';

/** Dictionary keys and links shared by the practice pages. */

export const DIFF_KEY: Record<Difficulty | ChallengeDifficulty, string> = {
  beginner: 'difficultyBeginner',
  intermediate: 'difficultyIntermediate',
  advanced: 'difficultyAdvanced',
  easy: 'chEasy',
  medium: 'chMedium',
  hard: 'chHard',
};

export const TYPE_KEY: Record<ExerciseType, string> = {
  mc: 'typeMc',
  tf: 'typeTf',
  multi: 'typeMulti',
  match: 'typeMatch',
  order: 'typeOrder',
  input: 'typeInput',
};

export const STATUS_KEY: Record<ProblemStatus, string> = {
  new: 'statusNew',
  attempted: 'statusAttempted',
  solved: 'statusSolved',
};

/** What the grader accepts for each type (backend/lib/grade.js). */
export const CORRECT_KEY: Record<ExerciseType, string> = {
  mc: 'correctMc',
  tf: 'correctTf',
  multi: 'correctMulti',
  match: 'correctMatch',
  order: 'correctOrder',
  input: 'correctInput',
};

export const topicHref = (slug: string) => `/problems/topic?domain=${encodeURIComponent(slug)}`;
export const codeHref = (language: string) => `/challenges?language=${encodeURIComponent(language)}`;
export const solveHref = (p: ProblemRef) =>
  `/problems/solve?module=${encodeURIComponent(p.module_slug)}&exercise=${encodeURIComponent(p.exercise_id)}`;
export const challengeHref = (slug: string) => `/challenges/solve?slug=${encodeURIComponent(slug)}`;

export const isLanguage = (v: string | null): v is ChallengeLanguage => v === 'python' || v === 'sql';

/** Add or remove a value from a comma-separated filter. */
export function toggleValue(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter(v => v !== value) : [...list, value];
}
