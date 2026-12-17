'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { pointsCount } from '@/lib/plural';
import {
  ApiError, checkAnswer, fetchProblemAttempts, fetchProblem, fetchSolution,
  type AnswerValue, type CheckResult, type ProblemDetail, type Reveal, type SkillTotals,
} from '@/lib/api';
import { CORRECT_KEY, DIFF_KEY, TYPE_KEY, solveHref, topicHref } from '@/lib/practice';
import { ExerciseRenderer, Question, isAnswerReady } from '@/components/exercises';
import { AnswerFeedback } from '@/components/feedback';
import HintLadder from '@/components/HintLadder';
import Workspace, { ActionBar } from '@/components/solve/Workspace';
import LessonPane from '@/components/solve/LessonPane';
import History, { type HistoryItem } from '@/components/solve/History';
import SolvedNote from '@/components/solve/SolvedNote';
import { Badge, Button, ButtonLink, DifficultyTag, ErrorNote, Skeleton } from '@/components/ui';
import { ArrowRightIcon, CheckIcon, CloseIcon, RefreshIcon } from '@/components/icons';

/** Wrong answers after which the write-up opens (SOLUTION_AFTER_WRONG on the server). */
const REVEAL_AFTER = 2;

export default function SolvePage() {
  return <Suspense fallback={<Loading />}><Keyed /></Suspense>;
}

function Keyed() {
  const q = useSearchParams();
  const module = q.get('module') ?? '';
  const exercise = q.get('exercise') ?? '';
  return <Solve key={`${module}/${exercise}`} module={module} exercise={exercise} />;
}

const Loading = () => <div className="p-4 sm:p-6"><Skeleton className="h-96 w-full" /></div>;

function Solve({ module, exercise }: { module: string; exercise: string }) {
  const { lang, user, setUser, ready, ageGroup } = useApp();
  const tr = makeT(lang);
  const [p, setP] = useState<ProblemDetail | null>(null);
  const [totals, setTotals] = useState<SkillTotals | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState('task');
  const [value, setValue] = useState<AnswerValue>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [earned, setEarned] = useState<{ points: number; before: number } | null>(null);
  const [write, setWrite] = useState<{ explain: string; reveal: Reveal } | null>(null);
  const [history, setHistory] = useState<HistoryItem[] | null>(null);
  const [historyFailed, setHistoryFailed] = useState(false);

  const load = useCallback(
    () => fetchProblem(module, exercise, lang).then(d => { setP(d.problem); setTotals(d.totals); }),
    [module, exercise, lang]
  );
  useEffect(() => {
    if (!ready) return;
    setFailed(false);
    load().catch(() => setFailed(true));
  }, [load, ready, user?.id]);

  useEffect(() => {
    if (tab !== 'attempts' || !user) return;
    let alive = true;
    setHistoryFailed(false);
    fetchProblemAttempts(module, exercise)
      .then(d => alive && setHistory(d.attempts.map((a, i) => ({ id: String(i), ok: a.correct, text: tr(a.correct ? 'svRight' : 'svWrong'), at: a.answered_at }))))
      .catch(() => alive && setHistoryFailed(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, module, exercise, user?.id, result, lang]);

  const open = Boolean(p && user && (p.status === 'solved' || p.wrong_attempts >= REVEAL_AFTER));
  useEffect(() => {
    if (tab !== 'editorial' || !open) return;
    let alive = true;
    fetchSolution(module, exercise, lang)
      .then(d => alive && setWrite(d))
      .catch(e => alive && setError(message(e)));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, open, module, exercise, lang]);

  function message(e: unknown): string {
    const err = e as ApiError;
    return err.code === 'ASSESSMENT_IN_PROGRESS' ? tr('taskAssessmentLock') : err.status === 429 ? tr('svTooFast') : err.isOffline || err.isTimeout ? tr('networkError') : tr('loadError');
  }

  async function check() {
    if (!p || !totals || busy || !user) return;
    setBusy(true);
    setError(null);
    try {
      const r = await checkAnswer(module, { exercise_id: exercise, value }, lang);
      setResult(r);
      setUser({ ...user, total_xp: r.total_xp, current_streak: r.streak, longest_streak: r.longest_streak });
      setP({ ...p, status: r.correct || p.status === 'solved' ? 'solved' : 'attempted', wrong_attempts: r.wrong_attempts });
      // Points and stars come from the server. The verdict stands even if this fails.
      if (r.correct && p.status !== 'solved') {
        fetchProblem(module, exercise, lang).then(d => { setTotals(d.totals); setEarned({ points: p.points, before: totals.stars }); }).catch(() => {});
      }
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  if (failed || !module || !exercise) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <ErrorNote>{tr('loadError')}</ErrorNote>
        <div className="mt-4 flex gap-3">
          <Button onClick={() => window.location.reload()}>{tr('retry')}</Button>
          <ButtonLink href="/problems" variant="secondary">{tr('navPractice')}</ButtonLink>
        </div>
      </div>
    );
  }
  if (!p) return <Loading />;

  const ex = p.exercise;
  const left = REVEAL_AFTER - p.wrong_attempts;

  return (
    <Workspace
      kid={ageGroup === '5-7' || ageGroup === '8-12'}
      crumbs={[{ label: tr('navPractice'), href: '/problems' }, { label: p.domain_title, href: topicHref(p.domain_slug) }]}
      position={`${p.position} / ${p.total}`}
      prev={p.prev && solveHref(p.prev)}
      next={p.next && solveHref(p.next)}
      tab={tab}
      onTab={setTab}
      tabs={[
        {
          id: 'task',
          label: tr('svTask'),
          node: (
            <div className="max-w-[46rem]">
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-text-muted">
                <DifficultyTag level={p.difficulty} label={tr(DIFF_KEY[p.difficulty])} />
                <span className="num">{pointsCount(p.points, lang)}</span>
                <span>{tr(TYPE_KEY[p.type])}</span>
                {p.success_rate !== null && <span className="num">{fill(tr('prRate'), { n: p.success_rate })}</span>}
                {p.status === 'solved' && <Badge tone="success"><CheckIcon size={12} /> {tr('statusSolved')}</Badge>}
              </p>
              <div className="mt-4"><Question ex={ex} /></div>
              <p className="mt-5 text-base text-text-secondary">{tr(CORRECT_KEY[p.type])}</p>
              {user && !result?.correct && <HintLadder moduleSlug={module} exercise={ex} className="mt-6" />}
            </div>
          ),
        },
        { id: 'lesson', label: tr('svLesson'), node: <LessonPane slug={module} /> },
        { id: 'attempts', label: tr('svAttempts'), node: <History items={history} failed={historyFailed} signedOut={!user} /> },
        {
          id: 'editorial',
          label: tr('svEditorial'),
          locked: !open,
          node: !open ? <p className="max-w-[60ch] text-base text-text-secondary">{tr('svEditorialLocked')}</p>
            : write ? <AnswerFeedback correct={p.status === 'solved'} reveal={write.reveal} explain={write.explain} exercise={ex} />
            : error ? <ErrorNote>{error}</ErrorNote> : <Skeleton className="h-40 w-full" />,
        },
      ]}
    >
      <div className="min-h-0 flex-1 px-4 py-6 sm:px-6 lg:overflow-y-auto">
        <div className="flex max-w-[46rem] flex-col gap-5">
          {p.status === 'solved' && !result && <p className="text-sm text-text-muted">{tr('svSolvedBefore')}</p>}
          <ExerciseRenderer
            ex={ex}
            value={value}
            onChange={v => {
              setValue(v);
              if (result && !result.correct) setResult(null);
            }}
            locked={Boolean(result?.correct)}
            reveal={result?.reveal}
            answersOnly
          />
          <div aria-live="polite" className="flex flex-col gap-4">
            {result?.correct && <AnswerFeedback correct reveal={result.reveal} explain={result.explain} exercise={ex} value={value} xpEarned={result.xp_earned} />}
            {result?.correct && earned && totals && <SolvedNote points={earned.points} before={earned.before} totals={totals} skill={p.domain_title} />}
            {result && !result.correct && (
              <div className="rise-in rounded-lg bg-danger/10 px-4 py-3.5">
                <p className="flex items-center gap-2 text-base font-bold text-danger"><CloseIcon size={18} /> {tr('taskWrong')}</p>
                <p className="mt-1 text-sm text-text-secondary">{open ? tr('svTryOrRead') : fill(tr('svTriesLeft'), { n: left })}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setTab('lesson')}>{tr('prLesson')}</Button>
                  {open && <Button size="sm" variant="secondary" onClick={() => setTab('editorial')}>{tr('svEditorial')}</Button>}
                </div>
              </div>
            )}
            {error && tab !== 'editorial' && <ErrorNote>{error}</ErrorNote>}
          </div>
        </div>
      </div>
      <ActionBar>
        {!user ? (
          <>
            <ButtonLink href={`/auth?next=${encodeURIComponent(solveHref(p))}`}>{tr('login')}</ButtonLink>
            <span className="text-sm text-text-muted">{tr('svSignIn')}</span>
          </>
        ) : result?.correct ? (
          <>
            {p.next
              ? <ButtonLink href={solveHref(p.next)}>{tr('svNext')} <ArrowRightIcon size={17} /></ButtonLink>
              : <ButtonLink href={topicHref(p.domain_slug)}>{tr('svToTopic')} <ArrowRightIcon size={17} /></ButtonLink>}
            <Button variant="ghost" onClick={() => { setResult(null); setValue(null); setEarned(null); }}><RefreshIcon size={16} /> {tr('prAgain')}</Button>
          </>
        ) : (
          <Button onClick={check} disabled={busy || !isAnswerReady(ex, value) || Boolean(result)} className="max-sm:w-full">{busy ? tr('taskChecking') : tr('submitAnswer')}</Button>
        )}
      </ActionBar>
    </Workspace>
  );
}
