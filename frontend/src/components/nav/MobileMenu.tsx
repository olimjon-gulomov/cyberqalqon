'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { stagger } from 'animejs';
import { useApp } from '@/context/AppContext';
import { play } from '@/lib/anime';
import { ArrowRightIcon, CloseIcon, MoonIcon, SignalOffIcon, SunIcon, SystemIcon } from '@/components/icons';
import { LANGS, makeT, type Lang } from '@/lib/i18n';
import { applyTheme, readThemePref, saveThemePref, type ThemePref } from '@/lib/theme';
import NavArt from '@/components/nav/NavArt';
import { HOME_TAB, NAV, onLink, say } from '@/components/nav/navConfig';

/**
 * The whole site map on a phone: every section with its pages, the lab as an
 * illustrated card. Opens from the menu button in the bar; closes on Escape,
 * on the close button, on the backdrop and on navigation. Focus moves in on
 * open and back to the menu button on close; the page behind does not scroll.
 */
export default function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang, setLang, lowBandwidth, setLowBandwidth } = useApp();
  const pathname = usePathname() ?? '';
  const sheet = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      // Keep Tab inside the sheet.
      if (e.key === 'Tab' && sheet.current) {
        const f = sheet.current.querySelectorAll<HTMLElement>('a[href], button');
        if (!f.length) return;
        const a = f[0];
        const z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          z.focus();
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    const s = sheet.current;
    play(s, { opacity: [0, 1], translate: ['0px -16px', '0px 0px'], duration: 420, ease: 'outExpo' }, 900);
    play(s?.querySelectorAll('[data-anim="row"]'), { opacity: [0, 1], translate: ['0px 12px', '0px 0px'], duration: 480, delay: stagger(35, { start: 80 }), ease: 'outExpo' }, 1800);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  const labs = NAV.find(g => g.key === 'labs')!;

  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label={t('Menyu', 'Меню', 'Menu')}>
      <button type="button" tabIndex={-1} aria-hidden="true" className="absolute inset-0 bg-bg/70 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={sheet}
        className="absolute inset-x-0 top-0 max-h-[100dvh] overflow-y-auto rounded-b-3xl border-b border-border-light bg-surface-950 px-4 pb-8 pt-3 shadow-2xl sm:px-6"
      >
        <div className="flex h-12 items-center justify-between">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-text-muted">{t('Menyu', 'Меню', 'Menu')}</p>
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            aria-label={t('Yopish', 'Закрыть', 'Close')}
            className="grid h-11 w-11 place-items-center rounded-xl text-text-secondary transition-colors hover:bg-surface-800 hover:text-text-primary"
          >
            <CloseIcon size={22} />
          </button>
        </div>

        <Link
          href={labs.href}
          data-anim="row"
          className="group mt-2 flex items-center overflow-hidden rounded-2xl border border-cyan-400/40 bg-surface-900"
        >
          <NavArt kind="labs" className="h-24 w-32 shrink-0" />
          <span className="min-w-0 flex-1 py-3 pr-4">
            <span className="flex items-center gap-2 text-base font-bold text-text-primary">
              {say(lang, labs.label)}
              <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[0.6875rem] font-bold text-cyan-300">{t('yangi', 'новое', 'new')}</span>
            </span>
            <span className="mt-1 block text-sm leading-snug text-text-muted">
              {t('Fishing, parollar, tarmoq va shifrlash: jonli sinab koʻring', 'Фишинг, пароли, сеть и шифрование: попробуйте вживую', 'Phishing, passwords, networks and encryption: try it live')}
            </span>
          </span>
          <ArrowRightIcon size={18} className="mr-4 shrink-0 text-cyan-300 transition-transform group-hover:translate-x-1" />
        </Link>

        <nav aria-label={t('Boʻlimlar', 'Разделы', 'Sections')} className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
          <section data-anim="row" className="sm:col-span-2">
            <Row href={HOME_TAB.href} here={pathname === '/'} Icon={HOME_TAB.Icon} title={say(lang, HOME_TAB.label)} />
          </section>
          {NAV.filter(g => g.links).map(g => (
            <section key={g.key} aria-labelledby={`mm-${g.key}`}>
              <h2 id={`mm-${g.key}`} data-anim="row" className="mb-1.5 px-1 text-xs font-bold uppercase tracking-[0.14em] text-text-muted">
                {say(lang, g.label)}
              </h2>
              <ul className="flex flex-col gap-1">
                {g.links!.map(l => (
                  <li key={l.href} data-anim="row">
                    <Row href={l.href} here={onLink(pathname, l)} Icon={l.Icon} title={say(lang, l.title)} desc={say(lang, l.desc)} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <Settings lang={lang} setLang={setLang} lowBandwidth={lowBandwidth} setLowBandwidth={setLowBandwidth} />
      </div>
    </div>
  );
}

function Row({
  href,
  here,
  Icon,
  title,
  desc,
}: {
  href: string;
  here: boolean;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  desc?: string;
}) {
  return (
    <Link
      href={href}
      aria-current={here ? 'page' : undefined}
      className={`flex min-h-12 items-center gap-3.5 rounded-xl px-2.5 py-2.5 transition-colors ${
        here ? 'bg-cyan-500/10' : 'active:bg-surface-800 hover:bg-surface-900'
      }`}
    >
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ${
          here ? 'bg-cyan-500/20 text-cyan-300 ring-cyan-400/50' : 'bg-surface-900 text-text-secondary ring-border'
        }`}
      >
        <Icon size={20} />
      </span>
      <span className="min-w-0">
        <span className="block text-[0.9375rem] font-semibold text-text-primary">{title}</span>
        {desc && <span className="mt-0.5 block text-[0.8125rem] leading-snug text-text-muted">{desc}</span>}
      </span>
    </Link>
  );
}

const LANG_NAMES: Record<Lang, string> = { uz: 'Oʻzbekcha', ru: 'Русский', en: 'English' };
const THEMES: { pref: ThemePref; key: string; Icon: typeof SunIcon }[] = [
  { pref: 'system', key: 'themeSystem', Icon: SystemIcon },
  { pref: 'light', key: 'themeLight', Icon: SunIcon },
  { pref: 'dark', key: 'themeDark', Icon: MoonIcon },
];

/**
 * On a phone the bar keeps only search, account and the menu button; language,
 * theme and the low-data switch are here, as full-size choices a thumb can hit.
 */
function Settings({
  lang,
  setLang,
  lowBandwidth,
  setLowBandwidth,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  lowBandwidth: boolean;
  setLowBandwidth: (on: boolean) => void;
}) {
  const tr = makeT(lang);
  const [theme, setTheme] = useState<ThemePref>('system');
  useEffect(() => setTheme(readThemePref()), []);
  const chooseTheme = (pref: ThemePref) => {
    setTheme(pref);
    saveThemePref(pref);
    applyTheme(pref);
  };
  const seg = (on: boolean) =>
    `flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold transition-colors ${
      on ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-400/40' : 'text-text-secondary active:bg-surface-800'
    }`;

  return (
    <section data-anim="row" aria-label={tr('tabSettings')} className="mt-6 flex flex-col gap-4 border-t border-border pt-5 sm:hidden">
      <div>
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-[0.14em] text-text-muted">{tr('languageLabel')}</p>
        <div role="group" aria-label={tr('languageLabel')} className="flex gap-1 rounded-xl border border-border bg-surface-900 p-1">
          {LANGS.map(l => (
            <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)} className={seg(lang === l)}>
              {LANG_NAMES[l]}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-[0.14em] text-text-muted">{tr('themeLabel')}</p>
        <div role="group" aria-label={tr('themeLabel')} className="flex gap-1 rounded-xl border border-border bg-surface-900 p-1">
          {THEMES.map(({ pref, key, Icon }) => (
            <button key={pref} type="button" aria-pressed={theme === pref} onClick={() => chooseTheme(pref)} className={seg(theme === pref)}>
              <Icon size={17} />
              {tr(key)}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={lowBandwidth}
        onClick={() => setLowBandwidth(!lowBandwidth)}
        className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-surface-900 px-3 py-2.5 text-left"
      >
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${lowBandwidth ? 'bg-warning/10 text-warning' : 'bg-surface-800 text-text-secondary'}`}>
          <SignalOffIcon size={18} />
        </span>
        <span className="min-w-0 flex-1 text-[0.9375rem] font-semibold text-text-primary">{tr('lowBandwidth')}</span>
        <span aria-hidden="true" className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${lowBandwidth ? 'bg-warning' : 'bg-surface-700'}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-onaccent shadow transition-transform duration-200 ${lowBandwidth ? 'translate-x-[1.125rem]' : 'translate-x-0.5'}`} />
        </span>
      </button>
    </section>
  );
}
