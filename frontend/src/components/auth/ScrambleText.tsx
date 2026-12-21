'use client';
import { useEffect, useRef, useState } from 'react';

const GLYPHS = '01<>/{}[]#$%&*+=?ABCDEF0123456789';

/**
 * Text that "decodes" itself: each letter cycles through cipher glyphs and
 * locks in from left to right. Screen readers get the real text at once (the
 * animated copy is aria-hidden), and reduced motion shows it plainly.
 */
export default function ScrambleText({ text, className = '', duration = 700, delay = 0 }: { text: string; className?: string; duration?: number; delay?: number }) {
  const [shown, setShown] = useState(text);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || el.closest('.low-bandwidth')) {
      setShown(text);
      return;
    }
    let frame = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - start) / duration));
      const locked = Math.floor(k * text.length);
      setShown(
        Array.from(text, (ch, i) => (i < locked || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('')
      );
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // Whatever happens, end on the real text.
    const done = window.setTimeout(() => setShown(text), delay + duration + 200);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(done);
    };
  }, [text, duration, delay]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">
        {shown}
      </span>
    </span>
  );
}
