'use client';
import DesktopNav from '@/components/nav/DesktopNav';
import MobileMenu from '@/components/nav/MobileMenu';
import { MenuIcon } from '@/components/nav/navIcons';
import LogoMark from '@/components/LogoMark';
import Wordmark from '@/components/Wordmark';
import AccountMenu from '@/components/AccountMenu';
import CommandPalette from '@/components/CommandPalette';
import ThemeToggle from '@/components/ThemeToggle';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Lang, LANGS, makeT, pick } from '@/lib/i18n';
import {
  SearchIcon,
  SignalOffIcon,
  SignalOnIcon,
} from '@/components/icons';

const KBD =
  'min-w-[1.25rem] rounded border border-border bg-surface-800 px-1 text-center font-sans text-[0.6875rem] font-medium leading-[1.125rem] text-text-muted';

export default function NavBar() {
  const { user, lang, setLang, lowBandwidth, setLowBandwidth } = useApp();
  const tr = makeT(lang);
  const pathname = usePathname();
  const menuBtn = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => {
    setMenuOpen(o => {
      if (o) window.requestAnimationFrame(() => menuBtn.current?.focus());
      return false;
    });
  }, []);
  const searchBtn = useRef<HTMLButtonElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [scrolled, setScrolled] = useState(false);
  // Phones: the bar slides away while you read down the page and comes back
  // the moment you scroll up, so the screen goes to the content.
  const [tucked, setTucked] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mac, setMac] = useState(false);

  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);

  // Ctrl/Cmd+K opens the palette from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(o => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The bar firms up once the page moves, and a hairline under it tracks how
  // far down the page you are. The line is a transform written straight to the
  // element, so scrolling never re-renders React.
  useEffect(() => {
    let frame = 0;
    let lastY = window.scrollY;
    const narrow = window.matchMedia('(max-width: 1023px)');
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(prev => (prev === y > 8 ? prev : y > 8));
      const dy = y - lastY;
      if (Math.abs(dy) > 6) {
        const hide = narrow.matches && y > 96 && dy > 0;
        setTucked(prev => (prev === hide ? prev : hide));
        lastY = y;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const el = progressRef.current;
      if (el) el.style.transform = `scaleX(${max > 240 ? Math.min(1, Math.max(0, y / max)) : 0})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    setTucked(false);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const shown = !tucked || menuOpen || paletteOpen;
  // Sticky bars further down the page (the interview timer) sit under the bar
  // while it is shown and move up to the top edge when it tucks away.
  useEffect(() => {
    document.documentElement.style.setProperty('--nav-top', shown ? '4rem' : '0px');
  }, [shown]);

  const closePalette = () => {
    setPaletteOpen(false);
    searchBtn.current?.focus();
  };

  return (
    <>
    <header
      className={`sticky top-0 z-nav border-b backdrop-blur-md transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out ${
        shown ? '' : 'max-lg:-translate-y-full max-lg:shadow-none'
      } ${
        scrolled
          ? 'border-border-light bg-surface-950/95 shadow-[0_6px_20px_-12px_rgb(0_0_0/0.6)]'
          : 'border-border bg-surface-950/70 supports-[backdrop-filter]:bg-surface-950/60'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={tr('appName')}
          className="group -ml-1 flex min-h-11 items-center gap-2.5 rounded-lg px-1 py-1"
        >
          <LogoMark size={28} className="shrink-0 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
          {/* On phones the bar holds only search, account and menu, so the
              wordmark fits down to 360px; below that the mark alone carries it. */}
          <Wordmark className="hidden text-[0.9375rem] min-[360px]:inline" />
        </Link>

        <DesktopNav label={tr('tracks')} />

        <div className="flex items-center gap-1.5">
          {/* Search: an icon on phones, a field from xl up. Every piece of this
              cluster shares one height, radius and hairline, so it reads as a set. */}
          <button
            ref={searchBtn}
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label={tr('searchOpen')}
            aria-keyshortcuts="Control+K Meta+K"
            title={tr('searchOpen')}
            className="group flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-text-secondary transition-colors hover:text-text-primary sm:h-9 sm:min-w-9 lg:border lg:border-border lg:bg-surface-900/60 lg:hover:border-border-light lg:hover:bg-surface-800/70 xl:w-56 xl:justify-start xl:pl-3 xl:pr-1.5"
          >
            <SearchIcon size={16} className="shrink-0 transition-transform duration-200 group-hover:scale-110" />
            <span className="hidden flex-1 text-left text-sm text-text-muted transition-colors group-hover:text-text-secondary xl:block">
              {pick(lang)('Qidirish…', 'Поиск…', 'Search…')}
            </span>
            <span className="hidden items-center gap-0.5 xl:flex" aria-hidden="true">
              <kbd className={KBD}>{mac ? '⌘' : 'Ctrl'}</kbd>
              <kbd className={KBD}>K</kbd>
            </span>
          </button>

          {/* Preferences as one control; on phones they live in the menu sheet. */}
          <span className="hidden sm:contents">
            <div className="flex items-center rounded-lg border border-border bg-surface-900/60 p-0.5">
              <ThemeToggle />
              {!user && <LowBandwidthToggle on={lowBandwidth} toggle={() => setLowBandwidth(!lowBandwidth)} label={tr('lowBandwidth')} />}
              <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />
              <LangToggle lang={lang} setLang={setLang} label={tr('languageLabel')} />
            </div>
          </span>

          {user ? (
            <AccountMenu />
          ) : (
            <Link
              href="/auth"
              className="inline-flex h-9 items-center rounded-lg bg-cyan-400 px-4 text-sm font-bold text-text-inverse transition-[background-color,transform] hover:bg-cyan-300 active:scale-[0.97] touch:h-11"
            >
              {tr('login')}
            </Link>
          )}

          <button
            ref={menuBtn}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            aria-label={lang === 'en' ? 'Menu' : lang === 'ru' ? 'Меню' : 'Menyu'}
            className="ml-0.5 grid h-11 w-11 place-items-center rounded-lg text-text-secondary transition-colors hover:bg-surface-800 hover:text-text-primary lg:hidden"
          >
            <MenuIcon size={22} />
          </button>
        </div>
      </div>

      <span
        ref={progressRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-0 bg-cyan-400/80"
      />
    </header>
    {/* Outside the header: its backdrop-filter would otherwise become the
        containing block for the palette's fixed overlay. */}
    <CommandPalette open={paletteOpen} onClose={closePalette} />
    <MobileMenu open={menuOpen} onClose={closeMenu} />
    </>
  );
}

/**
 * UZ / RU segmented switch. One thumb slides between the two options (a
 * transform, so nothing reflows). The page is deliberately not remounted on a
 * switch: that would discard in-progress lesson answers.
 */
function LangToggle({
  lang,
  setLang,
  label,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  label: string;
}) {
  const index = Math.max(0, LANGS.indexOf(lang));
  return (
    <div role="group" aria-label={label} className="relative flex">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 rounded-md bg-surface-700 shadow-[0_1px_2px_rgb(0_0_0/0.25)] ring-1 ring-inset ring-border-light transition-transform duration-300 ease-spring"
        style={{ width: `${100 / LANGS.length}%`, transform: `translateX(${index * 100}%)` }}
      />
      {LANGS.map(l => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`relative z-10 h-8 min-w-9 px-2 text-xs font-bold uppercase tracking-wide transition-colors duration-200 ${
            lang === l ? 'text-text-primary' : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function LowBandwidthToggle({
  on,
  toggle,
  label,
}: {
  on: boolean;
  toggle: () => void;
  label: string;
}) {
  return (
    <button
      onClick={toggle}
      role="switch"
      aria-checked={on}
      title={label}
      className={`grid h-8 w-8 place-items-center rounded-md transition-colors ${
        on ? 'bg-warning/10 text-warning' : 'text-text-secondary hover:bg-surface-800 hover:text-text-primary'
      }`}
    >
      {on ? <SignalOffIcon size={16} /> : <SignalOnIcon size={16} />}
      <span className="sr-only">{label}</span>
    </button>
  );
}
