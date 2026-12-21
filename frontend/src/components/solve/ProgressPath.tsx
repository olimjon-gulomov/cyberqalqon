'use client';
import { Fragment, useEffect, useLayoutEffect, useRef } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { motionOk } from '@/lib/anime';
import { solveHref } from '@/lib/practice';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons';
import { pathScroll, prefetchProblem, refKey, type PathItem } from './cache';
import { breathe, popIn } from './motion';

/**
 * The topic as a trail of stops: solved ones filled, tried ones ringed, the
 * current one lit and breathing, the rest hollow, with a notch between
 * lessons. It glides from where the last problem left it to the current stop.
 * Until the trail loads (or if it cannot), it is the plain "3 / 33".
 */
export default function ProgressPath({
  items,
  current,
  position,
  total,
  prev,
  next,
  memory,
}: {
  items: PathItem[] | null;
  current: string;
  position: number;
  total: number;
  prev: string | null;
  next: string | null;
  /** Where to remember the scroll between problems (the topic slug). */
  memory: string;
}) {
  const { lang, user } = useApp();
  const tr = makeT(lang);
  // Hovering a stop for a moment fetches it ahead, so the jump is instant.
  const intent = useRef<number | undefined>(undefined);
  const warm = (x: PathItem) => {
    window.clearTimeout(intent.current);
    intent.current = window.setTimeout(() => prefetchProblem(x, lang, user?.id ?? 'anon'), 160);
  };
  const cool = () => window.clearTimeout(intent.current);
  useEffect(() => cool, []);
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  const track = useRef<HTMLOListElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const solvedNow = items?.find(x => refKey(x) === current)?.status === 'solved';
  const wasSolved = useRef(solvedNow);
  const loaded = items !== null;

  // Start where the previous problem left the trail, then glide to this stop.
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const saved = pathScroll.get(memory);
    if (saved !== undefined) el.scrollLeft = saved;
    const node = el.querySelector<HTMLElement>('[aria-current="step"]');
    if (!node) return;
    const box = el.getBoundingClientRect();
    const at = node.getBoundingClientRect();
    const left = el.scrollLeft + (at.left - box.left) - (el.clientWidth - at.width) / 2;
    const id = requestAnimationFrame(() => el.scrollTo({ left, behavior: motionOk(el) ? 'smooth' : 'auto' }));
    return () => cancelAnimationFrame(id);
  }, [loaded, current, memory]);

  useEffect(() => breathe(ring.current), [loaded, current]);

  // The current stop turns green the moment it is solved.
  useEffect(() => {
    if (solvedNow && !wasSolved.current) popIn(track.current?.querySelector('[aria-current="step"] [data-dot]') ?? null, 0.7);
    wasSolved.current = solvedNow;
  }, [solvedNow]);

  const arrow = (href: string | null, label: string, Icon: typeof ChevronLeftIcon) =>
    href ? (
      <Link href={href} aria-label={label} title={label} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-text-secondary transition-colors hover:bg-surface-800 hover:text-text-primary">
        <Icon size={18} />
      </Link>
    ) : (
      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center text-surface-600"><Icon size={18} /></span>
    );

  const solved = items?.filter(x => x.status === 'solved').length ?? 0;
  const status = (s: PathItem['status']) => tr(s === 'solved' ? 'statusSolved' : s === 'attempted' ? 'statusAttempted' : 'statusNew');

  return (
    <div className="flex min-w-0 flex-1 items-center gap-1">
      {arrow(prev, tr('svPrev'), ChevronLeftIcon)}
      {items && items.length > 1 ? (
        <nav aria-label={t('Mavzu masalalari', 'Задачи темы', 'Topic tasks')} className="relative min-w-0 flex-1">
          <ol
            ref={track}
            onScroll={e => pathScroll.set(memory, e.currentTarget.scrollLeft)}
            className="flex min-w-0 items-center overflow-x-auto overscroll-x-contain px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((x, i) => {
              const here = refKey(x) === current;
              const nextItem = items[i + 1];
              const lessonEnds = nextItem && nextItem.module_slug !== x.module_slug;
              const linkSolved = x.status === 'solved' && nextItem?.status === 'solved';
              return (
                <Fragment key={refKey(x)}>
                  <li className="relative flex shrink-0 items-center">
                    <Link
                      href={solveHref(x)}
                      onPointerEnter={() => warm(x)}
                      onPointerLeave={cool}
                      onFocus={() => warm(x)}
                      aria-current={here ? 'step' : undefined}
                      aria-label={`${i + 1}. ${x.module_title}: ${status(x.status)}`}
                      title={`${x.module_title} · ${x.number}`}
                      className="group relative grid h-10 w-10 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      {here && <span ref={ring} aria-hidden="true" className="absolute inset-[7px] rounded-full border-2 border-cyan-400 opacity-0" />}
                      <span
                        data-dot
                        aria-hidden="true"
                        className={`num relative grid place-items-center rounded-full text-[0.6875rem] font-bold transition-[background-color,border-color,width,height] duration-300 ${
                          here
                            ? `h-7 w-7 ${x.status === 'solved' ? 'bg-success text-onaccent' : 'bg-cyan-400 text-surface-950'} shadow-[0_0_0_4px_rgb(var(--cyan-400)/0.18)]`
                            : x.status === 'solved'
                              ? 'h-4 w-4 bg-success text-onaccent group-hover:h-5 group-hover:w-5'
                              : x.status === 'attempted'
                                ? 'h-4 w-4 border-2 border-warning bg-warning/15 group-hover:h-5 group-hover:w-5'
                                : 'h-3.5 w-3.5 border-2 border-border-light bg-bg group-hover:h-[1.125rem] group-hover:w-[1.125rem] group-hover:border-cyan-400'
                        }`}
                      >
                        {here ? (
                          i + 1
                        ) : x.status === 'solved' ? (
                          <svg viewBox="0 0 12 12" width={9} height={9}><path d="M2.5 6.2 5 8.6 9.5 3.6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                  {nextItem && (
                    <li aria-hidden="true" className={`flex shrink-0 items-center ${lessonEnds ? 'gap-1' : ''}`}>
                      <span className={`block h-0.5 ${lessonEnds ? 'w-2' : 'w-1.5'} rounded-full ${linkSolved ? 'bg-success/70' : 'bg-border-light'}`} />
                      {lessonEnds && (
                        <>
                          <span className="block h-4 w-0.5 rounded-full bg-surface-500" />
                          <span className={`block h-0.5 w-2 rounded-full ${linkSolved ? 'bg-success/70' : 'bg-border-light'}`} />
                        </>
                      )}
                    </li>
                  )}
                </Fragment>
              );
            })}
          </ol>
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-bg to-transparent" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-bg to-transparent" />
        </nav>
      ) : (
        <span className="flex-1" />
      )}
      {arrow(next, tr('svNext'), ChevronRightIcon)}
      <span className="num shrink-0 pl-1 text-sm font-semibold text-text-secondary" aria-label={t(`${total} tadan ${position}-masala`, `Задача ${position} из ${total}`, `Task ${position} of ${total}`)}>
        {position}<span className="text-text-muted"> / {total}</span>
      </span>
      {items && (
        <span className="sr-only" aria-live="polite">{t(`Yechilgan: ${solved} / ${items.length}`, `Решено: ${solved} из ${items.length}`, `Solved: ${solved} of ${items.length}`)}</span>
      )}
    </div>
  );
}
