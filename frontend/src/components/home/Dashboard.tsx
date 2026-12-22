'use client';
import { useEffect, useRef, useState } from 'react';
import LeagueStrip from '@/components/home/LeagueStrip';
import PlanStrip from '@/components/home/PlanStrip';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { isMinor, isUnder13, type AgeGroup } from '@/lib/ageGroups';
import { levelFromXp } from '@/lib/gamification';
import { fill, scoreText } from '@/lib/interview';
import { questionCount } from '@/lib/plural';
import { topicHref } from '@/lib/practice';
import type { LabId } from '@/lib/blocks';
import { solvedLabs } from '@/lib/labs/progress';
import { fetchKits, fetchPaths, fetchStats, type ContinueTarget, type Domain, type Kit, type StatsPayload } from '@/lib/api';
import AgePicker from '@/components/AgePicker';
import AuthBackdrop from '@/components/auth/AuthBackdrop';
import ScrambleText from '@/components/auth/ScrambleText';
import Arrival, { ARRIVAL_MS, useArrival } from '@/components/home/Arrival';
import RoundTimeline from '@/components/RoundTimeline';
import LabTile from '@/components/labs/LabTile';
import { LAB_ORDER } from '@/components/labs/meta';
import { RingProgress } from '@/components/game';
import { ButtonLink, ErrorNote, Progress, Skeleton } from '@/components/ui';
import { ArrowRightIcon, ChevronRightIcon, ContentIcon, DomainIcon, FlameIcon } from '@/components/icons';

function Section({ id, title, sub, href, children }: { id: string; title: string; sub: string; href?: string; children: React.ReactNode }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  return (
    <section aria-labelledby={id}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <h2 id={id} className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">{title}</h2>
          <p className="mt-1 text-base text-text-secondary">{sub}</p>
        </div>
        {href && <Link href={href} className="inline-flex min-h-11 items-center text-sm font-semibold text-cyan-300 hover:underline">{tr('seeAll')}</Link>}
      </div>
      {children}
    </section>
  );
}

/** "Lessons 12, labs 3, ..." for a prep kit: counts only, no plural forms to get wrong. */
export function kitContents(k: Kit, tr: (key: string) => string): [string, number][] {
  return [
    [tr('kitLessons'), k.lessons.length],
    [tr('kitLabs'), k.labs.length],
    [tr('kitCode'), k.challenges.length],
    [tr('kitTests'), k.assessments.length],
    [tr('kitInterview'), 1],
  ];
}

export default function Dashboard() {
  const { lang, user, ageGroup, setAgeGroup } = useApp();
  const tr = makeT(lang);
  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [next, setNext] = useState<ContinueTarget | null>(null);
  const [domains, setDomains] = useState<Domain[] | null>(null);
  const [kits, setKits] = useState<Kit[] | null>(null);
  const [labs, setLabs] = useState<LabId[]>([]);
  const [failed, setFailed] = useState(false);
  // After a fresh sign-in the vault from the sign-in page opens into this page.
  const arriving = useArrival();
  const [burst, setBurst] = useState(0);
  // The age panel: shows the pick, then folds away instead of vanishing.
  const [agePhase, setAgePhase] = useState<'chosen' | 'folded' | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);
  const pickAge = (g: AgeGroup) => {
    setAgeGroup(g);
    setAgePhase('chosen');
    timers.current.push(
      window.setTimeout(() => setAgePhase('folded'), 700),
      window.setTimeout(() => setAgePhase(null), 1400),
    );
  };
  const adult = !isMinor(ageGroup);
  const career = !isUnder13(ageGroup);

  useEffect(() => setLabs(solvedLabs()), []);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    fetchPaths(lang, ageGroup)
      .then(p => {
        if (!alive) return;
        const mine = p.paths.filter(x => x.age_group === (ageGroup ?? '18+'));
        setNext(p.continue ?? null);
        setDomains(mine.flatMap(x => x.domains));
      })
      .catch(() => alive && setFailed(true));
    // These two only add to the page, so a failure leaves their part out.
    fetchStats(lang).then(s => alive && setStats(s)).catch(() => {});
    if (career) fetchKits(lang).then(d => alive && setKits(d.kits)).catch(() => alive && setKits([]));
    return () => {
      alive = false;
    };
  }, [lang, ageGroup, career, user?.id]);

  if (!user) return null;
  const level = levelFromXp(user.total_xp);
  const goal = stats?.profile.daily_goal_xp ?? 20;
  const today = stats?.daily_xp ?? 0;
  const streak = stats?.profile.current_streak ?? user.current_streak ?? 0;
  const labRow = LAB_ORDER.filter(l => !labs.includes(l)).concat(labs).slice(0, 4);

  return (
    <>
    {arriving && <Arrival onDone={() => setBurst(1)} />}
    <div className="dash-stagger flex flex-col gap-14 lg:gap-16" style={arriving ? ({ '--base': `${ARRIVAL_MS - 820}ms` } as React.CSSProperties) : undefined}>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary [overflow-wrap:anywhere] sm:text-3xl">
          {arriving ? <ScrambleText text={`${tr('welcome')}, ${user.display_name}`} delay={ARRIVAL_MS - 700} duration={800} /> : `${tr('welcome')}, ${user.display_name}`}
        </h1>

        {(ageGroup === null || agePhase !== null) && (
          <div className={`fold mt-5 ${agePhase === 'folded' ? 'folded' : ''}`}>
            <div>
              <section aria-labelledby="age-h" className="relative overflow-hidden rounded-xl border border-border bg-surface-900 p-5 sm:p-6">
                {/* A faint wash of light in one corner: depth without noise. */}
                <span aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-500/[0.07] blur-3xl" />
                <div className="relative">
                  <h2 id="age-h" className="text-base font-bold text-text-primary sm:text-lg">{tr('agePickTitle')}</h2>
                  <p className="mb-5 mt-1 text-sm text-text-secondary">{tr('agePickSubtitle')}</p>
                  <AgePicker value={ageGroup} onChange={pickAge} />
                </div>
              </section>
            </div>
          </div>
        )}

        {failed ? (
          <ErrorNote className="mt-6">{tr('networkError')}</ErrorNote>
        ) : !domains ? (
          <Skeleton className="mt-6 h-52 w-full" />
        ) : (
          <div className="relative mt-6 grid overflow-hidden rounded-xl border border-border bg-surface-900 lg:grid-cols-[minmax(0,1fr)_20rem]">
            {/* The sign-in network, gone quiet: it keeps living behind the next step,
                and sends one shock wave through when the arrival reveal ends. */}
            <AuthBackdrop calm keys={0} alarm={0} success={burst} />
            {/* One clear next step, with the day's numbers beside it. */}
            <div className="relative flex flex-col items-start p-6 sm:p-8">
              {next ? (
                <>
                  <p className="flex items-center gap-2 text-sm font-medium text-text-secondary">
                    <DomainIcon slug={next.domain_slug} size={18} className="text-cyan-300" /> {next.domain_title}
                  </p>
                  <p className="mt-3 max-w-[24ch] text-2xl font-bold leading-tight tracking-tight text-text-primary text-balance sm:text-3xl">{next.title}</p>
                  <div className="mt-5 w-full max-w-md">
                    <Progress value={next.position - 1} max={next.total} label={tr('trackProgress')} />
                    <p className="mt-2 text-sm text-text-muted">{fill(tr('hmLessonOf'), { n: next.position, m: next.total })}</p>
                  </div>
                  <ButtonLink href={`/modules/${next.slug}`} size="lg" className="mt-6">
                    {tr(next.position > 1 ? 'continueLearning' : 'hmStartLesson')} <ArrowRightIcon size={18} />
                  </ButtonLink>
                </>
              ) : (
                <>
                  <p className="text-xl font-bold text-text-primary">{tr('pathAllDone')}</p>
                  <ButtonLink href="/review" size="lg" className="mt-6">{tr('reviewTitle')} <ArrowRightIcon size={18} /></ButtonLink>
                </>
              )}
            </div>
            <div className="relative grid grid-cols-3 border-t border-border bg-surface-800/60 backdrop-blur-[2px] lg:grid-cols-1 lg:border-l lg:border-t-0">
              <div className="flex flex-col items-center gap-2 p-4 text-center lg:flex-row lg:gap-4 lg:px-6 lg:text-left">
                <RingProgress value={today} max={goal} size={48} stroke={5} ariaLabel={tr('dailyGoal')} label={<span className="num text-xs font-bold">{Math.min(100, Math.round((today / goal) * 100))}%</span>} />
                <p className="text-sm text-text-secondary"><span className="num block text-base font-bold text-text-primary">{today}/{goal} XP</span>{tr(today >= goal ? 'goalDone' : 'todayGoal')}</p>
              </div>
              <div className="flex flex-col items-center gap-2 border-l border-border p-4 text-center lg:flex-row lg:gap-4 lg:border-l-0 lg:border-t lg:px-6 lg:text-left">
                <span className="grid h-12 w-12 shrink-0 place-items-center"><FlameIcon size={30} className={streak > 0 ? 'text-warning' : 'text-surface-500'} /></span>
                <p className="text-sm text-text-secondary"><span className="num block text-base font-bold text-text-primary">{streak}</span>{tr('streak')}</p>
              </div>
              <Link href="/profile" className="flex flex-col items-center gap-2 border-l border-border p-4 text-center transition-colors hover:bg-surface-800 lg:flex-row lg:gap-4 lg:border-l-0 lg:border-t lg:px-6 lg:text-left">
                <RingProgress value={level.intoLevel} max={level.toNext} size={48} stroke={5} ariaLabel={tr('levelProgress')} label={<span className="num text-sm font-bold">{level.level}</span>} />
                <p className="text-sm text-text-secondary"><span className="num block text-base font-bold text-text-primary">{level.intoLevel}/{level.toNext} XP</span>{tr('levelProgress')}</p>
              </Link>
            </div>
          </div>
        )}

        {stats && stats.weak_topics[0]?.accuracy < 80 && (
          <Link href="/review" className="mt-3 flex items-center gap-3 rounded-lg bg-warning/[0.1] px-5 py-3.5 transition-colors hover:bg-warning/[0.16]">
            <DomainIcon slug={stats.weak_topics[0].slug} size={20} className="shrink-0 text-warning" />
            <p className="min-w-0 flex-1 text-base text-text-secondary">
              {tr('weakTopics')}: <span className="font-semibold text-text-primary">{stats.weak_topics[0].title}</span>, <span className="num">{stats.weak_topics[0].accuracy}%</span>
            </p>
            <ChevronRightIcon size={18} className="shrink-0 text-text-muted" />
          </Link>
        )}

        <PlanStrip lang={lang} />
        {adult && user && <LeagueStrip lang={lang} userId={user.id} />}
      </div>

      {career && (!kits || kits.length > 0) && (
        <Section id="iv-h" title={tr('hmInterviews')} sub={tr('hmInterviewsSub')} href="/interviews">
          <ul className="rail max-md:-mx-4 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-4 max-md:overflow-x-auto max-md:px-4 max-md:pb-2 grid gap-4 max-sm:gap-3 md:grid-cols-3">
            {!kits ? [0, 1, 2].map(i => <li key={i} className="max-md:w-[84%] max-md:shrink-0"><Skeleton className="h-56 w-full" /></li>) : kits.map(k => (
              <li key={k.slug} className="relative flex flex-col max-md:w-[84%] max-md:shrink-0 max-md:snap-start rounded-lg border border-border bg-surface-900 p-6 transition-colors hover:border-surface-500">
                <h3 className="text-lg font-bold tracking-tight text-text-primary">
                  <Link href={`/interviews/role?slug=${k.slug}`} className="after:absolute after:inset-0 after:rounded-lg">{k.title}</Link>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{k.summary}</p>
                <div className="mt-auto pt-6">
                  <RoundTimeline rounds={k.rounds} tr={tr} />
                  <p className="mt-4 flex items-center justify-between text-sm text-text-muted">
                    {fill(tr('minShort'), { m: k.minutes })}
                    {k.interview.best !== null
                      ? <span>{tr('hmTaken')}: <span className={`num font-bold ${scoreText(k.interview.best)}`}>{k.interview.best}</span></span>
                      : <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">{tr('ivPrepare')} <ChevronRightIcon size={15} /></span>}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {career && kits && kits.length > 0 && (
        <Section id="kit-h" title={tr('hmKits')} sub={tr('hmKitsSub')}>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface-900">
            {kits.map(k => {
              const started = k.done > 0;
              return (
                <li key={k.slug} className="grid gap-x-8 gap-y-4 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_11rem_auto] md:items-center">
                  <div className="flex items-start gap-4">
                    <ContentIcon name={k.icon} size={26} className="mt-0.5 shrink-0 text-cyan-300" />
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold tracking-tight text-text-primary">{k.title}</h3>
                      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-text-secondary">
                        {kitContents(k, tr).map(([name, n]) => <span key={name}>{name}: <span className="num font-semibold text-text-primary">{n}</span></span>)}
                      </p>
                    </div>
                  </div>
                  <div>
                    <Progress value={k.done} max={k.total} label={k.title} />
                    <p className="mt-1.5 text-sm text-text-muted">{fill(tr('kitProgress'), { n: k.done, m: k.total })}</p>
                  </div>
                  <ButtonLink href={`/kit?role=${k.slug}`} variant={started ? 'primary' : 'secondary'} aria-label={`${tr(started ? 'kitContinue' : 'kitStart')}: ${k.title}`}>{tr(started ? 'kitContinue' : 'kitStart')}</ButtonLink>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      <Section id="lab-h" title={tr('labsTitle')} sub={tr('hmLabsSub')} href="/labs">
        <ul className="rail max-md:-mx-4 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-4 max-md:overflow-x-auto max-md:px-4 max-md:pb-2 grid gap-4 max-sm:gap-3 md:grid-cols-2 xl:grid-cols-4">
          {labRow.map(l => <li key={l} className="max-md:w-[78%] max-md:shrink-0 max-md:snap-start"><LabTile id={l} solved={labs.includes(l)} /></li>)}
        </ul>
      </Section>

      {adult && domains && (
        <Section id="sk-h" title={tr('hmSkills')} sub={tr('hmSkillsSub')} href="/problems">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {domains.map(d => (
              <li key={d.slug}>
                <Link href={topicHref(d.slug)} className="flex h-full gap-x-3.5 gap-y-2.5 rounded-lg bg-surface-900 px-4 py-4 max-sm:flex-col sm:items-center sm:px-5 transition-colors hover:bg-surface-800">
                  <DomainIcon slug={d.slug} size={24} className="shrink-0 text-cyan-300" />
                  <span className="min-w-0">
                    <span className="block text-base font-semibold leading-snug text-text-primary max-sm:text-sm [overflow-wrap:anywhere]">{d.title}</span>
                    <span className="mt-0.5 block text-sm text-text-muted">{questionCount(d.modules.reduce((n, m) => n + m.exercise_count, 0), lang)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
    </>
  );
}
