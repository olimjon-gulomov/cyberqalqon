'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { topicHref } from '@/lib/practice';
import { ageInfo, scopePaths } from '@/lib/ageGroups';
import AgePicker from '@/components/AgePicker';
import TracksSection from '@/components/TracksSection';
import {
  ApiError,
  Domain,
  LearningPath,
  PathModule,
  fetchPaths,
} from '@/lib/api';
import {
  DirectoryFilter,
  defaultOpenDomain,
  domainStatus,
  filterDirectory,
  pathTotals,
} from '@/lib/directory';
import LessonTable from '@/components/LessonTable';
import { Badge, ButtonLink, EmptyState, ErrorNote, Progress, Skeleton } from '@/components/ui';
import {
  ArrowRightIcon,
  ChevronRightIcon,
  CodeIcon,
  CompassIcon,
  DomainIcon,
  ContentIcon,
  RefreshIcon,
  SearchIcon,
} from '@/components/icons';

/**
 * The course catalogue: one next step on top, then every domain as a row that
 * opens into its lessons. Every count and state comes from `GET /v1/paths`.
 */

const FILTERS: { key: DirectoryFilter; labelKey: string }[] = [
  { key: 'all', labelKey: 'filterAll' },
  { key: 'todo', labelKey: 'filterNext' },
  { key: 'done', labelKey: 'stateDone' },
  { key: 'locked', labelKey: 'stateLocked' },
];

const chipClass = (active: boolean) =>
  `inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition-colors touch:min-h-11 ${
    active ? 'bg-cyan-400 text-text-inverse' : 'bg-surface-900 text-text-secondary hover:bg-surface-800 hover:text-text-primary'
  }`;

/* ── Domain row ───────────────────────────────────────────────────────────── */

function DomainRow({
  domain,
  visible,
  open,
  onToggle,
  showDifficulty,
  isCurrent,
}: {
  domain: Domain;
  visible: PathModule[];
  open: boolean;
  onToggle: () => void;
  showDifficulty: boolean;
  /** Holds the learner's next lesson. Only this row says "current": every
   *  domain's first lesson is open, so "active" alone marked them all. */
  isCurrent: boolean;
}) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const status = domainStatus(domain);
  const panelId = `domain-panel-${domain.slug}`;

  return (
    <section>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-surface-800 sm:px-6"
      >
        <DomainIcon slug={domain.slug} size={24} className="shrink-0 text-cyan-300" />
        <span className="grid min-w-0 flex-1 gap-x-8 gap-y-2 md:grid-cols-[minmax(0,1fr)_11rem] md:items-center">
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="text-lg font-bold leading-snug text-text-primary">{domain.title}</span>
              {status === 'done' && <Badge tone="success">{tr('stateDone')}</Badge>}
              {status !== 'done' && isCurrent && <Badge tone="primary">{tr('stateCurrent')}</Badge>}
              {status === 'locked' && <Badge tone="neutral">{tr('stateLocked')}</Badge>}
            </span>
            <span className="mt-0.5 block text-sm leading-relaxed text-text-secondary max-sm:line-clamp-2">{domain.description}</span>
          </span>
          <span className="flex items-center gap-3">
            <span aria-hidden="true" className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-700">
              <span className="block h-full origin-left rounded-full bg-cyan-400" style={{ transform: `scaleX(${domain.total ? domain.completed / domain.total : 0})` }} />
            </span>
            <span className="num shrink-0 text-sm font-semibold text-text-secondary">
              {domain.completed}/{domain.total}
            </span>
          </span>
        </span>
        <ChevronRightIcon size={18} className={`shrink-0 text-text-muted transition-transform duration-200 ${open ? 'rotate-90' : ''}`} />
      </button>

      {open && (
        <div id={panelId}>
          <LessonTable modules={visible} all={domain.modules} showDifficulty={showDifficulty} />
          <Link href={topicHref(domain.slug)} className="flex min-h-12 items-center gap-2 border-t border-border px-5 text-sm font-semibold text-cyan-300 transition-colors hover:bg-surface-800 max-sm:px-4">
            <CodeIcon size={17} /> {tr('prPracticeTopic')} <ArrowRightIcon size={15} />
          </Link>
        </div>
      )}
    </section>
  );
}

/* ── Page ─────────────────────────────────────────────────────────────────── */

function LearnInner() {
  const { lang, user, ageGroup, setAgeGroup } = useApp();
  const tr = makeT(lang);
  const age = ageInfo(ageGroup);

  const [showAll, setShowAll] = useState(false);
  const [changingAge, setChangingAge] = useState(false);
  const [data, setData] = useState<{
    paths: LearningPath[];
    continue: { slug: string; title: string; position: number; total: number } | null;
  } | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const [pathSlug, setPathSlug] = useState('');
  const [filter, setFilter] = useState<DirectoryFilter>('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Set<string>>(new Set());

  useEffect(() => {
    let alive = true;
    setError(null);
    (async () => {
      try {
        const res = await fetchPaths(lang, ageGroup);
        if (!alive) return;
        setData({ paths: res.paths, continue: res.continue ?? null });
      } catch (err) {
        if (alive) setError(err as ApiError);
      }
    })();
    return () => {
      alive = false;
    };
  }, [lang, user?.id, ageGroup]);

  // The age group's own paths first; "all ages" is one click away.
  const paths = useMemo(() => (data ? scopePaths(data.paths, ageGroup, showAll) : []), [data, ageGroup, showAll]);

  // Deep link (`?domain=…`) and default expansion: the learner's continue
  // domain opens so the first screen already points at the next real step.
  useEffect(() => {
    if (!data) return;
    const fromUrl = new URLSearchParams(window.location.search).get('domain');
    if (fromUrl) {
      const hit = data.paths.find(p => p.domains.some(d => d.slug === fromUrl));
      if (hit) {
        if (!paths.includes(hit)) setShowAll(true);
        setPathSlug(hit.slug);
        setOpen(new Set([fromUrl]));
        return;
      }
    }
    const fallback = defaultOpenDomain(paths, data.continue?.slug ?? null);
    setOpen(new Set(fallback ? [fallback] : []));
    setPathSlug(prev => (paths.some(p => p.slug === prev) ? prev : paths[0]?.slug || ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, paths]);

  const path = useMemo(
    () => paths.find(p => p.slug === pathSlug) ?? paths[0] ?? null,
    [paths, pathSlug]
  );

  const { domains: visibleDomains, moduleCount } = useMemo(
    () => (path ? filterDirectory(path, { filter, query }) : { domains: [], moduleCount: 0 }),
    [path, filter, query]
  );

  const totals = useMemo(() => (path ? pathTotals(path) : { done: 0, total: 0, pct: 0 }), [path]);

  const toggle = (slug: string) =>
    setOpen(prev => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  if (error) {
    return (
      <div className="rounded-lg border border-border bg-surface-900 p-5">
        <ErrorNote>
          {error.isTimeout
            ? tr('timeoutError')
            : error.isOffline
              ? tr('networkError')
              : error.message}
        </ErrorNote>
        <div className="mt-4">
          <ButtonLink href="/learn" variant="secondary">
            {tr('retry')}
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (!data || !path) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true" aria-label={tr('loading')}>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
        <p className="text-center text-sm text-text-muted">{tr('loading')}</p>
      </div>
    );
  }

  // Difficulty labels and the advanced-task block only make sense for the adult course.
  const adultPath = (path.age_group ?? '18+') === '18+';

  const isEmpty = paths.every(p => p.domains.every(d => d.modules.length === 0));

  if (isEmpty) {
    return (
      <EmptyState
        icon={<CompassIcon size={26} className="text-text-muted" />}
        title={tr('pathEmptyTitle')}
        body={tr('pathEmptyBody')}
        action={<ButtonLink href="/">{tr('goHome')}</ButtonLink>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Who the paths are for. A band the learner (or a parent) chose; changing
          it is one click, and the other ages' paths stay reachable. */}
      <div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <p className="flex min-w-0 items-center gap-2.5 text-base">
            <ContentIcon name={age.icon} size={20} className="shrink-0 text-cyan-300" />
            <span className="font-semibold text-text-primary">{age.title[lang]}</span>
            <span className="truncate text-text-secondary">{age.who[lang]}</span>
          </p>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => setChangingAge(o => !o)} aria-expanded={changingAge} className="inline-flex min-h-11 items-center text-sm font-semibold text-cyan-300 hover:underline">
              {tr('ageChange')}
            </button>
            <button type="button" onClick={() => setShowAll(o => !o)} aria-pressed={showAll} className="inline-flex min-h-11 items-center text-sm font-semibold text-text-secondary hover:text-text-primary hover:underline">
              {showAll ? tr('ageShowMine') : tr('ageShowAll')}
            </button>
          </div>
        </div>
        {(changingAge || ageGroup === null) && (
          <div className="mt-3">
            <p className="text-base font-semibold text-text-primary">{tr('agePickTitle')}</p>
            <p className="mb-3 mt-0.5 text-sm text-text-secondary">{tr('agePickSubtitle')}</p>
            <AgePicker
              value={ageGroup}
              onChange={g => {
                setAgeGroup(g);
                setShowAll(false);
                setChangingAge(false);
              }}
            />
          </div>
        )}
        {age.audience === 'parent' && <p className="mt-2 text-sm text-text-muted">{tr('ageParentNote')}</p>}
        {age.minor && path.age_group !== '18+' && <p className="mt-1 text-sm text-warning">{tr('ageDraftNote')}</p>}
      </div>

      {data.continue && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-surface-800 px-5 py-4 sm:px-6">
          <p className="min-w-0 text-base text-text-secondary">
            {tr('kitNext')}: <span className="font-bold text-text-primary">{data.continue.title}</span>
            <span className="mt-0.5 block text-sm text-text-muted">{fill(tr('hmLessonOf'), { n: data.continue.position, m: data.continue.total })}</span>
          </p>
          <ButtonLink href={`/modules/${data.continue.slug}`} className="max-sm:w-full">
            {tr(data.continue.position > 1 ? 'continueLearning' : 'hmStartLesson')} <ArrowRightIcon size={17} />
          </ButtonLink>
        </div>
      )}

      <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {paths.length > 1 && (
              <div role="tablist" aria-label={tr('tracks')} className="flex min-w-0 gap-1 overflow-x-auto rounded-md bg-surface-900 p-1">
                {paths.map(p => {
                  const t = pathTotals(p);
                  const active = p.slug === path.slug;
                  return (
                    <button
                      key={p.slug}
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setPathSlug(p.slug);
                        setOpen(new Set());
                      }}
                      className={`flex shrink-0 items-center gap-2 rounded-sm px-3.5 py-2 text-sm font-semibold transition-colors touch:min-h-11 max-sm:flex-1 max-sm:justify-center ${
                        active ? 'bg-surface-700 text-text-primary' : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {p.title}
                      <span className="num text-text-muted">{t.done}/{t.total}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {/* One swipeable row on phones instead of a wrap that strands the last chip. */}
            <div className="rail -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label={tr('filterDomain')}>
              {FILTERS.map(f => (
                <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)} className={chipClass(filter === f.key)}>
                  {tr(f.labelKey)}
                </button>
              ))}
            </div>
            <label className="relative block w-full lg:w-72">
              <span className="sr-only">{tr('discoverSearch')}</span>
              <SearchIcon size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={tr('discoverSearchPlaceholder')}
                className="input-base pl-10"
              />
            </label>
          </div>

          <p className="flex flex-wrap justify-between gap-x-6 text-sm text-text-muted">
            <span>{fill(tr('kitProgress'), { n: totals.done, m: totals.total })}</span>
            <span>{fill(tr('discoverShowing'), { n: moduleCount })}</span>
          </p>

          {visibleDomains.length === 0 ? (
            <div className="rounded-lg border border-border bg-surface-900">
              <EmptyState
                icon={<SearchIcon size={26} className="text-text-muted" />}
                title={tr('discoverEmptyTitle')}
                body={tr('discoverEmptyBody')}
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setFilter('all');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-800 px-3 py-2 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-700"
                  >
                    <RefreshIcon size={15} />
                    {tr('clearFilters')}
                  </button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface-900">
              {visibleDomains.map(d => (
                <DomainRow
                  key={d.slug}
                  domain={path.domains.find(orig => orig.slug === d.slug) ?? d}
                  visible={d.modules}
                  open={open.has(d.slug)}
                  onToggle={() => toggle(d.slug)}
                  showDifficulty={adultPath}
                  isCurrent={(path.domains.find(o => o.slug === d.slug) ?? d).modules.some(m => m.slug === data.continue?.slug)}
                />
              ))}
            </div>
          )}

          <p className="text-sm leading-relaxed text-text-muted">{tr('skillsRuleShort')}</p>
      </div>

      {/* The adult course's tracks, with completion and mastery side by side.
          They used to sit on the home dashboard; this is where paths live. */}
      {adultPath && <TracksSection />}
    </div>
  );
}

export default function LearnPage() {
  const { lang } = useApp();
  const tr = makeT(lang);
  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{tr('discoverTitle')}</h1>
        <p className="mt-2 max-w-[62ch] text-base text-text-secondary">{tr('discoverSubtitle')}</p>
      </header>
      <LearnInner />
    </div>
  );
}
