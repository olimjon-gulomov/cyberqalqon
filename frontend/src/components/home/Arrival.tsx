'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const KEY = 'cq_arrive';
/** How long a sign-in counts as "just now" for the arrival reveal. */
const FRESH_MS = 15_000;
/** Total length of the reveal, in ms. */
export const ARRIVAL_MS = 1200;

/** Called by the sign-in pages right after a successful sign-in. */
export function markArrival() {
  try {
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* Private mode: no reveal, nothing else lost. */
  }
}

/**
 * True once, on the first dashboard render after a fresh sign-in. Read in a
 * layout effect so the overlay is up before the first paint (no flash of the
 * page underneath). Reduced motion and low-bandwidth mode skip it.
 */
export function useArrival(): boolean {
  const [arriving, setArriving] = useState(false);
  useLayoutEffect(() => {
    let at = 0;
    try {
      at = Number(sessionStorage.getItem(KEY) || 0);
      sessionStorage.removeItem(KEY);
    } catch {
      return;
    }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('low-bandwidth');
    if (at && Date.now() - at < FRESH_MS && !still) setArriving(true);
  }, []);
  return arriving;
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * The sign-in vault, carried over: the open vault with its green tick sits in
 * the middle of a dark screen, its rings turn once, then a hole opens from the
 * centre outward, edged by a bright ring, and reveals the dashboard.
 */
export default function Arrival({ onDone }: { onDone?: () => void }) {
  const veil = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const v = veil.current;
    const e = edge.current;
    const c = core.current;
    if (!v || !e || !c) return;
    const HOLD = 380;
    const max = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 40;
    const start = performance.now();
    let frame = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setGone(true);
      onDone?.();
    };
    const tick = (now: number) => {
      const t = now - start;
      const k = Math.max(0, Math.min(1, (t - HOLD) / (ARRIVAL_MS - HOLD)));
      const r = ease(k) * max;
      const hole = `radial-gradient(circle at 50% 50%, transparent ${r}px, black ${r + 1.5}px)`;
      v.style.maskImage = hole;
      v.style.webkitMaskImage = hole;
      e.style.width = e.style.height = `${r * 2}px`;
      e.style.opacity = String(k === 0 ? 0 : 1 - k * 0.85);
      c.style.transform = `translate(-50%, -50%) scale(${1 + ease(k) * 1.6})`;
      c.style.opacity = String(1 - Math.min(1, k * 1.8));
      if (t < ARRIVAL_MS) frame = requestAnimationFrame(tick);
      else finish();
    };
    frame = requestAnimationFrame(tick);
    // Whatever happens to the frame loop, never leave the veil up.
    const safety = window.setTimeout(finish, ARRIVAL_MS + 600);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(safety);
    };
    // Runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  // Into <body>: the page wrapper is transformed while it animates in, which
  // would make it, not the screen, the box a fixed element covers.
  return createPortal(
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
      <div ref={veil} className="absolute inset-0 bg-bg" />
      <div
        ref={edge}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-success/70 shadow-[0_0_40px_6px_rgb(var(--success)/0.35),inset_0_0_40px_6px_rgb(var(--success)/0.25)]"
        style={{ width: 0, height: 0, opacity: 0 }}
      />
      <div ref={core} className="absolute left-1/2 top-1/2 h-40 w-40" style={{ transform: 'translate(-50%, -50%)' }}>
        <svg viewBox="0 0 160 160" fill="none" className="h-full w-full">
          <circle cx="80" cy="80" r="74" fill="rgb(var(--success) / 0.12)" />
          <g className="arrive-spin" style={{ transformOrigin: '80px 80px' }}>
            <circle cx="80" cy="80" r="66" stroke="rgb(var(--success) / 0.8)" strokeWidth="1.5" strokeDasharray="2 7" />
            {[0, 1, 2, 3].map(i => (
              <path
                key={i}
                d={(() => {
                  const a0 = ((i * 90 + 8) * Math.PI) / 180;
                  const a1 = ((i * 90 + 72) * Math.PI) / 180;
                  return `M${80 + 52 * Math.cos(a0)} ${80 + 52 * Math.sin(a0)} A52 52 0 0 1 ${80 + 52 * Math.cos(a1)} ${80 + 52 * Math.sin(a1)}`;
                })()}
                stroke="rgb(var(--success))"
                strokeWidth="5"
                strokeLinecap="round"
              />
            ))}
          </g>
          <circle cx="80" cy="80" r="30" fill="rgb(var(--success) / 0.25)" />
          <path d="M68 81l8 8 16-17" stroke="rgb(var(--success))" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>,
    document.body,
  );
}
