'use client';
import { useEffect, useRef } from 'react';
import { stagger } from 'animejs';
import { loop } from '@/lib/anime';
import type { InterviewRoundKind } from '@/lib/api';
import { pick } from './lines';

const S = {
  line: 'rgb(var(--surface-600))',
  card: 'rgb(var(--surface-800))',
  edge: 'rgb(var(--border-light))',
  cyan: 'rgb(var(--cyan-400))',
  ok: 'rgb(var(--success))',
  bad: 'rgb(var(--danger))',
  warn: 'rgb(var(--warning))',
  ink: 'rgb(var(--text-primary))',
  muted: 'rgb(var(--text-muted))',
};
const FB: React.CSSProperties = { transformBox: 'fill-box', transformOrigin: 'center' };

/** Runs the decorative loops inside an SVG; still pictures under reduced motion. */
function useLoops(ref: React.RefObject<SVGSVGElement | null>, setup: (q: (s: string) => Element[]) => (() => void)[]) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stops = setup(s => Array.from(el.querySelectorAll(s)));
    return () => stops.forEach(x => x());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/* ── Small pictures, one per idea ─────────────────────────────────────────── */

/** Difficulty climbing a staircase: right goes up, wrong comes down. */
function StairArt() {
  const ref = useRef<SVGSVGElement>(null);
  // Positions of the marker over six questions: L2, L3, L3, L2, L3, L3.
  const pts = [[20, 40], [48, 18], [76, 18], [104, 40], [132, 18], [160, 18]];
  useLoops(ref, q => [
    loop(q('[data-l="marker"]'), {
      translate: pts.map(([x, y]) => `${x - 20}px ${y - 40}px`),
      duration: 4800,
      ease: 'inOutSine',
    }),
  ]);
  return (
    <svg ref={ref} viewBox="0 0 180 70" aria-hidden="true" className="h-full w-full">
      {[18, 40, 62].map((y, i) => (
        <g key={y}>
          <line x1="8" x2="176" y1={y} y2={y} stroke={S.line} strokeDasharray="2 4" />
          <text x="0" y={y + 3} fontSize="7" fill={S.muted}>{3 - i}</text>
        </g>
      ))}
      <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke={S.cyan} strokeWidth="2" strokeOpacity="0.5" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" fill={i === 2 ? S.bad : S.ok} />
      ))}
      <g data-l="marker">
        <circle cx="20" cy="40" r="8" fill="none" stroke={S.cyan} strokeWidth="2" />
      </g>
    </svg>
  );
}

/** A right answer, then the follow-up: "why?". */
function WhyArt() {
  const ref = useRef<SVGSVGElement>(null);
  useLoops(ref, q => [
    loop(q('[data-l="why"]'), { scale: [{ to: 0.6, duration: 0 }, { to: 1.08, duration: 380 }, { to: 1, duration: 200 }, { to: 1, duration: 1800 }], opacity: [{ to: 0, duration: 0 }, { to: 1, duration: 300 }, { to: 1, duration: 1700 }, { to: 0, duration: 380 }], ease: 'outQuad', loopDelay: 500 }),
    loop(q('[data-l="tick"]'), { scale: [1, 1.25, 1], duration: 700, ease: 'inOutSine', loopDelay: 1700 }),
  ]);
  return (
    <svg ref={ref} viewBox="0 0 180 70" aria-hidden="true" className="h-full w-full">
      <rect x="8" y="10" width="92" height="24" rx="12" fill={S.card} stroke={S.edge} />
      <rect x="20" y="19" width="46" height="5" rx="2.5" fill={S.muted} opacity="0.6" />
      <g data-l="tick" style={FB}>
        <circle cx="86" cy="22" r="7" fill={S.ok} />
        <path d="M82.5 22 l2.5 2.5 l4.5 -5" fill="none" stroke="rgb(var(--text-inverse))" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g data-l="why" style={FB}>
        <rect x="70" y="38" width="100" height="26" rx="13" fill="rgb(var(--warning) / 0.16)" stroke={S.warn} />
        <text x="120" y="55.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={S.warn}>?</text>
        <rect x="82" y="48.5" width="26" height="5" rx="2.5" fill={S.warn} opacity="0.6" />
        <rect x="132" y="48.5" width="26" height="5" rx="2.5" fill={S.warn} opacity="0.6" />
      </g>
    </svg>
  );
}

/** Three bars: how sure you are, set before every answer. */
function SureArt() {
  const ref = useRef<SVGSVGElement>(null);
  useLoops(ref, q => [
    loop(q('[data-l="bar"]'), { scaleY: [0.15, 1, 1, 0.15], duration: 2600, delay: stagger(260), ease: 'inOutSine' }),
  ]);
  return (
    <svg ref={ref} viewBox="0 0 180 70" aria-hidden="true" className="h-full w-full">
      {[0, 1, 2].map(i => (
        <rect key={i} data-l="bar" x={58 + i * 24} y={50 - (i + 1) * 13} width="16" height={(i + 1) * 13} rx="3" fill={[S.warn, S.cyan, S.ok][i]} style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }} />
      ))}
      <line x1="44" x2="136" y1="51" y2="51" stroke={S.line} strokeWidth="2" strokeLinecap="round" />
      <text x="90" y="65" textAnchor="middle" fontSize="8" fill={S.muted}>1 · 2 · 3</text>
    </svg>
  );
}

/** Evidence cards dropping onto an incident timeline. */
function BoardArt() {
  const ref = useRef<SVGSVGElement>(null);
  useLoops(ref, q => [
    loop(q('[data-l="card"]'), { translate: ['0px -10px', '0px 0px', '0px 0px', '0px 0px'], opacity: [0, 1, 1, 0], duration: 3000, delay: stagger(500), ease: 'outQuad' }),
    loop(q('[data-l="live"]'), { opacity: [1, 0.2, 1], duration: 1000, ease: 'inOutSine' }),
  ]);
  return (
    <svg ref={ref} viewBox="0 0 180 70" aria-hidden="true" className="h-full w-full">
      <line x1="24" x2="24" y1="6" y2="66" stroke={S.line} strokeWidth="2" />
      <circle data-l="live" cx="24" cy="6" r="4" fill={S.bad} />
      {[0, 1, 2].map(i => (
        <g key={i} data-l="card">
          <circle cx="24" cy={18 + i * 19} r="3.5" fill={i === 1 ? S.bad : S.cyan} />
          <rect x="34" y={10 + i * 19} width={i === 1 ? 120 : 136} height="15" rx="4" fill={i === 1 ? 'rgb(var(--danger) / 0.14)' : S.card} stroke={i === 1 ? S.bad : S.edge} />
          <rect x="40" y={15.5 + i * 19} width={i === 1 ? 70 : 96} height="4" rx="2" fill={i === 1 ? S.bad : S.muted} opacity="0.7" />
        </g>
      ))}
    </svg>
  );
}

/**
 * The adaptive format explained in four moving tiles: difficulty that
 * follows your answers, the "why?" follow-up, confidence, the live incident.
 */
export function AdaptiveExplainer({ lang }: { lang: string }) {
  const t = pick(lang);
  const tiles = [
    {
      art: <StairArt />,
      title: t('Daraja sizga moslashadi', 'Сложность подстраивается', 'Difficulty adapts'),
      body: t('2-darajadan boshlanadi. Toʻgʻri javob - qiyinroq savol, xato - soddaroq.', 'Старт с уровня 2. Верный ответ - вопрос сложнее, ошибка - проще.', 'Starts at level 2. A right answer brings a harder question, a mistake an easier one.'),
    },
    {
      art: <WhyArt />,
      title: t('«Nega?» degan savol', 'Вопрос «почему?»', '“Why?” question'),
      body: t('Toʻgʻri javobdan keyin aniqlovchi savol keladi: tushunish taxmindan ajraladi.', 'После верного ответа - уточняющий вопрос: понимание отличается от догадки.', 'After a right answer comes a follow-up question: understanding differs from guessing.'),
    },
    {
      art: <SureArt />,
      title: t('Ishonchingizni belgilang', 'Отметьте уверенность', 'Mark your confidence'),
      body: t('Har javobdan oldin: ikkilanaman, ancha ishonaman yoki aniq bilaman. Hisobot buni toʻgʻriligi bilan solishtiradi.', 'Перед каждым ответом: сомневаюсь, почти уверенно или точно знаю. Отчёт сравнит это с результатом.', 'Before each answer: unsure, fairly sure or sure. The report compares this with your result.'),
    },
    {
      art: <BoardArt />,
      title: t('Jonli hodisa', 'Живой инцидент', 'Live incident'),
      body: t('Har qadamda yangi dalil keladi. Notoʻgʻri qarorning oqibati keyingi qadamda koʻrinadi.', 'На каждом шаге приходит новая улика. Последствия неверного решения видны на следующем шаге.', 'New evidence arrives at every step. The consequences of a wrong decision show at the next step.'),
    },
  ];
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {tiles.map((x, i) => (
        <li key={i} className="stagger-item flex flex-col overflow-hidden rounded-xl border border-border bg-surface-900" style={{ ['--i' as string]: i }}>
          <span className="block h-24 border-b border-border bg-surface-950/60 px-4 py-3">{x.art}</span>
          <span className="px-4 py-3">
            <span className="block text-sm font-bold text-text-primary">{x.title}</span>
            <span className="mt-1 block text-xs leading-relaxed text-text-secondary">{x.body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ── The three rounds as a strip of illustrated cards ─────────────────────── */
function RoundGlyph({ kind }: { kind: InterviewRoundKind }) {
  if (kind === 'concepts') {
    return (
      <svg viewBox="0 0 48 32" aria-hidden="true" className="h-8 w-12">
        <path d="M4 28 H16 V18 H28 V8 H44" fill="none" stroke={S.cyan} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="10" cy="28" r="3" fill={S.ok} />
        <circle cx="22" cy="18" r="3" fill={S.ok} />
        <circle cx="36" cy="8" r="3" fill={S.cyan} />
      </svg>
    );
  }
  if (kind === 'scenario') {
    return (
      <svg viewBox="0 0 48 32" aria-hidden="true" className="h-8 w-12">
        <rect x="4" y="3" width="40" height="8" rx="2" fill={S.card} stroke={S.edge} />
        <rect x="4" y="13" width="40" height="8" rx="2" fill="rgb(var(--danger) / 0.15)" stroke={S.bad} />
        <rect x="4" y="23" width="28" height="8" rx="2" fill={S.card} stroke={S.edge} />
        <circle cx="40" cy="27" r="3" fill={S.bad} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 32" aria-hidden="true" className="h-8 w-12">
      <rect x="3" y="3" width="42" height="26" rx="4" fill={S.card} stroke={S.edge} />
      <path d="M11 12 l5 4 l-5 4" fill="none" stroke={S.cyan} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="20" y1="21" x2="30" y2="21" stroke={S.ink} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function FormatStrip({
  rounds,
  lang,
  labels,
  className = '',
}: {
  rounds: { kind: InterviewRoundKind; minutes: number; count?: number }[];
  lang: string;
  labels: Record<InterviewRoundKind, string>;
  className?: string;
}) {
  const t = pick(lang);
  const unit = (k: InterviewRoundKind, n?: number) =>
    n === undefined
      ? ''
      : k === 'concepts'
        ? t(`${n} ta savol + «nega?»`, `${n} вопросов + «почему?»`, `${n} questions + “why?”`)
        : k === 'scenario'
          ? t(`${n} ta qaror`, `${n} решения`, `${n} decisions`)
          : t('1 ta vazifa', '1 задача', '1 task');
  return (
    <ol className={`grid grid-cols-1 gap-2.5 sm:grid-cols-3 ${className}`}>
      {rounds.map((r, i) => (
        <li key={r.kind} className="stagger-item relative flex items-center gap-3 rounded-xl border border-border bg-surface-950/60 px-3.5 py-3" style={{ ['--i' as string]: i }}>
          <span className="num absolute right-3 top-2 text-[0.6875rem] font-bold text-text-muted">0{i + 1}</span>
          <RoundGlyph kind={r.kind} />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-text-primary">{labels[r.kind]}</span>
            <span className="block text-xs text-text-muted">
              <span className="num">{r.minutes}</span> {t('daqiqa', 'мин', 'min')}
              {r.count !== undefined && <> · {unit(r.kind, r.count)}</>}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
