'use client';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { LockArt } from './art';

/**
 * The write-up while it is still locked: a vault with a padlock and one pin
 * per wrong answer that opens it, so the learner sees how close it is.
 */
export default function LockedSolution({ pins, wrong, signedOut, onBack }: { pins: number; wrong: number; signedOut: boolean; onBack: () => void }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  const left = Math.max(0, pins - wrong);
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-4 text-center">
      <LockArt pins={pins} filled={Math.min(pins, wrong)} />
      <h2 className="mt-5 text-lg font-bold tracking-tight text-text-primary">{t('Tahlil hozircha yopiq', 'Разбор пока закрыт', 'The walkthrough is still locked')}</h2>
      <p className="mt-2 max-w-[44ch] text-base text-text-secondary">{tr('svEditorialLocked')}</p>
      {!signedOut && (
        <p className="num mt-3 rounded-full bg-surface-900 px-3 py-1 text-sm font-semibold text-text-secondary">
          {t(`Ochilishiga ${left} ta xato yoki bitta toʻgʻri javob qoldi`, `До открытия: ${left} ${left === 1 ? 'ошибка' : 'ошибки'} или один верный ответ`, `Unlocks after ${left} ${left === 1 ? 'mistake' : 'mistakes'} or one right answer`)}
        </p>
      )}
      <button type="button" onClick={onBack} className="mt-5 inline-flex min-h-10 items-center rounded-lg border border-border bg-surface-900 px-4 text-sm font-semibold text-text-primary transition-colors hover:border-border-light">
        {t('Masalaga qaytish', 'Вернуться к задаче', 'Back to the task')}
      </button>
    </div>
  );
}
