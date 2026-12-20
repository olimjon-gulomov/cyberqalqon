'use client';
import { stagger } from '@/lib/motion';
import { useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { ApiError, AnswerValue, CheckResult, Exercise, Reveal, checkAnswer, fetchSolution } from '@/lib/api';
import { ExerciseRenderer, isAnswerReady } from '@/components/exercises';
import { AnswerFeedback } from '@/components/feedback';
import HintLadder from '@/components/HintLadder';
import { Badge, Button } from '@/components/ui';
import { CheckIcon, CloseIcon, ManyAnswersIcon, MatchIcon, OneAnswerIcon, OrderIcon, TrueFalseIcon, TypeIcon } from '@/components/icons';
import Octagon from '@/components/lesson/Octagon';
import SolvedBurst from '@/components/lesson/SolvedBurst';
import { motionOk } from '@/components/lesson/CodeBlock';

const TYPE = {
  mc: { Icon: OneAnswerIcon, key: 'taskTypeMc' },
  multi: { Icon: ManyAnswersIcon, key: 'taskTypeMulti' },
  tf: { Icon: TrueFalseIcon, key: 'taskTypeTf' },
  match: { Icon: MatchIcon, key: 'taskTypeMatch' },
  order: { Icon: OrderIcon, key: 'taskTypeOrder' },
  input: { Icon: TypeIcon, key: 'taskTypeInput' },
} as const;

type Status = 'open' | 'wrong' | 'solved';

interface Shown {
  explain: string;
  reveal: Reveal;
  /** true when this came from "Show solution" rather than from solving it. */
  viaSolution: boolean;
}

export interface TaskOutcome {
  correct: boolean;
  result: CheckResult;
}

/**
 * One task, practice-problem style: read the prompt, submit, get a verdict,
 * retry as often as needed. A wrong attempt returns a verdict only. The
 * explanation arrives once the task is solved, or on request after two failed
 * attempts ("Show solution"), which never marks the task solved.
 */
export default function TaskCard({
  slug,
  ex,
  index,
  initiallySolved,
  canSubmit,
  onResult,
}: {
  slug: string;
  ex: Exercise;
  index: number;
  initiallySolved: boolean;
  /** False when signed out: the server needs an account to record attempts. */
  canSubmit: boolean;
  onResult: (id: string, outcome: TaskOutcome) => void;
}) {
  const { lang } = useApp();
  const tr = makeT(lang);

  const [value, setValue] = useState<AnswerValue | undefined>(undefined);
  const [status, setStatus] = useState<Status>(initiallySolved ? 'solved' : 'open');
  const [busy, setBusy] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [wrongTotal, setWrongTotal] = useState(0);
  const [canReveal, setCanReveal] = useState(initiallySolved);
  const [shown, setShown] = useState<Shown | null>(null);
  const [xp, setXp] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const card = useRef<HTMLElement>(null);

  // A wrong answer shakes the card once. Web Animations restart cleanly on
  // every attempt without remounting the answers (which would reshuffle them).
  const shake = () => {
    if (!motionOk(card.current)) return;
    card.current?.animate(
      [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(1px)' }, { transform: 'none' }],
      { duration: 420, easing: 'ease-in-out' }
    );
  };

  const solved = status === 'solved';
  const ready = isAnswerReady(ex, value);
  // A task solved in an earlier visit has no answer on this screen to show, so
  // it collapses to its prompt and verdict. The options come back, with the
  // correct one marked, once the learner asks for the explanation.
  const collapsed = solved && initiallySolved && !shown;

  async function check() {
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await checkAnswer(slug, { exercise_id: ex.id, value: value as AnswerValue }, lang);
      setAttempts(n => n + 1);
      setWrongTotal(res.wrong_attempts);
      setCanReveal(res.can_reveal);
      if (res.correct) {
        setStatus('solved');
        setFlash(true);
        setXp(res.xp_earned);
        if (res.explain && res.reveal) setShown({ explain: res.explain, reveal: res.reveal, viaSolution: false });
      } else {
        setStatus('wrong');
        shake();
      }
      onResult(ex.id, { correct: res.correct, result: res });
    } catch (e) {
      const err = e as ApiError;
      setError(
        err.code === 'ASSESSMENT_IN_PROGRESS' ? tr('taskAssessmentLock')
        : err.isOffline || err.isTimeout ? tr('networkError')
        : tr('loadError')
      );
    } finally {
      setBusy(false);
    }
  }

  async function showSolution() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetchSolution(slug, ex.id, lang);
      setShown({ explain: res.explain, reveal: res.reveal, viaSolution: !solved });
    } catch (e) {
      const err = e as ApiError;
      setError(err.code === 'ASSESSMENT_IN_PROGRESS' ? tr('taskAssessmentLock') : tr('loadError'));
    } finally {
      setBusy(false);
    }
  }

  const type = TYPE[ex.type];
  const TypeGlyph = type.Icon;

  return (
    <section
      ref={card}
      aria-labelledby={`task-${ex.id}`}
      style={stagger(index)}
      className={`stagger-item relative rounded-xl border bg-surface-900 shadow-card transition-colors duration-500 ${solved ? 'border-success/50' : status === 'wrong' ? 'border-danger/50' : 'border-border-light'} ${flash ? 'solved-flash' : ''}`}
    >
      {/* Wrong answer: a red scan passes down the card, once per attempt. */}
      {status === 'wrong' && (
        <span key={`scan${attempts}`} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]">
          <span className="scan-line absolute inset-x-0 top-0 h-full bg-gradient-to-b from-transparent via-danger/[0.14] to-transparent" />
        </span>
      )}
      {/* Solved: the card warms with a wash of green from the corner. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(120%_80%_at_100%_0%,rgb(var(--success)/0.1),transparent_60%)] transition-opacity duration-700 ${solved ? 'opacity-100' : 'opacity-0'}`}
      />
      <header className="relative flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border/60 px-4 py-3">
        <Octagon
          size={36}
          stroke={solved ? 'rgb(var(--success))' : 'rgb(var(--cyan-400))'}
          fill={solved ? 'rgb(var(--success) / 0.14)' : 'rgb(var(--cyan-400) / 0.1)'}
          className={solved ? 'text-success' : 'text-cyan-300'}
        >
          <TypeGlyph size={17} />
        </Octagon>
        <div className="min-w-0">
          <h3 id={`task-${ex.id}`} className="text-base font-bold leading-tight text-text-primary">
            {tr('taskLabel')} {index + 1}
          </h3>
          <p className="text-xs text-text-muted">{tr(type.key)}</p>
        </div>
        <div className="ml-auto flex items-center gap-2.5">
          {attempts > 0 && !solved && (
            <span className="num text-xs text-text-muted">
              {tr('taskAttempt')} {attempts}
            </span>
          )}
          {solved ? <Badge tone="success">{tr('taskSolved')}</Badge> : <Badge tone="neutral">{tr('taskUnsolved')}</Badge>}
          {flash && <SolvedBurst xp={xp} />}
        </div>
      </header>

      <div className="relative p-4 sm:p-5">
        {collapsed ? (
          <p className="text-[1.0625rem] font-bold leading-snug text-text-primary text-pretty lg:text-lg">{ex.q}</p>
        ) : (
        <ExerciseRenderer
          ex={ex}
          value={value}
          onChange={v => {
            setValue(v);
            if (status === 'wrong') setStatus('open');
          }}
          locked={solved}
          reveal={shown?.reveal}
        />
        )}

        {!solved && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button onClick={check} disabled={!ready || busy || !canSubmit}>
              {busy ? tr('taskChecking') : tr('taskCheck')}
            </Button>
            {canReveal && !shown && (
              <Button variant="ghost" onClick={showSolution} disabled={busy}>
                {tr('taskShowSolution')}
              </Button>
            )}
            {!canSubmit && <span className="text-xs text-text-muted">{tr('lessonSignIn')}</span>}
          </div>
        )}

        {!solved && (
          <div className="mt-3">
            <HintLadder moduleSlug={slug} exercise={ex} />
          </div>
        )}

        <div aria-live="polite">
          {status === 'wrong' && (
            <p
              style={{ animation: 'cq-rise 0.2s ease-out' }}
              className="mt-3 flex items-center gap-2 rounded-md border border-danger/50 bg-danger/10 px-3 py-2 text-sm font-semibold text-danger"
            >
              <CloseIcon size={16} />
              {tr('taskWrong')}
              {!canReveal && (
                <span className="ml-auto text-xs font-normal text-text-muted">
                  {tr('taskSolutionLater')} {Math.max(0, 2 - wrongTotal)}
                </span>
              )}
            </p>
          )}
          {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        </div>

        {solved && (
          <div className="mt-3">
            {shown ? (
              <AnswerFeedback correct reveal={shown.reveal} explain={shown.explain} exercise={ex} />
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">
                  <CheckIcon size={16} /> {tr('correctTitle')}
                </span>
                <Button variant="ghost" size="sm" onClick={showSolution} disabled={busy}>
                  {tr('taskShowExplanation')}
                </Button>
              </div>
            )}
          </div>
        )}

        {!solved && shown && (
          <div className="mt-3">
            <p className="mb-2 text-xs text-text-muted">{tr('taskSolutionNote')}</p>
            <AnswerFeedback correct={false} reveal={shown.reveal} explain={shown.explain} exercise={ex} />
          </div>
        )}
      </div>
    </section>
  );
}
