'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { CheckIcon, CodeIcon, CopyIcon, RefreshIcon, TerminalIcon } from '@/components/icons';

const SHELL = new Set(['bash', 'sh', 'shell', 'console', 'zsh']);

/** True when motion is welcome: no OS reduce-motion, no low-bandwidth mode. */
export function motionOk(el: Element | null): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return !el?.closest('.low-bandwidth');
}

function CopyButton({ text }: { text: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(id);
  }, [done]);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard?.writeText(text).then(() => setDone(true), () => undefined)}
      className="inline-flex min-h-8 items-center gap-1.5 rounded-sm px-2 text-xs font-semibold text-text-muted transition-colors hover:bg-surface-800 hover:text-text-primary"
    >
      {done ? <CheckIcon size={14} className="pop-in text-success" /> : <CopyIcon size={14} />}
      <span aria-live="polite">{done ? tr('codeCopied') : tr('codeCopy')}</span>
    </button>
  );
}

interface Line { cmd: boolean; text: string }

/**
 * A shell session that plays itself: commands type out at a human pace, their
 * output lands a beat later. Every line keeps its height from the start, so the
 * page never moves while it plays. It starts when scrolled into view, can be
 * replayed, and is simply shown whole under reduced motion.
 */
function Terminal({ code }: { code: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const lines: Line[] = useMemo(() => {
    const raw = code.replace(/\n+$/, '').split('\n');
    const prompted = raw.some(l => l.startsWith('$ '));
    return raw.map(l =>
      prompted ? (l.startsWith('$ ') ? { cmd: true, text: l.slice(2) } : { cmd: false, text: l }) : { cmd: true, text: l }
    );
  }, [code]);
  const all = lines.length;
  const ref = useRef<HTMLDivElement>(null);
  // [line being typed, characters shown]. [all, 0] = finished.
  const [pos, setPos] = useState<[number, number]>([all, 0]);
  const [armed, setArmed] = useState(false);
  const [run, setRun] = useState(0);

  // Decide before paint whether to play, so a still terminal never flashes full.
  useLayoutEffect(() => {
    if (motionOk(ref.current)) {
      setPos([0, 0]);
      setArmed(true);
    }
  }, [run]);

  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !armed) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [armed]);

  useEffect(() => {
    if (!armed || !inView) return;
    const [i, ch] = pos;
    if (i >= all) return;
    const line = lines[i];
    let id: ReturnType<typeof setTimeout>;
    if (line.cmd && ch < line.text.length) {
      const step = Math.max(1, Math.ceil(line.text.length / 32)); // long commands still finish in ~1s
      id = setTimeout(() => setPos([i, ch + step]), ch === 0 ? 380 : 26);
    } else {
      id = setTimeout(() => setPos([i + 1, 0]), line.cmd ? 260 : 90);
    }
    return () => clearTimeout(id);
  }, [armed, inView, pos, all, lines]);

  const commands = lines.filter(l => l.cmd).map(l => l.text).join('\n');
  const playing = pos[0] < all;

  return (
    <figure ref={ref} className="overflow-hidden rounded-xl border border-border-light bg-[rgb(7_10_9)] shadow-card">
      <figcaption className="flex items-center gap-2 border-b border-white/[0.06] px-3 py-1.5">
        <TerminalIcon size={15} className="text-cyan-400" />
        <span className="font-mono text-xs font-semibold text-[rgb(170_186_179)]">bash</span>
        <span className="ml-auto flex items-center gap-1">
          {armed && (
            <button
              type="button"
              onClick={() => setRun(r => r + 1)}
              disabled={playing}
              aria-label={tr('termReplay')}
              className="grid h-8 w-8 place-items-center rounded-sm text-[rgb(140_158_150)] transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
            >
              <RefreshIcon size={14} />
            </button>
          )}
          <CopyButton text={commands} />
        </span>
      </figcaption>
      <pre tabIndex={0} className="overflow-x-auto px-4 py-3.5 font-mono text-[0.875rem] leading-[1.75]" aria-label={code}>
        {lines.map((l, i) => {
          const done = i < pos[0];
          const active = i === pos[0] && playing;
          const shown = done ? l.text : active && l.cmd ? l.text.slice(0, pos[1]) : '';
          const visible = done || (active && l.cmd);
          return (
            <div key={i} aria-hidden="true" className={`min-h-[1.75em] whitespace-pre ${visible ? '' : 'invisible'} ${done && !l.cmd ? 'animate-fade-in' : ''}`}>
              {l.cmd ? (
                <>
                  <span className="select-none text-cyan-400">$ </span>
                  <span className="text-[rgb(236_242_239)]">{active ? shown : l.text}</span>
                  {active && <span className="ml-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-cyan-400" />}
                </>
              ) : (
                <span className="text-[rgb(140_158_150)]">{l.text || ' '}</span>
              )}
            </div>
          );
        })}
      </pre>
    </figure>
  );
}

/** Any other code: its language named, a copy button, the code as written. */
function CodePanel({ code, lang }: { code: string; lang: string }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border-light bg-surface-950">
      <figcaption className="flex items-center gap-2 border-b border-border px-3 py-1.5">
        <CodeIcon size={15} className="text-cyan-400" />
        <span className="font-mono text-xs font-semibold text-text-muted">{lang || 'text'}</span>
        <span className="ml-auto"><CopyButton text={code.replace(/\n+$/, '')} /></span>
      </figcaption>
      <pre tabIndex={0} className="overflow-x-auto px-4 py-3.5 font-mono text-[0.875rem] leading-[1.7] text-text-primary">
        <code>{code.replace(/\n+$/, '')}</code>
      </pre>
    </figure>
  );
}

export default function CodeBlock({ code, lang }: { code: string; lang: string }) {
  return SHELL.has(lang) ? <Terminal code={code} /> : <CodePanel code={code} lang={lang} />;
}
