'use client';
import { useEffect, useRef } from 'react';
import { loop } from '@/lib/anime';
import { spin, twinkle } from './motion';

/**
 * Hand-drawn pictures for the solve screen, theme tokens only and decoration
 * only (aria-hidden): the points coin, the hint bulb, the locked write-up,
 * the empty attempts log and the completion trophy.
 */

const c = (token: string, a?: number) => (a === undefined ? `rgb(var(--${token}))` : `rgb(var(--${token}) / ${a})`);

/** A points coin with a shield stamped on it. */
export function Coin({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true" className={className}>
      <circle cx="10" cy="10" r="9" fill={c('warning')} />
      <circle cx="10" cy="10" r="6.6" fill="none" stroke={c('warning-dark', 0.7)} strokeWidth="1.2" />
      <path d="M10 5.6 13.4 7v2.6c0 2.2-1.5 3.8-3.4 4.6-1.9-.8-3.4-2.4-3.4-4.6V7Z" fill={c('warning-dark', 0.85)} />
      <path d="M5 5.5a7 7 0 0 1 4-2.2" fill="none" stroke="rgb(255 255 255 / 0.55)" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** A light bulb on a rung of a ladder; its rays show when the frame is nudged. */
export function BulbArt() {
  return (
    <svg viewBox="0 0 44 44" width={40} height={40} aria-hidden="true" className="shrink-0 overflow-visible">
      <rect x="3" y="3" width="38" height="38" rx="11" fill={c('warning', 0.12)} />
      {[[22, 4, 22, 8], [36, 10, 33, 13], [8, 10, 11, 13], [40, 22, 36, 22], [4, 22, 8, 22]].map(([x1, y1, x2, y2], i) => (
        <line key={i} data-anim="ray" x1={x1} y1={y1} x2={x2} y2={y2} stroke={c('warning')} strokeWidth="2" strokeLinecap="round" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
      ))}
      <path d="M22 11a8 8 0 0 0-4.6 14.5c.9.7 1.4 1.6 1.4 2.6V29h6.4v-.9c0-1 .5-1.9 1.4-2.6A8 8 0 0 0 22 11Z" fill={c('warning', 0.25)} stroke={c('warning')} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M19 32.5h6M20 35.5h4" stroke={c('warning')} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19.5 19.5c0-1.5 1.1-2.6 2.5-2.6" fill="none" stroke={c('warning')} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The locked write-up: a vault door with a padlock. One pin per wrong answer
 * still needed; the pins already earned glow, the lock breathes slowly.
 */
export function LockArt({ pins, filled }: { pins: number; filled: number }) {
  const root = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stops = [
      loop(el.querySelectorAll('[data-loop="sway"]'), { rotate: [-4, 4, -4], duration: 3600, ease: 'inOutSine' }),
      loop(el.querySelectorAll('[data-loop="scan"]'), { translate: ['0px 0px', '0px 64px', '0px 0px'], opacity: [0.2, 0.7, 0.2], duration: 4200, ease: 'inOutSine' }),
    ];
    return () => stops.forEach(s => s());
  }, []);
  const w = 200;
  const gap = 22;
  const start = w / 2 - ((pins - 1) * gap) / 2;
  return (
    <svg ref={root} viewBox="0 0 200 150" aria-hidden="true" className="h-auto w-full max-w-[15rem] overflow-visible">
      <rect x="30" y="14" width="140" height="112" rx="14" fill={c('surface-900')} stroke={c('border')} strokeWidth="1.5" />
      {[0, 1, 2, 3, 4].map(i => (
        <rect key={i} x="46" y={30 + i * 15} width={i % 2 ? 70 : 96} height="6" rx="3" fill={c('surface-700')} />
      ))}
      <rect data-loop="scan" x="34" y="26" width="132" height="3" rx="1.5" fill={c('cyan-400', 0.5)} />
      <rect x="30" y="14" width="140" height="112" rx="14" fill={c('surface-950', 0.35)} />
      <g data-loop="sway" style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }}>
        <path d="M84 70V58a16 16 0 0 1 32 0v12" fill="none" stroke={c('cyan-400')} strokeWidth="7" strokeLinecap="round" />
        <rect x="72" y="68" width="56" height="44" rx="10" fill={c('surface-800')} stroke={c('cyan-400')} strokeWidth="2.5" />
        <circle cx="100" cy="86" r="5.5" fill={c('cyan-400')} />
        <path d="M100 90v9" stroke={c('cyan-400')} strokeWidth="4" strokeLinecap="round" />
      </g>
      {Array.from({ length: pins }, (_, i) => (
        <g key={i}>
          <circle cx={start + i * gap} cy="140" r="6" fill={i < filled ? c('danger') : c('surface-800')} stroke={i < filled ? c('danger') : c('border-light')} strokeWidth="1.5" />
          {i < filled && <path d={`M${start + i * gap - 2.5} 137.5l5 5m0-5-5 5`} stroke={'#ffffff'} strokeWidth="1.5" strokeLinecap="round" />}
        </g>
      ))}
    </svg>
  );
}

/** An empty log: a clipboard with a dashed target waiting for the first try. */
export function EmptyLogArt() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true" className="h-20 w-auto">
      <rect x="26" y="10" width="68" height="74" rx="8" fill={c('surface-900')} stroke={c('border')} strokeWidth="1.5" />
      <rect x="44" y="5" width="32" height="11" rx="4" fill={c('surface-700')} />
      {[30, 42, 54].map(y => <rect key={y} x="36" y={y} width="26" height="5" rx="2.5" fill={c('surface-700')} />)}
      <circle cx="76" cy="60" r="15" fill="none" stroke={c('cyan-400', 0.6)} strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="76" cy="60" r="7" fill="none" stroke={c('cyan-400')} strokeWidth="2" />
      <circle cx="76" cy="60" r="2.2" fill={c('cyan-400')} />
    </svg>
  );
}

/** The completion trophy: a shield cup on a podium, rays turning behind it. */
export function TrophyArt() {
  const root = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stops = [spin(el.querySelector('[data-loop="rays"]'), 24000), twinkle(Array.from(el.querySelectorAll('[data-loop="star"]')))];
    return () => stops.forEach(s => s());
  }, []);
  return (
    <svg ref={root} viewBox="0 0 160 130" aria-hidden="true" className="h-32 w-auto overflow-visible">
      <g data-loop="rays" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <g transform="translate(80 58)">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M-5 -30 0 -62 5 -30Z" fill={c(i % 2 ? 'warning' : 'cyan-400', 0.16)} transform={`rotate(${i * 30})`} />
          ))}
        </g>
      </g>
      <g data-anim="trophy" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
        <rect x="52" y="104" width="56" height="14" rx="4" fill={c('surface-700')} />
        <rect x="62" y="96" width="36" height="10" rx="3" fill={c('surface-600')} />
        <path d="M74 84h12v12H74Z" fill={c('warning-dark')} />
        <path d="M56 30h48v20c0 18-10 30-24 36-14-6-24-18-24-36Z" fill={c('warning')} />
        <path d="M56 36H45c0 12 5 19 13 21M104 36h11c0 12-5 19-13 21" fill="none" stroke={c('warning')} strokeWidth="4" strokeLinecap="round" />
        <path d="M80 40l12 5v8c0 7-5 12-12 15-7-3-12-8-12-15v-8Z" fill={c('warning-dark', 0.55)} />
        <path d="M74 55l4.5 4.5L87 51" fill="none" stroke={'#ffffff'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M62 34v12" stroke="rgb(255 255 255 / 0.45)" strokeWidth="3" strokeLinecap="round" />
      </g>
      {[[22, 30], [138, 24], [130, 92], [30, 88], [80, 8]].map(([x, y], i) => (
        <path key={i} data-loop="star" d={`M${x} ${y - 6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z`} fill={c(i % 2 ? 'cyan-300' : 'warning')} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
      ))}
    </svg>
  );
}
