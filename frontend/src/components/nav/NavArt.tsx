'use client';
import { useEffect, useRef } from 'react';
import { stagger } from 'animejs';
import { loop } from '@/lib/anime';
import type { NavArtKind } from '@/components/nav/navConfig';

const C = (n: number, a = 1) => `rgb(var(--cyan-${n}) / ${a})`;
const S = (n: number, a = 1) => `rgb(var(--surface-${n}) / ${a})`;
const OK = 'rgb(var(--success))';
const WARN = 'rgb(var(--warning))';

/**
 * Small illustrated scenes for the navigation menus: one per section. They
 * live only while a menu is open, so their loops are cheap; reduced motion
 * keeps the still picture.
 */
export default function NavArt({ kind, className = '' }: { kind: NavArtKind; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const q = (s: string) => el.querySelectorAll(s);
    const stops = [
      loop(q('[data-a="pulse"]'), { opacity: [0.35, 1, 0.35], duration: 1800, delay: stagger(260), ease: 'inOutSine' }),
      loop(q('[data-a="bob"]'), { translate: ['0px 0px', '0px -4px', '0px 0px'], duration: 2400, delay: stagger(300), ease: 'inOutSine' }),
      loop(q('[data-a="rise"]'), { translate: ['0px 0px', '0px -26px'], opacity: [0, 1, 0], duration: 2200, delay: stagger(520), ease: 'outSine' }),
      loop(q('[data-a="spin"]'), { rotate: [0, 360], duration: 9000, ease: 'linear' }),
    ];
    return () => stops.forEach(s => s());
  }, [kind]);

  return (
    <svg ref={ref} viewBox="0 0 220 132" aria-hidden="true" className={className} fill="none">
      <defs>
        <radialGradient id={`na-glow-${kind}`} cx="50%" cy="55%" r="60%">
          <stop offset="0" stopColor={C(400, 0.28)} />
          <stop offset="1" stopColor={C(400, 0)} />
        </radialGradient>
      </defs>
      <rect width="220" height="132" fill={`url(#na-glow-${kind})`} />
      {kind === 'learn' && <Learn />}
      {kind === 'practice' && <Practice />}
      {kind === 'labs' && <Labs />}
      {kind === 'trials' && <Trials />}
      {kind === 'progress' && <Progress />}
    </svg>
  );
}

/** An open book; a path of lessons climbs out of it to a lit goal. */
function Learn() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M40 98 Q75 86 110 98 Q145 86 180 98 L180 112 Q145 100 110 112 Q75 100 40 112 Z" fill={S(800)} stroke={C(400, 0.5)} strokeWidth="1.5" />
      <path d="M110 98 V112" stroke={C(400, 0.5)} strokeWidth="1.5" />
      <path d="M54 104 Q80 96 100 102 M120 102 Q140 96 166 104" stroke={S(600)} strokeWidth="1.5" />
      <path d="M110 92 C 96 76, 126 66, 110 52 S 130 30, 146 26" stroke={C(400, 0.55)} strokeWidth="2" strokeDasharray="3 5" />
      {[
        [110, 84],
        [113, 60],
        [130, 36],
      ].map(([x, y], i) => (
        <g key={i} data-a="bob">
          <circle cx={x} cy={y} r="7" fill={S(900)} stroke={i < 2 ? OK : C(400)} strokeWidth="2" />
          {i < 2 ? <path d={`M${x - 3} ${y} l2 2.5 4-5`} stroke={OK} strokeWidth="1.8" /> : <circle cx={x} cy={y} r="2.5" fill={C(400)} />}
        </g>
      ))}
      <g data-a="pulse">
        <circle cx="150" cy="24" r="10" fill={C(400, 0.18)} />
      </g>
      <path d="M146 18 l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill={WARN} />
    </g>
  );
}

/** A target hit dead centre, with a combo counter rising. */
function Practice() {
  return (
    <g strokeLinecap="round">
      <g data-a="pulse">
        <circle cx="96" cy="70" r="46" stroke={C(400, 0.25)} strokeWidth="1.5" />
      </g>
      <circle cx="96" cy="70" r="36" fill={S(800)} stroke={S(600)} strokeWidth="1.5" />
      <circle cx="96" cy="70" r="24" fill={S(900)} stroke={C(400, 0.6)} strokeWidth="1.5" />
      <circle cx="96" cy="70" r="11" fill={C(400, 0.25)} stroke={C(400)} strokeWidth="2" />
      <path d="M96 70 L150 30" stroke={S(300)} strokeWidth="2.5" />
      <path d="M150 30 l9 -3 -3 9 m-6 -6 l-7 -1 m7 1 l1 -7" stroke={S(300)} strokeWidth="2" />
      <circle cx="96" cy="70" r="3" fill={OK} />
      <g transform="translate(160 78)">
        <rect x="-4" y="0" width="52" height="26" rx="13" fill={S(800)} stroke={WARN} strokeWidth="1.5" />
        <text x="22" y="17.5" textAnchor="middle" fontSize="12" fontWeight="700" fill={WARN} fontFamily="ui-monospace, monospace">×3</text>
      </g>
      {[0, 1, 2].map(i => (
        <circle key={i} data-a="rise" cx={172 + i * 12} cy="74" r="2" fill={WARN} />
      ))}
    </g>
  );
}

/** A flask bubbling over a small flame. */
function Labs() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M96 22 h28 M100 22 v30 L76 100 a8 8 0 0 0 7 12 h54 a8 8 0 0 0 7 -12 L120 52 V22" fill={S(800)} stroke={C(400, 0.7)} strokeWidth="2" />
      <path d="M86 84 h48 L144 100 a8 8 0 0 1 -7 12 h-54 a8 8 0 0 1 -7 -12 Z" fill={C(400, 0.3)} />
      {[0, 1, 2].map(i => (
        <circle key={i} data-a="rise" cx={100 + i * 10} cy="96" r={3 - i * 0.6} fill={C(300)} />
      ))}
      <g data-a="spin" style={{ transformOrigin: '170px 40px', transformBox: 'view-box' }}>
        <circle cx="170" cy="40" r="12" stroke={C(400, 0.5)} strokeWidth="1.5" strokeDasharray="4 4" />
      </g>
    </g>
  );
}

/** The interviewer and her speech bubble, thinking. */
function Trials() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <circle cx="70" cy="62" r="20" fill={S(700)} stroke={C(400, 0.6)} strokeWidth="1.5" />
      <path d="M52 58 q18 -22 36 0" fill={S(900)} />
      <circle cx="63" cy="64" r="2" fill={S(200)} />
      <circle cx="77" cy="64" r="2" fill={S(200)} />
      <path d="M64 72 q6 4 12 0" stroke={S(200)} strokeWidth="1.6" />
      <path d="M38 118 q4 -30 32 -32 q28 2 32 32" fill={S(800)} stroke={C(400, 0.5)} strokeWidth="1.5" />
      <path d="M110 30 h80 a10 10 0 0 1 10 10 v26 a10 10 0 0 1 -10 10 h-58 l-12 10 v-10 h-10 a10 10 0 0 1 -10 -10 v-26 a10 10 0 0 1 10 -10 z" fill={S(800)} stroke={C(400, 0.6)} strokeWidth="1.5" />
      {[0, 1, 2].map(i => (
        <circle key={i} data-a="pulse" cx={136 + i * 14} cy="53" r="4" fill={C(300)} />
      ))}
      <g transform="translate(150 98)">
        {[1, 2, 3].map(l => (
          <rect key={l} x={(l - 1) * 12} y={18 - l * 6} width="8" height={l * 6} rx="2" fill={l < 3 ? C(400) : S(600)} />
        ))}
      </g>
    </g>
  );
}

/** A podium with a star over the winner. */
function Progress() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <rect x="56" y="74" width="36" height="40" rx="4" fill={S(800)} stroke={S(600)} strokeWidth="1.5" />
      <rect x="92" y="54" width="36" height="60" rx="4" fill={C(400, 0.22)} stroke={C(400)} strokeWidth="1.5" />
      <rect x="128" y="86" width="36" height="28" rx="4" fill={S(800)} stroke={S(600)} strokeWidth="1.5" />
      <text x="110" y="92" textAnchor="middle" fontSize="18" fontWeight="800" fill={C(300)} fontFamily="ui-monospace, monospace">1</text>
      <text x="74" y="100" textAnchor="middle" fontSize="14" fontWeight="700" fill={S(300)} fontFamily="ui-monospace, monospace">2</text>
      <text x="146" y="106" textAnchor="middle" fontSize="13" fontWeight="700" fill={S(300)} fontFamily="ui-monospace, monospace">3</text>
      <g data-a="bob">
        <path d="M110 20 l4 8.4 9.2 1.3 -6.6 6.4 1.6 9.1 -8.2 -4.3 -8.2 4.3 1.6 -9.1 -6.6 -6.4 9.2 -1.3z" fill={WARN} />
      </g>
      {[
        [84, 34],
        [138, 30],
        [150, 52],
      ].map(([x, y], i) => (
        <circle key={i} data-a="pulse" cx={x} cy={y} r="2.2" fill={WARN} />
      ))}
    </g>
  );
}
