'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { stagger } from 'animejs';
import Markdown from '@/components/Markdown';
import { loop, motionOk, play } from '@/lib/anime';

export type Mood = 'idle' | 'thinking' | 'talking' | 'happy' | 'concerned' | 'celebrate';

/*
 * Dilnoza, the interviewer: a fictional SOC lead drawn in SVG. Her skin, hair
 * and shirt use the fixed tokens (onaccent white, the shadow tone) so she
 * looks the same in both themes; the blazer and headset light use the accent.
 * She breathes and blinks all the time, types while the server thinks, moves
 * her mouth while her line types in, and smiles or frowns at an answer.
 */
const SKIN = 'rgb(var(--warning) / 0.3)';
const HAIR = 'rgb(var(--shadow))';
const FB: React.CSSProperties = { transformBox: 'fill-box', transformOrigin: 'center' };

export function Persona({ mood, className = '' }: { mood: Mood; className?: string }) {
  const root = useRef<SVGSVGElement>(null);
  const clip = `iv-frame-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  // Always-on life: breathing and blinking.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = (s: string) => Array.from(el.querySelectorAll(s));
    const stops = [
      loop(q('[data-life="breathe"]'), { translate: ['0px 0px', '0px 1.6px', '0px 0px'], duration: 3800, ease: 'inOutSine' }),
      loop(q('[data-life="blink"]'), { scaleY: [{ to: 1, duration: 3400 }, { to: 0.08, duration: 80 }, { to: 1, duration: 110 }], ease: 'inOutQuad' }),
    ];
    return () => stops.forEach(s => s());
  }, []);

  // Mood-specific motion.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = (s: string) => Array.from(el.querySelectorAll(s));
    const stops: (() => void)[] = [];
    if (mood === 'talking') {
      stops.push(loop(q('[data-mood="mouth"]'), { scaleY: [1, 0.35, 0.85, 0.45, 1], duration: 560, ease: 'inOutSine' }));
      stops.push(loop(q('[data-mood="mic"]'), { opacity: [1, 0.35, 1], duration: 700, ease: 'inOutSine' }));
    }
    if (mood === 'thinking') {
      stops.push(loop(q('[data-mood="dot"]'), { translate: ['0px 0px', '0px -4px', '0px 0px'], duration: 900, delay: stagger(150), ease: 'inOutSine' }));
    }
    if (mood === 'celebrate') {
      stops.push(loop(q('[data-mood="spark"]'), { scale: [0.4, 1.15, 0.4], opacity: [0.3, 1, 0.3], rotate: [0, 90], duration: 1300, delay: stagger(220), ease: 'inOutSine' }));
    }
    // A small nod on a reaction.
    if (mood === 'happy' || mood === 'concerned') {
      play(q('[data-mood="head"]'), { rotate: mood === 'happy' ? [0, -5, 3, 0] : [0, 4, -2, 0], duration: 700, ease: 'outQuad' }, 1200);
    }
    return () => stops.forEach(s => s());
  }, [mood]);

  const look = mood === 'thinking' ? 'translate(2 -2.5)' : mood === 'concerned' ? 'translate(0 1)' : undefined;
  const smile = mood === 'happy' || mood === 'celebrate';

  return (
    <svg ref={root} viewBox="0 0 160 170" aria-hidden="true" className={`overflow-visible ${className}`}>
      <defs>
        <clipPath id={clip}>
          <circle cx="80" cy="88" r="76" />
        </clipPath>
      </defs>
      <circle cx="80" cy="88" r="76" fill="rgb(var(--cyan-400) / 0.08)" stroke="rgb(var(--cyan-400) / 0.25)" />
      {/* Monitors glowing behind her: she is on shift. */}
      <g clipPath={`url(#${clip})`} opacity="0.7">
        <rect x="6" y="40" width="40" height="28" rx="3" fill="rgb(var(--surface-800))" stroke="rgb(var(--surface-600))" />
        <polyline points="10,60 18,54 24,58 32,46 42,52" fill="none" stroke="rgb(var(--cyan-400))" strokeWidth="1.6" />
        <rect x="116" y="36" width="40" height="28" rx="3" fill="rgb(var(--surface-800))" stroke="rgb(var(--surface-600))" />
        {[0, 1, 2].map(i => <rect key={i} x={121} y={42 + i * 7} width={i === 1 ? 18 : 28} height="3" rx="1.5" fill={i === 1 ? 'rgb(var(--danger) / 0.8)' : 'rgb(var(--surface-500))'} />)}
      </g>

      <g clipPath={`url(#${clip})`}>
        <g data-life="breathe">
          {/* Body: blazer, shirt, lanyard and badge. */}
          <path d="M22 172 C24 136 48 121 80 121 C112 121 136 136 138 172 Z" fill="rgb(var(--cyan-600))" />
          <path d="M64 122 L80 150 L96 122 Z" className="fill-onaccent" />
          <path d="M62 124 L80 152 L72 172 M98 124 L80 152 L88 172" fill="none" stroke="rgb(var(--shadow) / 0.35)" strokeWidth="1.2" />
          <path d="M70 124 L76 150 M90 124 L84 150" stroke="rgb(var(--cyan-300))" strokeWidth="2" />
          <rect x="72" y="148" width="16" height="20" rx="2.5" className="fill-onaccent" stroke="rgb(var(--cyan-400))" />
          <rect x="75" y="152" width="10" height="3" rx="1" fill="rgb(var(--cyan-500))" />
          <rect x="75" y="158" width="7" height="2" rx="1" fill="rgb(var(--shadow) / 0.4)" />
          {/* Neck */}
          <rect x="72" y="104" width="16" height="20" rx="6" className="fill-onaccent" />
          <rect x="72" y="104" width="16" height="20" rx="6" fill={SKIN} />

          <g data-mood="head" style={{ transformBox: 'fill-box', transformOrigin: '50% 90%' }}>
            {/* Hair behind the face: a shoulder-length bob. */}
            <path d="M46 78 C44 46 60 34 80 34 C100 34 116 46 114 78 L116 112 C108 116 100 114 98 108 L62 108 C60 114 52 116 44 112 Z" fill={HAIR} />
            {/* Face */}
            <ellipse cx="80" cy="80" rx="27" ry="31" className="fill-onaccent" />
            <ellipse cx="80" cy="80" rx="27" ry="31" fill={SKIN} />
            {/* Fringe */}
            <path d="M52 70 C54 48 70 42 84 44 C98 46 108 54 108 70 C100 60 88 56 76 60 C66 62 58 66 52 70 Z" fill={HAIR} />
            {/* Cheeks */}
            <circle cx="64" cy="92" r="5" fill="rgb(var(--danger-light) / 0.22)" />
            <circle cx="96" cy="92" r="5" fill="rgb(var(--danger-light) / 0.22)" />
            {/* Brows */}
            <path d={mood === 'concerned' ? 'M62 71 Q68 68 74 71' : 'M62 72 Q68 68 74 71'} fill="none" stroke={HAIR} strokeWidth="2.2" strokeLinecap="round" transform={mood === 'concerned' ? 'rotate(8 68 70)' : undefined} />
            <path d={mood === 'concerned' ? 'M86 71 Q92 68 98 71' : 'M86 71 Q92 68 98 72'} fill="none" stroke={HAIR} strokeWidth="2.2" strokeLinecap="round" transform={mood === 'concerned' ? 'rotate(-8 92 70)' : undefined} />
            {/* Eyes: the outer group looks, the inner one blinks. */}
            <g transform={look}>
              <g data-life="blink" style={FB}>
                <ellipse cx="68" cy="81" rx="3.2" ry="3.8" fill={HAIR} />
                <ellipse cx="92" cy="81" rx="3.2" ry="3.8" fill={HAIR} />
                <circle cx="69.2" cy="79.6" r="1" className="fill-onaccent" />
                <circle cx="93.2" cy="79.6" r="1" className="fill-onaccent" />
              </g>
            </g>
            {/* Nose */}
            <path d="M80 84 Q78 90 81 91" fill="none" stroke="rgb(var(--shadow) / 0.3)" strokeWidth="1.4" strokeLinecap="round" />
            {/* Mouth by mood */}
            {mood === 'talking' ? (
              <ellipse data-mood="mouth" style={FB} cx="80" cy="99" rx="5" ry="3.4" fill="rgb(var(--danger-dark))" />
            ) : smile ? (
              <path d="M70 96 Q80 107 90 96 Q80 100 70 96 Z" fill="rgb(var(--danger-dark))" stroke="rgb(var(--danger-dark))" strokeWidth="1.5" strokeLinejoin="round" />
            ) : mood === 'concerned' ? (
              <path d="M73 100 Q80 97 87 100" fill="none" stroke="rgb(var(--danger-dark))" strokeWidth="2.2" strokeLinecap="round" />
            ) : mood === 'thinking' ? (
              <ellipse cx="84" cy="99" rx="2.6" ry="2.2" fill="rgb(var(--danger-dark))" />
            ) : (
              <path d="M72 97 Q80 103 88 97" fill="none" stroke="rgb(var(--danger-dark))" strokeWidth="2.2" strokeLinecap="round" />
            )}
            {/* Headset: band, ear cup, boom and its light. */}
            <path d="M50 76 C48 44 112 44 110 76" fill="none" stroke="rgb(var(--surface-700))" strokeWidth="4" strokeLinecap="round" />
            <rect x="44" y="72" width="10" height="18" rx="4" fill="rgb(var(--surface-700))" stroke="rgb(var(--cyan-400) / 0.6)" />
            <path d="M50 88 C52 100 60 104 68 101" fill="none" stroke="rgb(var(--surface-700))" strokeWidth="2.4" strokeLinecap="round" />
            <circle data-mood="mic" cx="69" cy="101" r="2.6" fill="rgb(var(--cyan-400))" />
          </g>
        </g>
      </g>

      {/* Thinking: a small bubble of dots by her head. */}
      {mood === 'thinking' && (
        <g>
          <circle cx="122" cy="30" r="2.5" fill="rgb(var(--surface-800))" stroke="rgb(var(--border-light))" />
          <rect x="120" y="4" width="36" height="18" rx="9" fill="rgb(var(--surface-800))" stroke="rgb(var(--border-light))" />
          {[0, 1, 2].map(i => <circle key={i} data-mood="dot" cx={130 + i * 8} cy="13" r="2.4" fill="rgb(var(--cyan-400))" />)}
        </g>
      )}
      {mood === 'celebrate' && (
        <g fill="rgb(var(--warning-light))">
          {[[20, 24], [140, 20], [150, 92], [10, 100]].map(([x, y], i) => (
            <path key={i} data-mood="spark" style={FB} d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z`} />
          ))}
        </g>
      )}
    </svg>
  );
}

/** Plain text for the type-in: Markdown marks dropped, so nothing flickers. */
const plain = (s: string) => s.replace(/```[\s\S]*?```/g, m => m.replace(/```\w*\n?/g, '')).replace(/[`*_#>]/g, '');

/**
 * Her speech bubble. The line types in (click, Space on the bubble, or any
 * answer key finishes it at once); the full text is always in the live
 * region for screen readers, and the typed copy is hidden from them.
 */
export function Speech({
  id,
  lead,
  text,
  name,
  onTyping,
  skipRef,
  className = '',
}: {
  /** Changes whenever she starts a new line. */
  id: string | number;
  lead?: string | null;
  text: string;
  name: string;
  onTyping?: (typing: boolean) => void;
  /** Set to a function that finishes the typing now. */
  skipRef?: React.MutableRefObject<(() => void) | null>;
  className?: string;
}) {
  const leadP = lead ? plain(lead) : '';
  const textP = plain(text);
  const total = leadP.length + textP.length;
  const [n, setN] = useState(total);
  const box = useRef<HTMLDivElement>(null);
  const done = n >= total;

  useLayoutEffect(() => {
    if (!motionOk(box.current) || total === 0) {
      setN(total);
      return;
    }
    setN(0);
    play(box.current, { opacity: [0.4, 1], scale: [0.97, 1], duration: 380, ease: 'outQuad' }, 900);
    // Fast enough to never feel like waiting: about 1.4 s at most.
    const step = Math.max(1, Math.ceil(total / 70));
    let at = 0;
    const t = window.setInterval(() => {
      at = Math.min(total, at + step);
      setN(at);
      if (at >= total) window.clearInterval(t);
    }, 20);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    onTyping?.(!done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  useEffect(() => {
    if (!skipRef) return;
    skipRef.current = () => setN(total);
    return () => {
      skipRef.current = null;
    };
  }, [skipRef, total]);

  const leadShown = leadP.slice(0, Math.min(n, leadP.length));
  const textShown = textP.slice(0, Math.max(0, n - leadP.length));

  return (
    <div ref={box} className={`relative ${className}`}>
      <div
        aria-hidden="true"
        onClick={() => setN(total)}
        className={`relative rounded-2xl rounded-tl-md border border-border-light bg-surface-800 px-4 py-3.5 shadow-card sm:px-5 sm:py-4 ${done ? '' : 'cursor-pointer'}`}
      >
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-cyan-300">{name}</p>
        {lead && <p className="text-sm leading-relaxed text-text-secondary">{done ? lead : leadShown}</p>}
        {text && (
          <div className={`text-base font-semibold leading-snug text-text-primary sm:text-lg [&_code]:rounded-xs [&_code]:bg-surface-700 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.88em] [&_p]:m-0 [&_pre]:mt-2 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-surface-950 [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-xs ${lead ? 'mt-2' : ''}`}>
            {done ? <Markdown>{text}</Markdown> : (
              <p className="whitespace-pre-wrap">
                {textShown}
                <span className="caret" />
              </p>
            )}
          </div>
        )}
      </div>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {name}: {lead ? `${lead} ` : ''}
        {plain(text)}
      </div>
    </div>
  );
}

/** Three dots in a bubble while the server thinks. */
export function Typing({ label }: { label: string }) {
  return (
    <span role="status" aria-label={label} className="inline-flex gap-1 rounded-full border border-border bg-surface-800 px-3 py-2.5">
      {[0, 1, 2].map(d => (
        <span key={d} className="typing-dot h-1.5 w-1.5 rounded-full bg-cyan-400" style={{ animationDelay: `${d * 150}ms` }} />
      ))}
    </span>
  );
}
