'use client';
import type { ReactNode } from 'react';
import { useApp } from '@/context/AppContext';
import { localeOf, makeT, type Lang } from '@/lib/i18n';
import { ErrorNote, Skeleton } from '@/components/ui';
import { CheckIcon, CloseIcon } from '@/components/icons';
import { stagger } from '@/lib/motion';
import { EmptyLogArt } from './art';

export interface HistoryItem {
  id: string;
  ok: boolean;
  text: string;
  at: string;
  action?: ReactNode;
}

const when = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleString(localeOf(lang), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/**
 * The learner's own attempts, newest first, as a timeline: a green or red stop
 * per attempt on a rail, with a tally on top. `null` while loading.
 */
export default function History({ items, failed, signedOut }: { items: HistoryItem[] | null; failed: boolean; signedOut: boolean }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  const empty = (text: string) => (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <EmptyLogArt />
      <p className="max-w-[40ch] text-base text-text-secondary">{text}</p>
    </div>
  );
  if (signedOut) return empty(tr('svHistorySignIn'));
  if (failed) return <ErrorNote>{tr('networkError')}</ErrorNote>;
  if (!items) return <Skeleton className="h-40 w-full" />;
  if (items.length === 0) return empty(tr('svNoAttempts'));
  const right = items.filter(x => x.ok).length;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <p className="text-sm font-semibold text-text-secondary">{t(`Jami urinishlar: ${items.length}`, `Всего попыток: ${items.length}`, `Total attempts: ${items.length}`)}</p>
        <span aria-hidden="true" className="flex h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-danger/25">
          <span className="block h-full rounded-full bg-success" style={{ width: `${(right / items.length) * 100}%` }} />
        </span>
        <p className="num text-sm text-text-muted">
          <span className="font-semibold text-success">{right}</span> / <span className="font-semibold text-danger">{items.length - right}</span>
        </p>
      </div>
      <ol className="relative flex flex-col gap-2 pl-7 before:absolute before:bottom-4 before:left-[0.6875rem] before:top-4 before:w-0.5 before:rounded-full before:bg-border">
        {items.map((x, i) => (
          <li
            key={x.id}
            className="stagger-item relative flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-border bg-surface-900 px-4 py-3"
            style={stagger(i)}
          >
            <span aria-hidden="true" className={`absolute -left-7 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full ring-4 ring-bg ${x.ok ? 'bg-success text-onaccent' : 'bg-danger text-onaccent'}`}>
              {x.ok ? <CheckIcon size={13} /> : <CloseIcon size={13} />}
            </span>
            <span className={`flex min-w-0 flex-1 items-center gap-2 text-base font-semibold ${x.ok ? 'text-success' : 'text-danger'}`}>
              {x.text}
            </span>
            <time dateTime={x.at} className="num text-sm text-text-muted">{when(x.at, lang)}</time>
            {x.action}
          </li>
        ))}
      </ol>
    </div>
  );
}
