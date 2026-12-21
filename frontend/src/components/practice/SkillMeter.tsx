'use client';
import { useLayoutEffect, useRef } from 'react';
import { spring, stagger } from 'animejs';
import { play } from '@/lib/anime';
import { useApp } from '@/context/AppContext';
import { makeT, type Lang } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { pointsCount } from '@/lib/plural';
import type { SkillTotals } from '@/lib/api';
import { StarIcon } from '@/components/icons';

/**
 * Five stars, earned ones filled. With `animate`, the earned stars spring in
 * one after another as the row mounts (once; still under reduced motion).
 */
export function Stars({ n, size = 16, className = '', animate = false }: { n: number; size?: number; className?: string; animate?: boolean }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!animate || !ref.current) return;
    play(ref.current.querySelectorAll('[data-star="on"]'), { scale: [0.2, 1], rotate: [-70, 0], ease: spring({ bounce: 0.55, duration: 620 }), delay: stagger(90, { start: 220 }) }, 2200);
  }, [animate, n]);
  return (
    <span ref={ref} role="img" aria-label={fill(tr('prStars'), { n })} className={`inline-flex gap-0.5 ${className}`}>
      {[0, 1, 2, 3, 4].map(i => (
        <span key={i} data-star={i < n ? 'on' : 'off'} className="inline-flex">
          <StarIcon size={size} filled={i < n} className={i < n ? 'text-warning drop-shadow-[0_0_6px_rgb(var(--warning)/0.45)]' : 'text-surface-500'} />
        </span>
      ))}
    </span>
  );
}

/** "Ещё 35 очков до 1-й звезды", or the all-done line. */
export function toNextStar(t: SkillTotals, lang: Lang): string {
  const tr = makeT(lang);
  if (t.next_at === null) return tr('prAllStars');
  return fill(tr('prToStar'), { p: pointsCount(t.next_at - t.points, lang), n: t.stars + 1 });
}

/** Distance to the next star: the bar runs from the last star to the next one. */
export default function SkillMeter({ totals, label }: { totals: SkillTotals; label: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const bar = useRef<HTMLSpanElement>(null);
  const from = totals.prev_at;
  const to = totals.next_at ?? totals.points_max;
  const share = totals.next_at === null ? 1 : (totals.points - from) / Math.max(1, to - from);
  useLayoutEffect(() => {
    play(bar.current, { scaleX: [0, 1], duration: 1100, ease: 'outExpo', delay: 300 }, 2000);
  }, [share]);
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <Stars n={totals.stars} size={22} animate />
        <span className="num text-sm text-text-secondary">
          <span className="font-bold text-text-primary">{totals.points}</span> / {pointsCount(totals.points_max, lang)}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={from}
        aria-valuemax={to}
        aria-valuenow={totals.points}
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-700"
      >
        {/* The width is the share; the inner bar only sweeps in, so the end state is the CSS. */}
        <span className="block h-full transition-[width] duration-700 ease-spring" style={{ width: `${Math.max(0, Math.min(1, share)) * 100}%` }}>
          <span ref={bar} className="block h-full origin-left rounded-full bg-gradient-to-r from-warning-dark to-warning shadow-[0_0_10px_rgb(var(--warning)/0.5)]" />
        </span>
      </div>
      <p className="mt-2 flex flex-wrap justify-between gap-x-4 text-sm text-text-secondary">
        <span>{toNextStar(totals, lang)}</span>
        <span className="text-text-muted">{fill(tr('prSolvedOf'), { n: totals.solved, m: totals.total })}</span>
      </p>
    </div>
  );
}
