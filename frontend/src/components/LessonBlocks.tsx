'use client';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { parseCheck, parseFlow, parseStack, type Flow, type FlowTone } from '@/lib/blocks';
import { ArrowLeftIcon, ArrowRightIcon, ChevronRightIcon, EyeIcon, RefreshIcon } from '@/components/icons';

const LINE: Record<FlowTone, string> = { plain: 'bg-cyan-400', safe: 'bg-success', attack: 'bg-danger' };
const TEXT: Record<FlowTone, string> = { plain: 'text-text-primary', safe: 'text-success', attack: 'text-danger' };

/**
 * Step-through sequence diagram: actors across the top, one message per row.
 * Every row keeps its place from the start, so stepping never moves the page.
 */
export function FlowBlock({ source }: { source: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const [at, setAt] = useState(0);
  const flow: Flow = parseFlow(source);
  const n = flow.actors.length;
  const x = (i: number) => ((i + 0.5) / n) * 100;
  const step = flow.steps[at];
  const last = at === flow.steps.length - 1;
  const tones = new Set(flow.steps.map(s => s.tone));

  return (
    <figure className="overflow-hidden rounded-lg border border-border-light bg-surface-950">
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border px-4 py-3">
        <span className="text-base font-bold text-text-primary">{flow.title}</span>
        {tones.size > 1 && (
          <span className="flex gap-4 text-xs text-text-muted">
            {tones.has('safe') && <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-success" />{tr('flowSafe')}</span>}
            {tones.has('attack') && <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-danger" />{tr('flowAttack')}</span>}
          </span>
        )}
      </figcaption>
      <div className="overflow-x-auto px-3 pb-3 pt-4">
        <div className="relative" style={{ minWidth: n > 3 ? `${n * 6.6}rem` : undefined }}>
          <ol className="relative z-10 flex" aria-label={flow.title}>
            {flow.actors.map((a, i) => {
              const on = i === step.from || i === step.to;
              return (
                <li key={a} className="flex flex-1 justify-center px-1">
                  <span className={`rounded-md px-2 py-1.5 text-center text-xs font-semibold leading-tight transition-colors duration-200 sm:text-sm ${on ? 'bg-surface-700 text-text-primary' : 'bg-surface-900 text-text-muted'}`}>{a}</span>
                </li>
              );
            })}
          </ol>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-8">
            {flow.actors.map((a, i) => <span key={a} className="absolute inset-y-0 w-px bg-border" style={{ left: `${x(i)}%` }} />)}
          </div>
          <ol className="relative mt-2">
            {flow.steps.map((s, i) => {
              const left = Math.min(x(s.from), x(s.to));
              const width = Math.abs(x(s.to) - x(s.from));
              const self = s.from === s.to;
              const back = s.to < s.from;
              const shown = i <= at;
              return (
                <li key={i} aria-hidden={!shown} className={`relative h-12 transition-opacity duration-200 ${!shown ? 'opacity-[0.12]' : i === at ? '' : 'opacity-55'}`}>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setAt(i)}
                    className={`absolute bottom-4 -translate-x-1/2 whitespace-nowrap rounded-xs bg-surface-950 px-1.5 text-xs font-medium sm:text-sm ${TEXT[s.tone]}`}
                    style={self ? { left: `clamp(7rem, ${x(s.from)}%, calc(100% - 7rem))` } : { left: `clamp(7rem, ${left + width / 2}%, calc(100% - 7rem))` }}
                  >
                    {s.label}
                  </button>
                  {self ? (
                    <span className={`absolute bottom-2 h-2 w-2 -translate-x-1/2 rounded-full ${LINE[s.tone]}`} style={{ left: `${x(s.from)}%` }} />
                  ) : (
                    <span className="absolute bottom-2 h-2" style={{ left: `${left}%`, width: `${width}%` }}>
                      <span
                        className={`absolute inset-x-0 top-[3px] h-0.5 transition-transform duration-300 ease-spring ${LINE[s.tone]} ${back ? 'origin-right' : 'origin-left'}`}
                        style={{ transform: `scaleX(${shown ? 1 : 0})` }}
                      />
                      <span className={`absolute -top-px h-0 w-0 border-y-[5px] border-y-transparent ${back ? `left-0 border-r-[8px] ${s.tone === 'attack' ? 'border-r-danger' : s.tone === 'safe' ? 'border-r-success' : 'border-r-cyan-400'}` : `right-0 border-l-[8px] ${s.tone === 'attack' ? 'border-l-danger' : s.tone === 'safe' ? 'border-l-success' : 'border-l-cyan-400'}`}`} />
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <div className="flex items-start gap-3 border-t border-border bg-surface-900 px-4 py-3.5">
        <p className="min-h-[3.25rem] flex-1 text-base leading-relaxed text-text-secondary" aria-live="polite">
          <span className="num font-bold text-text-primary">{at + 1}/{flow.steps.length}</span> {step.note || step.label}
        </p>
        <div className="flex shrink-0 gap-1.5">
          <button type="button" onClick={() => setAt(at - 1)} disabled={at === 0} aria-label={tr('stepBack')} className="grid h-11 w-11 place-items-center rounded-md text-text-secondary transition-colors hover:bg-surface-800 hover:text-text-primary disabled:opacity-30">
            <ArrowLeftIcon size={18} />
          </button>
          <button type="button" onClick={() => setAt(last ? 0 : at + 1)} aria-label={last ? tr('stepRestart') : tr('stepNext')} className="grid h-11 w-11 place-items-center rounded-md bg-cyan-400 text-text-inverse transition-colors hover:bg-cyan-300">
            {last ? <RefreshIcon size={18} /> : <ArrowRightIcon size={18} />}
          </button>
        </div>
      </div>
    </figure>
  );
}

/** Ordered layers; opening one explains it. */
export function StackBlock({ source }: { source: string }) {
  const stack = parseStack(source);
  const [open, setOpen] = useState(0);
  return (
    <figure className="overflow-hidden rounded-lg border border-border-light bg-surface-950">
      <figcaption className="border-b border-border px-4 py-3 text-base font-bold text-text-primary">{stack.title}</figcaption>
      <ol className="flex flex-col gap-1 p-2">
        {stack.layers.map((l, i) => {
          const on = open === i;
          return (
            <li key={l.name} className={`rounded-md transition-colors duration-200 ${on ? 'bg-surface-800' : ''}`}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-surface-800">
                <span className="grid min-w-0 flex-1 gap-x-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-baseline">
                  <span className="text-base font-semibold text-text-primary">{l.name}</span>
                  <span className="text-sm text-text-secondary">{l.what}</span>
                </span>
                <ChevronRightIcon size={15} className={`shrink-0 text-text-muted transition-transform duration-200 ${on ? 'rotate-90' : ''}`} />
              </button>
              <div className={`grid transition-[grid-template-rows] duration-300 ease-spring ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`} inert={!on}>
                <p className="min-h-0 overflow-hidden px-3 text-base leading-relaxed text-text-secondary"><span className="block pb-3 sm:pl-[12rem]">{l.detail}</span></p>
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

/** Questions to answer in your head first; the answer opens on request. */
export function CheckBlock({ source }: { source: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const items = parseCheck(source);
  const [open, setOpen] = useState<Set<number>>(new Set());
  return (
    <div className="flex flex-col gap-3">
      {items.map((c, i) => (
        <div key={c.q} className="rounded-lg border border-border-light bg-surface-950 px-4 py-4 sm:px-5">
          <p className="text-base font-semibold leading-relaxed text-text-primary">{c.q}</p>
          {open.has(i) ? (
            <p className="rise-in mt-2.5 text-base leading-relaxed text-text-secondary">{c.a}</p>
          ) : (
            <button type="button" onClick={() => setOpen(new Set(open).add(i))} className="mt-2 inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-cyan-300 hover:underline">
              <EyeIcon size={16} /> {tr('checkShow')}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
