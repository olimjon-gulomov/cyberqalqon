'use client';
import { useEffect, useRef } from 'react';
import { stagger } from 'animejs';
import { loop } from '@/lib/anime';

/*
 * A small moving scene for each interview role, decoration only:
 *  - SOC analyst: a desk of monitors, a radar sweep, an alert row blinking.
 *  - Pentester: a terminal typing a scan while a crosshair turns on a lock.
 *  - Security engineer: traffic flowing through a shield gate past servers.
 * Still pictures under reduced motion.
 */
const C = {
  bg: 'rgb(var(--surface-950))',
  card: 'rgb(var(--surface-800))',
  card2: 'rgb(var(--surface-700))',
  edge: 'rgb(var(--border-light))',
  line: 'rgb(var(--surface-600))',
  cyan: 'rgb(var(--cyan-400))',
  cyanSoft: 'rgb(var(--cyan-400) / 0.18)',
  ok: 'rgb(var(--success))',
  bad: 'rgb(var(--danger))',
  warn: 'rgb(var(--warning))',
  muted: 'rgb(var(--text-muted))',
};
const FB: React.CSSProperties = { transformBox: 'fill-box', transformOrigin: 'center' };

export default function RoleArt({ slug, className = '' }: { slug: string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const q = (s: string) => Array.from(el.querySelectorAll(s));
    const stops = [
      loop(q('[data-r="spin"]'), { rotate: [0, 360], duration: 4200, ease: 'linear' }),
      loop(q('[data-r="spin-slow"]'), { rotate: [0, 360], duration: 12000, ease: 'linear' }),
      loop(q('[data-r="blink"]'), { opacity: [1, 0.2, 1], duration: 1100, ease: 'inOutSine' }),
      loop(q('[data-r="led"]'), { opacity: [1, 0.25, 1], duration: 900, delay: stagger(220), ease: 'inOutSine' }),
      loop(q('[data-r="type"]'), { scaleX: [0, 1, 1, 1], opacity: [1, 1, 1, 0], duration: 3200, delay: stagger(420), ease: 'outQuad' }),
      loop(q('[data-r="flow"]'), { translate: ['0px 0px', '150px 0px'], opacity: [0, 1, 1, 0], duration: 2600, delay: stagger(650), ease: 'linear' }),
      loop(q('[data-r="bob"]'), { translate: ['0px 0px', '0px -4px', '0px 0px'], duration: 2200, ease: 'inOutSine' }),
      loop(q('[data-r="draw"]'), { strokeDashoffset: [1, 0], duration: 2400, ease: 'inOutSine', loopDelay: 800 }),
    ];
    return () => stops.forEach(s => s());
  }, [slug]);

  return (
    <svg ref={ref} viewBox="0 0 220 120" aria-hidden="true" className={`h-full w-full ${className}`}>
      {slug === 'soc-analyst' ? (
        <g>
          {/* Desk */}
          <rect x="10" y="100" width="200" height="6" rx="3" fill={C.card2} />
          {/* Left monitor: traffic graph */}
          <rect x="14" y="34" width="58" height="42" rx="4" fill={C.card} stroke={C.edge} />
          <polyline data-r="draw" pathLength={1} strokeDasharray="1" points="20,66 30,58 38,62 46,48 54,54 66,42" fill="none" stroke={C.cyan} strokeWidth="2" strokeLinejoin="round" />
          <rect x="40" y="76" width="6" height="24" fill={C.card2} />
          {/* Centre monitor: radar */}
          <rect x="80" y="18" width="62" height="58" rx="4" fill={C.card} stroke={C.cyan} strokeOpacity="0.6" />
          <circle cx="111" cy="47" r="22" fill={C.cyanSoft} stroke={C.line} />
          <circle cx="111" cy="47" r="12" fill="none" stroke={C.line} />
          <g data-r="spin" style={{ transformBox: 'view-box', transformOrigin: '111px 47px' }}>
            <path d="M111 47 L111 25 A22 22 0 0 1 129 35 Z" fill={C.cyan} opacity="0.45" />
          </g>
          <circle data-r="blink" cx="120" cy="38" r="2.5" fill={C.bad} />
          <circle cx="102" cy="56" r="2" fill={C.ok} />
          <rect x="108" y="76" width="6" height="24" fill={C.card2} />
          {/* Right monitor: alert queue */}
          <rect x="150" y="34" width="56" height="42" rx="4" fill={C.card} stroke={C.edge} />
          {[0, 1, 2, 3].map(i => (
            <rect key={i} data-r={i === 1 ? 'blink' : undefined} x="156" y={40 + i * 8.5} width={i === 1 ? 44 : 36 - i * 4} height="5" rx="2.5" fill={i === 1 ? C.bad : C.line} />
          ))}
          <rect x="175" y="76" width="6" height="24" fill={C.card2} />
          {/* Mug */}
          <rect x="190" y="88" width="10" height="12" rx="2" fill={C.cyan} opacity="0.7" />
          <path d="M200 91 h3 a3 3 0 0 1 0 6 h-3" fill="none" stroke={C.cyan} strokeWidth="1.5" opacity="0.7" />
        </g>
      ) : slug === 'pentester' ? (
        <g>
          {/* Terminal */}
          <rect x="10" y="14" width="120" height="92" rx="6" fill={C.bg} stroke={C.edge} />
          <rect x="10" y="14" width="120" height="12" rx="6" fill={C.card} />
          {[0, 1, 2].map(i => <circle key={i} cx={20 + i * 8} cy="20" r="2" fill={[C.bad, C.warn, C.ok][i]} opacity="0.8" />)}
          {[0, 1, 2, 3, 4].map(i => (
            <g key={i}>
              <text x="18" y={41 + i * 13} fontSize="8" fontFamily="monospace" fill={C.cyan}>$</text>
              <rect data-r="type" x="26" y={36 + i * 13} width={[70, 52, 84, 40, 62][i]} height="5" rx="2.5" fill={i === 3 ? C.ok : C.line} style={{ transformBox: 'fill-box', transformOrigin: 'left center' }} />
            </g>
          ))}
          {/* Lock under a turning crosshair */}
          <g data-r="bob">
            <path d="M160 58 v-10 a14 14 0 0 1 28 0 v10" fill="none" stroke={C.muted} strokeWidth="5" strokeLinecap="round" />
            <rect x="152" y="56" width="44" height="36" rx="6" fill={C.card} stroke={C.edge} />
            <circle cx="174" cy="71" r="4" fill={C.warn} />
            <rect x="172.5" y="72" width="3" height="9" rx="1.5" fill={C.warn} />
          </g>
          <g data-r="spin-slow" style={{ transformBox: 'view-box', transformOrigin: '174px 70px' }}>
            <circle cx="174" cy="70" r="34" fill="none" stroke={C.bad} strokeWidth="1.5" strokeDasharray="10 8" opacity="0.8" />
            {[0, 90, 180, 270].map(a => (
              <line key={a} x1="174" y1="32" x2="174" y2="42" stroke={C.bad} strokeWidth="2" transform={`rotate(${a} 174 70)`} />
            ))}
          </g>
        </g>
      ) : slug === 'security-engineer' ? (
        <g>
          {/* Server rack */}
          <g>
            {[0, 1, 2].map(i => (
              <g key={i}>
                <rect x="12" y={22 + i * 26} width="46" height="20" rx="3" fill={C.card} stroke={C.edge} />
                <circle data-r="led" cx="20" cy={32 + i * 26} r="2.2" fill={C.ok} />
                <rect x="28" y={30 + i * 26} width="22" height="4" rx="2" fill={C.line} />
              </g>
            ))}
          </g>
          {/* The pipe and the traffic on it */}
          <line x1="58" y1="60" x2="208" y2="60" stroke={C.line} strokeWidth="3" strokeLinecap="round" />
          {[0, 1, 2, 3].map(i => (
            <circle key={i} data-r="flow" cx="60" cy="60" r="4" fill={i === 2 ? C.bad : C.cyan} />
          ))}
          {/* Shield gate with a turning gear */}
          <g data-r="bob">
            <path d="M134 22 L158 30 V56 C158 74 146 86 134 92 C122 86 110 74 110 56 V30 Z" fill={C.cyanSoft} stroke={C.cyan} strokeWidth="2" />
            <path d="M124 57 l7 7 l13 -15" fill="none" stroke={C.cyan} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g data-r="spin-slow" style={{ transformBox: 'view-box', transformOrigin: '190px 92px' }}>
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x="187" y="76" width="6" height="8" rx="1.5" fill={C.muted} transform={`rotate(${i * 45} 190 92)`} />
            ))}
            <circle cx="190" cy="92" r="11" fill={C.card2} stroke={C.muted} strokeWidth="2" />
            <circle cx="190" cy="92" r="4" fill={C.bg} />
          </g>
        </g>
      ) : (
        <g>
          <path d="M110 14 L142 26 V58 C142 80 126 96 110 104 C94 96 78 80 78 58 V26 Z" fill={C.cyanSoft} stroke={C.cyan} strokeWidth="2" />
          <g data-r="spin-slow" style={FB}>
            <circle cx="110" cy="60" r="44" fill="none" stroke={C.line} strokeDasharray="4 6" />
          </g>
        </g>
      )}
    </svg>
  );
}
