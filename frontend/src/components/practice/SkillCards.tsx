'use client';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import type { Skill } from '@/lib/api';
import { ArrowRightIcon, CheckIcon, CodeIcon, DatabaseIcon, DomainIcon } from '@/components/icons';
import { Stars } from './SkillMeter';
import DomainArt from './DomainArt';
import CodeTyping from './CodeTyping';
import { hrefOf, nextOf } from './Arena';
import { pick, tilt } from './parts';

const share = (s: Skill) => (s.total ? Math.min(1, s.solved / s.total) : 0);

/** A bar whose width is the share; the inner fill sweeps in on entry (`data-anim="meter"`). */
function Meter({ value, tone = 'bg-cyan-400' }: { value: number; tone?: string }) {
  return (
    <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-surface-700">
      <span className="block h-full" style={{ width: `${value * 100}%` }}>
        <span data-anim="meter" className={`block h-full origin-left rounded-full ${tone}`} />
      </span>
    </span>
  );
}

/** One topic on the skill map: its picture, stars, and how much is solved. */
export function TopicCard({ skill: s }: { skill: Skill }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const t = pick(lang);
  const done = s.total > 0 && s.solved === s.total;
  return (
    <li data-anim="card" className="h-full">
      <article
        data-art-host
        onPointerMove={tilt.move}
        onPointerLeave={tilt.leave}
        style={tilt.style}
        className="group relative flex h-full flex-col overflow-hidden rounded-xl border max-sm:flex-row border-border bg-surface-900 transition-[transform,border-color,box-shadow] duration-300 ease-spring hover:border-cyan-500/50 hover:shadow-[0_22px_44px_-22px_rgb(var(--cyan-400)/0.5)] focus-within:border-cyan-500/60"
      >
        {/* Phones: the picture sits beside the text, so the list is half as tall. */}
        <div className="relative h-32 border-b border-border bg-surface-950/70 px-5 pt-3 max-sm:h-auto max-sm:w-28 max-sm:shrink-0 max-sm:border-b-0 max-sm:border-r max-sm:px-1.5 max-sm:pt-8 sm:h-36">
          <DomainArt slug={s.slug} />
          <span className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-lg border border-border bg-surface-900 text-cyan-300 max-sm:left-2 max-sm:top-2 max-sm:h-7 max-sm:w-7" aria-hidden="true">
            <DomainIcon slug={s.slug} size={17} />
          </span>
          {done && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-success px-2.5 py-1 text-xs font-bold text-onaccent max-sm:bottom-2 max-sm:left-2 max-sm:right-auto max-sm:top-auto max-sm:px-1.5">
              <CheckIcon size={13} /> {t('Tugallandi', 'Пройдено', 'Completed')}
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col p-4 max-sm:py-3.5 sm:p-5">
          <h3 className="text-base font-bold leading-snug tracking-tight text-text-primary sm:text-lg">
            <Link href={hrefOf(s)} className="after:absolute after:inset-0 after:z-10 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-cyan-400">
              {s.title}
            </Link>
          </h3>
          {s.description && <p className="mt-1 line-clamp-2 text-sm max-sm:text-[0.8125rem] leading-relaxed text-text-secondary">{s.description}</p>}
          <div className="mt-auto pt-4 max-sm:pt-3">
            <div className="flex items-center justify-between gap-3">
              <Stars n={s.stars} size={16} animate />
              <span className="num text-xs font-semibold text-text-muted">{s.points} / {s.points_max}</span>
            </div>
            <div className="mt-2.5"><Meter value={share(s)} tone={done ? 'bg-success' : 'bg-gradient-to-r from-cyan-500 to-cyan-300'} /></div>
            <p className="mt-1.5 flex items-center justify-between gap-2 text-xs text-text-muted">
              <span>{fill(tr('prSolvedOf'), { n: s.solved, m: s.total })}</span>
              <ArrowRightIcon size={14} className="text-text-muted transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-cyan-300" />
            </p>
          </div>
        </div>
      </article>
    </li>
  );
}

/** Python or SQL: a wide card with the code typing itself out. */
export function CodeCard({ skill: s }: { skill: Skill }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const sql = s.slug === 'sql';
  const Icon = sql ? DatabaseIcon : CodeIcon;
  const next = nextOf(s);
  return (
    <li data-anim="card" className="h-full">
      <article
        data-art-host
        className="group relative isolate flex h-full flex-col gap-4 overflow-hidden rounded-xl border border-border bg-surface-900 p-5 transition-[border-color,box-shadow] duration-300 hover:border-cyan-500/50 hover:shadow-[0_22px_44px_-22px_rgb(var(--cyan-400)/0.5)] focus-within:border-cyan-500/60 sm:p-6"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 -z-10 h-44 w-44 rounded-full bg-cyan-400/10 blur-2xl opacity-60 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-cyan-500/30 bg-cyan-400/10 text-cyan-300" aria-hidden="true"><Icon size={24} /></span>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold tracking-tight text-text-primary">
              <Link href={hrefOf(s)} className="after:absolute after:inset-0 after:z-10 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-cyan-400">{s.title}</Link>
            </h3>
            <Stars n={s.stars} size={15} animate />
          </div>
        </div>
        <div className="relative"><CodeTyping language={sql ? 'sql' : 'python'} /></div>
        <p className="relative text-sm leading-relaxed text-text-secondary">{s.description}</p>
        <div className="relative mt-auto flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-[10rem] flex-1">
            <Meter value={share(s)} />
            <p className="mt-1.5 text-xs text-text-muted">{fill(tr('prSolvedOf'), { n: s.solved, m: s.total })}</p>
          </div>
          {next && (
            <Link href={next} className="relative z-20 inline-flex min-h-10 items-center gap-1.5 rounded-md bg-cyan-400 px-4 text-sm font-semibold text-text-inverse transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.98]">
              {tr('prSolveNext')} <ArrowRightIcon size={16} />
            </Link>
          )}
        </div>
      </article>
    </li>
  );
}
