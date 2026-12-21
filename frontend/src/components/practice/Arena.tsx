'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { stagger } from 'animejs';
import { useApp } from '@/context/AppContext';
import { makeT, type Lang } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { pointsCount } from '@/lib/plural';
import { appDayKey } from '@/lib/appday';
import { safeStorage } from '@/lib/safeStorage';
import { countUp, loop, play } from '@/lib/anime';
import { fetchChallenge, fetchProblem, type ExerciseType, type Skill } from '@/lib/api';
import { DIFF_KEY, TYPE_KEY, challengeHref, codeHref, solveHref, topicHref } from '@/lib/practice';
import { ButtonLink, DifficultyTag, type DifficultyLevel } from '@/components/ui';
import { ArrowRightIcon, CheckIcon, ChevronRightIcon, FlameIcon, SearchIcon, StarIcon, TargetIcon } from '@/components/icons';
import { toNextStar } from './SkillMeter';
import DomainArt from './DomainArt';
import { ProgressRing, TypeGlyph, pick } from './parts';

export const hrefOf = (s: Skill) => (s.kind === 'code' ? codeHref(s.slug) : topicHref(s.slug));
export const nextOf = (s: Skill) => (!s.next ? null : s.kind === 'code' ? challengeHref(s.next) : solveHref(s.next));

interface NextTask {
  title: string;
  level: DifficultyLevel;
  points: number;
  type?: ExerciseType;
}

/** The title of a skill's next task, fetched for the featured card only. */
function useNextTask(skill: Skill | undefined, lang: Lang) {
  const [task, setTask] = useState<NextTask | null | undefined>(undefined);
  const key = !skill?.next ? '' : typeof skill.next === 'string' ? skill.next : `${skill.next.module_slug}/${skill.next.exercise_id}`;
  useEffect(() => {
    if (!skill?.next) return;
    let alive = true;
    setTask(undefined);
    const load: Promise<NextTask> =
      typeof skill.next === 'string'
        ? fetchChallenge(skill.next, lang).then(({ challenge: c }) => ({ title: c.title, level: c.difficulty, points: c.points }))
        : fetchProblem(skill.next.module_slug, skill.next.exercise_id, lang).then(({ problem: p }) => ({ title: p.question, level: p.difficulty, points: p.points, type: p.type }));
    load.then(t => alive && setTask(t)).catch(() => alive && setTask(null));
    return () => {
      alive = false;
    };
    // The key names the task; the skill object is new on every fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, lang]);
  return task;
}

/**
 * The arena's head: where the learner stands across every skill, the search,
 * and one big illustrated card with the task to do next.
 */
export function ArenaHero({ skills, featured }: { skills: Skill[]; featured?: Skill }) {
  const { lang, user } = useApp();
  const tr = makeT(lang);
  const t = pick(lang);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const root = useRef<HTMLElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const next = useNextTask(featured, lang);

  const solved = skills.reduce((n, s) => n + s.solved, 0);
  const total = skills.reduce((n, s) => n + s.total, 0);
  const stars = skills.reduce((n, s) => n + s.stars, 0);
  const points = skills.reduce((n, s) => n + s.points, 0);
  const pct = total ? Math.round((solved / total) * 100) : 0;

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    play(el.querySelectorAll('[data-anim="rise"]'), { opacity: [0, 1], translate: ['0px 16px', '0px 0px'], duration: 700, delay: stagger(90, { start: 80 }), ease: 'outExpo' }, 2200);
    countUp(el);
  }, []);
  useEffect(() => loop(glow.current, { opacity: [0.35, 0.85, 0.35], scale: [0.97, 1.05, 0.97], duration: 2600, ease: 'inOutSine' }), [featured?.slug]);

  return (
    <header ref={root} className="relative overflow-hidden rounded-2xl border border-border bg-surface-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgb(var(--border))_1px,transparent_1px),linear-gradient(90deg,rgb(var(--border))_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_72%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

      <div className="relative grid grid-cols-1 gap-x-10 gap-y-7 px-5 pb-6 pt-7 sm:px-8 sm:pt-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="min-w-0">
          <p data-anim="rise" className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-400/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-cyan-300">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inset-0 rounded-full bg-cyan-400 motion-safe:animate-ping" />
              <span className="relative h-2 w-2 rounded-full bg-cyan-400" />
            </span>
            {t('Mashq arenasi', 'Арена практики', 'Practice arena')}
          </p>
          <h1 data-anim="rise" className="mt-3 text-3xl font-bold tracking-tight text-text-primary sm:text-5xl">{tr('navPractice')}</h1>
          <p data-anim="rise" className="mt-3 max-w-[56ch] text-base leading-relaxed text-text-secondary sm:text-lg">{tr('prSubtitle')}</p>
          <form
            data-anim="rise"
            role="search"
            className="relative mt-5 w-full max-w-md"
            onSubmit={e => {
              e.preventDefault();
              if (query.trim()) router.push(`/problems/topic?q=${encodeURIComponent(query.trim())}`);
            }}
          >
            <SearchIcon size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label={tr('problemSearch')} placeholder={tr('problemSearchPlaceholder')} className="input-base h-12 pl-10 text-base" />
          </form>
        </div>

        <div data-anim="rise" className="flex items-center gap-4 sm:flex-wrap sm:gap-6">
          <ProgressRing value={solved} max={total} size={128} stroke={9}>
            <span>
              <span key={pct} className="num block text-3xl font-bold leading-none text-text-primary" data-count={pct} data-suffix="%">{pct}%</span>
              <span className="mt-1 block text-[0.6875rem] font-semibold uppercase tracking-wider text-text-muted">{t('yechildi', 'решено', 'solved')}</span>
            </span>
          </ProgressRing>
          <ul className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:flex-none sm:gap-2.5">
            <li className="flex items-center gap-3 rounded-lg border border-border bg-surface-950/60 px-3.5 py-2.5">
              <TargetIcon size={20} className="text-success" />
              <div>
                <p className="text-xs text-text-muted">{t('Masalalar', 'Задачи', 'Tasks')}</p>
                <p className="num text-base font-bold text-text-primary"><span key={solved} data-count={solved}>{solved}</span><span className="text-text-muted"> / {total}</span></p>
              </div>
            </li>
            <li className="flex items-center gap-3 rounded-lg border border-border bg-surface-950/60 px-3.5 py-2.5">
              <StarIcon size={20} filled className="text-warning" />
              <div>
                <p className="text-xs text-text-muted">{t('Yulduzlar', 'Звёзды', 'Stars')}</p>
                <p className="num text-base font-bold text-text-primary"><span key={stars} data-count={stars}>{stars}</span><span className="text-text-muted"> / {skills.length * 5}</span></p>
              </div>
            </li>
            <li className="flex items-center gap-3 rounded-lg border border-border bg-surface-950/60 px-3.5 py-2.5">
              <FlameIcon size={20} className="text-cyan-300" />
              <div>
                <p className="text-xs text-text-muted">{t('Ballar', 'Очки', 'Points')}</p>
                <p className="num text-base font-bold text-text-primary"><span key={points} data-count={points}>{points}</span></p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {!user && (
        <p className="relative mx-5 -mt-1 mb-4 text-sm text-text-muted sm:mx-8">
          {t('Natijalar saqlanishi uchun ', 'Чтобы прогресс сохранялся, ', 'To keep your progress, ')}
          <Link href="/auth" className="font-semibold text-cyan-300 hover:underline">{t('hisobingizga kiring', 'войдите в аккаунт', 'sign in')}</Link>.
        </p>
      )}

      {featured && nextOf(featured) && (
        <section data-anim="rise" data-art-host aria-labelledby="next-h" className="relative mx-3 mb-3 grid grid-cols-1 overflow-hidden rounded-xl border border-cyan-500/35 bg-surface-950/80 shadow-[0_24px_60px_-30px_rgb(var(--cyan-400)/0.55)] sm:mx-4 sm:mb-4 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <div className="relative h-44 border-b border-border bg-gradient-to-br from-cyan-400/10 via-transparent to-transparent px-6 py-4 sm:h-52 md:h-auto md:min-h-[15rem] md:border-b-0 md:border-r">
            <DomainArt slug={featured.slug} animated />
          </div>
          <div className="flex min-w-0 flex-col justify-center gap-3 p-5 sm:p-7">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300">
              <TargetIcon size={17} /> {tr(featured.solved ? 'prContinue' : 'prStartHere')}
              <span className="text-text-muted">·</span>
              <span className="truncate text-text-secondary">{featured.title}</span>
            </p>
            <h2 id="next-h" className="line-clamp-3 text-xl font-bold leading-snug tracking-tight text-text-primary sm:text-2xl">
              {next === undefined ? <span aria-hidden="true" className="skeleton block h-7 w-4/5 rounded-lg" /> : next?.title ?? featured.title}
            </h2>
            {next && (
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-text-muted">
                <span className="inline-flex items-center gap-2">
                  <TypeGlyph type={featured.kind === 'code' ? undefined : next.type} size={26} />
                  {featured.kind === 'code' ? (featured.slug === 'sql' ? 'SQL' : 'Python') : next.type && tr(TYPE_KEY[next.type])}
                </span>
                <DifficultyTag level={next.level} label={tr(DIFF_KEY[next.level])} />
                <span className="num">{pointsCount(next.points, lang)}</span>
              </p>
            )}
            <div className="max-w-md">
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-700">
                <span className="block h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-300" style={{ width: `${featured.total ? (featured.solved / featured.total) * 100 : 0}%` }} />
              </div>
              <p className="mt-1.5 flex flex-wrap justify-between gap-x-4 text-xs text-text-muted">
                <span>{fill(tr('prSolvedOf'), { n: featured.solved, m: featured.total })}</span>
                <span>{toNextStar(featured, lang)}</span>
              </p>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <span className="relative inline-flex max-sm:w-full">
                <span ref={glow} aria-hidden="true" className="absolute -inset-1.5 rounded-xl bg-cyan-400/40 opacity-60 blur-lg" />
                <ButtonLink href={nextOf(featured)!} size="lg" className="relative max-sm:w-full">
                  {tr('prSolveNext')} <ArrowRightIcon size={18} />
                </ButtonLink>
              </span>
              <Link href={hrefOf(featured)} className="inline-flex min-h-11 items-center gap-1 px-1 text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary">
                {t('Barcha masalalar', 'Все задачи', 'All tasks')} <ChevronRightIcon size={15} />
              </Link>
            </div>
          </div>
        </section>
      )}
    </header>
  );
}

/** FNV-1a: a stable number for a string, so the day's picks never shuffle. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

interface Mission {
  slugs: string[];
  /** Solved count of each skill when the day's mission was drawn. */
  base: Record<string, number>;
}

/**
 * Today's five: one open task from each of five skills, drawn by the date.
 * The draw and the starting counts are kept for the day, so a skill counts
 * as done once something new in it is solved.
 */
function useMission(skills: Skill[], who: string): Mission | null {
  const [mission, setMission] = useState<Mission | null>(null);
  useEffect(() => {
    const day = appDayKey();
    const key = `cq-mission:${who}:${day}`;
    const known = new Set(skills.map(s => s.slug));
    try {
      const saved = JSON.parse(safeStorage.get(key) ?? 'null') as Mission | null;
      if (saved && Array.isArray(saved.slugs) && saved.slugs.length && saved.slugs.every(s => known.has(s))) {
        setMission(saved);
        return;
      }
    } catch {
      /* a broken entry is drawn again */
    }
    const slugs = skills
      .filter(s => s.next)
      .sort((a, b) => hash(day + a.slug) - hash(day + b.slug))
      .slice(0, 5)
      .map(s => s.slug);
    const next = { slugs, base: Object.fromEntries(slugs.map(s => [s, skills.find(x => x.slug === s)!.solved])) };
    if (slugs.length) safeStorage.set(key, JSON.stringify(next));
    setMission(next);
  }, [skills, who]);
  return mission;
}

/** "Quick 5": today's mission strip. */
export function DailyMission({ skills }: { skills: Skill[] }) {
  const { lang, user, ageGroup } = useApp();
  const t = pick(lang);
  const mission = useMission(skills, `${user?.id ?? 'guest'}:${ageGroup ?? ''}`);
  const root = useRef<HTMLElement>(null);
  const items = (mission?.slugs ?? []).map(slug => skills.find(s => s.slug === slug)!).filter(Boolean);
  const isDone = (s: Skill) => s.solved > (mission?.base[s.slug] ?? s.solved) || !s.next;
  const done = items.filter(isDone).length;

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !items.length) return;
    play(el.querySelectorAll('[data-anim="mission"]'), { opacity: [0, 1], translate: ['0px 14px', '0px 0px'], duration: 600, delay: stagger(70, { start: 120 }), ease: 'outExpo' }, 1900);
    play(el.querySelectorAll('[data-anim="tick"]'), { scale: [0.2, 1], rotate: [-60, 0], duration: 700, delay: stagger(90, { start: 420 }), ease: 'outBack' }, 2000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mission]);

  if (!items.length) return null;
  return (
    <section ref={root} aria-labelledby="mission-h" className="mt-6 rounded-2xl border border-border bg-surface-900 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-warning/15 text-warning" aria-hidden="true"><FlameIcon size={22} /></span>
          <div>
            <h2 id="mission-h" className="text-lg font-bold tracking-tight text-text-primary">{t('Bugungi missiya: tezkor 5', 'Миссия дня: быстрая пятёрка', 'Mission of the day: quick five')}</h2>
            <p className="text-sm text-text-secondary">{t('Besh koʻnikmadan bittadan masala. Ertaga yangi tanlov.', 'По одной задаче из пяти навыков. Завтра новый набор.', 'One task from each of five skills. A new set tomorrow.')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex gap-1" aria-hidden="true">
            {items.map(s => <span key={s.slug} className={`h-2 w-6 rounded-full transition-colors duration-500 ${isDone(s) ? 'bg-success' : 'bg-surface-700'}`} />)}
          </span>
          <span aria-live="polite" className="num text-sm font-bold text-text-primary">
            {done}/{items.length}
            <span className="sr-only"> {t('bajarildi', 'выполнено', 'done')}</span>
          </span>
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {items.map((s, i) => {
          const ok = isDone(s);
          return (
            <li key={s.slug} data-anim="mission">
              <Link
                href={ok ? hrefOf(s) : nextOf(s)!}
                data-art-host
                className={`group flex h-full items-center gap-3 rounded-xl border p-2.5 transition-[border-color,background-color] duration-200 lg:flex-col lg:items-stretch ${
                  ok ? 'border-success/35 bg-success/5' : 'border-border bg-surface-950/50 hover:border-cyan-500/50 hover:bg-surface-800'
                }`}
              >
                <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-950 lg:h-20 lg:w-full">
                  <DomainArt slug={s.slug} backdrop={false} />
                  <span className="num absolute left-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-surface-800 text-[0.6875rem] font-bold text-text-secondary">{i + 1}</span>
                </span>
                <span className="flex min-w-0 flex-1 items-center justify-between gap-2 lg:px-1 lg:pb-1">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-text-primary">{s.title}</span>
                    <span className={`block text-xs ${ok ? 'text-success' : 'text-text-muted'}`}>{ok ? t('Bajarildi', 'Готово', 'Done') : t('1 ta masala', '1 задача', '1 task')}</span>
                  </span>
                  {ok ? (
                    <span data-anim="tick" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-success text-onaccent"><CheckIcon size={15} /></span>
                  ) : (
                    <ChevronRightIcon size={16} className="shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
