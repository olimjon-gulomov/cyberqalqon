'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { stagger } from 'animejs';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fetchInterviews, InterviewHistoryRow, InterviewRole } from '@/lib/api';
import { DIMS, VERDICT, scoreText, scoreTone, when } from '@/lib/interview';
import { play } from '@/lib/anime';
import RoundTimeline from '@/components/RoundTimeline';
import { Badge, ButtonLink, ErrorNote, SectionHeading, Skeleton } from '@/components/ui';
import { Siren } from '@phosphor-icons/react/dist/ssr';
import { BookIcon, ChartIcon, ChatIcon, ChevronRightIcon, CodeIcon, TimerIcon } from '@/components/icons';
import { Persona } from '@/components/interview/Interviewer';
import RoleArt from '@/components/interview/RoleArt';
import { ScoreDial } from '@/components/interview/ReportCharts';
import { pick } from '@/components/interview/lines';

type Row = InterviewRole & { mine: { best: number; attempts: number } | null };

export default function InterviewsPage() {
  const { lang, user } = useApp();
  const tr = makeT(lang);
  const t = pick(lang);
  const [data, setData] = useState<{ roles: Row[]; history: InterviewHistoryRow[] } | null>(null);
  const [error, setError] = useState(false);
  const hero = useRef<HTMLElement>(null);
  const cards = useRef<HTMLElement>(null);

  useEffect(() => {
    let alive = true;
    setError(false);
    fetchInterviews(lang)
      .then(d => alive && setData(d))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [lang, user?.id]);

  useLayoutEffect(() => {
    play(hero.current?.querySelectorAll('[data-anim="rise"]') ?? null, { opacity: [0, 1], translate: ['0px 14px', '0px 0px'], duration: 650, delay: stagger(110, { start: 100 }), ease: 'outExpo' }, 2000);
  }, []);

  useLayoutEffect(() => {
    if (!data) return;
    play(cards.current?.querySelectorAll('[data-anim="card"]') ?? null, { opacity: [0, 1], translate: ['0px 24px', '0px 0px'], duration: 700, delay: stagger(110), ease: 'outExpo' }, 2200);
  }, [data]);

  const steps = [
    { icon: BookIcon, title: t('Tayyorlaning', 'Подготовьтесь', 'Get ready'), body: t('Rolni tanlang va qisqa materiallarni oʻqing.', 'Выберите роль и прочитайте короткие материалы.', 'Choose a role and read the short materials.') },
    { icon: ChatIcon, title: t('Moslashuvchan nazariya', 'Адаптивная теория', 'Adaptive theory'), body: t('Savollar javobingizga qarab qiyinlashadi, baʼzan «nega?» deb soʻraladi.', 'Вопросы усложняются по вашим ответам, иногда звучит «почему?».', 'Questions get harder or easier with your answers. Sometimes you will hear “why?”.') },
    { icon: (p: { size: number }) => <Siren size={p.size} weight="duotone" />, title: t('Jonli hodisa', 'Живой инцидент', 'Live incident'), body: t('Dalillar kelib turadi, har qarorning oqibati bor.', 'Улики поступают по ходу, у каждого решения есть последствия.', 'Evidence arrives as you go, and every decision has consequences.') },
    { icon: CodeIcon, title: t('Python vazifa', 'Задача на Python', 'Python task'), body: t('Kod brauzeringizda, yashirin testlar bilan.', 'Код в вашем браузере, со скрытыми тестами.', 'Code in your browser, with hidden tests.') },
    { icon: ChartIcon, title: t('Baholash varaqasi', 'Оценочный лист', 'Scorecard'), body: t('Koʻnikmalar radari, daraja yoʻli va ishonch tahlili.', 'Радар навыков, путь сложности и анализ уверенности.', 'Skills radar, difficulty path and confidence analysis.') },
  ];

  return (
    <div className="page-enter">
      {/* Hero: Dilnoza introduces the room. */}
      <header ref={hero} className="relative mb-10 overflow-hidden rounded-xl border border-border bg-surface-900 px-5 py-7 sm:px-8 sm:py-9">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgb(var(--border))_1px,transparent_1px),linear-gradient(90deg,rgb(var(--border))_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
        <div className="relative grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0 max-w-[42rem]">
            <p data-anim="rise" className="text-sm font-semibold uppercase tracking-[0.14em] text-cyan-300">{t('Texnik suhbat mashqi', 'Тренировка техсобеседования', 'Technical interview practice')}</p>
            <h1 data-anim="rise" className="mt-2 text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl">{tr('ivTitle')}</h1>
            <p data-anim="rise" className="mt-3 text-[0.9375rem] leading-relaxed text-text-secondary">
              {t(
                'Jonli intervyuer bilan uch bosqich: savollari sizga moslashadigan nazariya, dalillari kelib turadigan real hodisa va Python vazifa. Oxirida - koʻnikmalar radari va har bir javob izohi.',
                'Три этапа с живым интервьюером: теория, которая подстраивается под вас, реальный инцидент с поступающими уликами и задача на Python. В конце - радар навыков и разбор каждого ответа.'
              , 'Three stages with a live interviewer: theory that adapts to you, a real incident with evidence arriving as you go, and a Python task. At the end you get a skills radar and a review of every answer.')}
            </p>
          </div>
          <div data-anim="rise" className="flex items-end gap-3 md:flex-col md:items-center">
            <Persona mood="idle" className="h-28 w-28 sm:h-36 sm:w-36" />
            <p className="max-w-[15rem] rounded-2xl rounded-tl-md border border-border-light bg-surface-800 px-3.5 py-2.5 text-sm text-text-primary md:rounded-tl-2xl md:rounded-t-md">
              <span className="block text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-cyan-300">{t('Dilnoza · SOC rahbari', 'Дилноза · руководитель SOC', 'Dilnoza · SOC lead')}</span>
              {t('Qaysi rolga tayyorlanamiz?', 'На какую роль готовимся?', 'Which role are we preparing for?')}
            </p>
          </div>
        </div>

        {/* How it works: a connected sequence, so the order carries meaning. */}
        <section aria-labelledby="iv-how" className="relative mt-8">
          <h2 id="iv-how" className="sr-only">{tr('ivHowTitle')}</h2>
          <ol className="relative grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-4">
            <span aria-hidden="true" className="absolute bottom-5 left-5 top-5 w-px bg-border sm:left-5 sm:right-5 sm:top-5 sm:bottom-auto sm:h-px sm:w-auto" />
            {steps.map((s, i) => (
              <li key={i} data-anim="rise" className="relative flex items-start gap-3 sm:flex-col sm:gap-2.5">
                <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-cyan-400/40 bg-surface-900 text-cyan-300">
                  <s.icon size={18} />
                </span>
                <span className="min-w-0 pt-1 sm:pt-0">
                  <span className="block text-sm font-bold text-text-primary">{s.title}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-text-secondary">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </header>

      {error && <ErrorNote className="mb-6">{tr('loadError')}</ErrorNote>}

      <section ref={cards} aria-label={tr('ivTitle')} className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {!data && !error
          ? [0, 1, 2].map(i => <Skeleton key={i} className="h-[30rem] w-full" />)
          : data?.roles.map(r => (
              <article
                key={r.slug}
                data-anim="card"
                className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface-900 shadow-card edge-light transition-[border-color,box-shadow] duration-200 hover:border-cyan-500/40 hover:shadow-card-hover"
              >
                <div className="relative h-36 border-b border-border bg-surface-950/70 px-6 pt-3">
                  <RoleArt slug={r.slug} />
                  <span className="absolute left-4 top-3 flex gap-1.5">
                    <Badge tone="primary">{tr(r.level === 'junior' ? 'ivLevelJunior' : 'ivLevelMiddle')}</Badge>
                  </span>
                  <span className="absolute right-4 top-3 flex items-center gap-1 rounded-full bg-surface-900/90 px-2 py-0.5 text-xs text-text-muted">
                    <TimerIcon size={12} /> <span className="num font-semibold text-text-secondary">{r.minutes}</span> {tr('ivMin')}
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
                  <h2 className="text-lg font-bold tracking-tight text-text-primary">
                    <Link href={`/interviews/role?slug=${r.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {r.title}
                    </Link>
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{r.summary}</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={tr('ivSkillsAssessed')}>
                    {r.skills.map(s => (
                      <li key={s.key} className="rounded-full border border-border bg-surface-800 px-2 py-0.5 text-xs text-text-secondary">
                        {s.label}
                      </li>
                    ))}
                  </ul>
                  <RoundTimeline rounds={r.rounds} tr={tr} className="mt-4" />

                  {/* Phones: status on its own line, then the two actions sharing a full-width row. */}
                  <div className="relative z-10 mt-auto flex flex-wrap items-center gap-3 border-t border-border pt-4">
                    {r.mine ? (
                      <>
                        <ScoreDial value={r.mine.best} size="sm" label={`${tr('ivBest')}: ${r.mine.best}/100`} />
                        <div className="min-w-0 flex-1 text-xs text-text-muted">
                          <p>{tr('ivBest')}</p>
                          <p>
                            {tr('ivAttempts')}: <span className="num font-semibold text-text-secondary">{r.mine.attempts}</span>
                          </p>
                        </div>
                      </>
                    ) : (
                      <p className="flex-1 text-sm text-text-muted max-sm:basis-full">{tr('ivNotTaken')}</p>
                    )}
                    <ButtonLink href={`/interviews/role?slug=${r.slug}`} variant="secondary" size="sm" className="max-sm:flex-1">
                      {tr('ivPrepare')}
                    </ButtonLink>
                    <ButtonLink href={`/interviews/room?role=${r.slug}`} size="sm" className="max-sm:flex-1">
                      {tr('ivStartNow')}
                    </ButtonLink>
                  </div>
                </div>
              </article>
            ))}
      </section>

      {user && data && (
        <section className="mt-12" aria-labelledby="iv-history">
          <SectionHeading>
            <span id="iv-history">{tr('ivHistory')}</span>
          </SectionHeading>
          {data.history.length === 0 ? (
            <p className="flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-5 text-sm text-text-muted">
              <ChatIcon size={18} /> {tr('ivHistoryEmpty')}
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-2">
              {data.history.map((h, i) => (
                <li key={h.id} className="stagger-item" style={{ ['--i' as string]: Math.min(i, 10) }}>
                  <Link
                    href={`/interviews/report?id=${h.id}`}
                    className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-xl border border-border bg-surface-900 px-4 py-3 transition-colors hover:border-surface-500 hover:bg-surface-800 md:grid-cols-[auto_minmax(0,1fr)_9rem_14rem_auto]"
                  >
                    <ScoreDial value={h.score} size="sm" label={`${h.score}/100`} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-text-primary">{h.title}</span>
                      <span className="text-xs text-text-muted">{when(h.finished_at, lang)}</span>
                      <span className={`block text-xs font-semibold md:hidden ${VERDICT[h.verdict].tone}`}>{tr(VERDICT[h.verdict].label)}</span>
                    </span>
                    <span className={`hidden text-xs font-semibold md:block ${VERDICT[h.verdict].tone}`}>{tr(VERDICT[h.verdict].label)}</span>
                    <span className="hidden grid-cols-4 gap-2 md:grid" aria-hidden="true">
                      {DIMS.map(d => {
                        const n = h.dims?.[d.key] ?? 0;
                        return (
                          <span key={d.key} className="flex flex-col gap-1" title={tr(d.label)}>
                            <span className="flex items-baseline justify-between text-[0.625rem] text-text-muted">
                              {tr(d.label).slice(0, 1)} <span className={`num font-semibold ${scoreText(n)}`}>{n}</span>
                            </span>
                            <span className="h-1 overflow-hidden rounded-full bg-surface-700">
                              <span className={`block h-full rounded-full ${scoreTone(n)}`} style={{ width: `${n}%` }} />
                            </span>
                          </span>
                        );
                      })}
                    </span>
                    <ChevronRightIcon size={16} className="text-text-muted transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
