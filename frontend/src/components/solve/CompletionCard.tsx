'use client';
import { useLayoutEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { countUp } from '@/lib/anime';
import { ButtonLink } from '@/components/ui';
import { ArrowRightIcon, CheckIcon, FlameIcon, TargetIcon } from '@/components/icons';
import { Coin, TrophyArt } from './art';
import { confetti } from './motion';

const COLORS = ['bg-cyan-400', 'bg-success', 'bg-warning', 'bg-cyan-300', 'bg-danger-light'];

/**
 * The finish line of a lesson or a whole topic: a trophy, confetti, and the
 * numbers of the run (solved, right first time, points, best combo), then the
 * way back to the topic and on to the next one.
 */
export default function CompletionCard({
  scope,
  title,
  solved,
  total,
  firstPct,
  points,
  best,
  topicHref,
  nextTopic,
}: {
  scope: 'topic' | 'lesson';
  title: string;
  solved: number;
  total: number;
  /** Right on the first try this session, in percent; null when nothing was tried. */
  firstPct: number | null;
  points: number;
  best: number;
  topicHref: string;
  nextTopic: { title: string; href: string } | null;
}) {
  const { lang } = useApp();
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    confetti(root.current);
    countUp(root.current);
  }, []);

  const stats = [
    { Icon: CheckIcon, tone: 'text-success bg-success/15', label: t('Yechildi', 'Решено', 'Solved'), value: solved, suffix: ` / ${total}` },
    { Icon: TargetIcon, tone: 'text-cyan-300 bg-cyan-400/15', label: t('Birinchi urinishda', 'С первой попытки', 'First try'), value: firstPct, suffix: '%' },
    { Icon: null, tone: 'bg-warning/15', label: t('Ball (sessiya)', 'Очки (сессия)', 'Points (session)'), value: points, suffix: '' },
    { Icon: FlameIcon, tone: 'text-warning bg-warning/15', label: t('Eng uzun seriya', 'Лучшая серия', 'Best streak'), value: best, suffix: '' },
  ];

  return (
    <section ref={root} role="status" className="relative overflow-hidden rounded-2xl border border-warning/30 bg-gradient-to-b from-warning/[0.09] via-surface-900 to-surface-900 p-5 sm:p-6">
      <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-16 h-0 w-0">
        {Array.from({ length: 28 }, (_, i) => (
          <span key={i} data-anim="confetti" className={`absolute -left-1 -top-1 opacity-0 ${COLORS[i % COLORS.length]} ${i % 3 ? 'h-2.5 w-1.5 rounded-sm' : 'h-2 w-2 rounded-full'}`} />
        ))}
      </span>
      <div className="relative flex flex-col items-center text-center">
        <TrophyArt />
        <p className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-warning">
          {scope === 'topic' ? t('Mavzu yakunlandi', 'Тема пройдена', 'Topic complete') : t('Dars yakunlandi', 'Урок пройден', 'Lesson complete')}
        </p>
        <h2 className="mt-1 text-xl font-extrabold tracking-tight text-text-primary sm:text-2xl">{title}</h2>
        <p className="mt-1.5 max-w-[42ch] text-sm text-text-secondary">
          {scope === 'topic'
            ? t('Barcha masalalar yechildi. Bilimingizni keyingi mavzuda sinab koʻring.', 'Все задачи решены. Проверьте себя в следующей теме.', 'All tasks solved. Test yourself in the next topic.')
            : t('Bu darsning barcha masalalari yechildi. Davom etamizmi?', 'Все задачи этого урока решены. Продолжим?', 'All tasks in this lesson are solved. Continue?')}
        </p>
      </div>
      <dl className="relative mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {stats.map(s => (
          <div key={s.label} data-anim="stat" className="flex flex-col items-center rounded-xl border border-border bg-surface-950/60 px-2 py-3">
            <span aria-hidden="true" className={`order-1 grid h-8 w-8 place-items-center rounded-full ${s.tone}`}>
              {s.Icon ? <s.Icon size={16} /> : <Coin size={18} />}
            </span>
            <dt className="order-3 text-xs font-medium text-text-muted">{s.label}</dt>
            <dd className="num order-2 mt-1.5 text-xl font-extrabold text-text-primary">
              {s.value === null ? '–' : <span data-count={s.value} data-suffix={s.suffix}>{`${s.value}${s.suffix}`}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <div className="relative mt-5 flex flex-wrap justify-center gap-2.5">
        {nextTopic && (
          <ButtonLink href={nextTopic.href}>
            {t('Keyingi mavzu', 'Следующая тема', 'Next topic')}: {nextTopic.title} <ArrowRightIcon size={17} />
          </ButtonLink>
        )}
        <ButtonLink href={topicHref} variant="secondary">{t('Mavzuga qaytish', 'Вернуться к теме', 'Back to topic')}</ButtonLink>
      </div>
    </section>
  );
}
