'use client';
import dynamic from 'next/dynamic';
import Markdown from '@/components/Markdown';
import { Button, Skeleton } from '@/components/ui';
import { CheckIcon, CloseIcon, CodeIcon, PlayIcon, TerminalIcon } from '@/components/icons';
import type { InterviewTask } from '@/lib/api';
import { formatCall, type Evaluation } from '@/lib/runner';
import { pick } from './lines';

const CodeEditor = dynamic(() => import('@/components/CodeEditor'), {
  ssr: false,
  loading: () => <Skeleton className="h-80 w-full" />,
});

/**
 * The coding round, in the room's style: the task brief as a ticket on the
 * left, the editor in a terminal window on the right, and sample runs as a
 * row of pass/fail lights. Python runs in the browser, as before.
 */
export default function CodingRound({
  task,
  code,
  onCode,
  engine,
  running,
  sample,
  onRun,
  onFinish,
  busy,
  lang,
  tr,
}: {
  task: InterviewTask;
  code: string;
  onCode: (v: string) => void;
  engine: 'loading' | 'ready' | 'error';
  running: boolean;
  sample: Evaluation | null;
  onRun: () => void;
  onFinish: () => void;
  busy: boolean;
  lang: string;
  tr: (k: string) => string;
}) {
  const t = pick(lang);
  const samples = task.tests.filter(x => !x.hidden);
  const hidden = task.tests.length - samples.length;
  const okAll = sample && !sample.compileError && !sample.runnerError && sample.allPassed;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <article className="rise-in overflow-hidden rounded-xl border border-border bg-surface-900 shadow-card">
        <header className="flex items-center gap-3 border-b border-border bg-surface-950/60 px-4 py-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-cyan-400/15 text-cyan-300"><CodeIcon size={16} /></span>
          <div className="min-w-0">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-cyan-300">{t('Vazifa', 'Задача', 'Task')}</p>
            <h2 className="truncate text-base font-bold text-text-primary">{task.title}</h2>
          </div>
        </header>
        <div className="px-4 py-4 sm:px-5">
          <div className="lesson text-sm leading-relaxed">
            <Markdown>{task.statement}</Markdown>
          </div>
          <div className="lesson mt-3 border-t border-border pt-3 text-xs text-text-muted">
            <Markdown>{task.constraints}</Markdown>
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.1em] text-text-muted">{t('Namunalar', 'Примеры', 'Examples')}</p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {samples.map((x, i) => (
              <li key={i} className="overflow-x-auto rounded-md border border-border bg-surface-950 px-3 py-2 font-mono text-xs leading-relaxed text-text-secondary">
                <div className="whitespace-pre-wrap break-all text-text-primary">{formatCall(task.entry, x.args)}</div>
                <div className="text-cyan-300">→ {JSON.stringify(x.expected)}</div>
              </li>
            ))}
          </ul>
          {hidden > 0 && (
            <p className="mt-2 text-xs text-text-muted">
              + <span className="num font-semibold">{hidden}</span> {t('ta yashirin test yakunlashda tekshiriladi', 'скрытых тестов проверяются при завершении', 'hidden tests are checked when you finish')}
            </p>
          )}
        </div>
      </article>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="overflow-hidden rounded-xl border border-border-light bg-surface-950 shadow-card">
          <div className="flex items-center gap-2 border-b border-border px-3 py-2" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
            <span className="ml-2 flex items-center gap-1.5 font-mono text-xs text-text-muted"><TerminalIcon size={12} /> solution.py</span>
            <span className={`ml-auto flex items-center gap-1.5 text-[0.6875rem] font-semibold ${engine === 'ready' ? 'text-success' : engine === 'error' ? 'text-danger' : 'text-text-muted'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${engine === 'ready' ? 'bg-success' : engine === 'error' ? 'bg-danger' : 'animate-pulse bg-surface-500'}`} />
              Python
            </span>
          </div>
          <div className="h-[22rem] sm:h-[26rem]">
            <CodeEditor value={code} onChange={onCode} onRun={onRun} label={task.title} flush />
          </div>
        </div>
        {engine !== 'ready' && (
          <p role="status" className="text-xs text-text-muted">{tr(engine === 'loading' ? 'chEngineLoading' : 'chEngineError')}</p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={onRun} disabled={running || engine === 'error'}>
            <PlayIcon size={15} aria-hidden="true" /> {running ? tr('chRunning') : tr('ivRunSamples')}
          </Button>
          <Button onClick={onFinish} disabled={running || busy}>
            {tr('ivFinishInterview')}
          </Button>
          <span className="ml-auto hidden text-xs text-text-muted sm:inline">{tr('chShortcut')}</span>
        </div>

        <div aria-live="polite">
          {sample && (
            <div key={sample.outcomes.length + String(sample.passed) + (sample.compileError ?? '')} className="rise-in rounded-xl border border-border bg-surface-900 p-3.5">
              {sample.compileError ? (
                <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs text-danger">{sample.compileError}</pre>
              ) : sample.runnerError ? (
                <p className="text-sm text-danger">{tr('chRunnerError')}</p>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span className="flex gap-1.5" aria-hidden="true">
                      {sample.outcomes.map(o => (
                        <span key={o.index} className={`pop-in h-3 w-6 rounded-full ${o.passed ? 'bg-success' : 'bg-danger'}`} />
                      ))}
                    </span>
                    <p className={`text-sm font-semibold ${okAll ? 'text-success' : 'text-text-primary'}`}>
                      <span className="num">{sample.passed}/{sample.total}</span> {t('namuna oʻtdi', 'примеров пройдено', 'examples passed')}
                    </p>
                  </div>
                  <ul className="mt-2 flex flex-col gap-1">
                    {sample.outcomes.map(o => (
                      <li key={o.index} className="flex items-start gap-2 font-mono text-xs">
                        {o.passed ? <CheckIcon size={13} className="mt-0.5 shrink-0 text-success" /> : <CloseIcon size={13} className="mt-0.5 shrink-0 text-danger" />}
                        <span className="min-w-0 break-all text-text-secondary">
                          {o.passed ? `${tr('chSampleTest')} ${o.index + 1}` : `${tr('chGot')}: ${o.error ?? JSON.stringify(o.got)}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
