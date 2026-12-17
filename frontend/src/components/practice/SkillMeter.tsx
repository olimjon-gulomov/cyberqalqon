'use client';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { pointsCount } from '@/lib/plural';
import type { SkillTotals } from '@/lib/api';
import { StarIcon } from '@/components/icons';

/** Five stars, earned ones filled. */
export function Stars({ n, size = 16, className = '' }: { n: number; size?: number; className?: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  return (
    <span role="img" aria-label={fill(tr('prStars'), { n })} className={`inline-flex gap-0.5 ${className}`}>
      {[0, 1, 2, 3, 4].map(i => (
        <StarIcon key={i} size={size} filled={i < n} className={i < n ? 'text-warning' : 'text-surface-500'} />
      ))}
    </span>
  );
}

/** "Ещё 35 очков до 1-й звезды", or the all-done line. */
export function toNextStar(t: SkillTotals, lang: 'uz' | 'ru'): string {
  const tr = makeT(lang);
  if (t.next_at === null) return tr('prAllStars');
  return fill(tr('prToStar'), { p: pointsCount(t.next_at - t.points, lang), n: t.stars + 1 });
}

/** Distance to the next star: the bar runs from the last star to the next one. */
export default function SkillMeter({ totals, label }: { totals: SkillTotals; label: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const from = totals.prev_at;
  const to = totals.next_at ?? totals.points_max;
  const share = totals.next_at === null ? 1 : (totals.points - from) / Math.max(1, to - from);
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <Stars n={totals.stars} size={22} />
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
        className="mt-3 h-2 overflow-hidden rounded-full bg-surface-700"
      >
        <span className="block h-full origin-left rounded-full bg-warning transition-transform duration-700 ease-spring" style={{ transform: `scaleX(${share})` }} />
      </div>
      <p className="mt-2 flex flex-wrap justify-between gap-x-4 text-sm text-text-secondary">
        <span>{toNextStar(totals, lang)}</span>
        <span className="text-text-muted">{fill(tr('prSolvedOf'), { n: totals.solved, m: totals.total })}</span>
      </p>
    </div>
  );
}
