'use client';
import { useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { FlameIcon } from '@/components/icons';
import { Coin } from './art';
import { comboBreak, comboUp, popIn } from './motion';
import { lastEvent, useSession } from './session';

/**
 * This session at a glance, in the top bar: points earned so far and the
 * combo (answers right on the first try, in a row). The combo chip springs
 * and glows as it grows, heats up from three on, and droops when it breaks.
 */
export default function SessionStats() {
  const { lang } = useApp();
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  const s = useSession();
  const chip = useRef<HTMLSpanElement>(null);
  const floater = useRef<HTMLSpanElement>(null);
  const coin = useRef<HTMLSpanElement>(null);
  const handled = useRef(lastEvent?.at ?? 0);

  // Only a check made just now animates; arriving on a page with a combo does not.
  useEffect(() => {
    const e = lastEvent;
    if (!e || e.at === handled.current || Date.now() - e.at > 1500) return;
    handled.current = e.at;
    if (e.combo === 'up') comboUp(chip.current, floater.current);
    else if (e.combo === 'break') comboBreak(chip.current);
    if (e.points) popIn(coin.current);
  }, [s]);

  const hot = s.combo >= 3;
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <span
        title={t('Shu sessiyada olingan ballar', 'Очки за эту сессию', 'Points this session')}
        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-warning/25 bg-warning/10 pl-1.5 pr-2.5 text-sm font-bold text-warning"
      >
        <span ref={coin} className="inline-grid"><Coin size={18} /></span>
        <span className="num">{s.points}</span>
        <span className="sr-only">{t('ball shu sessiyada', 'очков за сессию', 'points this session')}</span>
      </span>
      <span className="relative inline-flex">
        <span
          ref={chip}
          title={t('Birinchi urinishda ketma-ket toʻgʻri javoblar', 'Верно с первой попытки подряд', 'Right on the first try in a row')}
          className={`inline-flex h-8 items-center gap-1 rounded-full border pl-1.5 pr-2.5 text-sm font-bold transition-colors duration-300 ${
            hot
              ? 'border-warning/60 bg-warning/20 text-warning shadow-[0_0_14px_rgb(var(--warning)/0.35)]'
              : s.combo > 0
                ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
                : 'border-border bg-surface-900 text-text-muted'
          }`}
        >
          <FlameIcon size={17} className={hot ? 'text-warning' : ''} />
          <span className="num">×{s.combo}</span>
          <span className="sr-only">{t('ketma-ket birinchi urinishda', 'подряд с первой попытки', 'in a row on the first try')}</span>
        </span>
        <span ref={floater} aria-hidden="true" className="num pointer-events-none absolute -top-3 right-0 text-xs font-extrabold text-warning opacity-0">+1</span>
      </span>
    </div>
  );
}
