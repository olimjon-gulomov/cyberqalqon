'use client';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { pointsCount } from '@/lib/plural';
import {
  ApiError, fetchChallenge, fetchEditorial, fetchSubmissions, submitChallenge,
  type ChallengeDetail, type ChallengeStatus, type SkillTotals,
} from '@/lib/api';
import { PyRunner } from '@/lib/pyRunner';
import { evaluate, formatCall, parseArgs, sampleIndexes, type Evaluation } from '@/lib/runner';
import { DIFF_KEY, challengeHref, codeHref } from '@/lib/practice';
import Markdown from '@/components/Markdown';
import Workspace, { ActionBar } from '@/components/solve/Workspace';
import History, { type HistoryItem } from '@/components/solve/History';
import LessonPane from '@/components/solve/LessonPane';
import RowsTable from '@/components/solve/RowsTable';
import SolvedNote from '@/components/solve/SolvedNote';
import TestResults from '@/components/solve/TestResults';
import { Badge, Button, ButtonLink, DifficultyTag, ErrorNote, Skeleton } from '@/components/ui';
import { ArrowRightIcon, CheckIcon, PlayIcon, RefreshIcon } from '@/components/icons';

// Editor + its language/theme packages load only when this page opens.
const CodeEditor = dynamic(() => import('@/components/CodeEditor'), { ssr: false, loading: () => <Skeleton className="h-64 w-full" /> });

const show = (v: unknown) => JSON.stringify(v);
type Mode = 'run' | 'submit' | 'custom';

export default function SolveChallengePage() {
  return <Suspense fallback={<Loading />}><Keyed /></Suspense>;
}

function Keyed() {
  const slug = useSearchParams().get('slug') ?? '';
  return <Solve key={slug} slug={slug} />;
}

const Loading = () => <div className="p-4 sm:p-6"><Skeleton className="h-96 w-full" /></div>;

function Solve({ slug }: { slug: string }) {
  const { lang, user, ready } = useApp();
  const tr = makeT(lang);
  const [ch, setCh] = useState<ChallengeDetail | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [status, setStatus] = useState<ChallengeStatus>('new');
  const [open, setOpen] = useState(false);
  const [after, setAfter] = useState(3);
  const [tab, setTab] = useState('task');
  const [code, setCode] = useState('');
  const [engine, setEngine] = useState<'loading' | 'ready' | 'error'>('loading');
  const [busy, setBusy] = useState<Mode | null>(null);
  const [run, setRun] = useState<{ id: number; mode: Mode; ev: Evaluation; stdout: string; timedOut: boolean } | null>(null);
  const [custom, setCustom] = useState<string | null>(null);
  const [customOut, setCustomOut] = useState<{ ok: boolean; text: string; stdout: string } | null>(null);
  const [earned, setEarned] = useState<{ before: number; totals: SkillTotals } | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [history, setHistory] = useState<HistoryItem[] | null>(null);
  const [historyFailed, setHistoryFailed] = useState(false);
  const [write, setWrite] = useState<{ text: string; code: string } | null>(null);
  const [writeFailed, setWriteFailed] = useState(false);
  const runner = useRef<PyRunner | null>(null);
  const results = useRef<HTMLDivElement>(null);
  const draftKey = `cq_challenge:${slug}`;
  const language = ch?.language;

  useEffect(() => {
    if (!slug) return setLoadError(true);
    if (!ready) return;
    let alive = true;
    fetchChallenge(slug, lang)
      .then(d => {
        if (!alive) return;
        setCh(d.challenge);
        setStatus(d.progress?.status ?? 'new');
        setOpen(d.progress?.editorial_open ?? false);
        setAfter(d.editorial_after);
        let draft: string | null = null;
        try { draft = localStorage.getItem(draftKey); } catch { /* storage unavailable */ }
        setCode(prev => prev || (draft ?? d.challenge.starter));
      })
      .catch(() => alive && setLoadError(true));
    return () => {
      alive = false;
    };
  }, [slug, lang, ready, user?.id, draftKey]);

  // Start the engine as soon as the language is known.
  useEffect(() => {
    if (!language) return;
    const r = new PyRunner(language);
    runner.current = r;
    r.warm().then(() => setEngine('ready')).catch(() => setEngine('error'));
    return () => r.stop();
  }, [language]);

  useEffect(() => {
    if (!ch) return;
    try { localStorage.setItem(draftKey, code); } catch { /* storage unavailable */ }
  }, [code, ch, draftKey]);

  useEffect(() => {
    if (tab !== 'submissions' || !user) return;
    let alive = true;
    setHistoryFailed(false);
    fetchSubmissions(slug)
      .then(d => alive && setHistory(d.submissions.map(s => ({
        id: s.id,
        ok: s.solved,
        text: s.solved ? tr('svAllPassed') : fill(tr('svSomePassed'), { n: s.passed, m: s.total }),
        at: s.created_at,
        action: <Button size="sm" variant="ghost" onClick={() => setCode(s.code)}>{tr('svRestore')}</Button>,
      }))))
      .catch(() => alive && setHistoryFailed(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, slug, user?.id, run, lang]);

  useEffect(() => {
    if (tab !== 'editorial' || !open) return;
    let alive = true;
    setWriteFailed(false);
    fetchEditorial(slug, lang).then(d => alive && setWrite(d.editorial)).catch(() => alive && setWriteFailed(true));
    return () => {
      alive = false;
    };
  }, [tab, open, slug, lang]);

  /** Results sit under the editor: in their own scroll area on a wide screen,
   *  further down the page on a phone. */
  const showResults = () =>
    requestAnimationFrame(() => {
      if (window.innerWidth >= 1024) results.current?.scrollTo({ top: 0 });
      else results.current?.scrollIntoView({ block: 'start' });
    });

  const execute = useCallback(
    async (mode: 'run' | 'submit') => {
      if (!ch || !runner.current || busy) return;
      setBusy(mode);
      setCustomOut(null);
      setEarned(null);
      setSaveError(false);
      const only = mode === 'run' ? sampleIndexes(ch.tests) : undefined;
      const picked = ch.tests.filter((_, i) => !only || only.includes(i));
      // A SQL test names a data set; the engine needs that set's setup script.
      const cases = picked.map(t => (ch.database ? [ch.database.setups[String(t.args[0])]] : t.args));
      const reply = await runner.current.run(code, ch.entry, cases);
      const ev = evaluate(ch.tests, reply, only);
      setRun(r => ({ id: (r?.id ?? 0) + 1, mode, ev, stdout: reply.stdout ?? '', timedOut: reply.error === 'timeout' }));
      setEngine(reply.error === 'load-timeout' || reply.error === 'worker-error' ? 'error' : 'ready');

      if (mode === 'submit' && user && !ev.runnerError) {
        try {
          const r = await submitChallenge(ch.slug, { passed: ev.passed, total: ch.tests.length, code });
          if (r.solved && status !== 'solved') {
            const before = r.totals.points - ch.points < r.totals.prev_at ? r.totals.stars - 1 : r.totals.stars;
            setEarned({ before, totals: r.totals });
          }
          setStatus(r.solved ? 'solved' : 'attempted');
          setOpen(r.editorial_open);
        } catch (e) {
          if (!(e instanceof ApiError) || e.status !== 401) setSaveError(true);
        }
      }
      setBusy(null);
      showResults();
    },
    [ch, code, user, busy, status]
  );

  async function runCustom() {
    if (!ch || !runner.current || busy || custom === null) return;
    const parsed = parseArgs(custom);
    const need = ch.examples[0]?.args.length ?? 1;
    if ('badLine' in parsed) return setCustomOut({ ok: false, text: fill(tr('svCustomBad'), { n: parsed.badLine }), stdout: '' });
    if (parsed.args.length !== need) return setCustomOut({ ok: false, text: fill(tr('svCustomCount'), { n: need }), stdout: '' });
    setBusy('custom');
    const reply = await runner.current.run(code, ch.entry, [parsed.args]);
    const r = reply.results?.[0];
    setCustomOut({
      ok: Boolean(r?.ok),
      text: reply.compile_error ?? (r ? (r.ok ? show(r.value) : r.error) : tr(reply.error === 'timeout' ? 'chTimeout' : 'chRunnerError')),
      stdout: reply.stdout ?? '',
    });
    setBusy(null);
    showResults();
  }

  if (loadError) {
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
  if (!ch) return <Loading />;

  const sql = ch.language === 'sql';
  const solvedNow = run?.mode === 'submit' && run.ev.allPassed;
  const blocked = busy !== null || engine === 'error';

  return (
    <Workspace
      crumbs={[{ label: tr('navPractice'), href: '/problems' }, { label: ch.skill_title, href: codeHref(ch.language) }]}
      position={`${ch.number} / ${ch.total}`}
      prev={ch.prev && challengeHref(ch.prev)}
      next={ch.next && challengeHref(ch.next)}
      tab={tab}
      onTab={setTab}
      tabs={[
        {
          id: 'task',
          label: tr('svTask'),
          node: (
            <div className="max-w-[46rem]">
              <h1 className="text-2xl font-bold tracking-tight text-text-primary">{ch.title}</h1>
              <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-text-muted">
                <DifficultyTag level={ch.difficulty} label={tr(DIFF_KEY[ch.difficulty])} />
                <span className="num">{pointsCount(ch.points, lang)}</span>
                <span>{ch.group_title}</span>
                {ch.success_rate !== null && <span className="num">{fill(tr('prRate'), { n: ch.success_rate })}</span>}
                {status === 'solved' && <Badge tone="success"><CheckIcon size={12} /> {tr('statusSolved')}</Badge>}
              </p>
              <div className="lesson mt-5 text-base leading-relaxed lg:text-[1.0625rem]"><Markdown>{ch.statement}</Markdown></div>

              <h2 className="mt-7 text-base font-bold text-text-primary">{tr('chConstraints')}</h2>
              <div className="lesson mt-2 text-base"><Markdown>{ch.constraints}</Markdown></div>

              {sql ? (
                <>
                  <h2 className="mt-7 text-base font-bold text-text-primary">{tr('svTables')}</h2>
                  <div className="mt-3 flex flex-col gap-4">
                    {ch.database?.tables.map(t => <RowsTable key={t.name} caption={<span className="font-mono">{t.name}</span>} columns={t.columns} rows={t.rows} empty={tr('svEmptyRows')} />)}
                  </div>
                  <h2 className="mt-7 text-base font-bold text-text-primary">{tr('chExpected')}</h2>
                  <div className="mt-3"><RowsTable rows={ch.examples[0].expected as unknown[][]} empty={tr('svEmptyRows')} /></div>
                </>
              ) : (
                <>
                  <h2 className="mt-7 text-base font-bold text-text-primary">{tr('chExamples')}</h2>
                  <ul className="mt-3 flex flex-col gap-3">
                    {ch.examples.map((x, i) => (
                      <li key={i} className="rounded-lg bg-surface-900 p-4 font-mono text-sm leading-relaxed">
                        <p className="break-words text-text-primary">{formatCall(ch.entry, x.args)}</p>
                        <p className="mt-1.5 break-words text-text-secondary">→ <span className="text-success">{show(x.expected)}</span></p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ),
        },
        { id: 'lesson', label: tr('svLesson'), node: <LessonPane slug={ch.module} /> },
        { id: 'submissions', label: tr('svSubmissions'), node: <History items={history} failed={historyFailed} signedOut={!user} /> },
        {
          id: 'editorial',
          label: tr('svEditorial'),
          locked: !open,
          node: !open ? <p className="max-w-[60ch] text-base text-text-secondary">{fill(tr('svEditorialLockedCode'), { n: after })}</p>
            : writeFailed ? <ErrorNote>{tr('networkError')}</ErrorNote>
            : !write ? <Skeleton className="h-60 w-full" /> : (
              <div className="max-w-[46rem]">
                <div className="lesson text-base leading-relaxed lg:text-[1.0625rem]"><Markdown>{write.text}</Markdown></div>
                <h2 className="mt-7 text-base font-bold text-text-primary">{tr('svSolutionCode')}</h2>
                <pre tabIndex={0} className="mt-3 overflow-x-auto rounded-lg bg-surface-900 p-4 font-mono text-sm leading-relaxed text-text-primary">{write.code}</pre>
              </div>
            ),
        },
      ]}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border px-4 sm:px-6">
          <p className="text-sm font-semibold text-text-secondary">
            {sql ? 'SQL' : 'Python 3'}
            <span role="status" className="ml-3 font-normal text-text-muted">{engine === 'loading' ? tr('chEngineLoading') : engine === 'error' ? tr('chEngineError') : ''}</span>
          </p>
          <button type="button" onClick={() => setCode(ch.starter)} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-medium text-text-muted transition-colors hover:text-text-primary"><RefreshIcon size={15} /> {tr('chReset')}</button>
        </div>
        <div className="min-h-[18rem] flex-1 lg:min-h-0"><CodeEditor value={code} onChange={setCode} onRun={() => void execute('run')} label={tr('chEditor')} language={ch.language} schema={ch.database && Object.fromEntries(ch.database.tables.map(t => [t.name, t.columns]))} flush /></div>

        <div ref={results} className={`flex shrink-0 scroll-mt-20 flex-col gap-5 border-t border-border px-4 sm:px-6 lg:max-h-[60%] lg:overflow-y-auto ${run || custom !== null || saveError ? 'py-5' : ''}`}>
          {custom !== null && (
            <div>
              <label htmlFor="custom" className="form-label">{tr('chInput')}</label>
              <textarea id="custom" value={custom} onChange={e => setCustom(e.target.value)} rows={Math.min(6, Math.max(2, custom.split('\n').length))} spellCheck={false} aria-describedby="custom-hint" className="input-base resize-y font-mono" />
              <p id="custom-hint" className="form-hint">{tr('svCustomHint')}</p>
              {customOut && (
                <div className="mt-3 rounded-lg bg-surface-900 p-4" role="status">
                  <p className="mb-1 text-sm text-text-muted">{tr('chOutput')}</p>
                  <pre className={`whitespace-pre-wrap break-words font-mono text-sm ${customOut.ok ? 'text-text-primary' : 'text-danger'}`}>{customOut.text}</pre>
                  {customOut.stdout && <pre className="mt-3 whitespace-pre-wrap border-t border-border pt-3 font-mono text-sm text-text-secondary">{customOut.stdout}</pre>}
                </div>
              )}
            </div>
          )}
          {solvedNow && earned && <SolvedNote points={ch.points} before={earned.before} totals={earned.totals} skill={ch.skill_title} />}
          {run && <div aria-live="polite"><TestResults key={run.id} ev={run.ev} stdout={run.stdout} timedOut={run.timedOut} language={ch.language} /></div>}
          {run?.mode === 'submit' && !user && <p className="text-sm text-text-muted">{tr('chSignInToSave')}</p>}
          {saveError && <ErrorNote>{tr('chSaveFailed')}</ErrorNote>}
        </div>
      </div>

      <ActionBar>
        {!sql && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-text-secondary">
            <input type="checkbox" checked={custom !== null} onChange={e => { setCustom(e.target.checked ? (ch.examples[0]?.args ?? []).map(show).join('\n') : null); setCustomOut(null); }} className="h-4 w-4 accent-[rgb(var(--cyan-400))]" />
            {tr('svCustom')}
          </label>
        )}
        <div className="ml-auto flex items-center gap-2 max-sm:w-full">
          <Button variant="secondary" className="max-sm:flex-1" title={tr('chShortcut')} onClick={() => void (custom !== null ? runCustom() : execute('run'))} disabled={blocked}>
            <PlayIcon size={16} /> {busy === 'run' || busy === 'custom' ? tr('chRunning') : tr(sql ? 'svExecute' : 'chRun')}
          </Button>
          {solvedNow && ch.next
            ? <ButtonLink href={challengeHref(ch.next)} className="max-sm:flex-1">{tr('svNext')} <ArrowRightIcon size={17} /></ButtonLink>
            : <Button className="max-sm:flex-1" onClick={() => void execute('submit')} disabled={blocked}>{busy === 'submit' ? tr('chRunning') : tr('chSubmit')}</Button>}
        </div>
      </ActionBar>
    </Workspace>
  );
}
