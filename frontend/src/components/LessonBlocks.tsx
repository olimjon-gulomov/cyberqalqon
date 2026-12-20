'use client';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { parseCheck, parseFlow, parseStack, type Flow, type FlowTone } from '@/lib/blocks';
import Octagon from '@/components/lesson/Octagon';
import { actorIcon } from '@/components/lesson/actors';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, ChevronRightIcon, EyeIcon, LockIcon, PauseIcon, PlayIcon, RefreshIcon } from '@/components/icons';

const LINE: Record<FlowTone, string> = { plain: 'bg-cyan-400', safe: 'bg-success', attack: 'bg-danger' };
const TEXT: Record<FlowTone, string> = { plain: 'text-text-primary', safe: 'text-success', attack: 'text-danger' };
const RGB: Record<FlowTone, string> = { plain: 'var(--cyan-400)', safe: 'var(--success)', attack: 'var(--danger)' };
const HEAD: Record<FlowTone, [string, string]> = {
  plain: ['border-r-cyan-400', 'border-l-cyan-400'],
  safe: ['border-r-success', 'border-l-success'],
  attack: ['border-r-danger', 'border-l-danger'],
};
const AUTOPLAY_MS = 2800;

/**
 * Step-through sequence diagram: actors across the top, one message per row.
 * Each step sends a packet along its arrow (a lock rides on protected traffic,
 * a warning on hostile traffic) and the receiver acknowledges it. "Play" walks
 * the whole exchange on its own and pauses while the diagram is off screen.
 * Every row keeps its place from the start, so stepping never moves the page.
 */
export function FlowBlock({ source }: { source: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const ref = useRef<HTMLElement>(null);
  const flow: Flow = parseFlow(source);
  const n = flow.actors.length;
  const x = (i: number) => ((i + 0.5) / n) * 100;
  const step = flow.steps[at];
  const last = at === flow.steps.length - 1;
  const tones = new Set(flow.steps.map(s => s.tone));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !onScreen) return;
    if (last) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setAt(a => a + 1), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [playing, onScreen, at, last]);

  const goTo = (i: number) => {
    setPlaying(false);
    setAt(i);
  };
  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (last) setAt(0);
    setPlaying(true);
  };

  return (
    <figure ref={ref} className="overflow-hidden rounded-xl border border-border-light bg-surface-950 shadow-card">
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border px-4 py-2.5">
        <span className="min-w-0 flex-1 text-base font-bold text-text-primary">{flow.title}</span>
        {tones.size > 1 && (
          <span className="flex gap-4 text-xs text-text-muted">
            {tones.has('safe') && <span className="flex items-center gap-1.5"><LockIcon size={13} className="text-success" />{tr('flowSafe')}</span>}
            {tones.has('attack') && <span className="flex items-center gap-1.5"><AlertIcon size={13} className="text-danger" />{tr('flowAttack')}</span>}
          </span>
        )}
        <button
          type="button"
          onClick={togglePlay}
          aria-pressed={playing}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-surface-800 px-3 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-700"
        >
          {playing ? <PauseIcon size={15} /> : <PlayIcon size={15} className="text-cyan-400" />}
          {playing ? tr('flowPause') : tr('flowPlay')}
        </button>
      </figcaption>

      <div className="overflow-x-auto px-3 pb-3 pt-5">
        <div className="relative" style={{ minWidth: n > 3 ? `${n * 6.6}rem` : undefined }}>
          <ol className="relative z-10 flex" aria-label={flow.title}>
            {flow.actors.map((a, i) => {
              const sending = i === step.from;
              const receiving = i === step.to;
              const on = sending || receiving;
              const Icon = actorIcon(a);
              const tone = RGB[step.tone];
              return (
                <li key={a} className="flex flex-1 flex-col items-center gap-1.5 px-1">
                  <span
                    key={receiving ? `r${at}` : 'idle'}
                    className={`rounded-full ${receiving && !sending ? 'flow-ping' : ''}`}
                    style={{ ['--tone' as string]: tone } as React.CSSProperties}
                  >
                    <Octagon
                      size={44}
                      stroke={on ? `rgb(${tone})` : 'rgb(var(--border-light))'}
                      fill={on ? `rgb(${tone} / 0.14)` : 'rgb(var(--surface-900))'}
                      className={`transition-colors duration-300 ${on ? (step.tone === 'attack' ? 'text-danger' : step.tone === 'safe' ? 'text-success' : 'text-cyan-300') : 'text-text-muted'}`}
                    >
                      <Icon size={19} />
                    </Octagon>
                  </span>
                  <span className={`max-w-[8rem] text-center text-xs font-semibold leading-tight transition-colors duration-300 sm:text-sm ${on ? 'text-text-primary' : 'text-text-muted'}`}>{a}</span>
                </li>
              );
            })}
          </ol>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-[3.25rem]">
            {flow.actors.map((a, i) => (
              <span key={a} className="absolute inset-y-0 w-px bg-[repeating-linear-gradient(to_bottom,rgb(var(--border-light))_0_4px,transparent_4px_8px)]" style={{ left: `${x(i)}%` }} />
            ))}
          </div>
          <ol className="relative mt-3">
            {flow.steps.map((s, i) => {
              const left = Math.min(x(s.from), x(s.to));
              const width = Math.abs(x(s.to) - x(s.from));
              const self = s.from === s.to;
              const back = s.to < s.from;
              const shown = i <= at;
              const current = i === at;
              return (
                <li key={i} aria-hidden={!shown} className={`relative h-12 transition-opacity duration-300 ${!shown ? 'opacity-[0.1]' : current ? '' : 'opacity-50'}`}>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => goTo(i)}
                    key={current ? `c${at}` : 'l'}
                    className={`absolute bottom-4 -translate-x-1/2 whitespace-nowrap rounded-xs bg-surface-950 px-1.5 text-xs font-medium sm:text-sm ${TEXT[s.tone]} ${current && s.tone === 'attack' ? 'flow-glitch' : ''}`}
                    style={self ? { left: `clamp(7rem, ${x(s.from)}%, calc(100% - 7rem))` } : { left: `clamp(7rem, ${left + width / 2}%, calc(100% - 7rem))` }}
                  >
                    {s.label}
                  </button>
                  {self ? (
                    <span className={`absolute bottom-1.5 h-3 w-3 -translate-x-1/2 rounded-full ${LINE[s.tone]} ${current ? 'pop-in' : ''}`} style={{ left: `${x(s.from)}%` }} />
                  ) : (
                    <span className="absolute bottom-2 h-2" style={{ left: `${left}%`, width: `${width}%` }}>
                      <span
                        className={`absolute inset-x-0 top-[3px] h-0.5 ${LINE[s.tone]} ${back ? 'origin-right' : 'origin-left'}`}
                        style={{ transform: `scaleX(${shown ? 1 : 0})`, transition: 'transform 0.65s cubic-bezier(0.65, 0, 0.35, 1)' }}
                      />
                      <span className={`absolute -top-px h-0 w-0 border-y-[5px] border-y-transparent ${back ? `left-0 border-r-[8px] ${HEAD[s.tone][0]}` : `right-0 border-l-[8px] ${HEAD[s.tone][1]}`}`} />
                      {current && (
                        <span
                          key={`p${at}`}
                          className="flow-carrier z-10"
                          style={{ ['--from' as string]: back ? '100%' : '0%', ['--to' as string]: back ? '0%' : '100%' } as React.CSSProperties}
                        >
                          <span className="flow-packet">
                          <Octagon size={20} stroke={`rgb(${RGB[s.tone]})`} fill={`rgb(${RGB[s.tone]})`} width={1} className="text-text-inverse">
                            {s.tone === 'safe' ? <LockIcon size={11} /> : s.tone === 'attack' ? <AlertIcon size={11} /> : <span className="block h-1.5 w-1.5 rounded-full bg-current" />}
                          </Octagon>
                          </span>
                        </span>
                      )}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="border-t border-border bg-surface-900 px-4 pb-3.5 pt-3">
        <div className="mb-3 flex gap-1" role="group" aria-label={flow.title}>
          {flow.steps.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${i + 1}/${flow.steps.length}`}
              aria-current={i === at ? 'step' : undefined}
              className="group flex h-5 flex-1 items-center"
            >
              <span className={`h-1 w-full rounded-full transition-colors duration-300 ${i === at ? LINE[s.tone] : i < at ? 'bg-surface-500' : 'bg-surface-700 group-hover:bg-surface-600'}`} />
            </button>
          ))}
        </div>
        <div className="flex items-start gap-3">
          <p key={at} className="rise-in min-h-[3.25rem] flex-1 text-base leading-relaxed text-text-secondary" aria-live="polite">
            <span className={`num mr-1 font-bold ${TEXT[step.tone] === 'text-text-primary' ? 'text-cyan-300' : TEXT[step.tone]}`}>{at + 1}/{flow.steps.length}</span> {step.note || step.label}
          </p>
          <div className="flex shrink-0 gap-1.5">
            <button type="button" onClick={() => goTo(at - 1)} disabled={at === 0} aria-label={tr('stepBack')} className="grid h-11 w-11 place-items-center rounded-md text-text-secondary transition-colors hover:bg-surface-800 hover:text-text-primary disabled:opacity-30">
              <ArrowLeftIcon size={18} />
            </button>
            <button type="button" onClick={() => goTo(last ? 0 : at + 1)} aria-label={last ? tr('stepRestart') : tr('stepNext')} className="grid h-11 w-11 place-items-center rounded-md bg-cyan-400 text-text-inverse transition-[background-color,transform] hover:bg-cyan-300 active:scale-95">
              {last ? <RefreshIcon size={18} /> : <ArrowRightIcon size={18} />}
            </button>
          </div>
        </div>
      </div>
    </figure>
  );
}

/** Ordered layers on a rail; opening one explains it. */
export function StackBlock({ source }: { source: string }) {
  const stack = parseStack(source);
  const [open, setOpen] = useState(0);
  return (
    <figure className="overflow-hidden rounded-xl border border-border-light bg-surface-950 shadow-card">
      <figcaption className="border-b border-border px-4 py-3 text-base font-bold text-text-primary">{stack.title}</figcaption>
      <ol className="relative flex flex-col gap-1 p-2">
        {stack.layers.map((l, i) => {
          const on = open === i;
          const lastLayer = i === stack.layers.length - 1;
          return (
            <li key={l.name} className={`stagger-item relative rounded-lg transition-colors duration-300 ${on ? 'bg-surface-800' : ''}`} style={{ ['--i' as string]: i } as React.CSSProperties}>
              {!lastLayer && <span aria-hidden="true" className={`absolute left-[1.9rem] top-[2.9rem] bottom-[-0.75rem] w-px transition-colors duration-300 ${on || open > i ? 'bg-cyan-400/50' : 'bg-border-light'}`} />}
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)} className="relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-800">
                <Octagon
                  size={34}
                  stroke={on ? 'rgb(var(--cyan-400))' : 'rgb(var(--border-light))'}
                  fill={on ? 'rgb(var(--cyan-400))' : 'rgb(var(--surface-900))'}
                  className={`font-mono text-sm font-bold transition-colors duration-300 ${on ? 'text-text-inverse' : 'text-text-secondary'}`}
                >
                  {i + 1}
                </Octagon>
                <span className="grid min-w-0 flex-1 gap-x-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-baseline">
                  <span className="text-base font-semibold text-text-primary">{l.name}</span>
                  <span className="text-sm text-text-secondary">{l.what}</span>
                </span>
                <ChevronRightIcon size={15} className={`shrink-0 text-text-muted transition-transform duration-300 ${on ? 'rotate-90 text-cyan-400' : ''}`} />
              </button>
              <div className={`grid transition-[grid-template-rows] duration-500 ease-spring ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`} inert={!on}>
                <p className="min-h-0 overflow-hidden px-3 text-base leading-relaxed text-text-secondary">
                  <span className={`block pb-3.5 pl-[3.1rem] transition-[opacity,filter,transform] duration-500 sm:pl-[14rem] ${on ? 'opacity-100 blur-0' : '-translate-y-1 opacity-0 blur-[3px]'}`}>{l.detail}</span>
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

/**
 * Questions to answer in your head first. Each is a card that flips over to
 * its answer, and back; both faces share one grid cell, so the card is as tall
 * as its longer side and flipping never moves the page.
 */
export function CheckBlock({ source }: { source: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const items = parseCheck(source);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const backRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const frontRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const flip = (i: number, to: boolean) => {
    const next = new Set(open);
    if (to) next.add(i);
    else next.delete(i);
    setOpen(next);
    // Keep focus on the card: it moves to the control on the face now showing.
    requestAnimationFrame(() => (to ? backRefs : frontRefs).current[i]?.focus({ preventScroll: true }));
  };

  return (
    <div>
      <p className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-text-muted">
        <span>{tr('checkThink')}</span>
        <span className="num font-semibold text-text-secondary">{fill(tr('checkOpened'), { n: open.size, m: items.length })}</span>
      </p>
      <div className="flex flex-col gap-3">
        {items.map((c, i) => {
          const on = open.has(i);
          return (
            <div key={c.q} className="flip stagger-item" data-flipped={on} style={{ ['--i' as string]: i } as React.CSSProperties}>
              <div className="flip-inner">
                <div className="flip-face flex items-center gap-4 rounded-xl border border-border-light bg-surface-900 px-4 py-4 sm:px-5" inert={on}>
                  <Octagon size={34} className="font-mono text-sm font-bold text-cyan-300">{i + 1}</Octagon>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold leading-relaxed text-text-primary">{c.q}</p>
                    <button
                      ref={el => { frontRefs.current[i] = el; }}
                      type="button"
                      onClick={() => flip(i, true)}
                      className="mt-2.5 inline-flex min-h-9 items-center gap-2 rounded-md bg-cyan-400/10 px-3 text-sm font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/20"
                    >
                      <EyeIcon size={16} /> {tr('checkShow')}
                    </button>
                  </div>
                </div>
                <div className="flip-face flip-back flex gap-4 rounded-xl border border-cyan-400/40 bg-surface-900 bg-[linear-gradient(135deg,rgb(var(--cyan-400)/0.1),transparent_60%)] px-4 py-4 sm:px-5" inert={!on}>
                  <Octagon size={34} stroke="rgb(var(--cyan-400))" fill="rgb(var(--cyan-400))" className="text-text-inverse">
                    <EyeIcon size={16} />
                  </Octagon>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm text-text-muted">{c.q}</p>
                    <p className="mt-1.5 text-base font-medium leading-relaxed text-text-primary">{c.a}</p>
                    <button
                      ref={el => { backRefs.current[i] = el; }}
                      type="button"
                      onClick={() => flip(i, false)}
                      className="mt-2 inline-flex min-h-9 items-center gap-2 rounded-md px-1 text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary"
                    >
                      <RefreshIcon size={15} /> {tr('checkHide')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
