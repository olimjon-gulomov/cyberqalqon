'use client';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import {
  ApiError, checkAnswer, fetchProblemAttempts, fetchProblem, fetchSkills, fetchSolution,
  type AnswerValue, type CheckResult, type ProblemDetail, type Reveal, type SkillTotals,
} from '@/lib/api';
import { CORRECT_KEY, solveHref, topicHref } from '@/lib/practice';
import { ExerciseRenderer, Question, isAnswerReady } from '@/components/exercises';
import { AnswerFeedback } from '@/components/feedback';
import HintLadder from '@/components/HintLadder';
import Workspace, { ActionBar } from '@/components/solve/Workspace';
import LessonPane from '@/components/solve/LessonPane';
import History, { type HistoryItem } from '@/components/solve/History';
import SolvedNote from '@/components/solve/SolvedNote';
import ProblemHeader from '@/components/solve/ProblemHeader';
import ProgressPath from '@/components/solve/ProgressPath';
import SessionStats from '@/components/solve/SessionStats';
import HintFrame from '@/components/solve/HintFrame';
import LockedSolution from '@/components/solve/LockedSolution';
import CompletionCard from '@/components/solve/CompletionCard';
import { CorrectPanel, WrongPanel } from '@/components/solve/Verdict';
import {
  cachedPath, cachedProblem, directionTo, loadPath, markPath, prefetchProblem, refKey, storeProblem, type PathItem,
} from '@/components/solve/cache';
import { recordCheck, runOf, useSession } from '@/components/solve/session';
import { glow, liftCard, nudge, shakeCard } from '@/components/solve/motion';
import { Button, ButtonLink, ErrorNote, Skeleton } from '@/components/ui';
import {
  ArrowRightIcon, BookIcon, CheckIcon, LightbulbIcon, RefreshIcon, TargetIcon, TimerIcon,
} from '@/components/icons';
import { PencilSimpleLine } from '@phosphor-icons/react/dist/ssr';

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

function Loading() {
  return (
    <div className="flex flex-col lg:h-[calc(100dvh-4rem-1px)]">
      <div className="flex h-14 items-center gap-3 border-b border-border px-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 flex-1" />
        <Skeleton className="h-8 w-28 rounded-full" />
      </div>
      <div className="grid flex-1 gap-6 p-4 sm:p-6 lg:grid-cols-2">
        <div className="flex flex-col gap-4"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-8 w-full" /><Skeleton className="h-48 w-full" /></div>
        <div className="flex flex-col gap-3">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-full" />)}</div>
      </div>
    </div>
  );
}

type Done = { scope: 'topic' | 'lesson'; title: string; solved: number; total: number };

function Solve({ module, exercise }: { module: string; exercise: string }) {
  const { lang, user, setUser, ready, ageGroup } = useApp();
  const tr = makeT(lang);
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  const router = useRouter();
  const uid = user?.id ?? 'anon';

  // A problem we have already seen (or prefetched) shows at once; it is still
  // refreshed unless the copy is fresh.
  const [initial] = useState(() => cachedProblem(module, exercise, lang, uid));
  const [p, setP] = useState<ProblemDetail | null>(initial?.data.problem ?? null);
  const [totals, setTotals] = useState<SkillTotals | null>(initial?.data.totals ?? null);
  const [path, setPath] = useState<PathItem[] | null>(() => (initial ? cachedPath(initial.data.problem.domain_slug, lang, uid)?.items ?? null : null));
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState('task');
  const [value, setValue] = useState<AnswerValue>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [verdict, setVerdict] = useState<{ firstTry: boolean; combo: number; firstSolve: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [earned, setEarned] = useState<{ points: number; before: number } | null>(null);
  const [write, setWrite] = useState<{ explain: string; reveal: Reveal } | null>(null);
  const [history, setHistory] = useState<HistoryItem[] | null>(null);
  const [historyFailed, setHistoryFailed] = useState(false);
  const [nextTopic, setNextTopic] = useState<{ title: string; href: string } | null>(null);
  const session = useSession();
  const card = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const nextBtn = useRef<HTMLSpanElement>(null);
  const enter = useRef<-1 | 0 | 1 | undefined>(undefined);
  if (p && enter.current === undefined) enter.current = directionTo(p.domain_slug, p.position);

  const load = useCallback(
    () => fetchProblem(module, exercise, lang).then(d => {
      setP(d.problem);
      setTotals(d.totals);
    }),
    [module, exercise, lang]
  );
  const skipFirst = useRef(Boolean(initial?.fresh));
  useEffect(() => {
    if (!ready) return;
    if (skipFirst.current) {
      skipFirst.current = false;
      return;
    }
    setFailed(false);
    load().catch(() => setFailed(true));
  }, [load, ready, user?.id]);

  // Keep the cache in step with what is on screen, so coming back is instant.
  useEffect(() => {
    if (p && totals && ready) storeProblem(module, exercise, lang, uid, { problem: p, totals });
  }, [p, totals, ready, module, exercise, lang, uid]);

  // The next problem is probably where the learner goes: fetch it ahead.
  const nextKey = p?.next ? refKey(p.next) : '';
  useEffect(() => {
    if (ready && p?.next) prefetchProblem(p.next, lang, uid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, nextKey, lang, uid]);

  // The topic's trail of problems for the top bar.
  const domain = p?.domain_slug ?? '';
  useEffect(() => {
    if (!ready || !domain) return;
    const hit = cachedPath(domain, lang, uid);
    if (hit) setPath(hit.items);
    if (hit?.fresh) return;
    let alive = true;
    loadPath(domain, lang, uid).then(items => alive && setPath(items)).catch(() => { /* the plain counter stays */ });
    return () => {
      alive = false;
    };
  }, [ready, domain, lang, uid]);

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

  // The trail, with this problem's status as the page knows it right now.
  const here = p ? refKey(p) : '';
  const trail = path && p ? path.map(x => (refKey(x) === here && x.status !== p.status ? { ...x, status: p.status } : x)) : path;

  // A first solve that finishes a lesson or the whole topic gets its moment.
  let done: Done | null = null;
  if (p && result?.correct && verdict?.firstSolve) {
    const allTopic = (totals && totals.total > 0 && totals.solved >= totals.total) || (trail && trail.length > 0 && trail.every(x => x.status === 'solved'));
    const lesson = trail?.filter(x => x.module_slug === p.module_slug) ?? [];
    if (allTopic) done = { scope: 'topic', title: p.domain_title, solved: totals?.total ?? trail?.length ?? 0, total: totals?.total ?? trail?.length ?? 0 };
    else if (lesson.length > 1 && lesson.every(x => x.status === 'solved')) done = { scope: 'lesson', title: p.module_title, solved: lesson.length, total: lesson.length };
  }
  const topicDone = done?.scope === 'topic';

  // Where to go after finishing a topic: the next topic that still has work.
  useEffect(() => {
    if (!topicDone || !domain) return;
    let alive = true;
    fetchSkills(lang, ageGroup)
      .then(({ skills }) => {
        const topics = skills.filter(s => s.kind === 'topic');
        const at = topics.findIndex(s => s.slug === domain);
        const after = [...topics.slice(at + 1), ...topics.slice(0, Math.max(0, at))];
        const pick = after.find(s => s.solved < s.total) ?? after[0];
        if (alive && pick) setNextTopic({ title: pick.title, href: topicHref(pick.slug) });
      })
      .catch(() => { /* the way back to the topic is enough */ });
    return () => {
      alive = false;
    };
  }, [topicDone, domain, lang, ageGroup]);

  // The verdict's choreography on the answer card. A right answer also moves
  // focus to "Next", so Enter goes on.
  useEffect(() => {
    if (!result) return;
    if (result.correct) {
      liftCard(card.current);
      nextBtn.current?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true });
    } else {
      shakeCard(card.current);
      nudge(hint.current);
    }
  }, [result]);

  // The pulse behind "Next problem".
  useEffect(() => (result?.correct ? glow(nextBtn.current) : undefined), [result?.correct]);

  // Enter goes to the next problem once this one is solved (unless a control has focus).
  const forward = !p ? '' : p.next && !topicDone ? solveHref(p.next) : topicDone && nextTopic ? nextTopic.href : topicHref(p.domain_slug);
  useEffect(() => {
    if (!result?.correct || !forward) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest?.('input, textarea, select, button, a, [contenteditable="true"], [role="tab"], [role="separator"]')) return;
      e.preventDefault();
      router.push(forward);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [result?.correct, forward, router]);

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
      const firstSolve = r.correct && p.status !== 'solved';
      const v = recordCheck({ topic: p.domain_slug, key: refKey(p), correct: r.correct, points: firstSolve ? p.points : 0 });
      setVerdict({ ...v, firstSolve });
      setResult(r);
      setUser({ ...user, total_xp: r.total_xp, current_streak: r.streak, longest_streak: r.longest_streak });
      setP({ ...p, status: r.correct || p.status === 'solved' ? 'solved' : 'attempted', wrong_attempts: r.wrong_attempts });
      const marked = markPath(p.domain_slug, lang, uid, p, r.correct ? 'solved' : 'attempted');
      if (marked) setPath(marked);
      // Points and stars come from the server. The verdict stands even if this fails.
      if (firstSolve) {
        fetchProblem(module, exercise, lang).then(d => { setTotals(d.totals); setEarned({ points: p.points, before: totals.stars }); }).catch(() => {});
      }
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  function toHint() {
    setTab('task');
    // After the tab has rendered: bring the ladder into view and nudge it.
    window.setTimeout(() => {
      hint.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      hint.current?.focus({ preventScroll: true });
      nudge(hint.current);
    }, 60);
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
  const run = runOf(session, p.domain_slug);
  const firstPct = run.seen.length ? Math.round((run.first.length / run.seen.length) * 100) : null;
  const countBadge = (n: number, tone: string) => (
    <span className={`num grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[0.6875rem] font-bold ${tone}`}>{n}</span>
  );

  return (
    <Workspace
      kid={ageGroup === '5-7' || ageGroup === '8-12'}
      crumbs={[{ label: tr('navPractice'), href: '/problems' }, { label: p.domain_title, href: topicHref(p.domain_slug) }]}
      position={`${p.position} / ${p.total}`}
      prev={p.prev && solveHref(p.prev)}
      next={p.next && solveHref(p.next)}
      enter={enter.current}
      docked
      path={
        <ProgressPath
          items={trail}
          current={here}
          position={p.position}
          total={p.total}
          prev={p.prev && solveHref(p.prev)}
          next={p.next && solveHref(p.next)}
          memory={p.domain_slug}
        />
      }
      stats={user ? <SessionStats /> : undefined}
      answerHeader={
        <>
          <PencilSimpleLine size={16} weight="duotone" className="text-cyan-300" />
          {tr('svAnswer')}
        </>
      }
      tab={tab}
      onTab={setTab}
      tabs={[
        {
          id: 'task',
          label: tr('svTask'),
          icon: TargetIcon,
          node: (
            <div className="max-w-[46rem]">
              <ProblemHeader p={p} />
              <div className="mt-5"><Question ex={ex} /></div>
              {user && !result?.correct && (
                <HintFrame ref={hint} className="mt-6">
                  <HintLadder moduleSlug={module} exercise={ex} />
                </HintFrame>
              )}
            </div>
          ),
        },
        { id: 'lesson', label: tr('svLesson'), icon: BookIcon, node: <LessonPane slug={module} /> },
        {
          id: 'attempts',
          label: tr('svAttempts'),
          icon: TimerIcon,
          badge: p.wrong_attempts > 0 ? <span key={p.wrong_attempts} className="pop-in inline-flex">{countBadge(p.wrong_attempts, 'bg-danger/15 text-danger')}</span> : undefined,
          node: <History items={history} failed={historyFailed} signedOut={!user} />,
        },
        {
          id: 'editorial',
          label: tr('svEditorial'),
          icon: LightbulbIcon,
          locked: !open,
          node: !open ? <LockedSolution pins={REVEAL_AFTER} wrong={p.wrong_attempts} signedOut={!user} onBack={() => setTab('task')} />
            : write ? <AnswerFeedback correct={p.status === 'solved'} reveal={write.reveal} explain={write.explain} exercise={ex} />
            : error ? <ErrorNote>{error}</ErrorNote> : <Skeleton className="h-40 w-full" />,
        },
      ]}
    >
      <div className="min-h-0 flex-1 px-4 py-6 sm:px-6 lg:overflow-y-auto">
        <div className="flex max-w-[46rem] flex-col gap-5">
          {p.status === 'solved' && !result && (
            <p className="flex items-start gap-2 rounded-lg bg-success/[0.07] px-3 py-2.5 text-sm text-text-secondary">
              <CheckIcon size={16} className="mt-0.5 shrink-0 text-success" /> {tr('svSolvedBefore')}
            </p>
          )}
          <p className="text-base text-text-secondary">{tr(CORRECT_KEY[p.type])}</p>
          <div ref={card} className="rounded-xl">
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
          </div>
          <div aria-live="polite" className="flex flex-col gap-4">
            {result?.correct && (
              <CorrectPanel xp={result.xp_earned} explain={result.explain} combo={verdict?.combo ?? 0} firstTry={Boolean(verdict?.firstTry)} />
            )}
            {done && (
              <CompletionCard
                scope={done.scope}
                title={done.title}
                solved={done.solved}
                total={done.total}
                firstPct={firstPct}
                points={run.points}
                best={session.best}
                topicHref={topicHref(p.domain_slug)}
                nextTopic={done.scope === 'topic' ? nextTopic : null}
              />
            )}
            {result?.correct && earned && totals && <SolvedNote points={earned.points} before={earned.before} totals={totals} skill={p.domain_title} />}
            {result && !result.correct && (
              <WrongPanel
                attempts={p.wrong_attempts}
                pins={REVEAL_AFTER}
                open={open}
                onHint={user ? toHint : null}
                onLesson={() => setTab('lesson')}
                onEditorial={() => setTab('editorial')}
              />
            )}
            {error && tab !== 'editorial' && <ErrorNote>{error}</ErrorNote>}
          </div>
        </div>
      </div>
      <ActionBar dock>
        {!user ? (
          <>
            <ButtonLink href={`/auth?next=${encodeURIComponent(solveHref(p))}`} className="max-sm:flex-1">{tr('login')}</ButtonLink>
            <span className="text-sm text-text-muted">{tr('svSignIn')}</span>
          </>
        ) : result?.correct ? (
          <>
            <span ref={nextBtn} className="inline-flex rounded-md max-sm:flex-1">
              {p.next && !topicDone
                ? <ButtonLink href={solveHref(p.next)} className="w-full">{tr('svNext')} <ArrowRightIcon size={17} /></ButtonLink>
                : <ButtonLink href={nextTopic && topicDone ? nextTopic.href : topicHref(p.domain_slug)} className="w-full">{nextTopic && topicDone ? t('Keyingi mavzu', 'Следующая тема', 'Next topic') : tr('svToTopic')} <ArrowRightIcon size={17} /></ButtonLink>}
            </span>
            <kbd className="hidden items-center gap-1 rounded-md border border-border bg-surface-900 px-2 py-1 font-sans text-xs text-text-muted lg:inline-flex">
              Enter ↵
            </kbd>
            <Button variant="ghost" onClick={() => { setResult(null); setValue(null); setEarned(null); setVerdict(null); }} className="ml-auto"><RefreshIcon size={16} /> {tr('prAgain')}</Button>
          </>
        ) : (
          <>
            <Button onClick={check} disabled={busy || !isAnswerReady(ex, value) || Boolean(result)} className="max-sm:flex-1 sm:min-w-[11rem]">
              {busy ? tr('taskChecking') : tr('submitAnswer')}
            </Button>
            {p.wrong_attempts > 0 && !open && (
              <span className="num text-sm text-text-muted">{t(`Tahlilgacha: ${REVEAL_AFTER - p.wrong_attempts} ta xato`, `До разбора: ${REVEAL_AFTER - p.wrong_attempts} ${REVEAL_AFTER - p.wrong_attempts === 1 ? 'ошибка' : 'ошибки'}`, `Until the walkthrough: ${REVEAL_AFTER - p.wrong_attempts} ${REVEAL_AFTER - p.wrong_attempts === 1 ? 'mistake' : 'mistakes'}`)}</span>
            )}
          </>
        )}
      </ActionBar>
    </Workspace>
  );
}
