'use client';
import { useLayoutEffect, useRef } from 'react';
import { stagger } from 'animejs';
import CountUp from '@/components/CountUp';
import { play } from '@/lib/anime';
import type { InterviewAdaptiveReport, InterviewReport, InterviewReviewEntry } from '@/lib/api';
import { CONFIDENCE, LEVEL_NAME, pick } from './lines';

const toneVar = (n: number) => (n >= 80 ? 'var(--success)' : n >= 60 ? 'var(--warning)' : 'var(--danger)');

/* ── Score dial ───────────────────────────────────────────────────────────── */
export function ScoreDial({ value, size = 'lg', label }: { value: number; size?: 'lg' | 'sm'; label?: string }) {
  const ref = useRef<SVGCircleElement>(null);
  const R = 42;
  const C = 2 * Math.PI * R;
  const v = Math.max(0, Math.min(100, value));
  const off = C * (1 - v / 100);
  useLayoutEffect(() => {
    play(ref.current, { strokeDashoffset: [C, off], duration: size === 'lg' ? 1400 : 900, delay: size === 'lg' ? 250 : 100, ease: 'outExpo' }, 2400);
  }, [C, off, size]);
  const big = size === 'lg';
  return (
    <div className={`relative shrink-0 ${big ? 'h-40 w-40 sm:h-44 sm:w-44' : 'h-12 w-12'}`} role="img" aria-label={label ?? `${v}/100`}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="h-full w-full -rotate-90">
        {big && <circle cx="50" cy="50" r="48" fill="none" stroke={`rgb(${toneVar(v)} / 0.12)`} strokeWidth="1" />}
        <circle cx="50" cy="50" r={R} fill="none" stroke="rgb(var(--surface-700))" strokeWidth={big ? 7 : 9} />
        <circle ref={ref} cx="50" cy="50" r={R} fill="none" stroke={`rgb(${toneVar(v)})`} strokeWidth={big ? 7 : 9} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={off} />
        {big && Array.from({ length: 20 }, (_, i) => {
          const a = (i / 20) * Math.PI * 2;
          return <line key={i} x1={50 + 35 * Math.cos(a)} y1={50 + 35 * Math.sin(a)} x2={50 + 32.5 * Math.cos(a)} y2={50 + 32.5 * Math.sin(a)} stroke="rgb(var(--surface-600))" strokeWidth="1" />;
        })}
      </svg>
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
        {big ? (
          <span className="text-center leading-none">
            <span className="num block text-5xl font-extrabold tracking-tight sm:text-6xl" style={{ color: `rgb(${toneVar(v)})` }}>
              <CountUp value={v} />
            </span>
            <span className="mt-1 block text-xs font-semibold text-text-muted">/100</span>
          </span>
        ) : (
          <span className="num text-sm font-extrabold" style={{ color: `rgb(${toneVar(v)})` }}>{v}</span>
        )}
      </span>
    </div>
  );
}

/* ── Skills radar ─────────────────────────────────────────────────────────── */
function wrap(label: string): string[] {
  if (label.length <= 14) return [label];
  const words = label.split(' ');
  const lines: string[] = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if (cur && (cur + ' ' + w).length > 14 && lines.length < 2) lines.push(w);
    else lines[lines.length - 1] = cur ? `${cur} ${w}` : w;
  }
  return lines;
}

export function SkillsRadar({ skills, lang }: { skills: InterviewReport['skills']; lang: string }) {
  const t = pick(lang);
  const ref = useRef<SVGGElement>(null);
  const dots = useRef<SVGGElement>(null);
  const n = skills.length;
  const cx = 160, cy = 130, R = 88;
  const at = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  useLayoutEffect(() => {
    play(ref.current, { scale: [0.1, 1], opacity: [0, 1], duration: 1100, delay: 300, ease: 'outElastic(1, .7)' }, 2200);
    play(dots.current?.querySelectorAll('circle') ?? null, { scale: [0, 1], duration: 500, delay: stagger(70, { start: 700 }), ease: 'outBack' }, 2200);
  }, []);
  if (n < 3) return null;
  const poly = skills.map((s, i) => at(i, (R * Math.max(6, s.score)) / 100).map(v => v.toFixed(1)).join(',')).join(' ');
  return (
    <figure>
      <svg viewBox="0 0 320 260" className="h-auto w-full" role="img" aria-label={t('Koʻnikmalar radari', 'Радар навыков', 'Skills radar')}>
        {[0.25, 0.5, 0.75, 1].map(k => (
          <polygon key={k} points={skills.map((_, i) => at(i, R * k).join(',')).join(' ')} fill={k === 1 ? 'rgb(var(--surface-800) / 0.5)' : 'none'} stroke="rgb(var(--surface-600))" strokeWidth="1" strokeDasharray={k === 1 ? undefined : '2 3'} />
        ))}
        {skills.map((_, i) => {
          const [x, y] = at(i, R);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgb(var(--surface-600))" strokeWidth="1" />;
        })}
        <g ref={ref} style={{ transformBox: 'view-box', transformOrigin: `${cx}px ${cy}px` }}>
          <polygon points={poly} fill="rgb(var(--cyan-400) / 0.22)" stroke="rgb(var(--cyan-400))" strokeWidth="2" strokeLinejoin="round" />
        </g>
        <g ref={dots}>
          {skills.map((s, i) => {
            const [x, y] = at(i, (R * Math.max(6, s.score)) / 100);
            const c = s.status === 'strong' ? 'var(--success)' : s.status === 'ok' ? 'var(--warning)' : 'var(--danger)';
            return <circle key={s.key} cx={x} cy={y} r="4.5" fill={`rgb(${c})`} stroke="rgb(var(--surface-900))" strokeWidth="2" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />;
          })}
        </g>
        {skills.map((s, i) => {
          const [x, y] = at(i, R + 16);
          const anchor = Math.abs(x - cx) < 8 ? 'middle' : x > cx ? 'start' : 'end';
          const lines = wrap(s.label);
          const dy = y < cy - 10 ? -(lines.length - 1) * 11 : y > cy + 10 ? 4 : -((lines.length - 1) * 11) / 2 + 3;
          return (
            <text key={s.key} x={x} y={y + dy} textAnchor={anchor} fontSize="10.5" fontWeight="600" fill="rgb(var(--text-secondary))">
              {lines.map((l, j) => (
                <tspan key={j} x={x} dy={j ? 11 : 0}>{l}</tspan>
              ))}
              <tspan x={x} dy="11" fontSize="9.5" fontWeight="700" fill={`rgb(${toneVar(s.score)})`}>{s.score}</tspan>
            </text>
          );
        })}
      </svg>
      <figcaption className="sr-only">{skills.map(s => `${s.label}: ${s.score}`).join(', ')}</figcaption>
    </figure>
  );
}

/* ── Difficulty path across the concept round ─────────────────────────────── */
export function DifficultyPath({ path, lang }: { path: InterviewReviewEntry[]; lang: string }) {
  const t = pick(lang);
  const root = useRef<SVGSVGElement>(null);
  const concepts = path.filter(p => p.kind === 'concept');
  const probeOf = (id: string) => path.find(p => p.kind === 'probe' && p.parent === id);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    play(el.querySelector('[data-anim="line"]'), { strokeDashoffset: [1, 0], duration: 1400, delay: 200, ease: 'inOutCubic' }, 2400);
    play(el.querySelectorAll('[data-anim="dot"]'), { scale: [0, 1], duration: 500, delay: stagger(140, { start: 300 }), ease: 'outBack' }, 2600);
  }, []);
  if (!concepts.length) return null;
  const W = 320, H = 150, L = 64, Rt = 16, T = 22, B = 30;
  const x = (i: number) => (concepts.length === 1 ? (L + W - Rt) / 2 : L + (i * (W - L - Rt)) / (concepts.length - 1));
  const y = (lv: number) => T + ((3 - lv) * (H - T - B)) / 2;
  const lv = (p: InterviewReviewEntry) => p.level ?? 2;
  // A step chart: the level holds to halfway, then jumps to the next one.
  let d = `M${x(0)} ${y(lv(concepts[0]))}`;
  for (let i = 1; i < concepts.length; i++) d += ` L${(x(i - 1) + x(i)) / 2} ${y(lv(concepts[i - 1]))} L${(x(i - 1) + x(i)) / 2} ${y(lv(concepts[i]))} L${x(i)} ${y(lv(concepts[i]))}`;
  const summary = concepts.map((c, i) => `${t('Savol', 'Вопрос', 'Question')} ${i + 1}: ${t('daraja', 'уровень', 'level')} ${lv(c)}, ${c.correct ? t('toʻgʻri', 'верно', 'right') : t('xato', 'ошибка', 'wrong')}`).join('; ');
  return (
    <figure>
      <svg ref={root} viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={summary}>
        {[3, 2, 1].map(l => (
          <g key={l}>
            <line x1={L - 6} x2={W - Rt + 6} y1={y(l)} y2={y(l)} stroke="rgb(var(--surface-600))" strokeDasharray="2 4" />
            <text x={L - 12} y={y(l) + 3.5} textAnchor="end" fontSize="10" fontWeight="600" fill="rgb(var(--text-muted))">{t(...LEVEL_NAME[l as 1 | 2 | 3])}</text>
          </g>
        ))}
        <path data-anim="line" d={d} pathLength={1} strokeDasharray="1" strokeDashoffset="0" fill="none" stroke="rgb(var(--cyan-400))" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {concepts.map((c, i) => {
          const pr = probeOf(c.item);
          const cy = y(lv(c));
          const fill = c.chosen === null ? 'rgb(var(--surface-900))' : c.correct ? 'rgb(var(--success))' : 'rgb(var(--danger))';
          return (
            <g key={c.item}>
              {pr && (
                <g data-anim="dot" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                  <line x1={x(i)} x2={x(i)} y1={cy - 7} y2={cy - 13} stroke="rgb(var(--warning))" strokeWidth="1.5" />
                  <rect x={x(i) - 4.5} y={cy - 22} width="9" height="9" transform={`rotate(45 ${x(i)} ${cy - 17.5})`} fill={pr.correct ? 'rgb(var(--success))' : 'rgb(var(--danger))'} stroke="rgb(var(--warning))" strokeWidth="1.5" />
                </g>
              )}
              <circle data-anim="dot" cx={x(i)} cy={cy} r="6.5" fill={fill} stroke={c.chosen === null ? 'rgb(var(--surface-500))' : 'rgb(var(--surface-900))'} strokeWidth="2.5" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
              <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="10" fontWeight="600" fill="rgb(var(--text-muted))">{i + 1}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-success" /> {t('toʻgʻri', 'верно', 'right')}</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-danger" /> {t('xato', 'ошибка', 'wrong')}</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rotate-45 border border-warning bg-success" /> {t('«nega?» savoli', 'вопрос «почему?»', '“why?” question')}</span>
      </figcaption>
    </figure>
  );
}

/* ── Calibration: how sure you were against how right ─────────────────────── */
export function Calibration({ path, calibration, lang }: { path: InterviewReviewEntry[]; calibration: InterviewAdaptiveReport['calibration']; lang: string }) {
  const t = pick(lang);
  const root = useRef<HTMLDivElement>(null);
  const answered = path.filter(p => p.chosen !== null);
  const count = (c: 1 | 2 | 3, ok: boolean) => answered.filter(p => p.confidence === c && p.correct === ok).length;
  const max = Math.max(1, ...([1, 2, 3] as const).flatMap(c => [count(c, true), count(c, false)]));
  useLayoutEffect(() => {
    play(root.current?.querySelectorAll('[data-anim="bubble"]') ?? null, { scale: [0, 1], duration: 600, delay: stagger(60, { start: 300 }), ease: 'outBack' }, 2200);
    play(root.current?.querySelector('[data-anim="meter"]') ?? null, { scaleX: [0, 1], duration: 1000, delay: 200, ease: 'outExpo' }, 2200);
  }, []);
  const insight =
    calibration.confident_wrong >= 2
      ? t('«Aniq bilaman» deganda ham xatolar bor. Bunday javoblarni bir marta tekshirib oling.', 'Ошибки встречаются даже при «точно знаю». Такие ответы стоит перепроверять.', 'There are mistakes even at “sure”. Such answers are worth double-checking.')
      : calibration.unsure_right >= 2
        ? t('Siz oʻylaganingizdan koʻproq bilasiz. Oʻzingizga koʻproq ishoning.', 'Вы знаете больше, чем думаете. Доверяйте себе смелее.', 'You know more than you think. Trust yourself more.')
        : calibration.score >= 75
          ? t('Ishonchingiz natijaga mos: oʻzingizni toʻgʻri baholaysiz.', 'Уверенность совпадает с результатом: вы трезво оцениваете себя.', 'Your confidence matches your result: you judge yourself soberly.')
          : t('Ishonch va natija hali mos emas. Javobdan oldin bir soniya oʻylab koʻring.', 'Уверенность и результат пока расходятся. Перед ответом задержитесь на секунду.', 'Your confidence and result do not match yet. Pause for a second before answering.');
  return (
    <div ref={root}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs text-text-muted">{t('Moslik', 'Точность самооценки', 'Self-assessment accuracy')}</p>
        <p className="num text-lg font-extrabold" style={{ color: `rgb(${toneVar(calibration.score)})` }}>{calibration.score}</p>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-700">
        <div data-anim="meter" className="h-full origin-left rounded-full" style={{ width: `${calibration.score}%`, background: `rgb(${toneVar(calibration.score)})` }} />
      </div>

      <table className="mt-4 w-full table-fixed border-separate border-spacing-1 text-xs">
        <thead>
          <tr>
            <th className="w-[42%]" />
            <th className="pb-1 font-semibold text-success">{t('Toʻgʻri', 'Верно', 'Right')}</th>
            <th className="pb-1 font-semibold text-danger">{t('Xato', 'Ошибка', 'Wrong')}</th>
          </tr>
        </thead>
        <tbody>
          {([3, 2, 1] as const).map(c => (
            <tr key={c}>
              <th scope="row" className="pr-1 text-left font-semibold text-text-secondary">{t(...CONFIDENCE[c])}</th>
              {[true, false].map(ok => {
                const n = count(c, ok);
                const hot = (c === 3 && !ok) || (c === 1 && ok);
                const size = n ? 14 + (n / max) * 22 : 6;
                return (
                  <td key={String(ok)} className={`h-14 rounded-lg text-center align-middle ${hot && n ? (ok ? 'bg-warning/10' : 'bg-danger/10') : 'bg-surface-800/60'}`}>
                    <span className="relative mx-auto grid place-items-center" style={{ width: 36, height: 36 }}>
                      <span
                        data-anim="bubble"
                        aria-hidden="true"
                        className={`absolute rounded-full ${n ? (ok ? 'bg-success/30 ring-1 ring-success/60' : 'bg-danger/30 ring-1 ring-danger/60') : 'bg-surface-600'}`}
                        style={{ width: size, height: size }}
                      />
                      <span className="num relative font-bold text-text-primary">{n}</span>
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 rounded-lg bg-surface-800/70 px-3 py-2 text-xs leading-relaxed text-text-secondary" aria-live="polite">{insight}</p>
    </div>
  );
}

/* ── Depth: the "why?" follow-ups that held up ────────────────────────────── */
export function Depth({ depth, lang }: { depth: InterviewAdaptiveReport['depth']; lang: string }) {
  const t = pick(lang);
  const root = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    play(root.current?.querySelectorAll('li') ?? null, { scale: [0.3, 1], opacity: [0, 1], duration: 500, delay: stagger(90, { start: 300 }), ease: 'outBack' }, 2000);
  }, []);
  if (!depth.asked) {
    return <p className="text-xs leading-relaxed text-text-muted">{t('Bu safar «nega?» savoli tushmadi: ular toʻgʻri javobdan keyin keladi.', 'В этот раз вопросов «почему?» не было: они идут после верных ответов.', 'There were no “why?” questions this time. They come after right answers.')}</p>;
  }
  return (
    <div>
      <p className="text-sm text-text-secondary">
        <span className="num text-2xl font-extrabold text-text-primary">{depth.right}</span>
        <span className="num text-text-muted">/{depth.asked}</span> {t('ta «nega?» savoliga asosli javob', 'ответов на «почему?» с верным обоснованием', '“why?” answers with correct reasoning')}
      </p>
      <ul ref={root} className="mt-3 flex flex-wrap gap-1.5" aria-hidden="true">
        {Array.from({ length: depth.asked }, (_, i) => (
          <li key={i} className="relative grid h-8 w-8 place-items-center">
            <span className={`absolute inset-1 rotate-45 rounded-md border-2 ${i < depth.right ? 'border-success bg-success/20' : 'border-danger/60 bg-danger/10'}`} />
            <span className={`relative text-xs font-bold ${i < depth.right ? 'text-success' : 'text-danger'}`}>{i < depth.right ? '✓' : '×'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
