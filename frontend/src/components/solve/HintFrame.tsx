'use client';
import { forwardRef, type ReactNode } from 'react';
import { useApp } from '@/context/AppContext';
import { BulbArt } from './art';

/**
 * The frame around the hints ladder: a bulb, a line on what hints cost
 * (nothing) and the ladder itself. The page nudges this frame after a wrong
 * answer, and the bulb's rays light up.
 */
const HintFrame = forwardRef<HTMLDivElement, { children: ReactNode; className?: string }>(function HintFrame({ children, className = '' }, ref) {
  const { lang } = useApp();
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  return (
    <div ref={ref} tabIndex={-1} className={`scroll-mt-6 rounded-xl border border-warning/25 bg-warning/[0.04] p-3.5 focus:outline-none ${className}`}>
      <div className="mb-3 flex items-center gap-3">
        <BulbArt />
        <div className="min-w-0">
          <p className="text-sm font-bold text-text-primary">{t('Qiynaldingizmi? Bosqichma-bosqich yordam', 'Застряли? Помощь по шагам', 'Stuck? Step-by-step help')}</p>
          <p className="text-xs text-text-muted">{t('Maslahat ballni kamaytirmaydi va javobni aytib qoʻymaydi.', 'Подсказка не отнимает очки и не выдаёт ответ.', 'A hint costs no points and does not give the answer away.')}</p>
        </div>
      </div>
      {children}
    </div>
  );
});

export default HintFrame;
