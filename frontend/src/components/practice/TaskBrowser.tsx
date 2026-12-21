'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { spring, stagger } from 'animejs';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { pointsCount } from '@/lib/plural';
import { play, sheetIn } from '@/lib/anime';
import type { ExerciseType, ProblemStatus, SkillTotals } from '@/lib/api';
import { Button, ButtonLink, DifficultyTag, type DifficultyLevel } from '@/components/ui';
import { ArrowRightIcon, BookIcon, CheckIcon, ChevronRightIcon, CloseIcon, RefreshIcon, SearchIcon, StarIcon, TargetIcon } from '@/components/icons';
import SkillMeter from './SkillMeter';
import DomainArt from './DomainArt';
import { ProgressRing, StatePanel, TypeGlyph, pick } from './parts';

export interface TaskRow {
  id: string;
  href: string;
  title: string;
  level: DifficultyLevel;
  levelLabel: string;
  points: number;
  kind?: string;
  /** The answer format; code challenges leave it out and get the code glyph. */
  type?: ExerciseType;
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

const STATUS_DOT: Record<string, string> = { new: 'bg-surface-500', attempted: 'bg-warning', solved: 'bg-success' };

/**
 * A skill's page: a hero with the topic's picture and where you stand, its
 * tasks as a path of lessons (a node per lesson, filled when solved), and the
 * filters beside them (a bottom sheet on phones). Each lesson links to the
 * lesson that teaches it, so reading and solving live on one page.
 */
export default function TaskBrowser({
  title,
  description,
  totals,
  note,
  art,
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
  /** Slug of the picture in the hero (a topic, `python` or `sql`). */
  art?: string;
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
  const t = pick(lang);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const active = Object.values(picked).reduce((n, v) => n + v.length, 0) + (query.trim() ? 1 : 0);
  // One row carries the solid button: the next thing to do on this page.
  const nextId = groups.flatMap(g => g.tasks).find(x => x.status !== 'solved')?.id;
  // Code skills have no answer-type filter; without a named topic they get the editor.
  const scene = art ?? (filters.some(f => f.key === 'type') ? 'cybersecurity' : 'programming');
  const shownFilters = filters.filter(f => f.options.length > 1);

  // The phone sheet: slides up, Escape closes it, the page under it stays put.
  useEffect(() => {
    if (!open) return;
    sheetIn(panel.current, shade.current, true);
    closer.current?.focus();
    const phone = window.matchMedia('(max-width: 1023px)').matches;
    const prev = document.body.style.overflow;
    if (phone) document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  function close() {
    setOpen(false);
    toggle.current?.focus();
  }

  // Lessons arrive one after another; finished nodes and solved ticks pop.
  useLayoutEffect(() => {
    const el = list.current;
    if (!el || state !== 'ready') return;
    play(el.querySelectorAll('[data-anim="lesson"]'), { opacity: [0, 1], translate: ['0px 18px', '0px 0px'], duration: 650, delay: stagger(70, { start: 60 }), ease: 'outExpo' }, 2200);
    play(el.querySelectorAll('[data-anim="node-done"]'), { scale: [0.4, 1], rotate: [-40, 0], ease: spring({ bounce: 0.55, duration: 700 }), delay: stagger(90, { start: 260 }) }, 2400);
    play(el.querySelectorAll('[data-anim="check"]'), { scale: [0.3, 1], ease: spring({ bounce: 0.6, duration: 560 }), delay: stagger(30, { start: 320 }) }, 2600);
  }, [state]);

  if (state === 'missing') {
    return <StatePanel kind="missing" title={tr('prNoTopic')} body={tr('prNoTopicBody')} action={<ButtonLink href="/problems">{tr('navPractice')}</ButtonLink>} />;
  }

  const pct = totals?.total ? Math.round((totals.solved / totals.total) * 100) : 0;

  return (
    <div>
      <header className="relative overflow-hidden rounded-2xl border border-border bg-surface-900">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgb(var(--border))_1px,transparent_1px),linear-gradient(90deg,rgb(var(--border))_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
        <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
          <div className="min-w-0 px-5 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-6">
            <nav aria-label="breadcrumb" className="flex items-center gap-1.5 text-sm text-text-muted">
              <Link href="/problems" className="inline-flex min-h-9 items-center font-medium transition-colors hover:text-text-primary">{tr('navPractice')}</Link>
              <ChevronRightIcon size={13} />
              <span aria-current="page" className="truncate">{title}</span>
            </nav>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-text-primary [overflow-wrap:anywhere] sm:text-4xl">{title}</h1>
            {description && <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-text-secondary">{description}</p>}
            {totals ? (
              <>
                <dl className="mt-5 flex flex-wrap gap-2">
                  {[
                    { label: t('Masalalar', 'Задачи', 'Tasks'), value: totals.total, Icon: TargetIcon, tone: 'text-cyan-300' },
                    { label: t('Ballar', 'Очки', 'Points'), value: `${totals.points}/${totals.points_max}`, Icon: StarIcon, tone: 'text-warning' },
                    { label: t('Mavzular', 'Темы', 'Topics'), value: filters.find(f => f.key === 'lesson' || f.key === 'group')?.options.length || groups.length, Icon: BookIcon, tone: 'text-success' },
                  ].map(({ label, value, Icon, tone }) => (
                    <div key={label} className="flex items-center gap-2 rounded-full border border-border bg-surface-950/60 py-1.5 pl-2.5 pr-3.5">
                      <dt className="flex items-center gap-2 text-xs text-text-muted"><Icon size={16} className={tone} /> {label}</dt>
                      <dd className="num text-sm font-bold text-text-primary">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-5 max-w-xl rounded-xl border border-border bg-surface-950/50 p-4">
                  <SkillMeter totals={totals} label={title} />
                </div>
              </>
            ) : state === 'loading' ? (
              <div className="mt-5 max-w-xl space-y-3" aria-hidden="true">
                <div className="skeleton h-8 w-72 rounded-full" />
                <div className="skeleton h-24 w-full rounded-xl" />
              </div>
            ) : null}
          </div>
          <div className="relative h-48 border-t border-border bg-gradient-to-br from-cyan-400/10 via-transparent to-transparent px-6 py-4 sm:h-60 lg:h-auto lg:min-h-[18rem] lg:border-l lg:border-t-0">
            <DomainArt slug={scene} animated />
            {totals && (
              <div className="absolute bottom-3 left-3 flex items-center gap-3 rounded-xl border border-border bg-surface-900/90 py-2 pl-2 pr-4 shadow-lg backdrop-blur-sm sm:bottom-4 sm:left-4">
                <ProgressRing value={totals.solved} max={totals.total} size={52} stroke={11}>
                  <span className="num text-[0.6875rem] font-bold text-text-primary">{pct}%</span>
                </ProgressRing>
                <div>
                  <p className="num text-sm font-bold text-text-primary">{totals.solved} / {totals.total}</p>
                  <p className="text-xs text-text-muted">{t('yechildi', 'решено', 'solved')}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
      {note && <p className="mt-4 max-w-[75ch] text-sm text-text-muted">{note}</p>}

      <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start">
        <aside aria-label={tr('filtersToggle')} className="lg:sticky lg:top-24 lg:order-2 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:pr-1">
          <div className="flex gap-2">
            <label className="relative block min-w-0 flex-1">
              <span className="sr-only">{tr('problemSearch')}</span>
              <SearchIcon size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
              <input type="search" value={query} onChange={e => onQuery(e.target.value)} placeholder={tr('problemSearch')} className="input-base pl-10" />
            </label>
            {shownFilters.length > 0 && (
              <button
                ref={toggle}
                type="button"
                aria-expanded={open}
                aria-controls="task-filters"
                onClick={() => setOpen(true)}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-border-light bg-surface-800 px-4 text-sm font-semibold text-text-primary transition-colors hover:border-cyan-500/60 lg:hidden"
              >
                {tr('filtersToggle')}
                {active > 0 && <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-cyan-400 px-1 text-xs font-bold text-text-inverse">{active}</span>}
              </button>
            )}
          </div>

          {open && <div ref={shade} aria-hidden="true" onClick={close} className="fixed inset-0 z-overlay bg-bg/70 backdrop-blur-sm lg:hidden" />}
          <div
            ref={panel}
            id="task-filters"
            role={open ? 'dialog' : undefined}
            aria-modal={open || undefined}
            aria-label={tr('filtersToggle')}
            className={`${
              open
                ? 'max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-overlay max-lg:max-h-[82dvh] max-lg:overflow-y-auto max-lg:rounded-t-2xl max-lg:border-t max-lg:border-border max-lg:bg-surface-900 max-lg:px-5 max-lg:pb-[calc(1.25rem+env(safe-area-inset-bottom))] max-lg:pt-3 max-lg:shadow-2xl'
                : 'max-lg:hidden'
            } lg:mt-4 lg:rounded-xl lg:border lg:border-border lg:bg-surface-900 lg:p-4 ${shownFilters.length ? '' : 'lg:hidden'}`}
          >
            <div className="lg:hidden">
              <span aria-hidden="true" className="mx-auto block h-1.5 w-10 rounded-full bg-surface-600" />
              <div className="mt-3 flex items-center justify-between">
                <p className="text-lg font-bold text-text-primary">{tr('filtersToggle')}</p>
                <button ref={closer} type="button" onClick={close} aria-label={t('Yopish', 'Закрыть', 'Close')} className="grid h-11 w-11 place-items-center rounded-lg text-text-secondary transition-colors hover:bg-surface-800 hover:text-text-primary">
                  <CloseIcon size={20} />
                </button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-5 sm:max-lg:grid-cols-2 lg:mt-0">
              {shownFilters.map(f => (
                <fieldset key={f.key}>
                  <legend className="mb-1.5 text-xs font-bold uppercase tracking-wider text-text-muted">{f.label}</legend>
                  <div className="flex flex-col gap-0.5">
                    {f.options.map(o => (
                      <label key={o.value} className="-mx-2 flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-[0.9375rem] text-text-secondary transition-colors hover:bg-surface-800 hover:text-text-primary has-[:checked]:bg-cyan-400/10 has-[:checked]:text-text-primary max-lg:min-h-11">
                        <input
                          type="checkbox"
                          checked={(picked[f.key] ?? []).includes(o.value)}
                          onChange={() => onPick(f.key, o.value)}
                          className="h-4 w-4 shrink-0 accent-[rgb(var(--cyan-400))]"
                        />
                        {f.key === 'type' && <TypeGlyph type={o.value as ExerciseType} size={24} />}
                        {f.key === 'status' && <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[o.value] ?? 'bg-surface-500'}`} />}
                        <span className="min-w-0 flex-1 leading-snug">
                          {f.key === 'difficulty' ? <DifficultyTag level={o.value as DifficultyLevel} label={o.label} className="text-sm" /> : o.label}
                        </span>
                        <span className="num rounded-full bg-surface-800 px-2 py-0.5 text-xs font-semibold text-text-muted">{o.count}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {active > 0 && (
                <button type="button" onClick={onClear} className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-cyan-300 hover:bg-surface-800">
                  <RefreshIcon size={15} /> {tr('clearFilters')}
                </button>
              )}
              <Button className="ml-auto lg:hidden" onClick={close}>{fill(tr('prFound'), { n: found })}</Button>
            </div>
          </div>
        </aside>

        <div ref={list} className="min-w-0 lg:order-1" aria-busy={state === 'loading' || stale}>
          {state === 'error' ? (
            <StatePanel
              kind="offline"
              role="alert"
              title={tr('networkError')}
              body={t('Masalalar yuklanmadi. Internetni tekshirib, qayta urinib koʻring.', 'Задачи не загрузились. Проверьте интернет и попробуйте ещё раз.', 'The tasks did not load. Check your internet and try again.')}
              action={<Button variant="secondary" onClick={onRetry}><RefreshIcon size={16} /> {tr('retry')}</Button>}
            />
          ) : state === 'loading' ? (
            <ol aria-hidden="true" className="relative flex flex-col gap-8">
              {[3, 2, 2].map((n, i) => (
                <li key={i} className="relative pl-14">
                  {i < 2 && <span className="absolute -bottom-8 left-[21px] top-12 w-0.5 rounded-full bg-border" />}
                  <span className="skeleton absolute left-0 top-0 h-11 w-11 rounded-full" />
                  <div className="skeleton h-6 w-48 rounded" />
                  <div className="mt-3 flex flex-col gap-px overflow-hidden rounded-xl border border-border">
                    {Array.from({ length: n }, (_, j) => <div key={j} className="skeleton h-[4.5rem] rounded-none" />)}
                  </div>
                </li>
              ))}
            </ol>
          ) : groups.length === 0 ? (
            <StatePanel kind="empty" role="status" title={tr('problemsEmptyTitle')} body={tr('problemsEmptyBody')} action={<Button variant="secondary" onClick={onClear}>{tr('clearFilters')}</Button>} />
          ) : (
            <div className={`transition-opacity duration-150 ${stale ? 'opacity-60' : ''}`}>
              <p role="status" className={active > 0 ? 'mb-4 text-sm text-text-muted' : 'sr-only'}>{fill(tr('prFound'), { n: found })}</p>
              <ol className="relative flex flex-col gap-8">
                {groups.map((g, i) => {
                  const known = !!user && g.total !== undefined && g.solved !== undefined;
                  const complete = known && g.total! > 0 && g.solved === g.total;
                  return (
                    <li key={g.slug} data-anim="lesson" className="relative pl-14">
                      {i < groups.length - 1 && (
                        <span aria-hidden="true" className={`absolute -bottom-8 left-[21px] top-12 w-0.5 rounded-full ${complete ? 'bg-success' : 'bg-border'}`} />
                      )}
                      <span aria-hidden="true" className="absolute left-0 top-0">
                        <span data-anim={complete ? 'node-done' : undefined} className="block">
                          <ProgressRing value={known ? g.solved! : 0} max={known ? g.total! : 1} size={44} stroke={10} tone={complete ? 'rgb(var(--success))' : 'rgb(var(--cyan-400))'}>
                            {complete ? (
                              <span className="grid h-7 w-7 place-items-center rounded-full bg-success text-onaccent"><CheckIcon size={15} /></span>
                            ) : (
                              <span className="num text-sm font-bold text-text-primary">{i + 1}</span>
                            )}
                          </ProgressRing>
                        </span>
                      </span>
                      <section aria-labelledby={`g-${g.slug}`}>
                        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-1">
                          <h2 id={`g-${g.slug}`} className="text-lg font-bold tracking-tight text-text-primary">
                            {g.title}
                            {known && <span className={`num ml-3 text-sm font-semibold ${complete ? 'text-success' : 'text-text-muted'}`}>{g.solved}/{g.total}</span>}
                          </h2>
                          <Link href={`/modules/${g.lesson}`} aria-label={`${tr('prLesson')}: ${g.title}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/10">
                            <BookIcon size={17} /> {tr('prLesson')}
                          </Link>
                        </div>
                        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface-900">
                          {g.tasks.map(x => <Row key={x.id} task={x} primary={x.id === nextId} />)}
                        </ul>
                      </section>
                    </li>
                  );
                })}
              </ol>
              {more && <div className="mt-6 pl-14">{more}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ task: x, primary }: { task: TaskRow; primary: boolean }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const solved = x.status === 'solved';
  return (
    <li className={`group relative flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-surface-800 sm:gap-4 sm:px-5 ${primary ? 'bg-cyan-400/5' : ''}`}>
      {primary && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-cyan-400 shadow-[0_0_12px_rgb(var(--cyan-400)/0.8)]" />}
      <TypeGlyph type={x.type} solved={solved} />
      <div className="min-w-0 flex-1">
        <Link href={x.href} className="line-clamp-2 text-base font-semibold leading-snug text-text-primary after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-cyan-400">
          {x.title}
        </Link>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-sm text-text-muted">
          <DifficultyTag level={x.level} label={x.levelLabel} />
          <span className="num">{pointsCount(x.points, lang)}</span>
          {x.kind && <span className="max-sm:hidden">{x.kind}</span>}
          {x.rate !== null && (
            <span className="num inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-1 w-10 overflow-hidden rounded-full bg-surface-700 max-sm:hidden">
                <span className="block h-full rounded-full bg-cyan-400/70" style={{ width: `${x.rate}%` }} />
              </span>
              {fill(tr('prRate'), { n: x.rate })}
            </span>
          )}
          {x.status === 'attempted' && <span className="rounded-full bg-warning/15 px-2 text-xs font-semibold text-warning">{tr('statusAttempted')}</span>}
        </p>
      </div>
      {/* The whole row is the link; this is its visible handle. */}
      {solved ? (
        <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-success">
          <span data-anim="check" className="grid h-8 w-8 place-items-center rounded-full bg-success text-onaccent shadow-[0_0_0_4px_rgb(var(--success)/0.15)]">
            <CheckIcon size={16} />
          </span>
          <span className="max-sm:sr-only">{tr('statusSolved')}</span>
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md px-4 text-sm font-semibold transition-colors max-sm:hidden ${
            primary ? 'bg-cyan-400 text-text-inverse shadow-[0_0_18px_-2px_rgb(var(--cyan-400)/0.7)]' : 'border border-border-light text-text-primary group-hover:border-cyan-500/60'
          }`}
        >
          {tr('prSolve')} <ArrowRightIcon size={15} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      )}
    </li>
  );
}
