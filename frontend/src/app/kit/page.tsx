'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill, scoreText } from '@/lib/interview';
import { isLabId, type LabId } from '@/lib/blocks';
import { solvedLabs } from '@/lib/labs/progress';
import { fetchKits, type Kit } from '@/lib/api';
import { LABS } from '@/components/labs/meta';
import RoundTimeline from '@/components/RoundTimeline';
import { BackLink, ButtonLink, DifficultyTag, ErrorNote, Progress, Skeleton } from '@/components/ui';
import { ArrowRightIcon, CheckIcon, ChevronRightIcon, ContentIcon } from '@/components/icons';

const DIFF = { easy: 'chEasy', medium: 'chMedium', hard: 'chHard' } as const;

/** A prep kit: one role's whole plan as ordered, tickable stages. */
export default function KitPage() {
  const { lang, user } = useApp();
  const tr = makeT(lang);
  const [kit, setKit] = useState<Kit | null>(null);
  const [failed, setFailed] = useState(false);
  const [labs, setLabs] = useState<LabId[]>([]);

  useEffect(() => {
    let alive = true;
    setLabs(solvedLabs());
    const role = new URLSearchParams(window.location.search).get('role');
    fetchKits(lang)
      .then(d => {
        if (!alive) return;
        const k = d.kits.find(x => x.slug === role) ?? null;
        setKit(k);
        setFailed(!k);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [lang, user?.id]);

  if (failed) return <><BackLink href="/">{tr('kitAll')}</BackLink><ErrorNote className="mt-4">{tr('loadError')}</ErrorNote></>;
  if (!kit) return <div className="flex flex-col gap-5" aria-busy="true"><Skeleton className="h-32 w-full" /><Skeleton className="h-96 w-full" /></div>;

  const kitLabs = kit.labs.filter(isLabId);
  const done = kit.done + kitLabs.filter(l => labs.includes(l)).length;
  const total = kit.total + kitLabs.length;
  const best = kit.interview.best;
  const stages = [
    { name: tr('kitLessons'), items: kit.lessons.map(l => ({ key: l.slug, title: l.title, done: l.done, href: `/modules/${l.slug}`, side: null as React.ReactNode })) },
    { name: tr('kitLabs'), items: kitLabs.map(l => ({ key: l, title: LABS[l].title[lang], done: labs.includes(l), href: `/labs?lab=${l}`, side: <span className="text-sm text-text-muted">{fill(tr('minShort'), { m: LABS[l].minutes })}</span> })) },
    { name: tr('kitCode'), items: kit.challenges.map(c => ({ key: c.slug, title: c.title, done: c.done, href: `/challenges/solve?slug=${c.slug}`, side: <DifficultyTag level={c.difficulty} label={tr(DIFF[c.difficulty])} /> })) },
    { name: tr('kitTests'), items: kit.assessments.map(a => ({ key: a.slug, title: a.title, done: a.done, href: '/assessments', side: null })) },
  ];
  // The first unfinished thing, in plan order; a closed lesson sends you to the one that opens it.
  const firstStage = stages.map(s => s.items.find(i => !i.done)).find(Boolean);
  const step = kit.next_lesson
    ? { title: kit.next_lesson.title, href: `/modules/${kit.next_lesson.slug}` }
    : firstStage ?? (best !== null && best >= 80 ? null : { title: tr('kitInterview'), href: `/interviews/role?slug=${kit.slug}` });

  return (
    <div>
      <BackLink href="/">{tr('kitAll')}</BackLink>
      <header className="mt-3 grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            <ContentIcon name={kit.icon} size={32} className="shrink-0 text-cyan-300" /> {kit.title}
          </h1>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-text-secondary">{kit.summary}</p>
        </div>
        <div>
          <Progress value={done} max={total} label={kit.title} />
          <p className="mt-2 text-sm text-text-secondary">{fill(tr('kitProgress'), { n: done, m: total })}</p>
        </div>
      </header>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-surface-800 px-5 py-4 sm:px-6">
        {step ? (
          <>
            <p className="min-w-0 text-base text-text-secondary">{tr('kitNext')}: <span className="font-bold text-text-primary">{step.title}</span></p>
            <ButtonLink href={step.href}>{tr(done > 0 ? 'kitContinue' : 'kitStart')} <ArrowRightIcon size={17} /></ButtonLink>
          </>
        ) : <p className="text-base font-semibold text-success">{tr('kitDone')}</p>}
      </div>

      <div className="mt-10 flex flex-col gap-10">
        {stages.map(s => (
          <section key={s.name} aria-label={s.name} className="grid gap-x-10 gap-y-3 lg:grid-cols-[12rem_minmax(0,1fr)]">
            <h2 className="flex items-baseline gap-3 text-lg font-bold text-text-primary lg:block">
              {s.name}
              <span className="num block text-sm font-medium text-text-muted">{s.items.filter(i => i.done).length}/{s.items.length}</span>
            </h2>
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface-900">
              {s.items.map(i => (
                <li key={i.key}>
                  <Link href={i.href} className="flex min-h-[3.25rem] items-center gap-3.5 px-4 py-3 transition-colors hover:bg-surface-800 sm:px-5">
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${i.done ? 'bg-success text-text-inverse' : 'border-2 border-surface-600'}`}>{i.done && <CheckIcon size={12} />}</span>
                    <span className="min-w-0 flex-1 text-base font-medium text-text-primary">{i.title}{i.done && <span className="sr-only"> ({tr('completed')})</span>}</span>
                    {i.side}
                    <ChevronRightIcon size={16} className="shrink-0 text-text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section aria-label={tr('kitInterview')} className="grid gap-x-10 gap-y-3 lg:grid-cols-[12rem_minmax(0,1fr)]">
          <h2 className="text-lg font-bold text-text-primary">{tr('kitInterview')}</h2>
          <div className="rounded-lg border border-border bg-surface-900 p-5 sm:p-6">
            <RoundTimeline rounds={kit.rounds} tr={tr} className="max-w-xl" />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="text-base text-text-secondary">
                {best !== null ? <>{tr('hmTaken')}: <span className={`num font-bold ${scoreText(best)}`}>{best}/100</span></> : tr('kitInterviewGoal')}
              </p>
              <ButtonLink href={`/interviews/role?slug=${kit.slug}`} variant="secondary">{tr('ivPrepare')}</ButtonLink>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
