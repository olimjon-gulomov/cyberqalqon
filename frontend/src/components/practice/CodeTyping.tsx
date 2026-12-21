'use client';
import { useEffect, useRef, useState } from 'react';
import { motionOk } from '@/lib/anime';

type Tok = [string, 'k' | 'f' | 's' | 'n' | 'p' | 'c'];

const TONE: Record<Tok[1], string> = {
  k: 'text-cyan-300 font-semibold',
  f: 'text-warning',
  s: 'text-success',
  n: 'text-warning',
  p: 'text-text-primary',
  c: 'text-text-muted',
};

const SNIPPETS: Record<'python' | 'sql', { file: string; lines: Tok[][]; out: string }> = {
  python: {
    file: 'audit.py',
    lines: [
      [['def ', 'k'], ['failed_logins', 'f'], ['(log):', 'p']],
      [['    return ', 'k'], ['sum(', 'p'], ['1 ', 'n'], ['for ', 'k'], ['e ', 'p'], ['in ', 'k'], ['log', 'p']],
      [['        if ', 'k'], ['e[', 'p'], ['"ok"', 's'], ['] ', 'p'], ['is ', 'k'], ['False', 'n'], [')', 'p']],
      [['# 203.0.113.7 -> 5', 'c']],
    ],
    out: '✓ 3/3',
  },
  sql: {
    file: 'query.sql',
    lines: [
      [['SELECT ', 'k'], ['ip, ', 'p'], ['COUNT', 'f'], ['(*) ', 'p'], ['AS ', 'k'], ['n', 'p']],
      [['FROM ', 'k'], ['logins ', 'p'], ['WHERE ', 'k'], ['ok = ', 'p'], ['0', 'n']],
      [['GROUP BY ', 'k'], ['ip ', 'p'], ['HAVING ', 'k'], ['n > ', 'p'], ['3', 'n'], [';', 'p']],
      [['-- 198.51.100.23 | 7', 'c']],
    ],
    out: '✓ 1 row',
  },
};

/**
 * A code window that types itself out when it scrolls into view, then shows
 * the check passing. Hovering the card (`[data-art-host]`) types it again.
 * Decoration: the card's title and description carry the meaning, and
 * reduced motion shows the finished snippet.
 */
export default function CodeTyping({ language }: { language: 'python' | 'sql' }) {
  const s = SNIPPETS[language];
  const total = s.lines.reduce((n, l) => n + l.reduce((m, t) => m + t[0].length, 0), 0);
  const [shown, setShown] = useState(total);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !motionOk(el)) return;
    const run = () => {
      if (timer.current !== null) return;
      let n = 0;
      setShown(0);
      timer.current = window.setInterval(() => {
        n += 2;
        setShown(Math.min(n, total));
        if (n >= total && timer.current !== null) {
          window.clearInterval(timer.current);
          timer.current = null;
        }
      }, 32);
    };
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        io.disconnect();
        run();
      }
    }, { threshold: 0.5 });
    io.observe(el);
    const host = el.closest('[data-art-host]');
    host?.addEventListener('pointerenter', run);
    return () => {
      io.disconnect();
      host?.removeEventListener('pointerenter', run);
      if (timer.current !== null) window.clearInterval(timer.current);
      timer.current = null;
      setShown(total);
    };
  }, [total]);

  let left = shown;
  const done = shown >= total;
  return (
    <div ref={root} aria-hidden="true" className="overflow-hidden rounded-lg border border-border bg-surface-950 font-mono text-[0.75rem] leading-[1.65] sm:text-[0.8125rem]">
      <div className="flex items-center gap-1.5 border-b border-border px-3 py-1.5">
        <span className="h-2 w-2 rounded-full bg-danger/80" />
        <span className="h-2 w-2 rounded-full bg-warning/80" />
        <span className="h-2 w-2 rounded-full bg-success/80" />
        <span className="ml-2 text-[0.6875rem] text-text-muted">{s.file}</span>
        <span className={`ml-auto rounded-full px-2 text-[0.6875rem] font-semibold transition-all duration-300 ${done ? 'scale-100 bg-success/15 text-success opacity-100' : 'scale-75 opacity-0'}`}>{s.out}</span>
      </div>
      <pre className="min-h-[7.4em] overflow-hidden whitespace-pre px-3 py-2">
        {s.lines.map((line, i) => {
          const parts = line.map(([text, tone], j) => {
            const part = text.slice(0, Math.max(0, left));
            left -= text.length;
            return part ? <span key={j} className={TONE[tone]}>{part}</span> : null;
          });
          const typing = !done && left < 0 && left + line.reduce((m, t) => m + t[0].length, 0) > 0;
          return (
            <div key={i}>
              {parts}
              {typing && <span className="ml-px inline-block h-[1.05em] w-[0.5em] translate-y-[0.15em] bg-cyan-400" />}
              {'\u200b'}
            </div>
          );
        })}
      </pre>
    </div>
  );
}
