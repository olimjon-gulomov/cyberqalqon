'use client';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { pointsCount } from '@/lib/plural';
import type { SkillTotals } from '@/lib/api';
import { Stars, toNextStar } from '@/components/practice/SkillMeter';
import { Coin } from './art';

/** What a first solve earned: the points, the skill's stars, how far the next one is. */
export default function SolvedNote({ points, before, totals, skill }: { points: number; before: number; totals: SkillTotals; skill: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const star = totals.stars > before;
  return (
    <div role="status" className="rise-in flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-warning/25 bg-warning/[0.08] px-4 py-3.5">
      <Stars n={totals.stars} size={22} className={star ? 'pop-in' : ''} />
      <p className="min-w-0 flex-1 text-sm text-text-secondary">
        <span className="flex items-center gap-1.5 text-base font-bold text-text-primary"><Coin size={18} className="pop-in" />{star ? `${tr('svNewStar')} ` : ''}+{pointsCount(points, lang)}</span>
        {skill} · {toNextStar(totals, lang)}
      </p>
    </div>
  );
}
