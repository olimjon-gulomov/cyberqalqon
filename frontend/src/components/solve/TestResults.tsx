'use client';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import type { ChallengeLanguage } from '@/lib/api';
import type { CaseOutcome, Evaluation } from '@/lib/runner';
import { CheckIcon, CloseIcon, LockIcon } from '@/components/icons';
import RowsTable from './RowsTable';

const show = (v: unknown) => JSON.stringify(v);

/** Verdict on top, then one test at a time: its input, your output, the expected one. */
export default function TestResults({ ev, stdout, timedOut, language }: { ev: Evaluation; stdout: string; timedOut: boolean; language: ChallengeLanguage }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  // Open on the first failure that has something to show.
  const first = Math.max(0, ev.outcomes.findIndex(o => !o.passed && !o.hidden));
  const [sel, setSel] = useState(first);
  const o: CaseOutcome | undefined = ev.outcomes[sel];

  if (ev.compileError) return <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-danger/10 p-4 font-mono text-sm text-danger">{ev.compileError}</pre>;
  if (ev.runnerError) return <p className="rounded-lg bg-danger/10 p-4 text-base text-danger">{tr(timedOut ? 'chTimeout' : 'chRunnerError')}</p>;

  return (
    <div className="rise-in">
      <p className={`flex items-center gap-2 text-base font-bold ${ev.allPassed ? 'text-success' : 'text-danger'}`}>
        {ev.allPassed ? <CheckIcon size={19} /> : <CloseIcon size={19} />}
        {ev.allPassed ? tr('svAllPassed') : fill(tr('svSomePassed'), { n: ev.passed, m: ev.total })}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
        <div role="tablist" aria-label={tr('svTests')} className="flex gap-1 max-sm:overflow-x-auto sm:flex-col">
          {ev.outcomes.map((x, i) => (
            <button
              key={x.index}
              type="button"
              role="tab"
              aria-selected={i === sel}
              onClick={() => setSel(i)}
              className={`flex min-h-10 shrink-0 items-center gap-2 rounded-md px-3 text-left text-sm font-medium transition-colors ${i === sel ? 'bg-surface-700 text-text-primary' : 'text-text-secondary hover:bg-surface-800'}`}
            >
              {x.passed ? <CheckIcon size={15} className="shrink-0 text-success" /> : <CloseIcon size={15} className="shrink-0 text-danger" />}
              <span className="sr-only">{tr(x.passed ? 'svRight' : 'svWrong')}</span>
              {tr(x.hidden ? 'chHiddenTest' : 'chSampleTest')} {x.index + 1}
              {x.hidden && <LockIcon size={13} className="ml-auto shrink-0 text-text-muted" />}
            </button>
          ))}
        </div>
        {o && (
          <div role="tabpanel" className="min-w-0 rounded-lg bg-surface-900 p-4">
            {o.hidden ? (
              <p className="text-sm text-text-secondary">{tr('svHiddenInfo')}</p>
            ) : language === 'sql' ? (
              <div className="flex flex-col gap-4">
                {o.error
                  ? <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm text-danger">{o.error === 'SELECT?' ? tr('svSqlNoRows') : o.error}</pre>
                  : <RowsTable caption={tr('chGot')} columns={o.columns} rows={(o.got as unknown[][]) ?? []} empty={tr('svEmptyRows')} />}
                {!o.passed && <RowsTable caption={tr('chExpected')} rows={o.expected as unknown[][]} empty={tr('svEmptyRows')} />}
              </div>
            ) : (
              <dl className="grid gap-3 font-mono text-sm">
                {([
                  ['chInput', (o.args ?? []).map(show).join('\n'), 'text-text-primary'],
                  ['chGot', o.error ?? show(o.got), o.passed ? 'text-success' : 'text-danger'],
                  ['chExpected', show(o.expected), 'text-text-primary'],
                ] as const).map(([k, v, tone]) => (
                  <div key={k}>
                    <dt className="mb-1 font-sans text-sm text-text-muted">{tr(k)}</dt>
                    <dd className={`whitespace-pre-wrap break-words rounded-md bg-surface-950 px-3 py-2 ${tone}`}>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
      </div>
      {stdout && (
        <div className="mt-4">
          <p className="mb-1 text-sm text-text-muted">{tr('svOutput')}</p>
          <pre className="max-h-40 overflow-auto rounded-lg bg-surface-900 p-3 font-mono text-sm text-text-secondary">{stdout}</pre>
        </div>
      )}
    </div>
  );
}
