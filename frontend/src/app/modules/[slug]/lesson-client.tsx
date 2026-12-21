'use client';
import { splitLesson } from '@/lib/lesson';
import { fill } from '@/lib/interview';
import { topicHref } from '@/lib/practice';
import { stagger } from '@/lib/motion';
import CountUp from '@/components/CountUp';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Markdown from '@/components/Markdown';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { ApiError, CompleteResult, Exercise, ModuleDetail, completeModule, fetchModule } from '@/lib/api';
import { achievementMeta } from '@/lib/gamification';
import { Confetti } from '@/components/game';
import Octagon from '@/components/lesson/Octagon';
import TaskCard, { TaskOutcome } from '@/components/TaskCard';
import { Badge, Button, ButtonLink, Card, ErrorNote, Progress, Skeleton } from '@/components/ui';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, LockIcon } from '@/components/icons';

type Phase = 'loading' | 'ready' | 'done' | 'error';

/**
 * A lesson is a sequence of steps: the theory, one idea per step, then the
 * tasks. The outline on the left shows the whole lesson and jumps anywhere, so
 * tasks can still be tried in any order and retried freely. The lesson is
 * complete when every task is solved; grading and that rule live on the server.
 */
export default function LessonView({ slug }: { slug: string }) {
  const { lang, user, setUser, ready: sessionReady, ageGroup } = useApp();
  // Children get larger text and bigger answer targets (see .kid-mode in globals.css).
  const kidMode = ageGroup === '5-7' || ageGroup === '8-12';
  const tr = makeT(lang);

  const [phase, setPhase] = useState<Phase>('loading');
  const [module, setModule] = useState<ModuleDetail | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const [initiallySolved, setInitiallySolved] = useState<Set<string>>(new Set());
  const [error, setError] = useState<ApiError | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState<string | null>(null);
  const [complete, setComplete] = useState<CompleteResult | null>(null);
  const [lockedBy, setLockedBy] = useState<{ slug: string; title: string } | null>(null);

  useEffect(() => {
    if (!sessionReady) return;
    let alive = true;
    setError(null);
    fetchModule(slug, lang)
      .then(d => {
        if (!alive) return;
        setModule(d.module);
        setExercises(d.exercises);
        setLockedBy(d.locked_by ?? null);
        const s = new Set(d.progress?.solved ?? []);
        setSolved(s);
        setInitiallySolved(s);
        setPhase('ready');
      })
      .catch(e => {
        if (!alive) return;
        setError(e as ApiError);
        setPhase('error');
      });
    return () => {
      alive = false;
    };
    // initiallySolved is derived from the fetch; refetching on language change keeps solved state.
  }, [slug, lang, sessionReady, user?.id]);

  const onResult = useCallback(
    (id: string, outcome: TaskOutcome) => {
      if (outcome.correct) setSolved(prev => new Set(prev).add(id));
      const r = outcome.result;
      if (user && typeof r.total_xp === 'number') {
        setUser({ ...user, total_xp: r.total_xp, current_streak: r.streak, longest_streak: r.longest_streak });
      }
    },
    [user, setUser]
  );

  const sections = useMemo(() => (module ? splitLesson(module.content, module.title) : []), [module]);
  const [step, setStep] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const steps = sections.length + exercises.length;
  const go = useCallback((n: number) => {
    setStep(n);
    // Start each step at its top, but only when the page has scrolled past it.
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  }, []);

  // Left and right arrows move between steps, unless a control needs them.
  useEffect(() => {
    if (phase !== 'ready') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest('input, textarea, select, button, [role=radiogroup], [role=group], [contenteditable], pre, .lesson-block')) return;
      if (e.key === 'ArrowRight' && step < steps - 1) go(step + 1);
      if (e.key === 'ArrowLeft' && step > 0) go(step - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, step, steps, go]);

  const total = exercises.length;
  const solvedCount = useMemo(() => exercises.filter(e => solved.has(e.id)).length, [exercises, solved]);
  const allSolved = total > 0 && solvedCount === total;

  async function finish() {
    if (!allSolved || finishing) return;
    setFinishing(true);
    setFinishError(null);
    try {
      const res = await completeModule(slug, lang);
      setComplete(res);
      setPhase('done');
      if (user) {
        setUser({
          ...user,
          total_xp: res.total_xp,
          current_streak: res.streak,
          longest_streak: res.longest_streak,
          modules_completed: (user.modules_completed ?? 0) + (res.first_time ? 1 : 0),
        });
      }
    } catch (e) {
      const err = e as ApiError;
      setFinishError(err.isOffline || err.isTimeout ? tr('networkError') : tr('loadError'));
    } finally {
      setFinishing(false);
    }
  }

  /* ── Loading / error ── */
  if (phase === 'loading') {
    return (
      <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]" aria-busy="true">
        <Skeleton className="hidden h-72 w-full lg:block" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  if (phase === 'error' || !module) {
    const locked = error?.code === 'MODULE_LOCKED';
    return (
      <Card className="p-5">
        <ErrorNote>
          {locked ? tr('lessonLockedMsg') : error?.isTimeout ? tr('timeoutError') : error?.isOffline ? tr('networkError') : tr('loadError')}
        </ErrorNote>
        <div className="mt-4 flex gap-2">
          <Button onClick={() => window.location.reload()}>{tr('retry')}</Button>
          <ButtonLink href="/learn" variant="secondary">{tr('backToModules')}</ButtonLink>
        </div>
      </Card>
    );
  }

  /* ── Finished ── */
  if (phase === 'done' && complete) {
    const isCheckpoint = complete.is_checkpoint;
    return (
      <div className="mx-auto max-w-xl">
        <Confetti show />
        <Card className="relative overflow-hidden p-6 text-center sm:p-8">
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(60%_100%_at_50%_0%,rgb(var(--cyan-400)/0.16),transparent)]" />
          <Octagon size={96} draw width={1.4} className="relative mx-auto text-cyan-400">
            <svg viewBox="0 0 24 24" width={44} height={44} fill="none" aria-hidden="true">
              <path d="M5 12.5 10 17.5 19 7" pathLength={1} stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="draw" style={{ animationDelay: '0.75s' }} />
            </svg>
          </Octagon>
          <p className="label relative mt-5">{module.domain_title}</p>
          <h1 className="relative mt-1 text-3xl font-extrabold tracking-tight text-text-primary text-balance">
            {isCheckpoint ? tr('checkpointComplete') : tr('lessonCompleteTitle')}
          </h1>
          <p className="relative mt-1 text-sm text-text-secondary">{module.title}</p>

          <dl className="relative mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="stagger-item rounded-md border border-border p-3" style={stagger(1)}>
              <dd className="text-xl font-bold text-warning">+<CountUp value={complete.xp_earned} /></dd>
              <dt className="mt-0.5 text-xs text-text-muted">XP</dt>
            </div>
            <div className="stagger-item rounded-md border border-border p-3" style={stagger(2)}>
              <dd className="text-xl font-bold text-text-primary"><CountUp value={complete.accuracy} suffix="%" /></dd>
              <dt className="mt-0.5 text-xs text-text-muted">{tr('accuracy')}</dt>
            </div>
            <div className="stagger-item rounded-md border border-border p-3" style={stagger(3)}>
              <dd className="text-xl font-bold text-text-primary"><CountUp value={complete.streak} /></dd>
              <dt className="mt-0.5 text-xs text-text-muted">{tr('streak')}</dt>
            </div>
          </dl>

          {complete.perfect && <p className="mt-4 text-sm font-semibold text-success">{tr('perfect')}</p>}

          {complete.new_achievements.length > 0 && (
            <ul className="mt-4 flex flex-wrap justify-center gap-2">
              {complete.new_achievements.map(k => (
                <li key={k}>
                  <Badge tone="warning">{achievementMeta(k, lang, tr)?.title ?? k}</Badge>
                </li>
              ))}
            </ul>
          )}

          <div className="relative mt-7 flex flex-wrap justify-center gap-2">
            {complete.next_module_slug ? (
              <ButtonLink href={`/modules/${complete.next_module_slug}`}>
                {tr('nextModule')}: {complete.next_module_title}
                <ArrowRightIcon size={16} />
              </ButtonLink>
            ) : null}
            {module.domain_slug && <ButtonLink href={topicHref(module.domain_slug)} variant="secondary">{tr('prPracticeTopic')}</ButtonLink>}
            <ButtonLink href="/learn" variant="ghost">{tr('viewPath')}</ButtonLink>
          </div>
        </Card>
      </div>
    );
  }

  /* ── Lesson ── */
  const inTheory = step < sections.length;
  const taskIndex = step - sections.length;
  const currentSolved = !inTheory && solved.has(exercises[taskIndex]?.id);
  const last = step === steps - 1;
  const minutes = Math.max(3, Math.round(sections.reduce((n, p) => n + p.body.split(/\s+/).length, 0) / 160 + total));

  const outlineItem = (i: number, label: string, done: boolean) => {
    const on = i === step;
    return (
      <li key={i} className="relative">
        <button
          type="button"
          onClick={() => go(i)}
          aria-current={on ? 'step' : undefined}
          className={`flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left text-sm leading-snug transition-colors ${
            on ? 'bg-surface-800 font-semibold text-text-primary' : 'text-text-secondary hover:bg-surface-900 hover:text-text-primary'
          }`}
        >
          <span
            key={done ? 'done' : 'open'}
            className={`octa mt-px grid h-[1.125rem] w-[1.125rem] shrink-0 place-items-center transition-colors duration-300 ${done ? 'pop-in bg-success text-text-inverse' : on ? 'bg-cyan-400 text-text-inverse' : 'bg-surface-700'}`}
          >
            {done ? <CheckIcon size={11} /> : on ? <span className="octa block h-1.5 w-1.5 bg-surface-950" /> : null}
          </span>
          <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
        </button>
      </li>
    );
  };
  const rail = (fraction: number) => (
    <span aria-hidden="true" className="absolute bottom-4 left-[18.5px] top-4 w-px bg-surface-700">
      <span className="block h-full w-full origin-top bg-cyan-400/70 transition-transform duration-500 ease-spring" style={{ transform: `scaleY(${Math.max(0, Math.min(1, fraction))})` }} />
    </span>
  );

  return (
    <div className={kidMode ? 'kid-mode' : undefined}>
      <nav aria-label="breadcrumb" className="mb-2 flex flex-wrap items-center gap-1.5 text-sm text-text-muted">
        <Link href={`/learn?domain=${module.domain_slug}`} className="inline-flex min-h-9 items-center gap-1.5 font-medium transition-colors hover:text-text-primary">
          <ArrowLeftIcon size={15} />
          {module.domain_title}
        </Link>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h1 className="min-w-0 text-2xl font-bold tracking-tight text-text-primary [overflow-wrap:anywhere] sm:text-3xl">{module.title}</h1>
        <p className="flex items-center gap-3 text-sm text-text-secondary">
          {module.kind === 'checkpoint' && <Badge tone="warning">{tr('checkpoint')}</Badge>}
          <span>{fill(tr('minShort'), { m: minutes })}</span>
          <span className="num font-semibold text-warning">+{module.xp_reward} XP</span>
        </p>
      </div>

      {lockedBy && (
        <div role="status" className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-warning/[0.1] px-4 py-3.5">
          <LockIcon size={20} className="shrink-0 text-warning" />
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-text-primary">{tr('lessonLockedTitle')}</p>
            <p className="mt-0.5 text-sm text-text-secondary">
              {tr('lessonLockedBody')} <span className="font-semibold text-text-primary">{lockedBy.title}</span>
            </p>
          </div>
          <ButtonLink href={`/modules/${lockedBy.slug}`} size="sm" variant="secondary" className="max-sm:w-full">
            {tr('lessonLockedGo')}
            <ArrowRightIcon size={15} />
          </ButtonLink>
        </div>
      )}

      <div ref={top} className="mt-6 grid scroll-mt-20 gap-x-10 gap-y-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
        {/* Outline: a segment bar on phones, the full plan beside the text on laptops. */}
        <div className="lg:hidden">
          <div className="flex gap-1" aria-hidden="true">
            {Array.from({ length: steps }, (_, i) => {
              const done = i < sections.length ? i < step : solved.has(exercises[i - sections.length].id);
              return <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i === step ? 'bg-cyan-400' : done ? 'bg-success/60' : 'bg-surface-700'}`} />;
            })}
          </div>
          <p className="mt-2 text-sm text-text-muted">{fill(tr('lsStepOf'), { n: step + 1, m: steps })}</p>
        </div>
        <nav aria-label={tr('lsOutline')} className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto">
          <p className="px-2.5 pb-1.5 text-sm font-semibold text-text-muted">{tr('lsTheory')}</p>
          <ol className="relative flex flex-col gap-0.5">
            {sections.length > 1 && rail(Math.min(step, sections.length - 1) / (sections.length - 1))}
            {sections.map((p, i) => outlineItem(i, p.title, i < step))}
          </ol>
          <p className="flex justify-between px-2.5 pb-1.5 pt-5 text-sm font-semibold text-text-muted">
            {tr('lsTasks')} <span className="num">{solvedCount}/{total}</span>
          </p>
          <ol className="relative flex flex-col gap-0.5">
            {total > 1 && rail(solvedCount / total)}
            {exercises.map((ex, i) => outlineItem(sections.length + i, `${tr('lsTask')} ${i + 1}`, solved.has(ex.id)))}
          </ol>
        </nav>

        <div className="min-w-0">
          {inTheory && (
            <section key={step} aria-labelledby="step-title">
              {(step > 0 || sections[0].title !== module.title) && (
                <header className="mb-6 flex items-center gap-4">
                  <Octagon size={52} draw width={1.3} className="font-mono text-lg font-bold text-cyan-300">
                    <span className="pop-in inline-block" style={{ animationDelay: '0.3s' }}>{step + 1}</span>
                  </Octagon>
                  <h2 id="step-title" className="rise-in max-w-[40ch] text-2xl font-bold tracking-tight text-text-primary text-balance sm:text-[1.875rem] sm:leading-tight">
                    {sections[step].title}
                  </h2>
                </header>
              )}
              <div className="lesson lesson-reveal text-[1.0625rem] leading-relaxed">
                <Markdown variant="lesson">{sections[step].body}</Markdown>
              </div>
            </section>
          )}

          {/* Tasks stay mounted so a half-written answer survives a look back at the theory. */}
          {exercises.map((ex, i) => (
            <div key={ex.id} hidden={i !== taskIndex} className="max-w-3xl">
              <TaskCard
                slug={slug}
                ex={ex}
                index={i}
                initiallySolved={initiallySolved.has(ex.id)}
                canSubmit={Boolean(user)}
                onResult={onResult}
              />
            </div>
          ))}

          <div className="mt-8 flex max-w-[52rem] flex-wrap items-center gap-3 border-t border-border pt-5 max-lg:sticky max-lg:bottom-[calc(4rem+env(safe-area-inset-bottom))] max-lg:z-10 max-lg:-mx-4 max-lg:mt-6 max-lg:bg-surface-950 max-lg:px-4 max-lg:py-3 max-lg:sm:-mx-6 max-lg:sm:px-6">
            <Button variant="ghost" onClick={() => go(step - 1)} disabled={step === 0} className={step === 0 ? 'invisible' : ''}>
              <ArrowLeftIcon size={17} /> {tr('lsPrev')}
            </Button>
            <div className="ml-auto flex flex-wrap items-center gap-4">
              {last ? (
                <>
                  {!allSolved && <span className="text-sm text-text-muted">{fill(tr('lsTasksLeft'), { n: total - solvedCount })}</span>}
                  <Button onClick={finish} disabled={!allSolved || finishing || !user || Boolean(lockedBy)}>
                    {finishing ? tr('taskChecking') : tr('lessonFinish')}
                  </Button>
                </>
              ) : (
                <Button variant={inTheory || currentSolved ? 'primary' : 'secondary'} onClick={() => go(step + 1)}>
                  {step === sections.length - 1 ? tr('lsToTasks') : tr('lsNext')} <ArrowRightIcon size={17} />
                </Button>
              )}
            </div>
            {finishError && <p role="alert" className="w-full text-sm text-danger">{finishError}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
