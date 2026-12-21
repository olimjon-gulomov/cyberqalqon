'use client';
import { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import type { ActivityDay } from '@/lib/api';
import { buildGrid, currentRun } from '@/lib/activity';

// Intensity 0-4 as an opacity of the accent over the neutral base.
const FILL = [
  'rgb(var(--surface-700))',
  'rgb(var(--cyan-400) / 0.28)',
  'rgb(var(--cyan-400) / 0.5)',
  'rgb(var(--cyan-400) / 0.75)',
  'rgb(var(--cyan-400))',
];

/**
 * Graded answers per day for the last weeks, like a contribution graph. It is
 * a summary, not a data table: the container carries one text alternative and
 * the cells are decorative.
 */
export default function ActivityMap({ activity, today }: { activity: ActivityDay[]; today: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const weeks = useWeeks();
  const grid = buildGrid(activity, today, weeks);
  const cells = grid.flat();
  const activeDays = cells.filter(c => c.answers > 0).length;
  const run = currentRun(activity, today);
  const summary = `${tr('activityActive')}: ${activeDays}, ${tr('activityRun')}: ${run}`;
  // On a phone the quarter stretches across the card instead of leaving a
  // third of it empty; wider screens keep fixed 16px cells and more weeks.
  const fluid = weeks <= 13;

  return (
    <div>
      <div
        role="img"
        aria-label={summary}
        className={`grid gap-1 ${fluid ? 'w-full max-w-md' : 'w-max'}`}
        style={{
          gridTemplateColumns: `repeat(${weeks}, ${fluid ? 'minmax(0, 1fr)' : '16px'})`,
          gridTemplateRows: fluid ? undefined : 'repeat(7, 16px)',
          gridAutoFlow: 'column',
        }}
      >
        {cells.map((c, i) => (
          <span
            key={c.day}
            style={{ background: c.future ? 'transparent' : FILL[c.level], ['--col' as string]: Math.floor(i / 7) } as React.CSSProperties}
            title={c.future ? undefined : `${c.day}: ${c.answers}`}
            className={`cell-in rounded-[3px] ${fluid ? 'aspect-square w-full' : 'h-4 w-4'}`}
          />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end text-xs text-text-muted">
        <span aria-hidden="true" className="flex items-center gap-1">
          {tr('activityLess')}
          {FILL.map((f, i) => (
            <span key={i} className="h-2.5 w-2.5 rounded-[2px]" style={{ background: f }} />
          ))}
          {tr('activityMore')}
        </span>
      </div>
    </div>
  );
}

// As much history as fits without scrolling: ten months on wide desktops, half
// a year on tablets and laptops, one quarter on phones.
function useWeeks() {
  const [weeks, setWeeks] = useState(13);
  useEffect(() => {
    const sm = window.matchMedia('(min-width: 640px)');
    const xl = window.matchMedia('(min-width: 1280px)');
    const apply = () => setWeeks(xl.matches ? 44 : sm.matches ? 26 : 13);
    apply();
    sm.addEventListener('change', apply);
    xl.addEventListener('change', apply);
    return () => {
      sm.removeEventListener('change', apply);
      xl.removeEventListener('change', apply);
    };
  }, []);
  return weeks;
}
