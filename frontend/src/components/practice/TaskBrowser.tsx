'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { pointsCount } from '@/lib/plural';
import type { ProblemStatus, SkillTotals } from '@/lib/api';
import { Button, ButtonLink, DifficultyTag, EmptyState, ErrorNote, Skeleton, type DifficultyLevel } from '@/components/ui';
import { BookIcon, CheckIcon, ChevronRightIcon, RefreshIcon, SearchIcon, TargetIcon } from '@/components/icons';
import SkillMeter from './SkillMeter';

export interface TaskRow {
  id: string;
  href: string;
  title: string;
  level: DifficultyLevel;
  levelLabel: string;
  points: number;
  kind?: string;
  rate: number | null;
  status: ProblemStatus;
}
export interface TaskGroup {
  slug: string;
  title: string;
  /** Lesson that teaches this subtopic. */
  lesson: string;
  solved?: number;
  total?: number;
  tasks: TaskRow[];
}
export interface FilterSet {
  key: string;
  label: string;
  options: { value: string; label: string; count: number }[];
}

/**
 * A skill's page: where you stand on top, its tasks grouped by subtopic, and
 * the filters beside them. Each subtopic links to the lesson that teaches it,
 * so reading and solving live on one page.
 */
export default function TaskBrowser({
  title,
  description,
  totals,
  note,
  groups,
  filters,
  picked,
  onPick,
  onClear,
  query,
  onQuery,
  found,
  state,
  stale = false,
  onRetry,
  more,
}: {
  title: string;
  description?: string;
  totals: SkillTotals | null;
  note?: string;
  groups: TaskGroup[];
  filters: FilterSet[];
  picked: Record<string, string[]>;
  onPick: (key: string, value: string) => void;
  onClear: () => void;
  query: string;
  onQuery: (v: string) => void;
  found: number;
  /** 'missing': the address names a topic that does not exist. */
  state: 'loading' | 'ready' | 'error' | 'missing';
  /** A new filter is being fetched: the old rows stay, dimmed. */
  stale?: boolean;
  onRetry: () => void;
  more?: React.ReactNode;
}) {
  const { lang, user } = useApp();
  const tr = makeT(lang);
  const [open, setOpen] = useState(false);
  const active = Object.values(picked).reduce((n, v) => n + v.length, 0) + (query.trim() ? 1 : 0);
  // One row carries the solid button: the next thing to do on this page.
  const nextId = groups.flatMap(g => g.tasks).find(t => t.status !== 'solved')?.id;

  if (state === 'missing') {
    return <EmptyState icon={<TargetIcon size={26} className="text-text-muted" />} title={tr('prNoTopic')} body={tr('prNoTopicBody')} action={<ButtonLink href="/problems">{tr('navPractice')}</ButtonLink>} />;
  }

  return (
    <div>
      <header className="grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end">
        <div className="min-w-0">
          <nav aria-label="breadcrumb" className="flex items-center gap-1.5 text-sm text-text-muted">
            <Link href="/problems" className="inline-flex min-h-9 items-center font-medium transition-colors hover:text-text-primary">{tr('navPractice')}</Link>
            <ChevronRightIcon size={13} />
            <span aria-current="page" className="truncate">{title}</span>
          </nav>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-text-primary [overflow-wrap:anywhere] sm:text-3xl">{title}</h1>
          {description && <p className="mt-2 max-w-[60ch] text-base text-text-secondary">{description}</p>}
        </div>
        {totals ? <SkillMeter totals={totals} label={title} /> : state === 'loading' ? <Skeleton className="h-20 w-full" /> : null}
      </header>
      {note && <p className="mt-4 max-w-[75ch] text-sm text-text-muted">{note}</p>}

      <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start">
        <aside aria-label={tr('filtersToggle')} className="lg:order-2 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:pr-1">
          <div className="flex gap-2">
            <label className="relative block min-w-0 flex-1">
              <span className="sr-only">{tr('problemSearch')}</span>
              <SearchIcon size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
              <input type="search" value={query} onChange={e => onQuery(e.target.value)} placeholder={tr('problemSearch')} className="input-base pl-10" />
            </label>
            <Button variant="secondary" className="h-auto shrink-0 lg:hidden" aria-expanded={open} aria-controls="task-filters" onClick={() => setOpen(o => !o)}>
              {tr('filtersToggle')}{active > 0 && <span className="num text-cyan-300">{active}</span>}
            </Button>
          </div>
          <div id="task-filters" className={`${open ? 'grid' : 'hidden'} mt-5 gap-x-6 gap-y-6 sm:max-lg:grid-cols-2 lg:grid`}>
            {filters.filter(f => f.options.length > 1).map(f => (
              <fieldset key={f.key}>
                <legend className="mb-1 text-sm font-semibold text-text-muted">{f.label}</legend>
                {f.options.map(o => (
                  <label key={o.value} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-[0.9375rem] text-text-secondary transition-colors hover:text-text-primary max-lg:min-h-11">
                    <input
                      type="checkbox"
                      checked={(picked[f.key] ?? []).includes(o.value)}
                      onChange={() => onPick(f.key, o.value)}
                      className="h-4 w-4 shrink-0 accent-[rgb(var(--cyan-400))]"
                    />
                    <span className="min-w-0 flex-1 leading-snug">{o.label}</span>
                    <span className="num text-sm text-text-muted">{o.count}</span>
                  </label>
                ))}
              </fieldset>
            ))}
            {active > 0 && (
              <button type="button" onClick={onClear} className="inline-flex min-h-10 items-center gap-1.5 justify-self-start text-sm font-semibold text-cyan-300 hover:underline">
                <RefreshIcon size={15} /> {tr('clearFilters')}
              </button>
            )}
          </div>
        </aside>

        <div className="min-w-0 lg:order-1" aria-busy={state === 'loading' || stale}>
          {state === 'error' ? (
            <div className="rounded-lg border border-border bg-surface-900 p-5">
              <ErrorNote>{tr('networkError')}</ErrorNote>
              <Button variant="secondary" className="mt-4" onClick={onRetry}>{tr('retry')}</Button>
            </div>
          ) : state === 'loading' ? (
            <div className="flex flex-col gap-3">{[0, 1, 2, 3, 4].map(i => <Skeleton key={i} className="h-[5.25rem] w-full" />)}</div>
          ) : groups.length === 0 ? (
            <div className="rounded-lg border border-border bg-surface-900">
              <EmptyState icon={<TargetIcon size={26} className="text-text-muted" />} title={tr('problemsEmptyTitle')} body={tr('problemsEmptyBody')} action={<Button variant="secondary" onClick={onClear}>{tr('clearFilters')}</Button>} />
            </div>
          ) : (
            <div className={`flex flex-col gap-9 transition-opacity duration-150 ${stale ? 'opacity-60' : ''}`}>
              <p role="status" className={active > 0 ? 'text-sm text-text-muted' : 'sr-only'}>{fill(tr('prFound'), { n: found })}</p>
              {groups.map(g => (
                <section key={g.slug} aria-labelledby={`g-${g.slug}`}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
                    <h2 id={`g-${g.slug}`} className="text-lg font-bold tracking-tight text-text-primary">
                      {g.title}
                      {user && g.total !== undefined && <span className={`num ml-3 text-sm font-semibold ${g.solved === g.total ? 'text-success' : 'text-text-muted'}`}>{g.solved}/{g.total}</span>}
                    </h2>
                    <Link href={`/modules/${g.lesson}`} aria-label={`${tr('prLesson')}: ${g.title}`} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:underline">
                      <BookIcon size={17} /> {tr('prLesson')}
                    </Link>
                  </div>
                  <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface-900">
                    {g.tasks.map(t => <Row key={t.id} task={t} primary={t.id === nextId} />)}
                  </ul>
                </section>
              ))}
              {more}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ task: t, primary }: { task: TaskRow; primary: boolean }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const solved = t.status === 'solved';
  return (
    <li className="relative flex items-center gap-4 px-5 py-4 transition-colors hover:bg-surface-800 max-sm:gap-3 max-sm:px-4">
      <div className="min-w-0 flex-1">
        <Link href={t.href} className="line-clamp-2 text-base font-semibold leading-snug text-text-primary after:absolute after:inset-0">{t.title}</Link>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-sm text-text-muted">
          <DifficultyTag level={t.level} label={t.levelLabel} />
          <span className="num">{pointsCount(t.points, lang)}</span>
          {t.kind && <span className="max-sm:hidden">{t.kind}</span>}
          {t.rate !== null && <span className="num">{fill(tr('prRate'), { n: t.rate })}</span>}
          {t.status === 'attempted' && <span className="text-warning">{tr('statusAttempted')}</span>}
        </p>
      </div>
      {/* The whole row is the link; this is its visible handle. */}
      <span
        aria-hidden={!solved}
        className={`inline-flex shrink-0 items-center justify-center gap-1.5 text-sm font-semibold ${
          solved
            ? 'text-success'
            : `h-10 rounded-md px-4 max-sm:hidden ${primary ? 'bg-cyan-400 text-text-inverse' : 'border border-border-light text-text-primary'}`
        }`}
      >
        {solved ? <><CheckIcon size={17} /> <span className="max-sm:sr-only">{tr('statusSolved')}</span></> : tr('prSolve')}
      </span>
    </li>
  );
}
