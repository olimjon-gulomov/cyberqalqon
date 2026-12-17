'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { ChevronLeftIcon, ChevronRightIcon, ExitFullScreenIcon, FullScreenIcon, LockIcon } from '@/components/icons';

export interface WorkTab {
  id: string;
  label: string;
  locked?: boolean;
  node: ReactNode;
}

const SPLIT_KEY = 'cq_split';
const MIN = 28;
const MAX = 68;
const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n));

/**
 * The solve screen: the task and its material on the left, the answer on the
 * right, with a divider that can be dragged or moved with the arrow keys. On a
 * phone the two halves stack. Full screen covers the site header.
 */
export default function Workspace({
  crumbs,
  position,
  prev,
  next,
  tabs,
  tab,
  onTab,
  children,
  kid = false,
}: {
  crumbs: { label: string; href: string }[];
  position: string;
  prev: string | null;
  next: string | null;
  tabs: WorkTab[];
  tab: string;
  onTab: (id: string) => void;
  children: ReactNode;
  kid?: boolean;
}) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const [split, setSplit] = useState(46);
  const [full, setFull] = useState(false);
  const [dragging, setDragging] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const n = Number(localStorage.getItem(SPLIT_KEY));
      if (n) setSplit(clamp(n));
    } catch { /* storage unavailable */ }
  }, []);
  const save = (n: number) => {
    try { localStorage.setItem(SPLIT_KEY, String(Math.round(n))); } catch { /* storage unavailable */ }
  };

  useEffect(() => {
    if (!full) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [full]);

  useEffect(() => {
    pane.current?.scrollTo({ top: 0 });
  }, [tab]);

  const iconBtn = 'grid h-10 w-10 shrink-0 place-items-center rounded-md text-text-secondary transition-colors hover:bg-surface-800 hover:text-text-primary';
  const step = (href: string | null, label: string, Icon: typeof ChevronLeftIcon) =>
    href ? (
      <Link href={href} aria-label={label} title={label} className={iconBtn}><Icon size={18} /></Link>
    ) : (
      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center text-surface-600"><Icon size={18} /></span>
    );

  return (
    <div className={`flex flex-col bg-bg ${kid ? 'kid-mode' : ''} ${full ? 'fixed inset-0 z-overlay max-lg:overflow-y-auto' : 'lg:h-[calc(100dvh-4rem-1px)]'}`}>
      <div className="flex h-12 shrink-0 items-center gap-1 border-b border-border px-2 sm:px-4">
        <nav aria-label="breadcrumb" className="flex min-w-0 flex-1 items-center gap-1 text-sm text-text-muted">
          {crumbs.map((c, i) => (
            <span key={c.href} className={`flex min-w-0 items-center gap-1 ${i < crumbs.length - 1 ? 'max-sm:hidden' : ''}`}>
              {i > 0 && <ChevronRightIcon size={13} className="shrink-0 max-sm:hidden" />}
              <Link href={c.href} className="inline-flex min-h-10 min-w-0 items-center px-1.5 font-medium transition-colors hover:text-text-primary"><span className="truncate">{c.label}</span></Link>
            </span>
          ))}
        </nav>
        {step(prev, tr('svPrev'), ChevronLeftIcon)}
        <span className="num shrink-0 text-sm text-text-secondary">{position}</span>
        {step(next, tr('svNext'), ChevronRightIcon)}
        <button type="button" onClick={() => setFull(f => !f)} aria-pressed={full} aria-label={tr(full ? 'svExitFull' : 'svFull')} title={tr(full ? 'svExitFull' : 'svFull')} className={`${iconBtn} max-lg:hidden`}>
          {full ? <ExitFullScreenIcon size={18} /> : <FullScreenIcon size={18} />}
        </button>
      </div>

      <div
        ref={grid}
        style={{ '--split': `${split}%` } as CSSProperties}
        className={`min-h-0 flex-1 lg:grid lg:grid-cols-[minmax(0,var(--split))_9px_minmax(0,1fr)] ${dragging ? 'select-none' : ''}`}
      >
        <section className="flex min-h-0 min-w-0 flex-col">
          <div role="tablist" aria-label={tr('svTabs')} className="flex shrink-0 gap-1 overflow-x-auto border-b border-border px-2 sm:px-4">
            {tabs.map(t => (
              <button
                key={t.id}
                id={`tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={t.id === tab}
                aria-controls="work-pane"
                onClick={() => onTab(t.id)}
                className={`flex h-11 shrink-0 items-center gap-1.5 border-b-2 px-3 text-sm font-semibold transition-colors ${
                  t.id === tab ? 'border-cyan-400 text-text-primary' : 'border-transparent text-text-muted hover:text-text-primary'
                }`}
              >
                {t.label}
                {t.locked && <LockIcon size={14} />}
              </button>
            ))}
          </div>
          <div ref={pane} id="work-pane" role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="min-h-0 flex-1 px-4 py-6 sm:px-6 lg:overflow-y-auto">
            {tabs.find(t => t.id === tab)?.node}
          </div>
        </section>

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={tr('svResize')}
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={Math.round(split)}
          tabIndex={0}
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
          }}
          onPointerMove={e => {
            const box = grid.current?.getBoundingClientRect();
            if (dragging && box) setSplit(clamp(((e.clientX - box.left) / box.width) * 100));
          }}
          onPointerUp={() => {
            setDragging(false);
            save(split);
          }}
          onPointerCancel={() => setDragging(false)}
          onKeyDown={e => {
            const d = e.key === 'ArrowLeft' ? -4 : e.key === 'ArrowRight' ? 4 : 0;
            if (!d) return;
            e.preventDefault();
            const n = clamp(split + d);
            setSplit(n);
            save(n);
          }}
          className="group hidden cursor-col-resize touch-none place-items-center border-x border-border bg-surface-900 transition-colors hover:bg-surface-700 lg:grid"
        >
          <span className={`h-8 w-[3px] rounded-full transition-colors ${dragging ? 'bg-cyan-400' : 'bg-surface-500 group-hover:bg-cyan-400'}`} />
        </div>

        <section aria-label={tr('svAnswer')} className="flex min-h-0 min-w-0 flex-col max-lg:border-t max-lg:border-border">
          {children}
        </section>
      </div>
    </div>
  );
}

/** The bar with the main action, always in reach at the bottom of the pane. */
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex shrink-0 flex-wrap items-center gap-3 border-t border-border bg-bg px-4 py-3 max-lg:sticky max-lg:bottom-0 max-lg:z-10 sm:px-6"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      {children}
    </div>
  );
}
