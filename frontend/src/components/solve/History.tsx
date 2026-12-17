'use client';
import type { ReactNode } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { ErrorNote, Skeleton } from '@/components/ui';
import { CheckIcon, CloseIcon } from '@/components/icons';

export interface HistoryItem {
  id: string;
  ok: boolean;
  text: string;
  at: string;
  action?: ReactNode;
}

const when = (iso: string, lang: 'uz' | 'ru') =>
  new Date(iso).toLocaleString(lang === 'ru' ? 'ru-RU' : 'uz-Latn-UZ', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** The learner's own attempts, newest first. `null` while loading. */
export default function History({ items, failed, signedOut }: { items: HistoryItem[] | null; failed: boolean; signedOut: boolean }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  if (signedOut) return <p className="text-base text-text-secondary">{tr('svHistorySignIn')}</p>;
  if (failed) return <ErrorNote>{tr('networkError')}</ErrorNote>;
  if (!items) return <Skeleton className="h-40 w-full" />;
  if (items.length === 0) return <p className="text-base text-text-secondary">{tr('svNoAttempts')}</p>;
  return (
    <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface-900">
      {items.map(x => (
        <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
          <span className={`flex min-w-0 flex-1 items-center gap-2 text-base font-semibold ${x.ok ? 'text-success' : 'text-danger'}`}>
            {x.ok ? <CheckIcon size={17} /> : <CloseIcon size={17} />} {x.text}
          </span>
          <time dateTime={x.at} className="num text-sm text-text-muted">{when(x.at, lang)}</time>
          {x.action}
        </li>
      ))}
    </ol>
  );
}
