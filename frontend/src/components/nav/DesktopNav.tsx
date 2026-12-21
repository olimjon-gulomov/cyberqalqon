'use client';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { stagger } from 'animejs';
import { useApp } from '@/context/AppContext';
import { play } from '@/lib/anime';
import { ArrowRightIcon } from '@/components/icons';
import NavArt from '@/components/nav/NavArt';
import { CaretIcon } from '@/components/nav/navIcons';
import { NAV, activeGroup, onLink, say, type NavGroup } from '@/components/nav/navConfig';
import type { Lang } from '@/lib/i18n';

const PANEL_W = 620;
type Box = { x: number; w: number };

/**
 * The desktop bar: a plain link or a menu per section. A menu opens on hover
 * (with a short intent delay), on click and from the keyboard (Enter, Space,
 * ArrowDown); Escape closes it and returns focus. One panel serves every
 * menu and glides between them, so moving along the bar feels continuous.
 * A soft pill follows the pointer, and a glowing line marks the section you
 * are in.
 */
export default function DesktopNav({ label }: { label: string }) {
  const { lang } = useApp();
  const pathname = usePathname() ?? '';
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggers = useRef(new Map<string, HTMLElement>());
  const openTimer = useRef(0);
  const closeTimer = useRef(0);

  const [open, setOpen] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [hoverBox, setHoverBox] = useState<Box | null>(null);
  const [activeBox, setActiveBox] = useState<Box | null>(null);
  const [panelX, setPanelX] = useState(0);
  const [caretX, setCaretX] = useState(0);
  const [armed, setArmed] = useState(false);

  // A section of its own (Labs) wins over a menu that also lists it.
  const active = activeGroup(pathname, NAV);
  const group = NAV.find(g => g.key === open) ?? null;

  const boxOf = useCallback((key: string | null): Box | null => {
    const nav = navRef.current;
    const el = key ? triggers.current.get(key) : null;
    if (!nav || !el) return null;
    const n = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - n.left, w: r.width };
  }, []);

  // The line under the current section, re-measured on route, language and resize.
  useLayoutEffect(() => {
    const measure = () => setActiveBox(boxOf(active));
    measure();
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [active, lang, boxOf]);

  useEffect(() => {
    const t = window.setTimeout(() => setArmed(true), 80);
    return () => window.clearTimeout(t);
  }, []);

  useLayoutEffect(() => setHoverBox(prev => boxOf(hovered) ?? prev), [hovered, boxOf]);

  // Place the panel under its trigger, kept inside the window.
  useLayoutEffect(() => {
    if (!open) return;
    const nav = navRef.current;
    const b = boxOf(open);
    if (!nav || !b) return;
    const n = nav.getBoundingClientRect();
    const centre = b.x + b.w / 2;
    const min = 16 - n.left;
    const max = window.innerWidth - 16 - PANEL_W - n.left;
    const x = Math.max(min, Math.min(max, centre - PANEL_W / 2));
    setPanelX(x);
    setCaretX(centre - x);
  }, [open, boxOf, lang]);

  const clear = () => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
  };
  const close = useCallback(() => {
    clear();
    setOpen(null);
  }, []);

  // Leaving the page closes any menu.
  useEffect(close, [pathname, close]);

  // A press outside closes it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, close]);

  // Entrance: the panel drops in once; switching menus re-plays only the items.
  const wasOpen = useRef(false);
  useEffect(() => {
    const p = panelRef.current;
    if (!open || !p) {
      wasOpen.current = false;
      return;
    }
    if (!wasOpen.current) {
      play(p.querySelector('[data-anim="sheet"]'), { opacity: [0, 1], translate: ['0px -10px', '0px 0px'], duration: 380, ease: 'outExpo' }, 900);
    }
    play(p.querySelectorAll('[data-anim="link"]'), { opacity: [0, 1], translate: ['-10px 0px', '0px 0px'], duration: 420, delay: stagger(45, { start: 40 }), ease: 'outExpo' }, 1200);
    play(p.querySelector('[data-anim="feature"]'), { opacity: [0, 1], translate: ['12px 0px', '0px 0px'], duration: 520, delay: 90, ease: 'outExpo' }, 1200);
    wasOpen.current = true;
  }, [open]);

  const hoverOpen = (key: string) => {
    clear();
    // Moving along the bar with a menu open switches at once; a first open waits
    // a beat, so sweeping the pointer across the bar does not flash menus.
    openTimer.current = window.setTimeout(() => setOpen(key), open ? 0 : 110);
  };
  const hoverClose = () => {
    clear();
    closeTimer.current = window.setTimeout(() => setOpen(null), 220);
  };

  const focusFirst = () =>
    window.requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('a[href]')?.focus());

  return (
    <nav
      ref={navRef}
      aria-label={label}
      className="relative hidden h-16 items-center lg:flex"
      onPointerLeave={e => e.pointerType === 'mouse' && (setHovered(null), hoverClose())}
      onKeyDown={e => {
        if (e.key === 'Escape' && open) {
          e.preventDefault();
          const key = open;
          close();
          triggers.current.get(key)?.focus();
        }
      }}
      onBlur={e => {
        if (open && !navRef.current?.contains(e.relatedTarget as Node | null)) close();
      }}
    >
      {/* The pill that follows the pointer between items. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 h-9 -translate-y-1/2 rounded-lg bg-surface-800/90 ${
          armed ? 'transition-[left,width,opacity] duration-300 ease-spring' : ''
        } ${hovered ? 'opacity-100' : 'opacity-0'}`}
        style={hoverBox ? { left: hoverBox.x, width: hoverBox.w } : { left: 0, width: 0 }}
      />

      {NAV.map(g => {
        const isActive = active === g.key;
        const common = `relative z-10 flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors xl:px-3.5 ${
          isActive || open === g.key ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
        }`;
        const register = (el: HTMLElement | null) => {
          if (el) triggers.current.set(g.key, el);
          else triggers.current.delete(g.key);
        };
        const onEnter = (e: React.PointerEvent) => {
          if (e.pointerType !== 'mouse') return;
          setHovered(g.key);
          if (g.links) hoverOpen(g.key);
          else hoverClose();
        };
        if (!g.links) {
          return (
            <Link key={g.key} ref={register} href={g.href} aria-current={isActive ? 'page' : undefined} className={common} onPointerEnter={onEnter}>
              {say(lang, g.label)}
              {g.fresh && (
                <span aria-hidden="true" className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-cyan-400/70 motion-reduce:animate-none" />
                  <span className="relative h-2 w-2 rounded-full bg-cyan-400" />
                </span>
              )}
            </Link>
          );
        }
        const expanded = open === g.key;
        return (
          <button
            key={g.key}
            ref={register}
            type="button"
            aria-expanded={expanded}
            aria-controls="nav-menu"
            aria-current={isActive ? 'true' : undefined}
            className={common}
            onPointerEnter={onEnter}
            onClick={() => {
              clear();
              setOpen(expanded ? null : g.key);
            }}
            onKeyDown={e => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setOpen(g.key);
                focusFirst();
              }
            }}
          >
            {say(lang, g.label)}
            <CaretIcon size={12} weight="bold" className={`text-text-muted transition-transform duration-300 ease-spring ${expanded ? 'rotate-180 text-cyan-300' : ''}`} />
          </button>
        );
      })}

      {/* The line under the section you are in. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 h-0.5 rounded-full bg-cyan-400 shadow-[0_0_12px_2px_rgb(var(--cyan-400)/0.55)] ${
          armed ? 'transition-[left,width,opacity] duration-500 ease-spring' : ''
        } ${activeBox ? 'opacity-100' : 'opacity-0'}`}
        style={activeBox ? { left: activeBox.x + 12, width: Math.max(8, activeBox.w - 24) } : { left: 0, width: 0 }}
      />

      {group && <Panel ref={panelRef} group={group} x={panelX} caret={caretX} lang={lang} pathname={pathname} onPick={close} />}
    </nav>
  );
}

function Panel({
  ref,
  group,
  x,
  caret,
  lang,
  pathname,
  onPick,
}: {
  ref: React.Ref<HTMLDivElement>;
  group: NavGroup;
  x: number;
  caret: number;
  lang: Lang;
  pathname: string;
  onPick: () => void;
}) {
  const f = group.feature;
  return (
    // pt-2 is a bridge: the pointer crosses it from the bar without leaving the nav.
    <div
      ref={ref}
      id="nav-menu"
      className="absolute top-full z-nav pt-2 transition-[left] duration-300 ease-spring"
      style={{ left: x, width: PANEL_W }}
    >
      <div
        data-anim="sheet"
        className="relative rounded-2xl border border-border-light bg-surface-900 p-2.5 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.7)]"
      >
        <span
          aria-hidden="true"
          className="absolute -top-[7px] h-3 w-3 rotate-45 rounded-tl-[3px] border-l border-t border-border-light bg-surface-900 transition-[left] duration-300 ease-spring"
          style={{ left: caret - 6 }}
        />
        <div key={group.key} className="grid grid-cols-[minmax(0,1fr)_14rem] gap-2.5">
          <ul className="flex flex-col gap-1 py-1">
            {group.links!.map(l => {
              const here = onLink(pathname, l);
              return (
                <li key={l.href} data-anim="link">
                  <Link
                    href={l.href}
                    onClick={onPick}
                    aria-current={here ? 'page' : undefined}
                    className={`group flex items-start gap-3.5 rounded-xl px-3 py-3 transition-colors ${
                      here ? 'bg-cyan-500/10' : 'hover:bg-surface-800 focus-visible:bg-surface-800'
                    }`}
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 transition-[background-color,color,box-shadow,transform] duration-300 ease-spring group-hover:scale-110 ${
                        here
                          ? 'bg-cyan-500/20 text-cyan-300 ring-cyan-400/50'
                          : 'bg-surface-800 text-text-secondary ring-border group-hover:bg-cyan-500/15 group-hover:text-cyan-300 group-hover:ring-cyan-400/40'
                      }`}
                    >
                      <l.Icon size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                        {say(lang, l.title)}
                        {here && <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />}
                      </span>
                      <span className="mt-0.5 block text-[0.8125rem] leading-snug text-text-muted group-hover:text-text-secondary">
                        {say(lang, l.desc)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {f && (
            <Link
              href={f.href}
              onClick={onPick}
              data-anim="feature"
              className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface-950/60 transition-colors hover:border-cyan-400/50"
            >
              <NavArt kind={group.key} className="h-28 w-full" />
              <span className="flex flex-1 flex-col px-3.5 pb-3.5">
                <span className="text-sm font-bold leading-snug text-text-primary">{say(lang, f.title)}</span>
                <span className="mt-1 text-xs leading-relaxed text-text-muted">{say(lang, f.body)}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-xs font-bold text-cyan-300">
                  {say(lang, f.cta)}
                  <ArrowRightIcon size={14} className="transition-transform duration-300 ease-spring group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
