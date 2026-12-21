'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { stagger } from 'animejs';
import { play } from '@/lib/anime';
import type { AdaptiveSession, InterviewConfidence } from '@/lib/api';
import { CheckIcon, CloseIcon, CodeIcon } from '@/components/icons';
import { CONFIDENCE, LEVEL_NAME, pick } from './lines';

/* ── Answer options: big cards, keys 1-4 ─────────────────────────────────── */
export function OptionCards({
  itemKey,
  options,
  choice,
  onChoose,
  flash,
  disabled,
  label,
}: {
  itemKey: string;
  options: string[];
  choice: number | null;
  onChoose: (i: number) => void;
  /** After sending: the chosen card shows its verdict (never the right one). */
  flash: { index: number | null; verdict: 'right' | 'wrong' } | null;
  disabled: boolean;
  label: string;
}) {
  const root = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    play(root.current?.querySelectorAll('[data-anim="opt"]') ?? null, { opacity: [0, 1], translate: ['0px 16px', '0px 0px'], duration: 520, delay: stagger(60, { start: 120 }), ease: 'outExpo' }, 1600);
  }, [itemKey]);

  useLayoutEffect(() => {
    if (!flash || flash.index === null) return;
    const el = root.current?.querySelectorAll('[data-anim="opt"]')[flash.index];
    if (!el) return;
    if (flash.verdict === 'right') play(el, { translate: [{ to: '0px -6px', duration: 150, ease: 'outQuad' }, { to: '0px 0px', duration: 520, ease: 'outElastic(1, .5)' }] }, 1300);
    else play(el, { translate: ['0px 0px', '-8px 0px', '7px 0px', '-5px 0px', '3px 0px', '0px 0px'], duration: 480, ease: 'outSine' }, 1200);
  }, [flash]);

  return (
    <ul ref={root} role="radiogroup" aria-label={label} className="grid grid-cols-1 gap-2.5">
      {options.map((o, i) => {
        const on = choice === i;
        const shown = flash && flash.index === i ? flash.verdict : null;
        const dim = flash && flash.index !== i;
        return (
          <li key={`${itemKey}-${i}`} data-anim="opt" className={`transition-opacity duration-300 ${dim ? 'opacity-50' : ''}`}>
            <button
              type="button"
              role="radio"
              aria-checked={on}
              data-opt={i}
              disabled={disabled}
              onClick={() => onChoose(i)}
              className={`group relative flex min-h-[3.5rem] w-full items-center gap-3.5 overflow-hidden rounded-xl border-2 px-4 py-3 text-left text-[0.9375rem] leading-snug transition-[border-color,background-color,transform,box-shadow] duration-200 sm:px-5 ${
                shown === 'right'
                  ? 'border-success bg-success/10 text-text-primary shadow-[0_0_0_4px_rgb(var(--success)/0.15)]'
                  : shown === 'wrong'
                    ? 'border-danger bg-danger/10 text-text-primary shadow-[0_0_0_4px_rgb(var(--danger)/0.15)]'
                    : on
                      ? 'border-cyan-400 bg-cyan-500/10 text-text-primary shadow-[0_8px_24px_-14px_rgb(var(--cyan-400)/0.8)]'
                      : 'border-border bg-surface-900 text-text-secondary hover:-translate-y-0.5 hover:border-surface-500 hover:text-text-primary hover:shadow-card-hover active:translate-y-0'
              } disabled:cursor-default`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 font-mono text-sm font-bold transition-colors ${
                  shown === 'right'
                    ? 'border-success bg-success text-text-inverse'
                    : shown === 'wrong'
                      ? 'border-danger bg-danger text-onaccent'
                      : on
                        ? 'border-cyan-400 bg-cyan-400 text-text-inverse'
                        : 'border-border-light bg-surface-800 text-text-muted group-hover:border-surface-500'
                }`}
              >
                {shown === 'right' ? <CheckIcon size={16} /> : shown === 'wrong' ? <CloseIcon size={16} /> : <kbd className="font-mono">{i + 1}</kbd>}
              </span>
              <span className="min-w-0 flex-1">{o}</span>
              {/* A soft sweep under the chosen card. */}
              {on && !flash && <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-cyan-400" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ── Confidence: unsure / fairly sure / certain ───────────────────────────── */
function Bars({ n, on }: { n: number; on: boolean }) {
  return (
    <svg viewBox="0 0 18 14" aria-hidden="true" className="h-3.5 w-[1.125rem] shrink-0">
      {[0, 1, 2].map(i => (
        <rect key={i} x={i * 6.5} y={10 - i * 4} width="4.5" height={4 + i * 4} rx="1.2" fill={i < n ? (on ? 'currentColor' : 'rgb(var(--text-muted))') : 'rgb(var(--surface-600))'} />
      ))}
    </svg>
  );
}

export function ConfidencePicker({ value, onChange, lang, disabled }: { value: InterviewConfidence; onChange: (v: InterviewConfidence) => void; lang: string; disabled?: boolean }) {
  const t = pick(lang);
  const levels: InterviewConfidence[] = [1, 2, 3];
  const tone = value === 1 ? 'text-warning' : value === 2 ? 'text-cyan-300' : 'text-success';
  const move = (d: number) => onChange(Math.min(3, Math.max(1, value + d)) as InterviewConfidence);
  return (
    <div>
      <p id="iv-conf" className="mb-2 text-xs font-semibold text-text-muted">{t('Qanchalik ishonchingiz bor?', 'Насколько вы уверены?', 'How sure are you?')}</p>
      <div
        role="radiogroup"
        aria-labelledby="iv-conf"
        onKeyDown={e => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            move(1);
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            move(-1);
          }
        }}
        className="relative grid grid-cols-3 rounded-xl border border-border bg-surface-950 p-1"
      >
        {/* The sliding thumb under the chosen step. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 rounded-lg border border-border-light bg-surface-800 shadow-card transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{ width: 'calc((100% - 0.5rem) / 3)', transform: `translateX(${(value - 1) * 100}%)` }}
        />
        {levels.map(l => {
          const on = l === value;
          return (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(l)}
              className={`relative z-10 flex min-h-10 items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold transition-colors sm:text-sm ${on ? tone : 'text-text-muted hover:text-text-secondary'}`}
            >
              <Bars n={l} on={on} />
              <span className="text-left leading-tight">{t(...CONFIDENCE[l])}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── Difficulty: a three-step gauge with a needle ─────────────────────────── */
const ARC = (from: number, to: number, r: number) => {
  const p = (a: number) => [80 + r * Math.cos(((a - 90) * Math.PI) / 180), 80 + r * Math.sin(((a - 90) * Math.PI) / 180)];
  const [x1, y1] = p(from);
  const [x2, y2] = p(to);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

export function LevelGauge({ level, lang, compact = false }: { level: 1 | 2 | 3; lang: string; compact?: boolean }) {
  const t = pick(lang);
  const prev = useRef(level);
  const chip = useRef<HTMLSpanElement>(null);
  const ring = useRef<SVGGElement>(null);
  // The last move stays shown (up or down) until the next one.
  const [move, setMove] = useState<{ dir: number; n: number }>({ dir: 0, n: 0 });
  const dir = move.dir;

  useLayoutEffect(() => {
    if (prev.current === level) return;
    setMove(m => ({ dir: level > prev.current ? 1 : -1, n: m.n + 1 }));
    prev.current = level;
  }, [level]);

  useLayoutEffect(() => {
    if (!move.n) return;
    play(chip.current, { opacity: [0, 1], scale: [0.6, 1], duration: 520, ease: 'outBack' }, 1200);
    play(ring.current, { opacity: [0.2, 1], duration: 700, ease: 'outQuad' }, 1200);
  }, [move.n]);

  const angle = (level - 2) * 60;
  const label = `${t('Daraja', 'Уровень', 'Level')} ${level}/3 · ${t(...LEVEL_NAME[level])}`;
  return (
    <div className={`flex items-center ${compact ? 'gap-2' : 'flex-col gap-1'}`} role="img" aria-label={label}>
      <svg viewBox="0 0 160 92" aria-hidden="true" className={compact ? 'h-7 w-12' : 'h-auto w-full max-w-[11rem]'}>
        {[0, 1, 2].map(i => (
          <path key={i} d={ARC(-90 + i * 60 + 3, -90 + (i + 1) * 60 - 3, 62)} fill="none" strokeWidth="14" strokeLinecap="round" stroke={i < level ? ['rgb(var(--cyan-400) / 0.5)', 'rgb(var(--cyan-400) / 0.8)', 'rgb(var(--cyan-300))'][i] : 'rgb(var(--surface-700))'} className="transition-[stroke] duration-500" />
        ))}
        <g ref={ring}>
          <path d={ARC(-90 + (level - 1) * 60 + 3, -90 + level * 60 - 3, 76)} fill="none" strokeWidth="3" strokeLinecap="round" stroke="rgb(var(--cyan-400) / 0.6)" />
        </g>
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: '80px 80px', transition: 'transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
          <path d="M80 30 L85 80 L75 80 Z" fill="rgb(var(--text-primary))" />
        </g>
        <circle cx="80" cy="80" r="8" fill="rgb(var(--surface-800))" stroke="rgb(var(--text-primary))" strokeWidth="3" />
      </svg>
      <div className={compact ? 'leading-tight' : 'text-center'}>
        <p className={`font-bold text-text-primary ${compact ? 'text-xs' : 'text-sm'}`}>
          {compact ? `L${level}` : label}
          {dir !== 0 && (
            <span ref={chip} key={move.n} className={`ml-1.5 inline-flex items-center rounded-full px-1.5 text-[0.6875rem] font-bold ${dir > 0 ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'}`}>
              {dir > 0 ? '▲' : '▼'}
              {!compact && <span className="ml-0.5">{dir > 0 ? t('qiyinroq', 'сложнее', 'harder') : t('soddaroq', 'проще', 'easier')}</span>}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

/* ── The interview at a glance: rounds, items, probes ─────────────────────── */
type Dot = { state: 'right' | 'wrong' | 'skip' | 'live' | 'todo'; probe?: 'right' | 'wrong' | 'skip' | 'live' };

export function trackOf(s: AdaptiveSession): { concepts: Dot[]; scenario: Dot[]; coding: Dot['state'] } {
  const verdictOf = (choice: number | null, v: 'right' | 'wrong') => (choice === null ? 'skip' : v);
  const concepts: Dot[] = [];
  const scenario: Dot[] = [];
  for (const h of s.history) {
    if (h.item.kind === 'concept') concepts.push({ state: verdictOf(h.choice, h.verdict) });
    else if (h.item.kind === 'probe' && concepts.length) concepts[concepts.length - 1].probe = verdictOf(h.choice, h.verdict);
    else if (h.item.kind === 'step') scenario.push({ state: verdictOf(h.choice, h.verdict) });
  }
  if (s.current?.kind === 'concept') concepts.push({ state: 'live' });
  if (s.current?.kind === 'probe' && concepts.length) concepts[concepts.length - 1].probe = 'live';
  if (s.current?.kind === 'step') scenario.push({ state: 'live' });
  while (concepts.length < s.rounds[0].total) concepts.push({ state: 'todo' });
  while (scenario.length < s.rounds[1].total) scenario.push({ state: 'todo' });
  return { concepts, scenario, coding: s.stage === 'coding' ? 'live' : 'todo' };
}

const DOT: Record<Dot['state'], string> = {
  right: 'bg-success',
  wrong: 'bg-danger',
  skip: 'border-2 border-surface-500 bg-transparent',
  live: 'bg-cyan-400 ring-4 ring-cyan-400/25',
  todo: 'bg-surface-700',
};

export function RoundTrack({ session, lang, labels }: { session: AdaptiveSession; lang: string; labels: [string, string, string] }) {
  const t = pick(lang);
  const tk = trackOf(session);
  const stageIdx = ['concepts', 'scenario', 'coding'].indexOf(session.stage);
  const say = (d: Dot['state'] | NonNullable<Dot['probe']>) =>
    d === 'right' ? t('toʻgʻri', 'верно', 'right') : d === 'wrong' ? t('xato', 'ошибка', 'wrong') : d === 'skip' ? t('oʻtkazildi', 'пропущен', 'skipped') : d === 'live' ? t('hozir', 'сейчас', 'now') : t('kutilmoqda', 'впереди', 'ahead');
  const group = (dots: Dot[], i: number, word: string) => (
    <li key={i} className="min-w-0" style={{ flexGrow: dots.length, flexBasis: 0 }} aria-current={i === stageIdx ? 'step' : undefined}>
      <p className={`mb-1.5 truncate text-[0.6875rem] font-bold uppercase tracking-[0.1em] ${i === stageIdx ? 'text-cyan-300' : i < stageIdx ? 'text-text-secondary' : 'text-text-muted'}`}>
        {i < stageIdx && <CheckIcon size={10} className="mr-0.5 inline text-success" />}
        {labels[i]}
      </p>
      <ol className="flex items-end gap-1 sm:gap-1.5">
        {dots.map((d, j) => (
          <li key={j} className="relative flex flex-1 flex-col items-center gap-1">
            {/* A "why?" follow-up sits above its question as a small diamond. */}
            <span className={`h-1.5 w-1.5 rotate-45 rounded-[1px] ${d.probe ? (d.probe === 'live' ? 'bg-cyan-400 animate-pulse' : DOT[d.probe]) : 'opacity-0'}`} aria-hidden="true" />
            <span className={`relative h-2 w-full max-w-[2.25rem] rounded-full transition-colors duration-500 ${DOT[d.state]}`} aria-hidden="true">
              {d.state === 'live' && <span className="absolute inset-0 animate-ping rounded-full bg-cyan-400/40" />}
            </span>
            <span className="sr-only">
              {word} {j + 1}: {say(d.state)}
              {d.probe ? `; ${t('«nega?» savoli', 'вопрос «почему?»', '“why?” question')}: ${say(d.probe)}` : ''}
            </span>
          </li>
        ))}
      </ol>
    </li>
  );
  return (
    <ol className="flex min-w-0 flex-1 gap-3 sm:gap-5" aria-label={t('Intervyu bosqichlari', 'Этапы интервью', 'Interview stages')}>
      {group(tk.concepts, 0, t('Savol', 'Вопрос', 'Question'))}
      {group(tk.scenario, 1, t('Qadam', 'Шаг', 'Step'))}
      <li className="min-w-0 shrink-0" aria-current={stageIdx === 2 ? 'step' : undefined}>
        <p className={`mb-1.5 truncate text-[0.6875rem] font-bold uppercase tracking-[0.1em] ${stageIdx === 2 ? 'text-cyan-300' : 'text-text-muted'}`}>{labels[2]}</p>
        <span className={`flex h-[1.125rem] items-end`}>
          <span className={`grid h-5 w-8 place-items-center rounded-md ${tk.coding === 'live' ? 'bg-cyan-400 text-text-inverse' : 'bg-surface-700 text-text-muted'}`}>
            <CodeIcon size={12} />
          </span>
        </span>
      </li>
    </ol>
  );
}
