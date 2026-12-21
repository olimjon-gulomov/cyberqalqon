'use client';
import { useEffect, useRef } from 'react';
import { stagger } from 'animejs';
import { loop } from '@/lib/anime';
import type { LabGroup } from './meta';

/**
 * A small moving picture for each hub zone, decoration only (aria-hidden):
 * a hooked message, a strength meter filling, packets on a wire, letters
 * turning into cipher. Still pictures under reduced motion.
 */
export default function ZoneArt({ group }: { group: LabGroup }) {
  const root = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = (s: string) => Array.from(el.querySelectorAll(s));
    const stops = [
      loop(q('[data-loop="bob"]'), { translate: ['0px 0px', '0px 6px', '0px 0px'], duration: 1800, ease: 'inOutSine' }),
      loop(q('[data-loop="blink"]'), { opacity: [1, 0.25, 1], duration: 1400, ease: 'inOutSine' }),
      loop(q('[data-loop="fill"]'), { scale: [0.05, 1], duration: 2200, delay: stagger(180), ease: 'outExpo', loopDelay: 900 }),
      loop(q('[data-loop="right"]'), { translate: ['0px 0px', '96px 0px'], opacity: [0, 1, 1, 0], duration: 1700, delay: stagger(560), ease: 'linear' }),
      loop(q('[data-loop="swap-a"]'), { opacity: [1, 1, 0, 0, 1], duration: 3200, ease: 'linear' }),
      loop(q('[data-loop="swap-b"]'), { opacity: [0, 0, 1, 1, 0], duration: 3200, ease: 'linear' }),
      loop(q('[data-loop="spin"]'), { rotate: [0, 360], duration: 9000, ease: 'linear' }),
    ];
    return () => stops.forEach(stop => stop());
  }, []);

  const stroke = 'rgb(var(--surface-500))';
  return (
    <svg ref={root} viewBox="0 0 160 84" aria-hidden="true" className="h-full w-full overflow-visible">
      {group === 'scam' && (
        <g>
          <rect x="34" y="30" width="70" height="44" rx="6" fill="rgb(var(--surface-800))" stroke={stroke} />
          <path d="M34 34 L69 56 L104 34" fill="none" stroke={stroke} strokeWidth="2" />
          <g data-loop="bob" style={{ transformBox: 'fill-box' }}>
            <path d="M120 2 V40 a8 8 0 1 1 -10 -8" fill="none" stroke="rgb(var(--danger))" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <g data-loop="blink">
            <rect x="40" y="10" width="44" height="14" rx="7" fill="rgb(var(--danger) / 0.18)" />
            <text x="62" y="20.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="rgb(var(--danger))">!  link</text>
          </g>
        </g>
      )}
      {group === 'password' && (
        <g>
          <rect x="22" y="14" width="116" height="24" rx="6" fill="rgb(var(--surface-800))" stroke={stroke} />
          <text x="34" y="31" fontSize="13" letterSpacing="3" fill="rgb(var(--text-primary))" fontFamily="monospace">••••••••</text>
          <g data-loop="blink"><rect x="122" y="19" width="2" height="14" fill="rgb(var(--cyan-400))" /></g>
          {[0, 1, 2, 3, 4].map(i => (
            <rect
              key={i}
              data-loop="fill"
              x={22 + i * 24}
              y="52"
              width="20"
              height="8"
              rx="4"
              style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
              fill={i < 2 ? 'rgb(var(--danger))' : i < 3 ? 'rgb(var(--warning))' : 'rgb(var(--success))'}
            />
          ))}
        </g>
      )}
      {group === 'network' && (
        <g>
          <line x1="22" y1="42" x2="138" y2="42" stroke={stroke} strokeWidth="2" />
          <rect x="72" y="18" width="16" height="48" rx="3" fill="rgb(var(--surface-700))" stroke="rgb(var(--cyan-400))" />
          {[24, 32, 40, 48, 56].map(y => <line key={y} x1="72" x2="88" y1={y} y2={y} stroke="rgb(var(--cyan-400) / 0.5)" />)}
          <circle cx="22" cy="42" r="9" fill="rgb(var(--surface-800))" stroke={stroke} />
          <circle cx="138" cy="42" r="9" fill="rgb(var(--surface-800))" stroke={stroke} />
          {[0, 1, 2].map(i => (
            <circle key={i} data-loop="right" cx="34" cy="42" r="4" fill={i === 1 ? 'rgb(var(--danger))' : 'rgb(var(--success))'} />
          ))}
        </g>
      )}
      {group === 'crypto' && (
        <g fontFamily="monospace" fontSize="15" fontWeight="700" textAnchor="middle">
          <g data-loop="spin" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <circle cx="80" cy="42" r="34" fill="none" stroke="rgb(var(--cyan-400) / 0.35)" strokeDasharray="3 6" />
          </g>
          <text data-loop="swap-a" x="80" y="47" fill="rgb(var(--text-primary))">SALOM</text>
          <text data-loop="swap-b" x="80" y="47" opacity="0" fill="rgb(var(--cyan-300))">VDORP</text>
        </g>
      )}
      {group === 'defense' && (
        <g>
          {[30, 22, 14].map((r, i) => <circle key={r} cx="80" cy="42" r={r} fill="none" stroke={i === 2 ? 'rgb(var(--success))' : stroke} strokeWidth="2" />)}
          <circle cx="80" cy="42" r="5" fill="rgb(var(--success))" />
          <g data-loop="right"><circle cx="20" cy="42" r="4" fill="rgb(var(--danger))" /></g>
        </g>
      )}
      {group === 'system' && (
        <g fontFamily="monospace" fontSize="11">
          <rect x="18" y="10" width="124" height="64" rx="6" fill="rgb(var(--surface-950))" stroke={stroke} />
          <text x="28" y="32" fill="rgb(var(--cyan-400))">$ <tspan fill="rgb(var(--text-primary))">ls -la</tspan></text>
          <text x="28" y="50" fill="rgb(var(--text-muted))">-rw-r----- key</text>
          <g data-loop="blink"><rect x="28" y="58" width="7" height="10" fill="rgb(var(--text-primary))" /></g>
        </g>
      )}
    </svg>
  );
}
