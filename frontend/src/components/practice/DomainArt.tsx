'use client';
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import { stagger } from 'animejs';
import { loop, play } from '@/lib/anime';

/**
 * A hand-drawn scene for every practice topic (and Python, SQL): the CIA
 * triangle, a network with packets on the wires, a terminal, a padlock and
 * its key, a SIEM dashboard, cloud buckets, a phishing hook, a page with an
 * injected payload, and so on. Decoration only (aria-hidden): the card's
 * title carries the meaning.
 *
 * `animated` loops the moving parts (use it for one or two big pictures on a
 * page). Without it the scene is still and plays its motion once when the
 * pointer enters the nearest `[data-art-host]`, so a grid of cards costs
 * nothing at rest. Reduced motion: always still.
 */

type Kind = 'bob' | 'nudge' | 'blink' | 'pulse' | 'ping' | 'spin' | 'move' | 'fill' | 'grow' | 'swap-a' | 'swap-b' | 'sway';
type Params = Parameters<typeof loop>[1];

const to = (el?: unknown) => {
  const e = el as Element | undefined;
  return `${e?.getAttribute('data-dx') ?? 0}px ${e?.getAttribute('data-dy') ?? 0}px`;
};

const KINDS: Record<Kind, Params> = {
  bob: { translate: ['0px 0px', '0px -5px', '0px 0px'], duration: 2600, ease: 'inOutSine' },
  nudge: { translate: ['0px 0px', '-9px 0px', '0px 0px'], duration: 2400, ease: 'inOutSine' },
  blink: { opacity: [1, 0.2, 1], duration: 1500, delay: stagger(260), ease: 'inOutSine' },
  pulse: { scale: [1, 1.12, 1], duration: 2000, ease: 'inOutSine' },
  ping: { scale: [0.7, 1.9], opacity: [0.8, 0], duration: 2200, delay: stagger(450), ease: 'outExpo' },
  spin: { rotate: [0, 360], duration: 14000, ease: 'linear' },
  move: { translate: ['0px 0px', to], opacity: [0, 1, 1, 0], duration: 2200, delay: stagger(420), ease: 'linear' },
  fill: { scaleX: [0.06, 1], duration: 2200, delay: stagger(160), ease: 'outExpo', loopDelay: 1400 },
  grow: { scaleY: [0.12, 1], duration: 1600, delay: stagger(110), ease: 'outExpo', loopDelay: 1800 },
  'swap-a': { opacity: [1, 1, 0, 0, 1], duration: 3600, ease: 'linear' },
  'swap-b': { opacity: [0, 0, 1, 1, 0], duration: 3600, ease: 'linear' },
  sway: { rotate: [-7, 7, -7], duration: 3200, ease: 'inOutSine' },
};
/** One pass on hover: shorter, and nothing waits for a loop delay. */
const ONCE: Partial<Record<Kind, Params>> = {
  spin: { rotate: [0, 360], duration: 1600, ease: 'outExpo' },
  ping: { scale: [0.7, 1.9], opacity: [0.8, 0], duration: 1100, delay: stagger(140), ease: 'outExpo' },
  move: { translate: ['0px 0px', to], opacity: [0, 1, 1, 0], duration: 1400, delay: stagger(160), ease: 'outQuad' },
  blink: { opacity: [1, 0.2, 1], duration: 900, delay: stagger(120), ease: 'inOutSine' },
};
const ORDER = Object.keys(KINDS) as Kind[];

/* Palette: theme tokens only, so the scenes follow the light and dark themes. */
const c = {
  line: 'rgb(var(--surface-500))',
  dim: 'rgb(var(--surface-600))',
  soft: 'rgb(var(--surface-700))',
  panel: 'rgb(var(--surface-800))',
  deep: 'rgb(var(--surface-900))',
  well: 'rgb(var(--surface-950))',
  cyan: 'rgb(var(--cyan-400))',
  cyan3: 'rgb(var(--cyan-300))',
  tint: 'rgb(var(--cyan-400) / 0.14)',
  ok: 'rgb(var(--success))',
  okTint: 'rgb(var(--success) / 0.16)',
  bad: 'rgb(var(--danger))',
  badTint: 'rgb(var(--danger) / 0.16)',
  warn: 'rgb(var(--warning))',
  warnTint: 'rgb(var(--warning) / 0.16)',
  text: 'rgb(var(--text-primary))',
  muted: 'rgb(var(--text-muted))',
};
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

/** An animated group. `o` is the transform origin inside the group's own box. */
function A({ k, o = 'center', at, children, dx, dy }: { k: Kind; o?: string; at?: string; children: ReactNode; dx?: number; dy?: number }) {
  const style: CSSProperties = at ? { transformBox: 'view-box', transformOrigin: at } : { transformBox: 'fill-box', transformOrigin: o };
  return <g data-a={k} data-dx={dx} data-dy={dy} style={style}>{children}</g>;
}

/** Shield outline centred on `cx`, from `top`, `w` wide and `h` tall. */
const shield = (cx: number, top: number, w: number, h: number) =>
  `M${cx} ${top} L${cx + w / 2} ${top + h * 0.18} V${top + h * 0.48} C${cx + w / 2} ${top + h * 0.78} ${cx + w * 0.22} ${top + h * 0.94} ${cx} ${top + h} C${cx - w * 0.22} ${top + h * 0.94} ${cx - w / 2} ${top + h * 0.78} ${cx - w / 2} ${top + h * 0.48} V${top + h * 0.18} Z`;

/** A small padlock with its body's top-left at x, y. */
function Lock({ x, y, s = 1, tone = c.ok, open = false }: { x: number; y: number; s?: number; tone?: string; open?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={open ? 'M3 7 V4 a5 5 0 0 1 10 -1' : 'M3 7 V4.5 a5 5 0 0 1 10 0 V7'} fill="none" stroke={tone} strokeWidth="2" strokeLinecap="round" />
      <rect x="0" y="7" width="16" height="12" rx="2.5" fill={tone} />
      <circle cx="8" cy="12.5" r="1.8" fill={c.well} />
    </g>
  );
}

function Check({ x, y, s = 1, tone = c.ok }: { x: number; y: number; s?: number; tone?: string }) {
  return <path d={`M${x} ${y} l${3.5 * s} ${3.5 * s} l${7 * s} ${-7.5 * s}`} fill="none" stroke={tone} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />;
}

/** Window chrome: a panel with a title bar and three dots. */
function Win({ x, y, w, h, title, children }: { x: number; y: number; w: number; h: number; title?: string; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="7" fill={c.well} stroke={c.line} />
      <path d={`M${x} ${y + 15} H${x + w}`} stroke={c.soft} />
      {[0, 1, 2].map(i => <circle key={i} cx={x + 9 + i * 8} cy={y + 7.5} r="2.3" fill={i === 0 ? c.bad : i === 1 ? c.warn : c.ok} opacity="0.85" />)}
      {title && <text x={x + w / 2} y={y + 10.5} textAnchor="middle" fontSize="7" fontFamily={MONO} fill={c.muted}>{title}</text>}
      {children}
    </g>
  );
}

/* ── Scenes ─────────────────────────────────────────────────────────────── */

/** Confidentiality, integrity, availability around a shield. */
function Cia() {
  const P = [[120, 20], [190, 118], [50, 118]] as const;
  const tones = [c.cyan, c.ok, c.warn];
  return (
    <g>
      <polygon points={P.map(p => p.join(',')).join(' ')} fill="rgb(var(--cyan-400) / 0.06)" stroke={c.cyan} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 4" />
      {P.map((p, i) => {
        const q = P[(i + 1) % 3];
        return <A key={i} k="move" dx={q[0] - p[0]} dy={q[1] - p[1]}><circle cx={p[0]} cy={p[1]} r="3" fill={tones[i]} /></A>;
      })}
      <A k="bob">
        <path d={shield(120, 64, 34, 40)} fill={c.panel} stroke={c.cyan} strokeWidth="2" />
        <Check x={112} y={85} s={1.1} />
      </A>
      {P.map((p, i) => (
        <g key={`n${i}`}>
          <A k="ping"><circle cx={p[0]} cy={p[1]} r="14" fill="none" stroke={tones[i]} strokeOpacity="0.6" /></A>
          <circle cx={p[0]} cy={p[1]} r="14" fill={c.panel} stroke={tones[i]} strokeWidth="2" />
          <text x={p[0]} y={p[1] + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill={tones[i]}>{'CIA'[i]}</text>
        </g>
      ))}
    </g>
  );
}

/** Defence in depth: rings around a core, threats stopped at the edge. */
function Layers() {
  return (
    <g>
      <A k="spin" at="120px 70px"><circle cx="120" cy="70" r="54" fill="none" stroke={c.cyan} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="10 6" /></A>
      <circle cx="120" cy="70" r="40" fill="rgb(var(--cyan-400) / 0.05)" stroke={c.line} strokeWidth="1.5" strokeDasharray="2 4" />
      <circle cx="120" cy="70" r="26" fill={c.panel} stroke={c.ok} strokeWidth="2" />
      <A k="pulse"><Lock x={112} y={58} s={1} /></A>
      {[['FW', 120, 14], ['IDS', 176, 74], ['2FA', 120, 126]].map(([l, x, y]) => (
        <g key={l as string}>
          <rect x={(x as number) - 13} y={(y as number) - 7} width="26" height="13" rx="6.5" fill={c.deep} stroke={c.line} />
          <text x={x as number} y={(y as number) + 2.5} textAnchor="middle" fontSize="7" fontWeight="700" fontFamily={MONO} fill={c.cyan3}>{l}</text>
        </g>
      ))}
      {[34, 70, 106].map(y => <A key={y} k="move" dx={40} dy={(70 - y) * 0.45}><circle cx="16" cy={y} r="4" fill={c.bad} /></A>)}
      {[48, 70, 92].map(y => <A key={`x${y}`} k="blink"><path d={`M${62 - 3} ${y - 3} l6 6 m0 -6 l-6 6`} stroke={c.bad} strokeWidth="1.8" strokeLinecap="round" /></A>)}
    </g>
  );
}

/** A computer: monitor with a usage chart, tower with drive lights, a CPU. */
function Computer() {
  return (
    <g>
      <rect x="30" y="20" width="112" height="74" rx="6" fill={c.panel} stroke={c.line} strokeWidth="1.5" />
      <rect x="37" y="27" width="98" height="58" rx="3" fill={c.well} />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <A key={i} k="grow" o="bottom">
          <rect x={46 + i * 14} y={80 - [22, 34, 18, 42, 28, 36][i]} width="8" height={[22, 34, 18, 42, 28, 36][i]} rx="2" fill={i === 3 ? c.warn : c.cyan} opacity="0.85" />
        </A>
      ))}
      <path d="M76 94 h20 l4 14 h-28 Z" fill={c.soft} />
      <rect x="56" y="108" width="60" height="6" rx="3" fill={c.panel} stroke={c.line} />
      <rect x="156" y="26" width="40" height="88" rx="5" fill={c.panel} stroke={c.line} strokeWidth="1.5" />
      {[38, 48].map(y => <rect key={y} x="163" y={y} width="26" height="5" rx="2" fill={c.soft} />)}
      {[0, 1].map(i => <A key={i} k="blink"><circle cx={166 + i * 8} cy="100" r="2.6" fill={i ? c.cyan : c.ok} /></A>)}
      <g transform="translate(196 6)">
        <A k="spin">
          <path d="M14 2 l3 0 l1 4 l3.5 1.5 l3.5 -2 l2 2 l-2 3.5 l1.5 3.5 l4 1 l0 3 l-4 1 l-1.5 3.5 l2 3.5 l-2 2 l-3.5 -2 l-3.5 1.5 l-1 4 l-3 0 l-1 -4 l-3.5 -1.5 l-3.5 2 l-2 -2 l2 -3.5 l-1.5 -3.5 l-4 -1 l0 -3 l4 -1 l1.5 -3.5 l-2 -3.5 l2 -2 l3.5 2 l3.5 -1.5 Z" fill={c.deep} stroke={c.cyan} strokeWidth="1.5" />
          <circle cx="15.5" cy="17.5" r="5" fill={c.panel} stroke={c.cyan} />
        </A>
      </g>
    </g>
  );
}

/** A small network: router in the middle, devices round it, packets moving. */
function Network() {
  const R = [120, 76];
  const D = [[40, 36], [40, 114], [200, 36], [200, 114]];
  return (
    <g>
      <path d="M100 26 C92 26 90 14 100 13 C102 4 116 2 120 9 C126 2 140 6 140 14 C148 14 148 26 140 26 Z" fill={c.panel} stroke={c.line} />
      <path d={`M120 26 V${R[1] - 9}`} stroke={c.cyan} strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="3 3" />
      {D.map(([x, y], i) => <line key={i} x1={R[0]} y1={R[1]} x2={x} y2={y} stroke={c.line} strokeWidth="1.5" />)}
      {D.map(([x, y], i) => (
        <A key={`p${i}`} k="move" dx={i % 2 ? R[0] - x : x - R[0]} dy={i % 2 ? R[1] - y : y - R[1]}>
          <circle cx={i % 2 ? x : R[0]} cy={i % 2 ? y : R[1]} r="3.5" fill={i === 2 ? c.warn : c.cyan} />
        </A>
      ))}
      <A k="move" dx={0} dy={R[1] - 9 - 28}><circle cx="120" cy="28" r="3" fill={c.ok} /></A>
      {/* Laptop */}
      <g transform="translate(24 24)"><rect x="2" y="0" width="28" height="18" rx="2" fill={c.panel} stroke={c.line} /><rect x="0" y="18" width="32" height="4" rx="1.5" fill={c.soft} /></g>
      {/* Phone */}
      <g transform="translate(32 100)"><rect x="0" y="0" width="16" height="26" rx="3" fill={c.panel} stroke={c.line} /><circle cx="8" cy="22" r="1.4" fill={c.line} /></g>
      {/* Server */}
      <g transform="translate(186 20)">{[0, 1, 2].map(i => <g key={i}><rect x="0" y={i * 11} width="28" height="9" rx="2" fill={c.panel} stroke={c.line} /><circle cx="5" cy={i * 11 + 4.5} r="1.5" fill={c.ok} /></g>)}</g>
      {/* Desktop */}
      <g transform="translate(184 100)"><rect x="0" y="0" width="32" height="20" rx="2" fill={c.panel} stroke={c.line} /><rect x="12" y="20" width="8" height="5" fill={c.soft} /></g>
      {/* Router */}
      <path d="M108 67 l-5 -10 M132 67 l5 -10" stroke={c.line} strokeWidth="2" strokeLinecap="round" />
      <rect x="100" y="67" width="40" height="18" rx="4" fill={c.deep} stroke={c.cyan} strokeWidth="2" />
      {[0, 1, 2, 3].map(i => <A key={`l${i}`} k="blink"><circle cx={109 + i * 7.5} cy="76" r="2" fill={i === 3 ? c.warn : c.ok} /></A>)}
    </g>
  );
}

/** A terminal: whoami, file permissions, a blinking cursor. */
function Terminal() {
  return (
    <g fontFamily={MONO} fontSize="9">
      <Win x={22} y={14} w={196} h={112} title="bash">
        <text x="32" y="44" fill={c.ok}>student@lab<tspan fill={c.muted}>:~$</tspan> <tspan fill={c.text}>whoami</tspan></text>
        <text x="32" y="57" fill={c.muted}>student</text>
        <text x="32" y="74" fill={c.ok}>student@lab<tspan fill={c.muted}>:~$</tspan> <tspan fill={c.text}>ls -l key.pem</tspan></text>
        <text x="32" y="87" fill={c.text}><tspan fill={c.cyan3}>-rw-------</tspan> 1 student key.pem</text>
        <text x="32" y="104" fill={c.ok}>student@lab<tspan fill={c.muted}>:~$</tspan></text>
        <A k="blink"><rect x="112" y="96" width="6" height="10" fill={c.text} /></A>
      </Win>
      <A k="bob">
        <rect x="160" y="6" width="58" height="18" rx="9" fill={c.deep} stroke={c.cyan} />
        <text x="189" y="18" textAnchor="middle" fontSize="8" fontWeight="700" fill={c.cyan3}>chmod 600</text>
      </A>
    </g>
  );
}

/** A web page whose search box holds an injected script; the filter stops it. */
function WebPage() {
  return (
    <g>
      <Win x={14} y={14} w={168} h={112}>
        <rect x="46" y="4" width="128" height="7" rx="3.5" fill={c.panel} />
        <text x="52" y="10" fontSize="5.5" fontFamily={MONO} fill={c.muted}>shop.example/search?q=</text>
        <rect x="26" y="30" width="144" height="18" rx="4" fill={c.panel} stroke={c.bad} strokeWidth="1.5" />
        <text x="32" y="42" fontSize="8" fontFamily={MONO} fill={c.bad}>{'<script>steal()</script>'}</text>
        <A k="blink"><path d="M30 46 h112" stroke={c.bad} strokeWidth="1" strokeDasharray="2 2" /></A>
        {[58, 78, 98].map((y, i) => (
          <g key={y}>
            <rect x="26" y={y} width="20" height="14" rx="3" fill={c.soft} />
            <rect x="52" y={y + 2} width={90 - i * 14} height="4" rx="2" fill={c.soft} />
            <rect x="52" y={y + 9} width={60 - i * 8} height="3" rx="1.5" fill={c.panel} />
          </g>
        ))}
      </Win>
      <A k="move" dx={24} dy={0}>
        <rect x="150" y="62" width="22" height="12" rx="3" fill={c.badTint} stroke={c.bad} />
        <text x="161" y="70.5" textAnchor="middle" fontSize="6.5" fontWeight="700" fontFamily={MONO} fill={c.bad}>{'</>'}</text>
      </A>
      <A k="pulse">
        <path d={shield(206, 44, 34, 42)} fill={c.panel} stroke={c.cyan} strokeWidth="2" />
        <text x="206" y="70" textAnchor="middle" fontSize="8" fontWeight="800" fill={c.cyan3}>WAF</text>
      </A>
      <rect x="188" y="96" width="36" height="14" rx="7" fill={c.okTint} />
      <text x="206" y="106" textAnchor="middle" fontSize="7" fontWeight="700" fontFamily={MONO} fill={c.ok}>403</text>
    </g>
  );
}

/** A padlock, its key sliding in, and a word turning into cipher. */
function Padlock() {
  return (
    <g>
      <A k="spin" at="96px 80px"><circle cx="96" cy="80" r="52" fill="none" stroke={c.cyan} strokeOpacity="0.3" strokeDasharray="2 7" strokeWidth="2" /></A>
      <path d="M74 66 V52 a22 22 0 0 1 44 0 V66" fill="none" stroke={c.line} strokeWidth="7" strokeLinecap="round" />
      <rect x="62" y="64" width="68" height="54" rx="9" fill={c.panel} stroke={c.cyan} strokeWidth="2" />
      <circle cx="96" cy="86" r="7" fill={c.well} />
      <path d="M93 90 h6 l-1.5 14 h-3 Z" fill={c.well} />
      <A k="nudge">
        <g transform="translate(140 80)">
          <circle cx="40" cy="6" r="13" fill="none" stroke={c.warn} strokeWidth="5" />
          <path d="M0 6 H27 M6 6 v8 M14 6 v6" stroke={c.warn} strokeWidth="5" strokeLinecap="round" />
        </g>
      </A>
      <g fontFamily={MONO} fontSize="13" fontWeight="800" textAnchor="middle">
        <rect x="140" y="20" width="80" height="26" rx="6" fill={c.deep} stroke={c.line} />
        <A k="swap-a"><text x="180" y="38" fill={c.text}>SALOM</text></A>
        <A k="swap-b"><text x="180" y="38" fill={c.cyan3} opacity="0">Vd#R9</text></A>
      </g>
    </g>
  );
}

/** A SIEM: event bars, a spike on the timeline, and one alert row. */
function Siem() {
  return (
    <g fontFamily={MONO}>
      <rect x="14" y="12" width="212" height="116" rx="8" fill={c.well} stroke={c.line} />
      <text x="24" y="27" fontSize="8" fontWeight="700" fill={c.text}>SIEM</text>
      <A k="blink"><circle cx="212" cy="24" r="3.5" fill={c.bad} /></A>
      <path d="M14 34 H226" stroke={c.soft} />
      {[16, 26, 12, 30, 20, 38, 14].map((h, i) => (
        <A key={i} k="grow" o="bottom"><rect x={24 + i * 11} y={84 - h} width="7" height={h} rx="1.5" fill={i === 5 ? c.warn : c.cyan} opacity="0.85" /></A>
      ))}
      <path d="M24 84 H102" stroke={c.soft} />
      <rect x="112" y="40" width="104" height="46" rx="5" fill={c.deep} />
      <polyline points="118,78 132,74 146,76 160,70 172,48 184,72 198,68 210,70" fill="none" stroke={c.cyan} strokeWidth="1.8" strokeLinejoin="round" />
      <A k="ping"><circle cx="172" cy="48" r="5" fill="none" stroke={c.bad} strokeWidth="1.5" /></A>
      <circle cx="172" cy="48" r="3" fill={c.bad} />
      {[0, 1, 2].map(i => (
        <g key={i}>
          <rect x="24" y={93 + i * 11} width="192" height="9" rx="2" fill={i === 1 ? c.badTint : c.deep} />
          <text x="28" y={99.5 + i * 11} fontSize="6" fill={i === 1 ? c.bad : c.muted}>
            {['09:41 login ok  203.0.113.7', '09:42 failed login x5  198.51.100.23', '09:42 rule: brute force'][i]}
          </text>
        </g>
      ))}
      <A k="bob">
        <circle cx="190" cy="44" r="11" fill="none" stroke={c.text} strokeWidth="2.5" />
        <path d="M198 52 l8 8" stroke={c.text} strokeWidth="3.5" strokeLinecap="round" />
      </A>
    </g>
  );
}

/** A cloud feeding three buckets; two are private, one is left open. */
function CloudBuckets() {
  const B = [56, 120, 184];
  return (
    <g>
      <A k="bob">
        <path d="M80 54 C64 54 62 32 80 30 C82 12 108 8 116 22 C124 6 154 10 156 30 C174 30 176 54 160 54 Z" fill={c.panel} stroke={c.cyan} strokeWidth="2" />
        <path d="M104 36 h32 M110 44 h20" stroke={c.cyan} strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
      </A>
      {B.map((x, i) => <path key={i} d={`M120 56 C120 70 ${x} 66 ${x} 82`} fill="none" stroke={c.line} strokeDasharray="3 3" />)}
      {B.map((x, i) => <A key={`d${i}`} k="move" dx={x - 120} dy={26}><rect x="117" y="57" width="6" height="6" rx="1.5" fill={i === 2 ? c.warn : c.cyan} /></A>)}
      {B.map((x, i) => (
        <g key={`b${i}`}>
          <path d={`M${x - 20} 90 L${x + 20} 90 L${x + 15} 124 L${x - 15} 124 Z`} fill={c.panel} stroke={i === 2 ? c.bad : c.line} strokeWidth="1.5" />
          <ellipse cx={x} cy="90" rx="20" ry="5" fill={c.deep} stroke={i === 2 ? c.bad : c.line} strokeWidth="1.5" />
          <path d={`M${x - 10} 104 h20 M${x - 8} 112 h16`} stroke={c.soft} strokeWidth="2.5" strokeLinecap="round" />
          <g>{i === 2 ? <A k="blink"><Lock x={x + 10} y={70} s={0.85} tone={c.bad} open /></A> : <Lock x={x + 10} y={70} s={0.85} />}</g>
        </g>
      ))}
    </g>
  );
}

/** A radar sweep over the agreed scope, beside a signed checklist. */
function Radar() {
  return (
    <g>
      {[46, 32, 18].map(r => <circle key={r} cx="84" cy="72" r={r} fill="none" stroke={c.line} strokeOpacity="0.8" />)}
      <path d="M38 72 H130 M84 26 V118" stroke={c.soft} />
      <A k="spin" at="84px 72px">
        <path d="M84 72 L84 26 A46 46 0 0 1 124 49 Z" fill="rgb(var(--cyan-400) / 0.22)" />
        <path d="M84 72 L84 26" stroke={c.cyan} strokeWidth="2" />
      </A>
      {[[104, 52, c.bad], [66, 92, c.warn], [112, 92, c.ok]].map(([x, y, t], i) => (
        <g key={i}>
          <A k="ping"><circle cx={x as number} cy={y as number} r="5" fill="none" stroke={t as string} strokeWidth="1.5" /></A>
          <circle cx={x as number} cy={y as number} r="3" fill={t as string} />
        </g>
      ))}
      <rect x="150" y="22" width="68" height="98" rx="6" fill={c.panel} stroke={c.line} strokeWidth="1.5" />
      <rect x="170" y="16" width="28" height="11" rx="3" fill={c.soft} stroke={c.line} />
      {[0, 1, 2, 3].map(i => (
        <g key={`c${i}`}>
          <rect x="158" y={38 + i * 19} width="11" height="11" rx="2.5" fill={c.deep} stroke={i < 3 ? c.ok : c.line} />
          {i < 3 ? <Check x={160} y={44 + i * 19} s={0.7} /> : <A k="blink"><rect x="160.5" y={40.5 + i * 19} width="6" height="6" rx="1.5" fill={c.warn} /></A>}
          <rect x="174" y={41 + i * 19} width={34 - (i % 2) * 8} height="5" rx="2.5" fill={c.soft} />
        </g>
      ))}
    </g>
  );
}

/** An envelope with a bait link, and the hook dangling over it. */
function Hook() {
  return (
    <g>
      <rect x="26" y="50" width="122" height="76" rx="7" fill={c.panel} stroke={c.line} strokeWidth="1.5" />
      <rect x="38" y="30" width="98" height="62" rx="4" fill={c.deep} stroke={c.line} />
      <rect x="46" y="40" width="50" height="5" rx="2.5" fill={c.soft} />
      <rect x="46" y="50" width="76" height="4" rx="2" fill={c.soft} />
      <text x="46" y="66" fontSize="7" fontFamily={MONO} fill={c.bad}>bank-1ogin.example</text>
      <A k="blink"><path d="M46 69 h74" stroke={c.bad} strokeWidth="1.2" /></A>
      <path d="M26 56 L87 96 L148 56 V126 H26 Z" fill={c.panel} stroke={c.line} strokeWidth="1.5" strokeLinejoin="round" />
      <A k="sway" o="top">
        <path d="M184 0 V70" stroke={c.line} strokeWidth="1.5" />
        <path d="M184 70 V92 a11 11 0 1 1 -18 -8" fill="none" stroke={c.cyan} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M166 84 l-2 -7 l7 2" fill={c.cyan} />
      </A>
      <A k="pulse">
        <path d="M200 22 l14 24 h-28 Z" fill={c.warnTint} stroke={c.warn} strokeWidth="2" strokeLinejoin="round" />
        <path d="M200 31 v7 M200 42 v0.5" stroke={c.warn} strokeWidth="2.5" strokeLinecap="round" />
      </A>
    </g>
  );
}

/** A profile card with masked fields; its data goes into a vault. */
function Privacy() {
  return (
    <g fontFamily={MONO}>
      <rect x="18" y="22" width="120" height="96" rx="8" fill={c.panel} stroke={c.line} strokeWidth="1.5" />
      <circle cx="44" cy="50" r="14" fill={c.soft} />
      <circle cx="44" cy="46" r="5" fill={c.line} />
      <path d="M35 60 a9 7 0 0 1 18 0" fill={c.line} />
      <rect x="66" y="40" width="58" height="6" rx="3" fill={c.soft} />
      <rect x="66" y="52" width="40" height="4" rx="2" fill={c.deep} />
      <text x="28" y="84" fontSize="7.5" fill={c.muted}>tel <tspan fill={c.text}>+998 •• ••• 47</tspan></text>
      <text x="28" y="100" fontSize="7.5" fill={c.muted}>ID  <tspan fill={c.text}>AB •••••••</tspan></text>
      <g transform="translate(112 90)">
        <path d="M0 6 C4 0 14 0 18 6 C14 12 4 12 0 6 Z" fill="none" stroke={c.cyan} strokeWidth="1.5" />
        <circle cx="9" cy="6" r="2.5" fill={c.cyan} />
        <path d="M1 12 L17 0" stroke={c.cyan} strokeWidth="1.5" />
      </g>
      {[0, 1, 2].map(i => <A key={i} k="move" dx={42} dy={(i - 1) * -8}><rect x="140" y={60 + (i - 1) * 8} width="8" height="5" rx="1.5" fill={c.cyan} /></A>)}
      <rect x="182" y="40" width="44" height="60" rx="6" fill={c.deep} stroke={c.ok} strokeWidth="2" />
      <A k="spin">
        <circle cx="204" cy="66" r="11" fill={c.panel} stroke={c.ok} strokeWidth="2" />
        <path d="M204 57 v4 M204 71 v4 M195 66 h4 M209 66 h4" stroke={c.ok} strokeWidth="1.5" />
      </A>
      <rect x="196" y="86" width="16" height="4" rx="2" fill={c.ok} opacity="0.7" />
    </g>
  );
}

/** A database cylinder answering a query with a result table. */
function Database() {
  return (
    <g fontFamily={MONO}>
      {[0, 1, 2].map(i => (
        <g key={i}>
          <path d={`M24 ${42 + i * 24} v20 a30 8 0 0 0 60 0 v-20`} fill={c.panel} stroke={c.line} strokeWidth="1.5" />
          <ellipse cx="54" cy={42 + i * 24} rx="30" ry="8" fill={i === 0 ? c.deep : c.panel} stroke={c.line} strokeWidth="1.5" />
        </g>
      ))}
      {[0, 1, 2].map(i => <A key={`l${i}`} k="blink"><circle cx="34" cy={56 + i * 24} r="2" fill={c.cyan} /></A>)}
      <path d="M90 76 H110" stroke={c.line} strokeWidth="1.5" />
      <A k="move" dx={18} dy={0}><circle cx="90" cy="76" r="3" fill={c.cyan} /></A>
      <rect x="112" y="18" width="88" height="16" rx="4" fill={c.deep} stroke={c.cyan} />
      <text x="118" y="29" fontSize="7.5" fontWeight="700" fill={c.cyan3}>SELECT *</text>
      <rect x="112" y="40" width="114" height="86" rx="6" fill={c.well} stroke={c.line} />
      <rect x="112" y="40" width="114" height="14" rx="6" fill={c.panel} />
      {['id', 'name', 'role'].map((h, i) => <text key={h} x={120 + i * 36} y="50" fontSize="7" fontWeight="700" fill={c.muted}>{h}</text>)}
      {[0, 1, 2, 3].map(r => (
        <g key={`r${r}`}>
          {r === 2 ? <A k="fill" o="left"><rect x="114" y={57 + r * 17} width="110" height="13" rx="3" fill={c.tint} /></A> : null}
          <rect x="120" y={61 + r * 17} width="10" height="4" rx="2" fill={c.soft} />
          <rect x="156" y={61 + r * 17} width={26 - r * 3} height="4" rx="2" fill={r === 2 ? c.cyan : c.soft} />
          <rect x="192" y={61 + r * 17} width="22" height="4" rx="2" fill={c.soft} />
        </g>
      ))}
    </g>
  );
}

/** A branch leaving main, two commits, and the merge back. */
function Branches() {
  return (
    <g fontFamily={MONO}>
      <path d="M20 94 H222" stroke={c.cyan} strokeWidth="3" strokeLinecap="round" />
      <path d="M72 94 C86 94 86 50 104 50 H148 C166 50 164 94 180 94" fill="none" stroke={c.warn} strokeWidth="3" strokeLinecap="round" />
      <A k="move" dx={150} dy={0}><circle cx="30" cy="94" r="3" fill={c.text} /></A>
      {[40, 72, 128, 180, 210].map((x, i) => (
        <g key={x}>
          {i === 4 && <A k="ping"><circle cx={x} cy="94" r="8" fill="none" stroke={c.cyan} strokeWidth="1.5" /></A>}
          <circle cx={x} cy="94" r="7" fill={c.well} stroke={c.cyan} strokeWidth="3" />
        </g>
      ))}
      {[108, 144].map(x => <A key={x} k="pulse"><circle cx={x} cy="50" r="7" fill={c.well} stroke={c.warn} strokeWidth="3" /></A>)}
      <rect x="18" y="106" width="34" height="14" rx="7" fill={c.tint} />
      <text x="35" y="116" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={c.cyan3}>main</text>
      <rect x="100" y="24" width="52" height="14" rx="7" fill={c.warnTint} />
      <text x="126" y="34" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={c.warn}>feature</text>
      <A k="bob">
        <rect x="192" y="64" width="36" height="14" rx="3" fill={c.cyan} />
        <text x="210" y="74" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={c.well}>HEAD</text>
      </A>
    </g>
  );
}

/** A code editor with highlighted lines and a turning gear. */
function Editor() {
  const L = [[18, 40, 0], [26, 30, 1], [40, 52, 2], [26, 24, 1], [18, 10, 0], [18, 44, 3]];
  const T = [c.cyan, c.warn, c.ok, c.muted];
  return (
    <g fontFamily={MONO}>
      <Win x={16} y={14} w={176} h={112} title="main">
        {L.map(([ind, w, t], i) => (
          <g key={i}>
            <text x="24" y={42 + i * 13} fontSize="7" fill={c.dim}>{i + 1}</text>
            <rect x={24 + ind} y={37 + i * 13} width={18} height="5" rx="2.5" fill={T[t]} opacity="0.9" />
            <rect x={46 + ind} y={37 + i * 13} width={w} height="5" rx="2.5" fill={c.soft} />
          </g>
        ))}
        <A k="blink"><rect x="112" y="98" width="2" height="9" fill={c.text} /></A>
      </Win>
      <A k="bob"><text x="212" y="64" textAnchor="middle" fontSize="34" fontWeight="800" fill={c.cyan}>{'{}'}</text></A>
      <g transform="translate(196 84)">
        <A k="spin">
          <circle cx="14" cy="14" r="10" fill="none" stroke={c.warn} strokeWidth="5" strokeDasharray="4 3.85" />
          <circle cx="14" cy="14" r="5" fill={c.deep} stroke={c.warn} strokeWidth="2" />
        </A>
      </g>
    </g>
  );
}

/** Python: a small function, its call, and the answer. */
function PythonCode() {
  return (
    <g fontFamily={MONO} fontSize="9">
      <Win x={16} y={14} w={208} h={112} title="check.py">
        <text x="26" y="44"><tspan fill={c.cyan3}>def</tspan> <tspan fill={c.warn}>is_strong</tspan><tspan fill={c.text}>(pw):</tspan></text>
        <text x="44" y="58" fill={c.text}><tspan fill={c.cyan3}>return</tspan> len(pw) &gt;= <tspan fill={c.warn}>12</tspan></text>
        <text x="26" y="78" fill={c.text}>print(is_strong(<tspan fill={c.ok}>&quot;Qalqon-2026&quot;</tspan>))</text>
        <path d="M16 88 H224" stroke={c.soft} />
        <text x="26" y="106" fill={c.muted}>&gt;&gt;&gt; <tspan fill={c.ok} fontWeight="700">False</tspan></text>
        <A k="blink"><rect x="90" y="98" width="6" height="10" fill={c.text} /></A>
      </Win>
      <A k="bob">
        <rect x="170" y="94" width="46" height="18" rx="9" fill={c.okTint} stroke={c.ok} />
        <text x="193" y="106" textAnchor="middle" fontSize="8" fontWeight="700" fill={c.ok}>3/3 ✓</text>
      </A>
    </g>
  );
}

/** SQL: a query, and the one row it selects lighting up. */
function SqlCode() {
  return (
    <g fontFamily={MONO}>
      <rect x="14" y="12" width="212" height="34" rx="6" fill={c.well} stroke={c.cyan} strokeOpacity="0.7" />
      <text x="22" y="26" fontSize="8.5" fill={c.text}><tspan fill={c.cyan3} fontWeight="700">SELECT</tspan> name <tspan fill={c.cyan3} fontWeight="700">FROM</tspan> users</text>
      <text x="22" y="39" fontSize="8.5" fill={c.text}><tspan fill={c.cyan3} fontWeight="700">WHERE</tspan> role = <tspan fill={c.ok}>&apos;admin&apos;</tspan>;</text>
      <A k="blink"><rect x="152" y="32" width="5" height="9" fill={c.text} /></A>
      <rect x="14" y="54" width="212" height="74" rx="6" fill={c.panel} stroke={c.line} />
      {['id', 'name', 'role'].map((h, i) => <text key={h} x={24 + i * 68} y="67" fontSize="7.5" fontWeight="700" fill={c.muted}>{h}</text>)}
      <path d="M14 72 H226" stroke={c.soft} />
      {[['1', 'aziz', 'user'], ['2', 'malika', 'admin'], ['3', 'timur', 'user']].map((row, r) => (
        <g key={r}>
          {r === 1 && <A k="fill" o="left"><rect x="16" y={75 + r * 17} width="208" height="15" rx="3" fill={c.tint} /></A>}
          {row.map((v, i) => <text key={i} x={24 + i * 68} y={86 + r * 17} fontSize="8" fill={r === 1 ? c.text : c.muted} fontWeight={r === 1 ? 700 : 400}>{v}</text>)}
        </g>
      ))}
    </g>
  );
}

/** A phone: a feed, a new-login alert, privacy switched on. */
function Phone() {
  return (
    <g>
      <rect x="82" y="8" width="64" height="124" rx="11" fill={c.panel} stroke={c.line} strokeWidth="1.5" />
      <rect x="88" y="18" width="52" height="104" rx="4" fill={c.well} />
      <rect x="106" y="12" width="16" height="3" rx="1.5" fill={c.soft} />
      {[0, 1].map(i => (
        <g key={i}>
          <circle cx="97" cy={32 + i * 42} r="5" fill={c.soft} />
          <rect x="105" y={29 + i * 42} width="28" height="4" rx="2" fill={c.soft} />
          <rect x="93" y={41 + i * 42} width="42" height="22" rx="3" fill={c.deep} />
        </g>
      ))}
      {[0, 1, 2].map(i => (
        <A key={`h${i}`} k="move" dx={0} dy={-34}>
          <path d={`M${66 + i * 8} ${96 - i * 6} c-3 -4 -9 -1 -6 3 l6 5 l6 -5 c3 -4 -3 -7 -6 -3 Z`} fill={i === 1 ? c.bad : c.cyan} opacity="0.85" />
        </A>
      ))}
      <A k="bob">
        <rect x="132" y="30" width="96" height="34" rx="8" fill={c.deep} stroke={c.warn} strokeWidth="1.5" />
        <path d="M144 41 l6 10 h-12 Z" fill="none" stroke={c.warn} strokeWidth="1.6" strokeLinejoin="round" />
        <rect x="158" y="39" width="58" height="5" rx="2.5" fill={c.text} opacity="0.8" />
        <rect x="158" y="49" width="40" height="4" rx="2" fill={c.soft} />
      </A>
      <g transform="translate(156 88)">
        <rect x="0" y="0" width="40" height="20" rx="10" fill={c.ok} />
        <A k="pulse"><circle cx="30" cy="10" r="7.5" fill={c.well} /></A>
      </g>
      <Lock x={202} y={84} s={1.05} />
    </g>
  );
}

/** A home under a shield, with the router's parental filter on. */
function Home() {
  return (
    <g>
      <A k="pulse"><path d="M40 70 A80 80 0 0 1 200 70" fill="none" stroke={c.cyan} strokeOpacity="0.55" strokeWidth="3" strokeDasharray="8 5" /></A>
      <path d="M62 72 L120 30 L178 72" fill="none" stroke={c.line} strokeWidth="3" strokeLinejoin="round" />
      <rect x="72" y="70" width="96" height="58" rx="3" fill={c.panel} stroke={c.line} strokeWidth="1.5" />
      <rect x="110" y="96" width="20" height="32" rx="2" fill={c.deep} />
      <rect x="82" y="80" width="22" height="20" rx="2" fill={c.well} stroke={c.line} />
      <circle cx="90" cy="87" r="3.2" fill={c.warn} /><path d="M85 99 a5 5 0 0 1 10 0" fill={c.warn} />
      <circle cx="98" cy="91" r="2.2" fill={c.cyan} /><path d="M95 99 a3 3 0 0 1 6 0" fill={c.cyan} />
      <rect x="136" y="80" width="22" height="20" rx="2" fill={c.well} stroke={c.line} />
      <path d="M136 90 h22 M147 80 v20" stroke={c.line} />
      <g transform="translate(188 98)">
        <rect x="0" y="12" width="34" height="14" rx="3" fill={c.deep} stroke={c.cyan} strokeWidth="1.5" />
        <circle cx="8" cy="19" r="2" fill={c.ok} />
        {[6, 11, 16].map(r => <A key={r} k="blink"><path d={`M${17 - r} ${8 - r * 0.2} a${r} ${r} 0 0 1 ${r * 2} 0`} fill="none" stroke={c.cyan} strokeWidth="1.8" strokeLinecap="round" /></A>)}
      </g>
      <A k="bob"><path d={shield(120, 4, 22, 26)} fill={c.panel} stroke={c.ok} strokeWidth="2" /><Check x={115} y={17} s={0.75} /></A>
    </g>
  );
}

/** A tablet: a stranger's message with a question mark, and a friendly guard. */
function Buddy() {
  return (
    <g>
      <rect x="20" y="18" width="112" height="104" rx="10" fill={c.panel} stroke={c.line} strokeWidth="1.5" />
      <rect x="28" y="26" width="96" height="88" rx="4" fill={c.well} />
      <rect x="36" y="36" width="64" height="22" rx="8" fill={c.deep} stroke={c.warn} />
      <text x="68" y="51" textAnchor="middle" fontSize="11" fontWeight="800" fill={c.warn}>? ? ?</text>
      <rect x="56" y="66" width="60" height="18" rx="8" fill={c.tint} />
      <rect x="64" y="73" width="40" height="4" rx="2" fill={c.cyan} opacity="0.7" />
      <rect x="36" y="92" width="44" height="14" rx="7" fill={c.okTint} />
      <rect x="84" y="92" width="32" height="14" rx="7" fill={c.badTint} />
      <A k="bob">
        <path d={shield(180, 34, 64, 74)} fill={c.panel} stroke={c.cyan} strokeWidth="2.5" />
        <circle cx="168" cy="66" r="4.5" fill={c.text} /><circle cx="192" cy="66" r="4.5" fill={c.text} />
        <circle cx="169.5" cy="64.5" r="1.4" fill={c.well} /><circle cx="193.5" cy="64.5" r="1.4" fill={c.well} />
        <path d="M168 80 q12 10 24 0" fill="none" stroke={c.text} strokeWidth="2.5" strokeLinecap="round" />
      </A>
      {[[150, 22], [222, 40], [214, 116]].map(([x, y], i) => (
        <A key={i} k="blink"><path d={`M${x} ${y - 6} l1.8 4.2 l4.2 1.8 l-4.2 1.8 l-1.8 4.2 l-1.8 -4.2 l-4.2 -1.8 l4.2 -1.8 Z`} fill={c.warn} /></A>
      ))}
    </g>
  );
}

/** Footsteps along a path to a shield with a star. */
function Steps() {
  const S = [[34, 118], [58, 104], [78, 86], [104, 78], [128, 68], [150, 54]];
  return (
    <g>
      <path d="M22 128 C60 120 70 84 110 76 S160 50 188 34" fill="none" stroke={c.line} strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
      {S.map(([x, y], i) => (
        <A key={i} k="blink">
          <ellipse cx={x + (i % 2 ? 4 : -4)} cy={y} rx="4" ry="6.5" fill={i < 4 ? c.cyan : c.warn} opacity="0.85" transform={`rotate(40 ${x} ${y})`} />
        </A>
      ))}
      <A k="pulse">
        <path d={shield(196, 8, 40, 46)} fill={c.panel} stroke={c.ok} strokeWidth="2.5" />
        <path d="M196 20 l3.2 6.6 l7.2 1 l-5.2 5 l1.3 7.2 l-6.5 -3.4 l-6.5 3.4 l1.3 -7.2 l-5.2 -5 l7.2 -1 Z" fill={c.warn} />
      </A>
      <path d="M204 70 V102" stroke={c.line} strokeWidth="2" />
      <A k="sway" o="left"><path d="M204 70 h20 l-5 6 l5 6 h-20 Z" fill={c.ok} /></A>
    </g>
  );
}

const SCENES: Record<string, () => ReactNode> = {
  cybersecurity: Layers,
  fundamentals: Cia,
  'it-fundamentals': Computer,
  'it-basics': Computer,
  networking: Network,
  linux: Terminal,
  'web-security': WebPage,
  crypto: Padlock,
  'defensive-security': Siem,
  'cloud-security': CloudBuckets,
  'ethical-testing': Radar,
  'phishing-awareness': Hook,
  'privacy-data': Privacy,
  databases: Database,
  git: Branches,
  programming: Editor,
  python: PythonCode,
  sql: SqlCode,
  'teens-digital': Phone,
  'parents-early': Home,
  'kids-online': Buddy,
  'kids-first-steps': Steps,
};

/** Every slug that has its own scene. */
export const ART_SLUGS = Object.keys(SCENES);

export default function DomainArt({
  slug,
  animated = false,
  backdrop = true,
  className = '',
}: {
  slug?: string | null;
  /** Loop the moving parts. Off: still, with one pass on hover of `[data-art-host]`. */
  animated?: boolean;
  /** The dotted grid and glow behind the scene. */
  backdrop?: boolean;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const uid = `art${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const Scene = (slug && SCENES[slug]) || Layers;

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const of = (k: Kind) => Array.from(svg.querySelectorAll(`[data-a="${k}"]`));
    if (animated) {
      const stops = ORDER.map(k => loop(of(k), KINDS[k]));
      return () => stops.forEach(stop => stop());
    }
    const host = svg.closest('[data-art-host]') ?? svg;
    const once = () => ORDER.forEach(k => play(of(k), { ...KINDS[k], ...ONCE[k] }, 3200));
    host.addEventListener('pointerenter', once);
    return () => host.removeEventListener('pointerenter', once);
  }, [animated, slug]);

  return (
    <svg ref={ref} viewBox="0 0 240 140" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet" className={`block h-full w-full overflow-visible ${className}`}>
      {backdrop && (
        <>
          <defs>
            <pattern id={`${uid}-d`} width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.9" style={{ fill: 'rgb(var(--surface-500) / 0.35)' }} />
            </pattern>
            <radialGradient id={`${uid}-g`}>
              <stop offset="0" style={{ stopColor: 'rgb(var(--cyan-400))', stopOpacity: 0.16 }} />
              <stop offset="1" style={{ stopColor: 'rgb(var(--cyan-400))', stopOpacity: 0 }} />
            </radialGradient>
          </defs>
          <rect x="-40" y="-20" width="320" height="180" fill={`url(#${uid}-d)`} />
          <ellipse cx="120" cy="72" rx="120" ry="70" fill={`url(#${uid}-g)`} />
        </>
      )}
      <Scene />
    </svg>
  );
}
