'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { pick, type Lang } from '@/lib/i18n';
import { safeStorage } from '@/lib/safeStorage';
import { PLAN_KEY, buildPlan, parseSaved, type Goal, type SavedPlan } from '@/lib/plan';
import { ChevronRightIcon, CompassIcon } from '@/components/icons';

const GOAL_LABEL: Record<Goal, Record<Lang, string>> = {
  protect: { uz: 'Oʻzimni himoya qilish', ru: 'Защитить себя', en: 'Protect myself' },
  career: { uz: 'Kiber xavfsizlikda ish', ru: 'Работа в кибербезопасности', en: 'A job in cybersecurity' },
  curious: { uz: 'Xakerlikni tushunish', ru: 'Понять, как действуют хакеры', en: 'Understand hacking' },
  study: { uz: 'Oʻqish va imtihon', ru: 'Учёба и экзамен', en: 'Study and exams' },
};

/**
 * One line on the dashboard: the plan made in /start (goal, length, the stage
 * to begin with), or, for anyone who signed up without it, the way in.
 */
export default function PlanStrip({ lang }: { lang: Lang }) {
  const t = pick(lang);
  // Read after mount: storage does not exist while the page is prerendered.
  const [saved, setSaved] = useState<SavedPlan | null | undefined>(undefined);
  useEffect(() => setSaved(parseSaved(safeStorage.get(PLAN_KEY))), []);
  if (saved === undefined) return null;

  const plan = saved ? buildPlan(saved) : null;
  return (
    <Link
      href={saved ? '/start?plan' : '/start'}
      className="league-in group mt-3 flex min-h-14 items-center gap-4 rounded-lg border border-border bg-surface-900 px-4 py-3 transition-colors hover:border-cyan-500/50 sm:px-5"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-cyan-500/10 text-cyan-300">
        <CompassIcon size={20} />
      </span>
      <span className="min-w-0 flex-1">
        {plan && saved ? (
          <>
            <span className="block text-sm font-semibold text-text-primary">
              {t('Rejangiz', 'Ваш план', 'Your plan')}: {saved.goal ? GOAL_LABEL[saved.goal][lang] : plan.milestones[0].title[lang]}
            </span>
            <span className="num mt-0.5 block text-sm text-text-secondary">
              {t(
                `${plan.weeks} hafta · kuniga ${plan.minutes} daqiqa · ${plan.milestones.length} bosqich`,
                `${plan.weeks} нед. · ${plan.minutes} мин в день · этапов: ${plan.milestones.length}`,
                `${plan.weeks} weeks · ${plan.minutes} min a day · ${plan.milestones.length} stages`,
              )}
            </span>
          </>
        ) : (
          <>
            <span className="block text-sm font-semibold text-text-primary">{t('Shaxsiy rejangizni tuzing', 'Составьте личный план', 'Build your personal plan')}</span>
            <span className="mt-0.5 block text-sm text-text-secondary">
              {t('4 ta savol, 1 daqiqa: qayerdan boshlash va har kuni nima qilish.', '4 вопроса, 1 минута: с чего начать и что делать каждый день.', '4 questions, 1 minute: where to start and what to do each day.')}
            </span>
          </>
        )}
      </span>
      <ChevronRightIcon size={18} className="shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300" />
    </Link>
  );
}
