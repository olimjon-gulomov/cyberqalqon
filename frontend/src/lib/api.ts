import { performFetch, isAbortError, REQUEST_TIMEOUT_MS } from './http';
import { createInFlight } from './inflight';
import { safeStorage } from './safeStorage';
import type { DomainSkillStat, SkillTrend } from './skills';

const BASE = process.env.NEXT_PUBLIC_API_URL + '/v1';

/** Fired on `window` when an authenticated request is answered with 401. */
export const UNAUTHORIZED_EVENT = 'cq:unauthorized';

export class ApiError extends Error {
  code: string;
  status: number;
  constructor(message: string, code = 'UNKNOWN', status = 0) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
  /** True when the request never reached the server, so a retry may work. */
  get isOffline() {
    return this.code === 'NETWORK';
  }
  /** True when the request exceeded the client deadline. The server may or may
   *  not have processed it, so callers must retry explicitly, never silently. */
  get isTimeout() {
    return this.code === 'TIMEOUT';
  }
}

function getToken() {
  if (typeof window === 'undefined') return null;
  return safeStorage.get('cq_token');
}

async function rawRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();

  let res: Response;
  try {
    res = await performFetch(
      fetch,
      BASE + path,
      {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(options.headers || {}),
        },
      },
      REQUEST_TIMEOUT_MS
    );
  } catch (err) {
    if (isAbortError(err)) {
      // We hit our own deadline. We cannot tell a waking host from a dead one,
      // so the copy stays honest ("did not respond") rather than guessing.
      throw new ApiError('Request timed out', 'TIMEOUT');
    }
    throw new ApiError('Network unreachable', 'NETWORK');
  }

  // 204 and empty bodies are legitimate; do not force them through JSON.parse.
  const text = await res.text();
  const data = text ? safeParse(text) : {};

  if (!res.ok) {
    // The server rejected our token (expired or invalid). Tell the app shell so
    // it can sign the user out cleanly; a network failure never reaches here.
    if (res.status === 401 && token && typeof window !== 'undefined') {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(
      (data as ErrorBody)?.error?.message ?? `Request failed (${res.status})`,
      (data as ErrorBody)?.error?.code ?? 'UNKNOWN',
      res.status
    );
  }
  return data as T;
}

// Identical mutations fired concurrently (double taps, racing effects) share a
// single request. GET/HEAD are left alone: they are safe and often legitimately
// repeated with different cache timing.
const inFlight = createInFlight();

function req<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD') return rawRequest<T>(path, options);

  const key = `${method} ${path} ${typeof options.body === 'string' ? options.body : ''}`;
  return inFlight(key, () => rawRequest<T>(path, options));
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

interface ErrorBody {
  error?: { code?: string; message?: string };
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export function authRegister(body: {
  username: string;
  email: string;
  password: string;
  display_name: string;
  lang: string;
  age_group?: string;
}) {
  return req<{ token: string; user: User }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function authLogin(body: { identifier: string; password: string }) {
  return req<{ token: string; user: User }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// ── Google / GitHub sign-in ───────────────────────────────────────────────────
export type OAuthProvider = 'google' | 'github';

/** Providers the server has keys for; the sign-in screen shows only these. */
export function fetchOAuthProviders() {
  return req<{ providers: OAuthProvider[] }>('/auth/oauth/providers');
}

/** A full-page navigation to this URL starts the provider's sign-in. */
export function oauthStartUrl(provider: OAuthProvider, next: string, lang: string) {
  return `${BASE}/auth/oauth/${provider}/start?${new URLSearchParams({ next, lang })}`;
}

/** Ask for a password-reset email. Always succeeds for well-formed input. */
export function authForgot(email: string) {
  return req<{ ok: true }>('/auth/forgot', { method: 'POST', body: JSON.stringify({ email }) });
}

export function authReset(token: string, password: string) {
  return req<{ ok: true }>('/auth/reset', { method: 'POST', body: JSON.stringify({ token, password }) });
}

// ── Learning map ──────────────────────────────────────────────────────────────
export function fetchPaths(lang: string, age?: string | null) {
  return req<{ paths: LearningPath[]; continue: ContinueTarget | null }>(
    `/paths?lang=${lang}${age ? `&age=${encodeURIComponent(age)}` : ''}`
  );
}

// ── Modules / lessons ─────────────────────────────────────────────────────────
export function fetchModules(lang: string, domain?: string) {
  const q = new URLSearchParams({ lang });
  if (domain) q.set('domain', domain);
  return req<{ modules: ModuleSummary[] }>(`/modules?${q}`);
}

export function fetchModule(slug: string, lang: string) {
  return req<{
    module: ModuleDetail;
    exercises: Exercise[];
    progress: ModuleProgress | null;
    /** Set when the signed-in learner must finish another lesson first. */
    locked_by?: { slug: string; title: string } | null;
  }>(
    `/modules/${encodeURIComponent(slug)}?lang=${lang}`
  );
}

/** Grade one exercise. Returns correctness + revealed answer + live totals. */
export function checkAnswer(
  slug: string,
  body: { exercise_id: string; value: AnswerValue },
  lang: string
) {
  return req<CheckResult>(`/modules/${encodeURIComponent(slug)}/check?lang=${lang}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

/**
 * Level-2 hint for one exercise. Records no attempt, awards no XP. The server
 * derives a partial narrowing from the stored answer - the full answer never
 * travels in this payload.
 */
export function fetchHint(slug: string, exerciseId: string) {
  return req<HintResult>(`/modules/${encodeURIComponent(slug)}/hint`, {
    method: 'POST',
    body: JSON.stringify({ exercise_id: exerciseId }),
  });
}

/** Grade one exercise STATELESSLY (hearts practice). Never records attempts or XP. */
export function practiceAnswer(
  slug: string,
  body: { exercise_id: string; value: AnswerValue },
  lang: string
) {
  return req<{ correct: boolean; explain: string; reveal: Reveal }>(
    `/modules/${encodeURIComponent(slug)}/practice?lang=${lang}`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    }
  );
}

/** Reveal a task's solution: allowed once solved, or after two failed attempts. */
export function fetchSolution(slug: string, exerciseId: string, lang: string) {
  return req<{ explain: string; reveal: Reveal }>(`/modules/${encodeURIComponent(slug)}/solution?lang=${lang}`, {
    method: 'POST',
    body: JSON.stringify({ exercise_id: exerciseId }),
  });
}

/** Finish the lesson. The server checks that every task is solved; nothing is sent. */
export function completeModule(slug: string, lang: string) {
  return req<CompleteResult>(`/modules/${encodeURIComponent(slug)}/complete?lang=${lang}`, {
    method: 'POST',
    body: '{}',
  });
}

// ── Problems (answer-grading arena over the existing curriculum) ──────────────
export function fetchProblems(params: {
  lang: string;
  domain?: string;
  track?: string;
  /** Comma-separated values: several may be picked at once. */
  lesson?: string;
  difficulty?: string;
  type?: string;
  status?: string;
  q?: string;
  /** Age group: without a topic, the list shows that group's own questions. */
  age?: string | null;
  limit?: number;
  offset?: number;
}) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') q.set(k, String(v));
  return req<ProblemsPayload>(`/problems?${q}`);
}

const problemPath = (moduleSlug: string, exerciseId: string) =>
  `/problems/${encodeURIComponent(moduleSlug)}/${encodeURIComponent(exerciseId)}`;

/** One problem, answers stripped. Grading still goes through checkAnswer. */
export function fetchProblem(moduleSlug: string, exerciseId: string, lang: string) {
  return req<{ problem: ProblemDetail; totals: SkillTotals }>(`${problemPath(moduleSlug, exerciseId)}?lang=${lang}`);
}

/** The learner's own graded answers to one problem, newest first. */
export function fetchProblemAttempts(moduleSlug: string, exerciseId: string) {
  return req<{ attempts: { correct: boolean; answered_at: string }[] }>(`${problemPath(moduleSlug, exerciseId)}/attempts`);
}

/** Every practice skill with its points, stars and next open task. */
export function fetchSkills(lang: string, age?: string | null) {
  return req<{ skills: Skill[] }>(`/skills?lang=${lang}${age ? `&age=${encodeURIComponent(age)}` : ''}`);
}

// ── Review ────────────────────────────────────────────────────────────────────
export function fetchReview(lang: string) {
  return req<ReviewPayload>(`/review?lang=${lang}`);
}

export function submitReview(
  body: {
    module_slug: string;
    answers: { id: string; value: AnswerValue }[];
    /** Stable per-attempt key, reused on retry so the server dedupes. */
    idempotency_key?: string;
  },
  lang: string
) {
  return req<ReviewResult>(`/review/submit?lang=${lang}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// ── Leaderboard ───────────────────────────────────────────────────────────────
export type LeaderboardBoard = 'week' | 'all' | 'streak' | 'friends';

export function fetchLeaderboard(board: LeaderboardBoard = 'week', limit = 50) {
  return req<{ leaderboard: LeaderboardEntry[]; my_rank: number | null; board: LeaderboardBoard }>(
    `/leaderboard?board=${board}&limit=${limit}`
  );
}

/** Where the signed-in learner stands this week (dashboard). */
export type MyStanding =
  | { listed: false }
  | {
      listed: true;
      week: {
        xp: number;
        /** null until the learner earns XP this week. */
        rank: number | null;
        players: number;
        /** The next learner up, and the XP it takes to pass them. */
        ahead: { user_id: string; display_name: string; xp: number; gap: number } | null;
      };
      invited: number;
    };

export function fetchMyStanding() {
  return req<MyStanding>('/leaderboard/me');
}

export interface InviteInfo {
  code: string;
  invited_count: number;
  inviter: { id: string; display_name: string } | null;
}

export function fetchInvite() {
  return req<InviteInfo>('/users/me/invite');
}

/** Records who invited this learner. Once, in the first week after sign-up. */
export function claimInvite(code: string) {
  return req<{ inviter: { id: string; display_name: string } }>('/users/me/invite/claim', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

/** What anyone may see about a learner on the board. 404 for anyone unlisted. */
export function fetchLearner(id: string, lang: string) {
  return req<LearnerProfile>(`/leaderboard/users/${encodeURIComponent(id)}?lang=${lang}`);
}

// ── Me ────────────────────────────────────────────────────────────────────────
export function fetchMe() {
  return req<User>('/users/me');
}

export function updateMe(
  patch: Partial<Pick<User, 'lang' | 'low_bandwidth_mode' | 'display_name' | 'avatar_emoji' | 'daily_goal_xp' | 'show_on_leaderboard' | 'age_group'>>
) {
  return req<User>('/users/me', { method: 'PATCH', body: JSON.stringify(patch) });
}

/** Permanently delete the signed-in account (password accounts must confirm). */
export function deleteAccount(password: string) {
  return req<Record<string, never>>('/users/me', { method: 'DELETE', body: JSON.stringify({ password }) });
}

export function fetchStats(lang: string) {
  return req<StatsPayload>(`/users/me/stats?lang=${lang}`);
}

export function fetchMyProgress() {
  return req<{ progress: ProgressRow[] }>('/users/me/progress');
}

/** Paged graded-attempt timeline. `result` narrows to one verdict. */
export function fetchAttempts(params: {
  lang: string;
  limit?: number;
  offset?: number;
  result?: 'correct' | 'wrong';
}) {
  const q = new URLSearchParams({ lang: params.lang });
  if (params.limit) q.set('limit', String(params.limit));
  if (params.offset) q.set('offset', String(params.offset));
  if (params.result) q.set('result', params.result);
  return req<AttemptsPayload>(`/users/me/attempts?${q.toString()}`);
}

// ── Types ─────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  display_name: string;
  avatar_emoji: string;
  total_xp: number;
  lang: string;
  low_bandwidth_mode: boolean;
  email: string;
  modules_completed?: number;
  current_streak?: number;
  longest_streak?: number;
  daily_goal_xp?: number;
  show_on_leaderboard?: boolean;
  /** Self-selected age band (never a date of birth); null until chosen. */
  age_group?: string | null;
}

/** What the server reveals AFTER grading - never on fetch. */
export interface Reveal {
  answer?: string;
  answers?: string[];
  match_answer?: Record<string, string>;
  order?: string[];
}

export type ExerciseType = 'mc' | 'tf' | 'multi' | 'match' | 'order' | 'input';

/** Derived from the module's position inside its domain - see backend/lib/difficulty.js. */
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

/** Per-learner state for one exercise, from the `mistakes` aggregate. */
export type ProblemStatus = 'new' | 'attempted' | 'solved';

export type AnswerValue = string | string[] | Record<string, string> | null;

export interface ChoiceOption {
  id: string;
  text: string;
}
export interface MatchPair {
  id: string;
  left: string;
  right: string;
}
export interface OrderItem {
  id: string;
  text: string;
}

/** An exercise as delivered to the client - answers stripped, text localised.
 *  `explain` is absent on fetch; it arrives with the graded /check result.
 *  `hint` is optional, bilingual guidance that does not reveal the answer. */
export type Exercise =
  | { id: string; type: 'mc' | 'multi'; q: string; explain?: string; hint?: string; code?: string; options: ChoiceOption[] }
  | { id: string; type: 'tf'; q: string; explain?: string; hint?: string; code?: string }
  | { id: string; type: 'match'; q: string; explain?: string; hint?: string; code?: string; pairs: MatchPair[] }
  | { id: string; type: 'order'; q: string; explain?: string; hint?: string; code?: string; items: OrderItem[] }
  | { id: string; type: 'input'; q: string; explain?: string; hint?: string; code?: string };

export interface ModuleSummary {
  id: string;
  slug: string;
  title: string;
  category: string;
  order_index: number;
  xp_reward: number;
  completed: boolean;
}

export interface ModuleDetail {
  slug: string;
  kind: 'lesson' | 'checkpoint';
  xp_reward: number;
  title: string;
  content: string;
  domain_slug: string | null;
  domain_icon: string | null;
  domain_title: string | null;
}

export interface ModuleProgress {
  is_completed: boolean;
  attempts: number;
  /** Ids of tasks this learner has already solved (answered correctly at least once). */
  solved?: string[];
}

export type ModuleState = 'done' | 'current' | 'open' | 'locked';

export interface PathModule {
  slug: string;
  title: string;
  kind: 'lesson' | 'checkpoint';
  xp_reward: number;
  exercise_count: number;
  state: ModuleState;
  difficulty: Difficulty;
  /** The module whose completion unlocks this one. Null unless `state` is locked. */
  prerequisite: { slug: string; title: string } | null;
}

export interface Domain {
  slug: string;
  icon: string;
  title: string;
  description: string;
  completed: number;
  total: number;
  modules: PathModule[];
}

export interface LearningPath {
  slug: string;
  /** The age group this path is written for. */
  age_group?: string;
  icon: string;
  title: string;
  description: string;
  domains: Domain[];
}

export interface ContinueTarget {
  slug: string;
  title: string;
  kind: 'lesson' | 'checkpoint';
  domain_slug: string;
  domain_title: string;
  domain_icon: string;
  path_slug: string;
  position: number;
  total: number;
}

/** Shared totals the lesson UI renders live after every graded step. */
export interface LiveTotals {
  total_xp: number;
  streak: number;
  longest_streak: number;
  daily_xp: number;
  daily_goal: number;
}

export interface CheckResult extends LiveTotals {
  correct: boolean;
  xp_earned: number;
  /** Failed attempts on this task so far (all sessions). */
  wrong_attempts: number;
  /** True once solved, or after enough failed attempts to ask for the solution. */
  can_reveal: boolean;
  /** Present only when the answer was correct; a wrong attempt gets a verdict only. */
  explain?: string;
  reveal?: Reveal;
  new_achievements: string[];
}

export interface CompleteResult extends LiveTotals {
  results: (Reveal & { id: string; correct: boolean; explain: string })[];
  accuracy: number;
  xp_earned: number;
  new_achievements: string[];
  is_checkpoint: boolean;
  perfect: boolean;
  first_time: boolean;
  next_module_slug: string | null;
  next_module_title: string | null;
}

export interface TopicStat {
  slug: string;
  icon: string;
  title: string;
  wrong: number;
  accuracy: number;
  correct?: number;
}

export interface ReviewPayload {
  topics: TopicStat[];
  session: {
    module_slug: string;
    module_title: string;
    exercises: Exercise[];
  } | null;
}

export interface ReviewResult extends LiveTotals {
  results: (Reveal & { id: string; correct: boolean; explain: string })[];
  xp_earned: number;
  new_achievements: string[];
}

export interface StatsPayload {
  profile: User;
  daily_xp: number;
  week_xp: number;
  accuracy: number | null;
  answers_correct: number;
  answers_wrong: number;
  achievements: { key: string; unlocked_at: string }[];
  strong_topics: TopicStat[];
  weak_topics: TopicStat[];
  recent: { kind: string; amount: number; created_at: string; module_title: string | null }[];
  /** Every published domain with this learner's real accuracy + completion. */
  domains: DomainSkillStat[];
  /** Last-7-days vs previous-7-days accuracy; null when either window is thin. */
  trend: SkillTrend | null;
}

/** Level-2 hint payload. `available:false` means no honest narrowing exists. */
export type HintResult =
  | { available: false }
  | { available: true; kind: 'eliminate'; ids: string[] }
  | { available: true; kind: 'count'; count: number }
  | { available: true; kind: 'first'; id: string }
  | { available: true; kind: 'pair'; left_id: string; right_id: string }
  | { available: true; kind: 'shape'; words: number; length: 'short' | 'medium' | 'long' };

export interface LeaderboardEntry {
  user_id: string;
  rank: number;
  display_name: string;
  avatar_emoji: string;
  /** What this board ranks on: XP this week, lifetime XP, or streak days. */
  score: number;
  total_xp: number;
  lifetime_xp: number;
  streak: number;
  modules_completed: number;
  badges: number;
  /** Friends board only: this learner invited you. */
  invited_me?: boolean;
}

export interface LearnerProfile {
  user: {
    id: string;
    display_name: string;
    avatar_emoji: string;
    joined_at: string;
    total_xp: number;
    week_xp: number;
    streak: number;
    longest_streak: number;
  };
  ranks: { all: number; week: number | null };
  stats: {
    modules_completed: number;
    checkpoints_passed: number;
    challenges_solved: number;
    best_interview: number | null;
    answers: number;
    accuracy: number | null;
  };
  achievements: { key: string; unlocked_at: string }[];
  domains: { slug: string; icon: string; title: string; modules_completed: number; modules_total: number }[];
  /** XP per day, oldest first, the last 14 days. */
  days: { day: string; xp: number }[];
  recent: { kind: string; amount: number; created_at: string; module_title: string | null }[];
}

export interface ProgressRow {
  module_slug: string;
  category: string;
  order_index: number;
  is_completed: boolean;
  xp_earned: number;
  attempts: number;
  completed_at: string | null;
}

/** One graded attempt from the learner's own submission history. */
export interface AttemptRow {
  id: number;
  exercise_id: string;
  correct: boolean;
  answered_at: string;
  /** '' when the exercise text is missing from the curriculum record. */
  question: string;
  module_slug: string;
  module_title: string;
  domain_slug: string | null;
  domain_icon: string | null;
}

export interface AttemptsPayload {
  attempts: AttemptRow[];
  /** Row count matching the requested `result` filter. */
  total: number;
  /** Whole-history split - independent of the filter, for the summary line. */
  correct_total: number;
  wrong_total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

/** A problem-arena row: one real curriculum exercise plus derived metadata. */
/** Where a learner stands in one skill. `next_at` is null with all stars. */
export interface SkillTotals {
  solved: number;
  total: number;
  points: number;
  points_max: number;
  stars: number;
  prev_at: number;
  next_at: number | null;
}

interface SkillBase extends SkillTotals {
  slug: string;
  title: string;
  description: string;
}
export type Skill =
  | (SkillBase & { kind: 'topic'; next: ProblemRef | null })
  | (SkillBase & { kind: 'code'; next: string | null });

export interface ProblemRef {
  module_slug: string;
  exercise_id: string;
}

export interface ProblemSummary extends ProblemRef {
  /** Position inside its lesson, from 1. */
  number: number;
  type: ExerciseType;
  question: string;
  domain_slug: string;
  domain_title: string;
  domain_icon: string;
  track_slug: string | null;
  path_slug: string;
  path_title: string;
  module_title: string;
  module_kind: 'lesson' | 'checkpoint';
  difficulty: Difficulty;
  points: number;
  /** Percent of learners who solved it, or null while too few have tried. */
  success_rate: number | null;
  status: ProblemStatus;
}

export interface ProblemDetail extends ProblemSummary {
  exercise: Exercise;
  wrong_attempts: number;
  /** Position inside the topic, from 1. */
  position: number;
  total: number;
  prev: ProblemRef | null;
  next: ProblemRef | null;
}

export interface ProblemsPayload {
  problems: ProblemSummary[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
  /** The topic or track the list is limited to, if any. */
  topic: { slug: string; title: string; description: string } | null;
  totals: SkillTotals;
  facets: {
    /** Lessons of the topic; empty when the list spans several topics. */
    lessons: { slug: string; title: string; count: number; solved: number }[];
    difficulties: { key: Difficulty; count: number }[];
    types: { key: ExerciseType; count: number }[];
    /** Empty when signed out - status is per-learner, never global. */
    statuses: { key: ProblemStatus; count: number }[];
  };
}

// ── Learning tracks ───────────────────────────────────────────────────────────
export type MasteryState = 'not_started' | 'practising' | 'mastered';

export interface TrackModule {
  slug: string;
  title: string;
  kind: 'lesson' | 'checkpoint';
  xp_reward: number;
  exercise_count: number;
  completed: boolean;
  needs_review: boolean;
}

export interface Track {
  slug: string;
  icon: string;
  order: number;
  level: 'beginner' | 'intermediate' | 'advanced' | null;
  title: string;
  description: string;
  objectives: string[];
  prerequisites: string[];
  prerequisites_type: 'recommended';
  needs_review: boolean;
  completion: { rule: 'all_modules'; completed: number; total: number; done: boolean };
  exercise_total: number;
  /** null when signed out. Computed on the server from first attempts. */
  mastery: { state: MasteryState; distinct: number; correct: number; accuracy: number | null; needed: number } | null;
  next: { slug: string; title: string; kind: 'lesson' | 'checkpoint' } | null;
  modules: TrackModule[];
}

export interface TracksPayload {
  tracks: Track[];
  mastery_rule: { min_exercises: number; min_accuracy: number; basis: 'first_attempt_per_exercise' };
}

export function fetchTracks(lang: string) {
  return req<TracksPayload>(`/tracks?lang=${lang}`);
}

// ── Scored assessments (server draws, times and grades) ───────────────────────
export interface AssessmentSummary {
  slug: string;
  track_slug: string;
  icon: string;
  title: string;
  question_count: number;
  pass_mark: number;
  time_limit_minutes: number;
  xp: number;
  needs_review: boolean;
  lessons_required: number;
  lessons_completed: number;
  eligible: boolean;
  in_progress: { attempt_id: string; expires_at: string } | null;
  attempts: number;
  best_percent: number | null;
  passed: boolean;
  last_at: string | null;
}

export type AssessmentQuestion = Exercise & { n: number };

export interface AssessmentPaper {
  attempt_id: string;
  assessment: string;
  title: string;
  expires_at: string;
  pass_mark: number;
  questions: AssessmentQuestion[];
}

export interface AssessmentResultItem {
  n: number;
  module_slug: string;
  question: string;
  answered: boolean;
  correct: boolean;
  explain: string;
  reveal: Reveal;
  exercise: AssessmentQuestion | null;
}

export interface AssessmentResult {
  attempt_id: string;
  assessment: string;
  status: 'submitted';
  score: number;
  total: number;
  percent: number;
  pass_mark: number;
  passed: boolean;
  per_module: Record<string, { correct: number; total: number }>;
  items: AssessmentResultItem[];
  replayed?: boolean;
  xp_earned?: number;
  new_achievements?: string[];
}

export function fetchAssessments(lang: string) {
  return req<{ assessments: AssessmentSummary[] }>(`/assessments?lang=${lang}`);
}

export function startAssessment(slug: string, lang: string) {
  return req<AssessmentPaper>(`/assessments/${encodeURIComponent(slug)}/start?lang=${lang}`, {
    method: 'POST',
    body: '{}',
  });
}

export function fetchAttempt(id: string, lang: string) {
  return req<AssessmentPaper | AssessmentResult>(`/assessments/attempts/${encodeURIComponent(id)}?lang=${lang}`);
}

export function submitAssessment(id: string, answers: { n: number; value: AnswerValue }[], lang: string) {
  return req<AssessmentResult>(`/assessments/attempts/${encodeURIComponent(id)}/submit?lang=${lang}`, {
    method: 'POST',
    body: JSON.stringify({ answers }),
  });
}

// ── Coding challenges (run in the browser; results are self-reported) ─────────
export type ChallengeDifficulty = 'easy' | 'medium' | 'hard';
export type ChallengeStatus = 'new' | 'attempted' | 'solved';

export type ChallengeLanguage = 'python' | 'sql';
export interface ChallengeSummary {
  slug: string;
  title: string;
  difficulty: ChallengeDifficulty;
  points: number;
  tags: string[];
  language: ChallengeLanguage;
  /** Subtopic inside the skill. */
  group: string;
  module: string;
  needs_review: boolean;
  tests_total: number;
  status: ChallengeStatus;
  success_rate: number | null;
}
export interface ChallengeList {
  challenges: ChallengeSummary[];
  skill: { slug: string; title: string; description: string; groups: { slug: string; title: string; lesson: string }[] } | null;
  /** Self-reported: code runs in the learner's browser. Never part of XP. */
  totals: SkillTotals;
}
export interface SqlTable {
  name: string;
  columns: string[];
  rows: (string | number | null)[][];
}
export interface ChallengeDetail extends Omit<ChallengeSummary, 'status'> {
  statement: string;
  constraints: string;
  starter: string;
  entry: string;
  examples: { args: unknown[]; expected: unknown }[];
  tests: { args: unknown[]; expected: unknown; hidden: boolean }[];
  /** SQL only: the tables to show and one setup script per data set. */
  database?: { tables: SqlTable[]; setups: Record<string, string> };
  skill_title: string;
  group_title: string;
  number: number;
  total: number;
  prev: string | null;
  next: string | null;
}
export interface ChallengeSubmission {
  id: string;
  passed: number;
  total: number;
  solved: boolean;
  code: string;
  created_at: string;
}

export function fetchChallenges(lang: string, language?: ChallengeLanguage) {
  return req<ChallengeList>(`/challenges?lang=${lang}${language ? `&language=${language}` : ''}`);
}
export function fetchChallenge(slug: string, lang: string) {
  return req<{
    challenge: ChallengeDetail;
    progress: { status: ChallengeStatus; best_passed: number; attempts: number; editorial_open: boolean } | null;
    /** Submissions after which the write-up opens even if unsolved. */
    editorial_after: number;
  }>(`/challenges/${encodeURIComponent(slug)}?lang=${lang}`);
}
export function submitChallenge(slug: string, body: { passed: number; total: number; code: string }) {
  return req<{
    solved: boolean; best_passed: number; attempts: number; total: number; points: number;
    editorial_open: boolean; totals: SkillTotals; verified: false;
  }>(`/challenges/${encodeURIComponent(slug)}/submit`, { method: 'POST', body: JSON.stringify(body) });
}
export function fetchSubmissions(slug: string) {
  return req<{ submissions: ChallengeSubmission[] }>(`/challenges/${encodeURIComponent(slug)}/submissions`);
}
export function fetchEditorial(slug: string, lang: string) {
  return req<{ editorial: { text: string; code: string } }>(`/challenges/${encodeURIComponent(slug)}/editorial?lang=${lang}`);
}

// ── Activity map ──────────────────────────────────────────────────────────────
export interface ActivityDay {
  day: string; // YYYY-MM-DD in the application timezone
  answers: number;
  correct: number;
}

export function fetchActivity(days = 308) {
  return req<{ days: number; activity: ActivityDay[] }>(`/users/me/activity?days=${days}`);
}

// ── Mock interviews ───────────────────────────────────────────────────────────
export type InterviewRoundKind = 'concepts' | 'scenario' | 'coding';
export type InterviewVerdict = 'ready' | 'close' | 'notyet';
export interface InterviewDims { knowledge: number; analysis: number; practical: number; time: number }

export interface InterviewRole {
  slug: string;
  icon: string;
  level: 'junior' | 'middle';
  title: string;
  summary: string;
  skills: { key: string; label: string }[];
  minutes: number;
  rounds: { kind: InterviewRoundKind; minutes: number }[];
  needs_review: boolean;
}

export interface InterviewRoleDetail extends InterviewRole {
  brief: { title: string; body: string }[];
  bank: { concepts: number; scenarios: number };
  modules: { slug: string; title: string }[];
}

export interface InterviewChoice { q: string; options: string[]; skill: string }

export type InterviewRound =
  | { kind: 'concepts'; minutes: number; questions: (InterviewChoice & { id: string })[] }
  | { kind: 'scenario'; minutes: number; scenario: { id: string; title: string; context: string; steps: InterviewChoice[] } }
  | {
      kind: 'coding';
      minutes: number;
      task: {
        slug: string;
        entry: string;
        title: string;
        statement: string;
        constraints: string;
        starter: string;
        tests: { args: unknown[]; expected: unknown; hidden: boolean }[];
      };
    };

/** A session from before the adaptive interview (version 1): a fixed paper. */
export interface InterviewSession {
  id: string;
  started_at: string;
  deadline_at: string;
  role: InterviewRole;
  rounds: InterviewRound[];
}

/* ── Adaptive interview (version 2) ──────────────────────────────────────
 * The server serves one item at a time and records each answer as it comes:
 *  - concepts: 6 questions. Difficulty (level 1..3) starts at 2 and moves up
 *    after a right answer, down after a wrong one.
 *  - probe: after a RIGHT concept answer, if that question has one, the
 *    interviewer asks "why?": a follow-up that tells understanding from a
 *    lucky guess. Probes do not count toward the 6.
 *  - scenario: an incident that unfolds in 4 steps. Each step may reveal new
 *    evidence; after a wrong step the next one shows what that choice cost.
 *  - coding: the browser-run Python task, sent with finish as before.
 * Each answer gets a verdict straight away, never the right option: the
 * report reveals answers and explanations once the interview is finished.
 */
export type InterviewItem =
  | { id: string; kind: 'concept'; skill: string; skill_label: string; level: 1 | 2 | 3; q: string; options: string[] }
  | { id: string; kind: 'probe'; parent: string; skill: string; skill_label: string; q: string; options: string[] }
  | {
      id: string;
      kind: 'step';
      index: number;
      skill: string;
      skill_label: string;
      q: string;
      options: string[];
      /** Markdown: new evidence that appears with this step (a log line, an alert, a message). */
      evidence: string | null;
      /** Markdown: shown when the previous step was answered wrong, what that choice led to. */
      consequence: string | null;
    };

export type InterviewConfidence = 1 | 2 | 3; // unsure, fairly sure, certain

export interface InterviewAnswered {
  item: InterviewItem;
  choice: number | null; // null: skipped (time ran out)
  confidence: InterviewConfidence;
  verdict: 'right' | 'wrong';
}

export type InterviewTask = Extract<InterviewRound, { kind: 'coding' }>['task'];

export interface AdaptiveSession {
  version: 2;
  id: string;
  started_at: string;
  deadline_at: string;
  role: InterviewRole;
  rounds: [
    { kind: 'concepts'; minutes: number; total: number },
    { kind: 'scenario'; minutes: number; total: number; title: string; context: string },
    { kind: 'coding'; minutes: number; task: InterviewTask },
  ];
  stage: InterviewRoundKind;
  /** The item to answer now; null once the stage is coding. */
  current: InterviewItem | null;
  history: InterviewAnswered[];
  progress: { concepts_done: number; concepts_total: number; scenario_done: number; scenario_total: number; level: 1 | 2 | 3 };
}

export interface InterviewReviewEntry {
  item: string;
  kind: 'concept' | 'probe' | 'step';
  skill: string;
  skill_label: string;
  level: 1 | 2 | 3 | null;
  parent: string | null;
  q: string;
  options: string[];
  chosen: number | null;
  answer: number;
  correct: boolean;
  why: string;
  confidence: InterviewConfidence;
  ms: number;
}

/** Extra report sections for an adaptive session (absent on version 1). */
export interface InterviewAdaptiveReport {
  /** Every answered item in order. */
  path: InterviewReviewEntry[];
  /** Confidence against correctness: 100 = always as sure as you were right. */
  calibration: { score: number; confident_wrong: number; unsure_right: number };
  /** Probes asked after right answers, and how many held up. */
  depth: { asked: number; right: number };
  /** Highest difficulty reached in the concept round. */
  peak_level: 1 | 2 | 3;
}

export interface InterviewReviewItem {
  q: string;
  options: string[];
  chosen: number | null;
  answer: number;
  correct: boolean;
  why: string;
  skill: string;
}

export interface InterviewReport {
  id: string;
  role: InterviewRole;
  started_at: string;
  finished_at: string;
  duration_s: number;
  late: boolean;
  overall: number;
  verdict: InterviewVerdict;
  dims: InterviewDims;
  rounds: [
    { kind: 'concepts'; seconds: number; limit_s: number; items: InterviewReviewItem[] },
    { kind: 'scenario'; seconds: number; limit_s: number; title: string; context: string; items: InterviewReviewItem[] },
    { kind: 'coding'; seconds: number; limit_s: number; title: string; passed: number; total: number; attempted: boolean; code: string; verified: false },
  ];
  skills: {
    key: string;
    label: string;
    ok: number;
    total: number;
    score: number;
    status: 'strong' | 'ok' | 'focus';
    modules: { slug: string; title: string }[];
  }[];
  adaptive?: InterviewAdaptiveReport;
}

export interface InterviewHistoryRow {
  id: string;
  role: string;
  title: string;
  score: number;
  verdict: InterviewVerdict;
  dims: InterviewDims;
  finished_at: string;
}

export interface InterviewAnswers {
  concepts: Record<string, number | null>;
  scenario: (number | null)[];
  coding: { passed: number; total: number; code: string } | null;
  round_seconds: number[];
}

export function fetchInterviews(lang: string) {
  return req<{ roles: (InterviewRole & { mine: { best: number; attempts: number } | null })[]; history: InterviewHistoryRow[] }>(
    `/interviews?lang=${lang}`
  );
}

export function fetchInterviewRole(slug: string, lang: string) {
  return req<{ role: InterviewRoleDetail }>(`/interviews/roles/${encodeURIComponent(slug)}?lang=${lang}`);
}

export function startInterview(slug: string, lang: string) {
  return req<{ session: InterviewSession }>(`/interviews/roles/${encodeURIComponent(slug)}/start?lang=${lang}`, {
    method: 'POST',
    body: '{}',
  });
}

export function fetchInterviewSession(id: string, lang: string) {
  return req<{ session?: InterviewSession; report?: InterviewReport }>(
    `/interviews/sessions/${encodeURIComponent(id)}?lang=${lang}`
  );
}

/** Adaptive sessions: start/fetch return this shape (version 2). */
export function startAdaptiveInterview(slug: string, lang: string) {
  return req<{ session: AdaptiveSession }>(`/interviews/roles/${encodeURIComponent(slug)}/start?lang=${lang}`, {
    method: 'POST',
    body: '{}',
  });
}

export function fetchAdaptiveSession(id: string, lang: string) {
  return req<{ session?: AdaptiveSession | (InterviewSession & { version?: 1 }); report?: InterviewReport }>(
    `/interviews/sessions/${encodeURIComponent(id)}?lang=${lang}`
  );
}

/**
 * Answer the current item. 409 STALE_ITEM means `item` is no longer current
 * (another tab answered it): the error carries nothing, refetch the session.
 */
export function answerInterview(id: string, body: { item: string; choice: number | null; confidence: InterviewConfidence; ms: number }, lang: string) {
  return req<{ result: { item: string; verdict: 'right' | 'wrong' }; session: AdaptiveSession }>(
    `/interviews/sessions/${encodeURIComponent(id)}/answer?lang=${lang}`,
    { method: 'POST', body: JSON.stringify(body) }
  );
}

/** Finish an adaptive session: the coding result and the time per round. */
export function finishAdaptiveInterview(
  id: string,
  body: { coding: { passed: number; total: number; code: string } | null; round_seconds: [number, number, number] },
  lang: string
) {
  return req<{ report: InterviewReport }>(`/interviews/sessions/${encodeURIComponent(id)}/finish?lang=${lang}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function finishInterview(id: string, answers: InterviewAnswers, lang: string) {
  return req<{ report: InterviewReport }>(`/interviews/sessions/${encodeURIComponent(id)}/finish?lang=${lang}`, {
    method: 'POST',
    body: JSON.stringify(answers),
  });
}

// ── Prep kits (one plan per job role) ─────────────────────────────────────────
export interface KitItem { slug: string; title: string; done: boolean }
export interface Kit {
  slug: string;
  icon: string;
  level: 'junior' | 'middle';
  title: string;
  summary: string;
  minutes: number;
  rounds: { kind: InterviewRoundKind; minutes: number }[];
  lessons: KitItem[];
  /** Lab ids; solved labs are known to the browser only. */
  labs: string[];
  challenges: (KitItem & { difficulty: ChallengeDifficulty })[];
  assessments: KitItem[];
  interview: { best: number | null };
  next_lesson: { slug: string; title: string } | null;
  done: number;
  total: number;
}

export function fetchKits(lang: string) {
  return req<{ kits: Kit[] }>(`/kits?lang=${lang}`);
}
