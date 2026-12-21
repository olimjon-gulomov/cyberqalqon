import type { Lang } from './i18n';

/** Russian picks one of three noun forms by the number: 1 вопрос, 2-4 вопроса,
 *  5+ вопросов (11-14 always take the third). Uzbek keeps the singular after a
 *  number ("4 savol"), so it has one form. English has one and other. */
export function ruForm(n: number, [one, few, many]: readonly [string, string, string]): string {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return few;
  return many;
}

/** "1 question" / "4 questions". */
export const enForm = (n: number, one: string, other: string) => (Math.abs(n) === 1 ? one : other);

/** "4 вопроса" / "4 savol" / "4 questions". */
export function questionCount(n: number, lang: Lang): string {
  if (lang === 'en') return `${n} ${enForm(n, 'question', 'questions')}`;
  return `${n} ${lang === 'ru' ? ruForm(n, ['вопрос', 'вопроса', 'вопросов']) : 'savol'}`;
}

/** "6 dars qoldi" / "Осталось 6 уроков" / "6 lessons left": what still stands
 *  between the learner and a locked assessment. */
export function lessonsLeft(n: number, lang: Lang): string {
  if (lang === 'en') return `${n} ${enForm(n, 'lesson', 'lessons')} left`;
  return lang === 'ru'
    ? `Осталось ${n} ${ruForm(n, ['урок', 'урока', 'уроков'])}`
    : `${n} dars qoldi`;
}

/** "35 очков" / "35 ball" / "35 points". */
export function pointsCount(n: number, lang: Lang): string {
  if (lang === 'en') return `${n} ${enForm(n, 'point', 'points')}`;
  return `${n} ${lang === 'ru' ? ruForm(n, ['очко', 'очка', 'очков']) : 'ball'}`;
}
