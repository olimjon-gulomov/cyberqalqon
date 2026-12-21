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
import { Lang, LANGS, makeT } from '@/lib/i18n';
import {
  SearchIcon,
  SignalOffIcon,
  SignalOnIcon,
} from '@/components/icons';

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

        <div className="flex items-center gap-1">
          <button
            ref={searchBtn}
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label={tr('searchOpen')}
            aria-keyshortcuts="Control+K Meta+K"
            title={tr('searchOpen')}
            className="group flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2.5 text-text-secondary sm:h-9 sm:min-w-0 transition-colors hover:bg-surface-800 hover:text-text-primary xl:border xl:border-border xl:pr-2 xl:hover:border-border-light"
          >
            <SearchIcon size={17} className="transition-transform duration-200 group-hover:scale-110" />
            <kbd className="hidden font-sans text-xs text-text-muted xl:block">{mac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
          {/* Theme and language live in the menu sheet on phones. */}
          <span className="hidden sm:contents">
            <ThemeToggle />
          </span>

          {user ? (
            <div className="ml-1">
              <AccountMenu />
            </div>
          ) : (
            <>
              <span className="hidden sm:contents">
                <LowBandwidthToggle on={lowBandwidth} toggle={() => setLowBandwidth(!lowBandwidth)} label={tr('lowBandwidth')} />
              </span>
              <Link
                href="/auth"
                className="ml-1 rounded-md bg-cyan-400 px-4 py-2 text-sm font-bold text-text-inverse transition-[background-color,transform] hover:bg-cyan-300 active:scale-[0.97]"
              >
                {tr('login')}
              </Link>
            </>
          )}

          <span className="hidden sm:contents">
            <span aria-hidden="true" className="mx-1.5 h-5 w-px bg-border" />
            <LangToggle lang={lang} setLang={setLang} label={tr('languageLabel')} />
          </span>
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
    <div role="group" aria-label={label} className="relative flex rounded-md border border-border bg-surface-900/60 p-0.5">
      <span
        aria-hidden="true"
        className="absolute inset-y-0.5 left-0.5 rounded-[4px] bg-cyan-500/20 ring-1 ring-inset ring-cyan-400/40 transition-transform duration-300 ease-spring"
        style={{ width: `calc((100% - 0.25rem) / ${LANGS.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {LANGS.map(l => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`relative z-10 min-w-9 px-2 py-2 text-xs font-bold uppercase transition-colors duration-200 ${
            lang === l ? 'text-cyan-300' : 'text-text-muted hover:text-text-secondary'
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
        on ? 'bg-warning/10 text-warning' : 'text-text-muted hover:text-text-secondary'
      }`}
    >
      {on ? <SignalOffIcon size={16} /> : <SignalOnIcon size={16} />}
      <span className="sr-only">{label}</span>
    </button>
  );
}
