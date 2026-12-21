'use client';
import { useLayoutEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { motionOk, play } from '@/lib/anime';
import type { ExerciseType } from '@/lib/api';
import { CodeIcon, ManyAnswersIcon, MatchIcon, OneAnswerIcon, OrderIcon, TrueFalseIcon, TypeIcon } from '@/components/icons';

/** Local copy for the practice pages: Uzbek first, Russian second. */
export const pick = (lang: string) => (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);

/**
 * A progress ring that sweeps to its share as it mounts. The label inside is
 * the caller's; the ring itself is decoration.
 */
export function ProgressRing({
  value,
  max,
  size = 96,
  stroke = 8,
  tone = 'rgb(var(--success))',
  children,
  className = '',
}: {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  tone?: string;
  children?: ReactNode;
  className?: string;
}) {
  const ref = useRef<SVGCircleElement>(null);
  const r = 50 - stroke / 2 - 1;
  const C = 2 * Math.PI * r;
  const off = C * (1 - (max > 0 ? Math.min(1, value / max) : 0));
  useLayoutEffect(() => {
    play(ref.current, { strokeDashoffset: [C, off], duration: 1300, ease: 'outExpo', delay: 180 }, 2400);
  }, [C, off]);
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgb(var(--surface-700))" strokeWidth={stroke} />
        <circle ref={ref} cx="50" cy="50" r={r} fill="none" stroke={tone} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={off} />
      </svg>
      {children && <div className="absolute inset-0 grid place-items-center text-center">{children}</div>}
    </div>
  );
}

const TYPE_GLYPH: Record<ExerciseType, typeof OneAnswerIcon> = {
  mc: OneAnswerIcon,
  multi: ManyAnswersIcon,
  tf: TrueFalseIcon,
  match: MatchIcon,
  order: OrderIcon,
  input: TypeIcon,
};

/** The answer format as a small tile: one choice, several, true/false, text, code. */
export function TypeGlyph({ type, solved = false, size = 40 }: { type?: ExerciseType; solved?: boolean; size?: number }) {
  const Glyph = type ? TYPE_GLYPH[type] : CodeIcon;
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-lg border transition-colors ${
        solved ? 'border-success/40 bg-success/10 text-success' : 'border-border bg-surface-800 text-cyan-300 group-hover:border-cyan-500/50'
      }`}
      style={{ width: size, height: size }}
    >
      <Glyph size={Math.round(size * 0.48)} />
    </span>
  );
}

/**
 * Pointer tilt for a card: it leans toward the pointer and lifts a little.
 * Writes CSS variables only; the card's own style reads them. Mouse only, and
 * nothing under reduced motion.
 */
export const tilt = {
  move(e: PointerEvent<HTMLElement>) {
    const el = e.currentTarget;
    if (e.pointerType !== 'mouse' || !motionOk(el)) return;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    el.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
    el.style.setProperty('--lift', '-4px');
  },
  leave(e: PointerEvent<HTMLElement>) {
    const el = e.currentTarget;
    ['--rx', '--ry', '--lift'].forEach(p => el.style.removeProperty(p));
  },
  style: { transform: 'perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--lift, 0px))' },
};

/* ── Designed states ───────────────────────────────────────────────────── */

type StateKind = 'offline' | 'empty' | 'missing';

/** Small pictures for the page states: a cut cable, an empty search, a blank map. */
function StateArt({ kind }: { kind: StateKind }) {
  const line = 'rgb(var(--surface-500))';
  return (
    <svg viewBox="0 0 160 96" aria-hidden="true" className="h-24 w-40">
      <ellipse cx="80" cy="50" rx="74" ry="42" style={{ fill: 'rgb(var(--cyan-400) / 0.08)' }} />
      {kind === 'offline' && (
        <g strokeLinecap="round">
          <path d="M8 60 H52" stroke={line} strokeWidth="4" />
          <rect x="50" y="48" width="22" height="24" rx="4" fill="rgb(var(--surface-800))" stroke={line} strokeWidth="2" />
          <path d="M72 54 h8 M72 66 h8" stroke={line} strokeWidth="3" />
          <rect x="94" y="48" width="22" height="24" rx="4" fill="rgb(var(--surface-800))" stroke={line} strokeWidth="2" />
          <path d="M116 60 H152" stroke={line} strokeWidth="4" />
          <path d="M86 30 l-4 10 h6 l-4 10" fill="none" stroke="rgb(var(--warning))" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'empty' && (
        <g>
          {[0, 1, 2].map(i => <rect key={i} x="28" y={22 + i * 18} width="70" height="12" rx="4" fill="rgb(var(--surface-800))" stroke={line} strokeDasharray="3 3" />)}
          <circle cx="110" cy="48" r="18" fill="rgb(var(--surface-900))" stroke="rgb(var(--cyan-400))" strokeWidth="3" />
          <path d="M123 61 l14 14" stroke="rgb(var(--cyan-400))" strokeWidth="5" strokeLinecap="round" />
          <path d="M104 42 l12 12 m0 -12 l-12 12" stroke="rgb(var(--text-muted))" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {kind === 'missing' && (
        <g>
          <path d="M30 22 L62 14 L98 24 L130 16 V74 L98 82 L62 72 L30 80 Z" fill="rgb(var(--surface-800))" stroke={line} strokeWidth="2" strokeLinejoin="round" />
          <path d="M62 14 V72 M98 24 V82" stroke={line} strokeDasharray="3 3" />
          <path d="M42 60 C56 40 70 62 84 44 S108 40 114 34" fill="none" stroke="rgb(var(--cyan-400))" strokeWidth="2" strokeDasharray="3 4" />
          <text x="114" y="40" textAnchor="middle" fontSize="18" fontWeight="800" fill="rgb(var(--warning))">?</text>
        </g>
      )}
    </svg>
  );
}

/** A page state that looks designed: picture, title, a line of help, one action. */
export function StatePanel({ kind, title, body, action, role }: { kind: StateKind; title: string; body?: ReactNode; action?: ReactNode; role?: 'alert' | 'status' }) {
  return (
    <div role={role} className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface-900 px-6 py-10 text-center">
      <StateArt kind={kind} />
      <p className="mt-1 text-lg font-bold tracking-tight text-text-primary">{title}</p>
      {body && <p className="max-w-[44ch] text-sm leading-relaxed text-text-secondary">{body}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
