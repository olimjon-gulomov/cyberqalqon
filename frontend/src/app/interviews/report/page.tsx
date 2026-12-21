'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { stagger } from 'animejs';
import Markdown from '@/components/Markdown';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fetchAdaptiveSession, InterviewReport, InterviewReviewEntry, InterviewReviewItem } from '@/lib/api';
import { DIMS, LETTERS, ROUND_LABEL, VERDICT, clock, scoreText, scoreTone, when } from '@/lib/interview';
import { play } from '@/lib/anime';
import { BackLink, ButtonLink, ErrorNote, Skeleton } from '@/components/ui';
import { AlertIcon, BookIcon, CheckIcon, ChevronRightIcon, CloseIcon, TimerIcon } from '@/components/icons';
import { useQuery } from '@/lib/useQuery';
import { Persona } from '@/components/interview/Interviewer';
import { Calibration, Depth, DifficultyPath, ScoreDial, SkillsRadar } from '@/components/interview/ReportCharts';
import { CONFIDENCE, LEVEL_NAME, pick } from '@/components/interview/lines';

type Reviewable = InterviewReviewItem | InterviewReviewEntry;
const isEntry = (x: Reviewable): x is InterviewReviewEntry => 'kind' in x;

/** One answered item: your answer, the right one, and why. */
function ReviewItem({ item, n, tr, lang, probes = [] }: { item: Reviewable; n: number | null; tr: (k: string) => string; lang: string; probes?: InterviewReviewEntry[] }) {
  const t = pick(lang);
  const answered = item.chosen !== null;
  const probe = isEntry(item) && item.kind === 'probe';
  return (
    <div className="flex gap-3">
      <span
        className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${item.correct ? 'bg-success/15 text-success' : answered ? 'bg-danger/15 text-danger' : 'bg-surface-700 text-text-muted'}`}
        aria-label={item.correct ? tr('ivCorrectCount') : answered ? t('xato', 'ошибка', 'wrong') : tr('ivNoAnswer')}
      >
        {item.correct ? <CheckIcon size={14} /> : answered ? <CloseIcon size={14} /> : <span className="text-xs font-bold">-</span>}
      </span>
      <div className="min-w-0 flex-1">
        {isEntry(item) && (
          <p className="mb-1 flex flex-wrap items-center gap-1.5 text-[0.6875rem] font-semibold">
            {probe && <span className="rounded-full bg-warning/15 px-2 py-0.5 text-warning">{t('«Nega?» savoli', 'Вопрос «почему?»', '“Why?” question')}</span>}
            {item.level && <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-cyan-300">{t('Daraja', 'Уровень', 'Level')} {item.level} · {t(...LEVEL_NAME[item.level])}</span>}
            {answered && (
              <span className={`rounded-full px-2 py-0.5 ${item.confidence === 3 && !item.correct ? 'bg-danger/10 text-danger' : 'bg-surface-800 text-text-muted'}`}>
                {t(...CONFIDENCE[item.confidence])}
              </span>
            )}
            <span className="rounded-full border border-border px-2 py-0.5 text-text-muted">{item.skill_label}</span>
          </p>
        )}
        <div className="flex gap-1.5 text-[0.9375rem] font-semibold leading-snug text-text-primary [&_code]:font-mono [&_p]:m-0">
          {n !== null && <span className="num text-text-muted">{n}.</span>}
          <div className="min-w-0">
            <Markdown>{item.q}</Markdown>
          </div>
        </div>
        <dl className="mt-2 grid gap-1 text-sm">
          <div className="flex gap-2">
            <dt className="shrink-0 text-text-muted">{tr('ivYourAnswer')}:</dt>
            <dd className={item.correct ? 'text-success' : 'text-danger'}>{answered ? `${LETTERS[item.chosen!]}. ${item.options[item.chosen!]}` : tr('ivNoAnswer')}</dd>
          </div>
          {!item.correct && (
            <div className="flex gap-2">
              <dt className="shrink-0 text-text-muted">{tr('ivCorrectAnswer')}:</dt>
              <dd className="text-text-primary">
                {LETTERS[item.answer]}. {item.options[item.answer]}
              </dd>
            </div>
          )}
        </dl>
        <p className="mt-2 rounded-lg bg-surface-800/70 px-3 py-2 text-sm leading-relaxed text-text-secondary">{item.why}</p>
        {probes.length > 0 && (
          <div className="mt-3 flex flex-col gap-3 border-l-2 border-warning/50 pl-3 sm:pl-4">
            {probes.map(p => (
              <ReviewItem key={p.item} item={p} n={null} tr={tr} lang={lang} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function InterviewReportPage() {
  const { lang } = useApp();
  const tr = makeT(lang);
  const t = pick(lang);
  const query = useQuery();
  const id = query?.get('id') ?? '';
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [error, setError] = useState(false);
  const [showCase, setShowCase] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    if (!query) return;
    if (!id) return setError(true);
    fetchAdaptiveSession(id, lang)
      .then(d => {
        if (!alive) return;
        if (d.report) setReport(d.report);
        else setError(true);
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [query, id, lang]);

  useLayoutEffect(() => {
    if (!report || !top.current) return;
    play(top.current.querySelectorAll('[data-anim="rise"]'), { opacity: [0, 1], translate: ['0px 18px', '0px 0px'], duration: 700, delay: stagger(90, { start: 100 }), ease: 'outExpo' }, 2200);
    play(top.current.querySelectorAll('[data-anim="meter"]'), { scaleX: [0, 1], duration: 900, delay: stagger(90, { start: 400 }), ease: 'outExpo' }, 2200);
  }, [report]);

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <ErrorNote>{tr('ivSessionLost')}</ErrorNote>
        <Link href="/interviews" className="text-sm font-semibold text-cyan-300 hover:underline">{tr('ivAllInterviews')}</Link>
      </div>
    );
  }
  if (!report) return <Skeleton className="h-[36rem] w-full" />;

  const v = VERDICT[report.verdict];
  const [concepts, scenario, coding] = report.rounds;
  const ad = report.adaptive;
  const focus = report.skills.filter(s => s.status === 'focus');
  const date = when(report.finished_at, lang);
  const path = ad?.path ?? [];
  const conceptEntries = path.filter(p => p.kind === 'concept');
  const stepEntries = path.filter(p => p.kind === 'step');
  const probesOf = (item: string) => path.filter(p => p.kind === 'probe' && p.parent === item);
  const conceptList: Reviewable[] = ad ? conceptEntries : concepts.items;
  const stepList: Reviewable[] = ad ? stepEntries : scenario.items;
  const lessons = focus.flatMap(s => s.modules).filter((m, i, all) => all.findIndex(x => x.slug === m.slug) === i).slice(0, 5);
  const mood = report.verdict === 'ready' ? 'celebrate' : report.verdict === 'close' ? 'happy' : 'talking';

  return (
    <div className="page-enter" ref={top}>
      <BackLink href="/interviews">{tr('ivAllInterviews')}</BackLink>

      {/* Verdict: the dial and the sentence together, the dimensions under them. */}
      <header className="relative mt-4 overflow-hidden rounded-xl border border-border bg-surface-900 p-5 shadow-card edge-light sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(rgb(var(--border))_1px,transparent_1px),linear-gradient(90deg,rgb(var(--border))_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_65%)]" />
        <div className="relative grid grid-cols-1 items-center gap-6 sm:grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_minmax(0,1fr)_auto]">
          <div data-anim="rise" className="mx-auto sm:mx-0">
            <ScoreDial value={report.overall} label={`${tr('ivOverall')}: ${report.overall}/100`} />
          </div>
          <div className="min-w-0">
            <p data-anim="rise" className="text-sm text-text-muted">
              {tr('ivReportTitle')} · <span className="text-text-secondary">{report.role.title}</span>
            </p>
            <h1 data-anim="rise" className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${v.tone}`}>{tr(v.label)}</h1>
            <p data-anim="rise" className="mt-2 max-w-[52ch] text-[0.9375rem] leading-relaxed text-text-secondary">{tr(v.long)}</p>
            <p data-anim="rise" className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
              <span>{date}</span>
              <span className="flex items-center gap-1">
                <TimerIcon size={13} /> {tr('ivDuration')}: <span className="num font-semibold text-text-secondary">{clock(report.duration_s)}</span>
              </span>
              {ad && (
                <span className="flex items-center gap-1">
                  {t('Eng yuqori daraja', 'Высший уровень', 'Top level')}: <span className="font-semibold text-cyan-300">{ad.peak_level} · {t(...LEVEL_NAME[ad.peak_level])}</span>
                </span>
              )}
              {report.late && (
                <span className="flex items-center gap-1 text-warning">
                  <AlertIcon size={13} /> {tr('ivLate')}
                </span>
              )}
            </p>
          </div>
          <div data-anim="rise" className="hidden lg:block">
            <Persona mood={mood} className="h-32 w-32" />
          </div>
        </div>

        {/* Four dimensions as one measured row. */}
        <dl className="relative mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6 sm:grid-cols-4">
          {DIMS.map(d => {
            const n = report.dims[d.key] ?? 0;
            return (
              <div key={d.key}>
                <dt className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-text-primary">{tr(d.label)}</span>
                  <span className={`num text-sm font-bold ${scoreText(n)}`}>{n}</span>
                </dt>
                <dd>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-700">
                    <div data-anim="meter" className={`h-full origin-left rounded-full ${scoreTone(n)}`} style={{ width: `${n}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs leading-snug text-text-muted">{tr(d.hint)}</p>
                </dd>
              </div>
            );
          })}
        </dl>
      </header>

      {/* Adaptive insights: how the interview moved, how sure you were, how deep. */}
      {ad && (
        <section aria-label={t('Moslashuv tahlili', 'Анализ адаптации', 'Adaptation analysis')} className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,0.8fr)]">
          <div data-anim="rise" className="rounded-xl border border-border bg-surface-900 p-5 shadow-card">
            <h2 className="text-sm font-bold text-text-primary">{t('Daraja yoʻli', 'Путь сложности', 'Difficulty path')}</h2>
            <p className="mt-0.5 text-xs text-text-muted">{t('Nazariya bosqichida savollar qanday oʻzgargani.', 'Как менялись вопросы в теоретическом этапе.', 'How the questions changed during the theory stage.')}</p>
            <div className="mt-3">
              <DifficultyPath path={path} lang={lang} />
            </div>
          </div>
          <div data-anim="rise" className="rounded-xl border border-border bg-surface-900 p-5 shadow-card">
            <h2 className="text-sm font-bold text-text-primary">{t('Ishonch va natija', 'Уверенность и результат', 'Confidence and result')}</h2>
            <div className="mt-3">
              <Calibration path={path} calibration={ad.calibration} lang={lang} />
            </div>
          </div>
          <div data-anim="rise" className="rounded-xl border border-border bg-surface-900 p-5 shadow-card">
            <h2 className="text-sm font-bold text-text-primary">{t('Tushunish chuqurligi', 'Глубина понимания', 'Depth of understanding')}</h2>
            <p className="mt-0.5 mb-3 text-xs text-text-muted">{t('«Nega?» savollari taxminni tushunishdan ajratadi.', 'Вопросы «почему?» отделяют понимание от догадки.', '“Why?” questions tell understanding apart from guessing.')}</p>
            <Depth depth={ad.depth} lang={lang} />
          </div>
        </section>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <h2 className="mb-3 text-lg font-bold tracking-tight text-text-primary">{tr('ivReviewTitle')}</h2>
          {/* Concepts, each with its "why?" follow-up nested under it. */}
          <section aria-labelledby="iv-r1" className="rounded-xl border border-border bg-surface-900 px-5 py-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 id="iv-r1" className="text-base font-bold text-text-primary">{tr(ROUND_LABEL.concepts)}</h3>
              <p className="text-xs text-text-muted">
                <span className="num font-semibold text-text-secondary">
                  {conceptList.filter(i => i.correct).length}/{conceptList.length}
                </span>{' '}
                {tr('ivCorrectCount')} ·{' '}
                <span className={concepts.seconds <= concepts.limit_s + 15 ? '' : 'text-warning'}>
                  {clock(concepts.seconds)} / {clock(concepts.limit_s)}
                </span>
              </p>
            </div>
            <ol className="mt-1">
              {conceptList.map((it, i) => (
                <li key={i} className="border-t border-border py-4 first:border-t-0">
                  <ReviewItem item={it} n={i + 1} tr={tr} lang={lang} probes={isEntry(it) ? probesOf(it.item) : []} />
                </li>
              ))}
            </ol>
          </section>

          {/* Scenario */}
          <section aria-labelledby="iv-r2" className="mt-5 rounded-xl border border-border bg-surface-900 px-5 py-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 id="iv-r2" className="text-base font-bold text-text-primary">
                {tr(ROUND_LABEL.scenario)}: <span className="font-semibold text-text-secondary">{scenario.title}</span>
              </h3>
              <p className="shrink-0 text-xs text-text-muted">
                <span className="num font-semibold text-text-secondary">
                  {stepList.filter(i => i.correct).length}/{stepList.length}
                </span>{' '}
                {tr('ivCorrectCount')}
              </p>
            </div>
            {/* The decisions as a strip of lights, in order. */}
            <ol className="mt-3 flex gap-1.5" aria-hidden="true">
              {stepList.map((s, i) => (
                <li key={i} className={`h-2 flex-1 rounded-full ${s.correct ? 'bg-success' : s.chosen === null ? 'bg-surface-600' : 'bg-danger'}`} />
              ))}
            </ol>
            <button type="button" onClick={() => setShowCase(s => !s)} aria-expanded={showCase} className="mt-2 flex min-h-10 items-center gap-1 text-xs font-semibold text-cyan-300 hover:underline">
              <ChevronRightIcon size={13} className={`transition-transform ${showCase ? 'rotate-90' : ''}`} /> {tr('ivCaseFile')}
            </button>
            {showCase && (
              <div className="lesson rise-in mt-1 rounded-lg border border-border bg-surface-950/60 px-4 py-3 text-sm [&_pre]:whitespace-pre-wrap [&_pre]:break-all">
                <Markdown>{scenario.context}</Markdown>
              </div>
            )}
            <ol className="mt-1">
              {stepList.map((it, i) => (
                <li key={i} className="border-t border-border py-4 first:border-t-0">
                  <ReviewItem item={it} n={i + 1} tr={tr} lang={lang} />
                </li>
              ))}
            </ol>
          </section>

          {/* Coding */}
          <section aria-labelledby="iv-r3" className="mt-5 rounded-xl border border-border bg-surface-900 px-5 py-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 id="iv-r3" className="text-base font-bold text-text-primary">
                {tr(ROUND_LABEL.coding)}: <span className="font-semibold text-text-secondary">{coding.title}</span>
              </h3>
              <p className={`num shrink-0 text-sm font-bold ${scoreText(coding.total ? (coding.passed / coding.total) * 100 : 0)}`}>
                {coding.passed}/{coding.total}
              </p>
            </div>
            {coding.attempted ? (
              <>
                <div className="mt-3 flex gap-1" aria-hidden="true">
                  {Array.from({ length: coding.total }, (_, i) => (
                    <span key={i} className={`h-2 flex-1 rounded-full ${i < coding.passed ? 'bg-success' : 'bg-surface-700'}`} />
                  ))}
                </div>
                <p className="mt-2 text-xs text-text-muted">
                  {coding.passed}/{coding.total} {tr('ivTestsPassed')} · {tr('ivSelfReported')}
                </p>
                <p className="mt-3 text-xs font-semibold text-text-muted">{tr('ivYourCode')}</p>
                <pre className="mt-1.5 max-h-72 overflow-auto rounded-lg border border-border bg-surface-950 p-3 font-mono text-xs leading-relaxed text-text-secondary">{coding.code}</pre>
              </>
            ) : (
              <p className="mt-2 text-sm text-text-muted">{tr('ivNotAttempted')}</p>
            )}
          </section>
        </div>

        {/* Skill map + next steps */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-20 lg:self-start">
          <section aria-labelledby="iv-skills" className="rounded-xl border border-border bg-surface-900 p-5 shadow-card edge-light">
            <h2 id="iv-skills" className="text-sm font-bold text-text-primary">{tr('ivSkillMap')}</h2>
            <div className="mt-2">
              <SkillsRadar skills={report.skills} lang={lang} />
            </div>
            <ul className="mt-3 flex flex-col gap-3.5">
              {report.skills.map(s => (
                <li key={s.key}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate text-text-secondary">{s.label}</span>
                    <span className={`shrink-0 text-xs font-semibold ${s.status === 'strong' ? 'text-success' : s.status === 'ok' ? 'text-warning' : 'text-danger'}`}>
                      {tr(s.status === 'strong' ? 'ivStrong' : s.status === 'ok' ? 'ivOk' : 'ivFocus')}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-700">
                      <div className={`h-full rounded-full ${scoreTone(s.score)}`} style={{ width: `${Math.max(4, s.score)}%` }} />
                    </div>
                    <span className="num w-10 text-right text-xs text-text-muted">
                      {s.ok}/{s.total}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {lessons.length > 0 && (
            <section aria-labelledby="iv-next" className="rounded-xl border border-border bg-surface-900 p-5">
              <h2 id="iv-next" className="text-sm font-bold text-text-primary">{tr('ivStudy')}</h2>
              <ul className="mt-2">
                {lessons.map(m => (
                  <li key={m.slug}>
                    <Link href={`/modules/${m.slug}`} className="flex min-h-10 items-center gap-2 border-b border-border/60 py-2 text-sm text-text-secondary transition-colors last:border-0 hover:text-cyan-300">
                      <BookIcon size={15} className="shrink-0 text-text-muted" />
                      <span className="truncate">{m.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="flex gap-2">
            <ButtonLink href={`/interviews/role?slug=${report.role.slug}`} variant="secondary" className="flex-1">
              {tr('ivPrepare')}
            </ButtonLink>
            <ButtonLink href={`/interviews/room?role=${report.role.slug}`} className="flex-1">
              {tr('ivRetake')}
            </ButtonLink>
          </div>
        </aside>
      </div>
    </div>
  );
}
