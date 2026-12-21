'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { stagger } from 'animejs';
import { useApp } from '@/context/AppContext';
import { play } from '@/lib/anime';
import { ArrowRightIcon, CloseIcon } from '@/components/icons';
import NavArt from '@/components/nav/NavArt';
import { HOME_TAB, NAV, onLink, say } from '@/components/nav/navConfig';

/**
 * The whole site map on a phone: every section with its pages, the lab as an
 * illustrated card. Opens from the menu button in the bar; closes on Escape,
 * on the close button, on the backdrop and on navigation. Focus moves in on
 * open and back to the menu button on close; the page behind does not scroll.
 */
export default function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang } = useApp();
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
