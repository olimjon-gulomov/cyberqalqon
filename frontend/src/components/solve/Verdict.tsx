'use client';
import { useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import SolvedBurst from '@/components/lesson/SolvedBurst';
import { BookIcon, CloseIcon, FlameIcon, LightbulbIcon } from '@/components/icons';
import { popIn } from './motion';

/**
 * The verdicts of the solve screen. The burst, the card lift and the shake
 * are played by the page on the answer card; these panels only add what is
 * theirs (the burst badge, the counter springing), so no effect plays twice.
 */

/** Right: the burst with its XP flight, the combo and the explanation. */
export function CorrectPanel({ xp, explain, combo, firstTry }: { xp: number; explain?: string; combo: number; firstTry: boolean }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  return (
    <section className="rise-in relative overflow-hidden rounded-xl border border-success/40 bg-success/[0.07] p-4">
      <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-success/10 blur-2xl" />
      <div className="relative flex items-center gap-3.5">
        <SolvedBurst xp={xp} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-extrabold tracking-tight text-success">{tr('correctTitle')}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-secondary">
            {firstTry && <span>{t('Birinchi urinishdayoq', 'С первой попытки', 'First try')}</span>}
            {combo >= 2 && (
              <span className="num inline-flex items-center gap-1 font-bold text-warning">
                <FlameIcon size={15} /> {t(`${combo} ta ketma-ket`, `${combo} подряд`, `${combo} in a row`)}
              </span>
            )}
          </p>
        </div>
      </div>
      {explain && (
        <p className="relative mt-3 border-t border-success/20 pt-3 text-sm leading-relaxed text-text-secondary">
          <span className="font-semibold text-text-primary">{tr('whyLabel')} </span>
          {explain}
        </p>
      )}
    </section>
  );
}

/**
 * Wrong: what happened, the attempts counter (it springs on each new
 * attempt), pins for the tries left before the write-up opens, and a way to
 * the hints, the lesson or the write-up.
 */
export function WrongPanel({
  attempts,
  pins,
  open,
  onHint,
  onLesson,
  onEditorial,
}: {
  /** Wrong answers so far (all sessions). */
  attempts: number;
  /** Wrong answers that open the write-up. */
  pins: number;
  open: boolean;
  onHint: (() => void) | null;
  onLesson: () => void;
  onEditorial: () => void;
}) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    popIn(count.current, 0.7);
  }, [attempts]);

  const left = Math.max(0, pins - attempts);
  const btn = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition-colors';
  return (
    <section className="rise-in rounded-xl border border-danger/40 bg-danger/[0.07] p-4">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-danger/15 text-danger"><CloseIcon size={18} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-danger">{tr('wrongTitle')}</p>
          <p className="mt-0.5 text-sm text-text-secondary">
            {open ? tr('svTryOrRead') : t(`Yana ${left} ta xatodan keyin tahlil ochiladi. Avval maslahatni koʻring.`, `Ещё ${left} ошибк${left === 1 ? 'а' : 'и'}, и откроется разбор. Сначала загляните в подсказку.`, `${left} more ${left === 1 ? 'mistake' : 'mistakes'} and the walkthrough unlocks. Check the hint first.`)}
          </p>
        </div>
        <span className="flex shrink-0 flex-col items-center rounded-lg bg-surface-900 px-2.5 py-1.5">
          <span ref={count} className="num inline-block text-lg font-extrabold leading-none text-text-primary">{attempts}</span>
          <span className="mt-0.5 text-[0.6875rem] font-semibold text-text-muted">{t('xatolar', 'ошибки', 'mistakes')}</span>
        </span>
      </div>
      {!open && (
        <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: pins }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i < attempts ? 'bg-danger' : 'bg-surface-700'}`} />
          ))}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {onHint && (
          <button type="button" onClick={onHint} className={`${btn} border-warning/40 bg-warning/10 text-warning hover:bg-warning/20`}>
            <LightbulbIcon size={16} /> {t('Maslahat olish', 'Взять подсказку', 'Take a hint')}
          </button>
        )}
        <button type="button" onClick={onLesson} className={`${btn} border-border bg-surface-900 text-text-secondary hover:text-text-primary`}>
          <BookIcon size={16} /> {tr('prLesson')}
        </button>
        {open && (
          <button type="button" onClick={onEditorial} className={`${btn} border-border bg-surface-900 text-text-secondary hover:text-text-primary`}>
            {tr('svEditorial')}
          </button>
        )}
      </div>
    </section>
  );
}
