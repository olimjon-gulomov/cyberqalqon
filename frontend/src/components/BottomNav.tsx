'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { HOME_TAB, NAV, inGroup, say, type NavGroup } from '@/components/nav/navConfig';

const group = (k: NavGroup['key']) => NAV.find(g => g.key === k)!;

/**
 * Phone tabs. Practice sits in the middle as a raised button: it is the
 * section the site is built around. The tab you are on gets a soft pill behind
 * its icon that grows in; the rest of the map is in the menu sheet.
 */
export default function BottomNav() {
  const { lang } = useApp();
  const tr = makeT(lang);
  const pathname = usePathname() ?? '';

  const practice = group('practice');
  const tabs = [
    { key: 'home', href: HOME_TAB.href, label: say(lang, HOME_TAB.label), Icon: HOME_TAB.Icon, on: pathname === '/' },
    { key: 'learn', href: group('learn').href, label: say(lang, group('learn').label), Icon: group('learn').Icon, on: inGroup(pathname, group('learn')) },
    {
      key: 'practice',
      href: practice.href,
      label: say(lang, practice.label),
      Icon: practice.Icon,
      on: inGroup(pathname, practice) || inGroup(pathname, group('labs')),
    },
    { key: 'trials', href: group('trials').href, label: say(lang, group('trials').label), Icon: group('trials').Icon, on: inGroup(pathname, group('trials')) },
    { key: 'progress', href: group('progress').href, label: say(lang, group('progress').label), Icon: group('progress').Icon, on: inGroup(pathname, group('progress')) },
  ];

  return (
    <nav
      aria-label={tr('tracks')}
      className="fixed inset-x-0 bottom-0 z-nav border-t border-border bg-surface-950/90 backdrop-blur-xl supports-[backdrop-filter]:bg-surface-950/75 lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="relative mx-auto flex max-w-3xl items-stretch">
        {tabs.map(tab => {
          const Icon = tab.Icon;
          if (tab.key === 'practice') {
            return (
              <li key={tab.key} className="relative flex-1">
                <Link
                  href={tab.href}
                  aria-current={tab.on ? 'page' : undefined}
                  className="group flex h-16 flex-col items-center justify-end gap-1 pb-1.5 text-[0.6875rem] font-bold"
                >
                  <span
                    className={`absolute -top-5 grid h-14 w-14 place-items-center rounded-2xl text-onaccent ring-4 ring-surface-950 transition-[transform,box-shadow] duration-300 ease-spring group-active:scale-95 ${
                      tab.on
                        ? 'bg-cyan-500 shadow-[0_8px_24px_-6px_rgb(var(--cyan-400)/0.9)]'
                        : 'bg-cyan-600 shadow-[0_6px_18px_-8px_rgb(var(--cyan-400)/0.7)]'
                    }`}
                  >
                    <span aria-hidden="true" className="absolute inset-0 rounded-2xl bg-gradient-to-b from-onaccent/20 to-transparent" />
                    <Icon size={26} className="relative" />
                  </span>
                  <span className={`w-full truncate text-center ${tab.on ? 'text-cyan-300' : 'text-text-secondary'}`}>{tab.label}</span>
                </Link>
              </li>
            );
          }
          return (
            <li key={tab.key} className="relative flex-1">
              <Link
                href={tab.href}
                aria-current={tab.on ? 'page' : undefined}
                className={`group flex h-16 flex-col items-center justify-center gap-1 px-0.5 text-[0.6875rem] font-semibold transition-colors ${
                  tab.on ? 'text-cyan-300' : 'text-text-muted active:text-text-secondary'
                }`}
              >
                <span className="relative grid h-8 w-14 place-items-center">
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 rounded-full bg-cyan-500/15 ring-1 ring-cyan-400/30 transition-[transform,opacity] duration-300 ease-spring ${
                      tab.on ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                    }`}
                  />
                  <Icon size={21} className={`relative transition-transform duration-300 ease-spring ${tab.on ? '-translate-y-px' : 'group-active:scale-90'}`} />
                </span>
                <span className="w-full truncate text-center">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
