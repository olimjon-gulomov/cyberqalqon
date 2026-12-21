'use client';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { AGE_GROUPS, AgeGroup } from '@/lib/ageGroups';
import { CheckIcon, ContentIcon } from '@/components/icons';

/* ── Line art, one small scene per age band ─────────────────────────────────
   Strokes use currentColor and draw themselves in once (pathLength=1 +
   .age-draw). The `.age-float` part drifts a few pixels on hover only, so the
   cards are calm at rest. */
const ART: Record<AgeGroup, React.ReactNode> = {
  // A tablet with a heart on screen, and a toy block: first steps with a device.
  '1-4': (
    <>
      <rect x="30" y="10" width="46" height="40" rx="5" pathLength={1} />
      <rect x="35" y="15" width="36" height="28" rx="2" pathLength={1} opacity="0.5" />
      <path className="age-float age-accent" d="M53 35c-6-4-9-7-9-10a4 4 0 0 1 9-1 4 4 0 0 1 9 1c0 3-3 6-9 10z" pathLength={1} />
      <rect x="84" y="32" width="18" height="18" rx="3" pathLength={1} />
      <path d="M90 45l3-8 3 8M91 42h4" pathLength={1} />
    </>
  ),
  // A speech bubble hiding a secret word, and a key.
  '5-7': (
    <>
      <path d="M22 12h50a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H44l-10 8v-8H22a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z" pathLength={1} />
      <path className="age-accent" d="M31 27h.01M41 27h.01M51 27h.01M61 27h.01" strokeWidth="5" strokeLinecap="round" pathLength={1} />
      <g className="age-float">
        <circle cx="92" cy="30" r="7" pathLength={1} />
        <path d="M92 37v15M92 46h5M92 51h4" pathLength={1} />
      </g>
    </>
  ),
  // A game controller under a shield: safe in game chats.
  '8-12': (
    <>
      <path d="M30 30h44c6 0 10 5 10 11s-4 11-9 11c-4 0-6-3-9-6H46c-3 3-5 6-9 6-5 0-9-5-9-11s4-11 10-11z" pathLength={1} />
      <path d="M40 38v8M36 42h8" pathLength={1} />
      <path d="M63 39h.01M69 44h.01" strokeWidth="4" strokeLinecap="round" pathLength={1} />
      <path className="age-float age-accent" d="M57 4l11 4v7c0 6-5 10-11 12-6-2-11-6-11-12V8z" pathLength={1} />
    </>
  ),
  // A phone leaving a trail of footprints: the digital footprint.
  '13-17': (
    <>
      <rect x="22" y="8" width="26" height="46" rx="5" pathLength={1} />
      <path d="M31 14h8" pathLength={1} />
      <g className="age-float age-accent">
        <ellipse cx="62" cy="44" rx="3.5" ry="5" pathLength={1} />
        <ellipse cx="74" cy="33" rx="3.5" ry="5" pathLength={1} />
        <ellipse cx="86" cy="42" rx="3.5" ry="5" pathLength={1} />
        <ellipse cx="98" cy="30" rx="3.5" ry="5" pathLength={1} />
      </g>
    </>
  ),
  // A terminal with a prompt, guarded by a shield: the full course.
  '18+': (
    <>
      <rect x="18" y="10" width="62" height="42" rx="5" pathLength={1} />
      <path d="M18 19h62" pathLength={1} />
      <path d="M27 30l6 5-6 5M38 40h12" pathLength={1} />
      <g className="age-float">
        <path className="age-accent" d="M94 18l12 4.5v8c0 7-5 11.5-12 13.5-7-2-12-6.5-12-13.5v-8z" pathLength={1} />
        <path d="M89 31l3.5 3.5L99 28" pathLength={1} />
      </g>
    </>
  ),
};

/**
 * Pick who is learning. A band, never a date of birth. Each card is a plain
 * toggle button so it works with Tab/Enter and reads as "pressed" to a screen
 * reader. `compact` drops the art and description for tight spots (settings).
 *
 * Motion is deliberately quiet: the cards and their line art arrive once, a
 * soft glow follows the pointer inside a card, and on wide screens a thin
 * "growing up" rail fills toward the hovered or chosen age.
 */
export default function AgePicker({
  value,
  onChange,
  compact = false,
}: {
  value: AgeGroup | null;
  onChange: (g: AgeGroup) => void;
  compact?: boolean;
}) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const [hover, setHover] = useState<number | null>(null);
  const chosen = AGE_GROUPS.findIndex(g => g.slug === value);
  const railAt = hover ?? (chosen >= 0 ? chosen : null);

  return (
    <div>
      {!compact && (
        // The "growing up" rail: lines up with the five columns on wide screens.
        <div aria-hidden="true" className="relative mb-3 hidden h-3 lg:block">
          <span className="absolute inset-x-[10%] top-1/2 h-px -translate-y-1/2 bg-border" />
          <span
            className="absolute left-[10%] top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-cyan-500/20 to-cyan-400 transition-[width,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: railAt === null ? '0%' : `${railAt * 20}%`, opacity: railAt === null ? 0 : 1 }}
          />
          {AGE_GROUPS.map((g, i) => (
            <span
              key={g.slug}
              className={`absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[background-color,border-color,transform] duration-500 ${
                railAt !== null && i <= railAt ? 'border-cyan-400 bg-cyan-400' : 'border-border-light bg-surface-900'
              } ${railAt === i ? 'scale-150' : ''}`}
              style={{ left: `${10 + i * 20}%` }}
            />
          ))}
        </div>
      )}

      <div
        role="group"
        aria-label={tr('agePickTitle')}
        onPointerLeave={() => setHover(null)}
        className={`grid grid-cols-2 gap-2 sm:grid-cols-3 ${compact ? '' : 'gap-3 lg:grid-cols-5'}`}
      >
        {AGE_GROUPS.map((g, i) => {
          const on = value === g.slug;
          return (
            <button
              key={g.slug}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(g.slug)}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onPointerMove={e => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
              }}
              style={{ ['--i' as string]: i }}
              className={`age-card age-in group relative flex flex-col items-start gap-1 overflow-hidden rounded-lg border text-left transition-[border-color,background-color,transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                compact ? 'min-h-[4.5rem] p-3' : 'p-4 hover:-translate-y-0.5'
              } ${
                on
                  ? 'border-cyan-400/60 bg-cyan-500/[0.07] shadow-[0_8px_30px_-14px_rgb(var(--cyan-400)/0.6)]'
                  : 'border-border bg-surface-900 hover:border-border-light'
              }`}
            >
              {/* Pointer glow: follows the cursor, fades in on hover only. */}
              <span aria-hidden="true" className="age-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

              {on && (
                <span aria-hidden="true" className="pop-in absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-cyan-400 text-text-inverse">
                  <CheckIcon size={12} />
                </span>
              )}

              {!compact && (
                <svg
                  viewBox="0 0 120 60"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`age-art relative mb-2 h-14 w-full transition-colors duration-500 ${on ? 'text-cyan-300' : 'text-surface-400 group-hover:text-cyan-400'}`}
                >
                  {ART[g.slug]}
                </svg>
              )}

              <span className="relative flex w-full items-center gap-2">
                <ContentIcon
                  name={g.icon}
                  size={compact ? 20 : 18}
                  className={`shrink-0 transition-colors duration-500 ${on ? 'text-cyan-300' : 'text-text-muted group-hover:text-cyan-400'}`}
                />
                <span className="num text-sm font-bold text-text-primary">{g.title[lang]}</span>
              </span>
              <span className="relative text-xs text-text-secondary">{g.who[lang]}</span>
              {!compact && <span className="relative mt-0.5 hidden text-xs leading-snug text-text-muted lg:block">{g.description[lang]}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
