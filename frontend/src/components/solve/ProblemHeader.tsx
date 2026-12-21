'use client';
import { useLayoutEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { pointsCount } from '@/lib/plural';
import { DIFF_KEY, TYPE_KEY } from '@/lib/practice';
import type { ProblemDetail } from '@/lib/api';
import { CheckIcon, ManyAnswersIcon, MatchIcon, OneAnswerIcon, OrderIcon, TrueFalseIcon, TypeIcon } from '@/components/icons';
import { Coin } from './art';
import { growMeters } from './motion';

const TYPE_ICON = { mc: OneAnswerIcon, multi: ManyAnswersIcon, tf: TrueFalseIcon, match: MatchIcon, order: OrderIcon, input: TypeIcon } as const;
const LEVEL = { beginner: 1, intermediate: 2, advanced: 3 } as const;
const TONE = { 1: ['bg-success', 'text-success'], 2: ['bg-warning', 'text-warning'], 3: ['bg-danger', 'text-danger'] } as const;

/**
 * The problem's passport, read at a glance: lesson and number, then the type
 * with its icon, difficulty as a three-bar gauge, points as a coin and how
 * many learners solve it as a small meter. Each value is also written out, so
 * colour and shape are never the only cue.
 */
export default function ProblemHeader({ p }: { p: ProblemDetail }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  const root = useRef<HTMLDivElement>(null);
  const level = LEVEL[p.difficulty];
  const [bar, text] = TONE[level];
  const Icon = TYPE_ICON[p.type];

  useLayoutEffect(() => {
    growMeters(root.current);
  }, []);

  const chip = 'inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-surface-900 px-2.5 text-xs font-semibold';
  return (
    <div ref={root}>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-wide text-text-muted">
        <span className="truncate">{p.module_title}</span>
        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-surface-500" />
        <span className="num">{t(`${p.number}-savol`, `Вопрос ${p.number}`, `Question ${p.number}`)}</span>
        {p.module_kind === 'checkpoint' && (
          <span className="rounded-full bg-cyan-400/10 px-2 py-0.5 text-[0.6875rem] text-cyan-300">{t('Nazorat ishi', 'Контрольная', 'Quiz')}</span>
        )}
      </p>
      <ul className="mt-3 flex flex-wrap items-center gap-2" aria-label={t('Masala haqida', 'О задаче', 'About the task')}>
        <li className={`${chip} text-text-secondary`}>
          <span className="grid h-5 w-5 place-items-center rounded-md bg-cyan-400/15 text-cyan-300"><Icon size={13} /></span>
          {tr(TYPE_KEY[p.type])}
        </li>
        <li className={`${chip} ${text}`}>
          <span aria-hidden="true" className="flex h-3.5 items-end gap-[2px]">
            {[1, 2, 3].map(i => (
              <span key={i} className="flex h-full items-end">
                <span data-anim="bar" className={`block w-[4px] origin-bottom rounded-[1.5px] ${i <= level ? bar : 'bg-border-light'}`} style={{ height: `${30 + i * 23}%` }} />
              </span>
            ))}
          </span>
          {tr(DIFF_KEY[p.difficulty])}
        </li>
        <li className={`${chip} border-warning/30 bg-warning/10 text-warning`}>
          <span data-anim="coin" className="inline-grid"><Coin size={16} /></span>
          <span className="num">{pointsCount(p.points, lang)}</span>
        </li>
        {p.success_rate !== null && (
          <li className={`${chip} text-text-secondary`} title={t('Shu masalani yechgan oʻquvchilar ulushi', 'Доля учеников, решивших эту задачу', 'Share of learners who solved this task')}>
            <span aria-hidden="true" className="h-1.5 w-12 overflow-hidden rounded-full bg-surface-700">
              <span data-anim="meter" className="block h-full origin-left rounded-full bg-cyan-400" style={{ width: `${Math.max(4, Math.min(100, p.success_rate))}%` }} />
            </span>
            <span className="num">{fill(tr('prRate'), { n: p.success_rate })}</span>
          </li>
        )}
        {p.status === 'solved' && (
          <li className={`${chip} border-success/40 bg-success/10 text-success`}>
            <CheckIcon size={13} /> {tr('statusSolved')}
          </li>
        )}
      </ul>
    </div>
  );
}
