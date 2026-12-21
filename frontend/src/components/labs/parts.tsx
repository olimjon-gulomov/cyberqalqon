'use client';
import type { ReactNode } from 'react';
import type { Lang } from '@/lib/i18n';
import { CheckIcon, CloseIcon } from '@/components/icons';

export type LabLang = Lang;
export interface LabProps {
  lang: LabLang;
  /** Called once every task in the lab is done. */
  onSolved: () => void;
}
/** Picks the text for the current language. Lab copy lives next to its lab. */
export const pick = (lang: LabLang) => (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);

/** The lab's tasks with live ticks. */
export function Tasks({ items, label }: { label: string; items: { text: ReactNode; done: boolean }[] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-text-primary">{label}</p>
      <ul className="mt-2 flex flex-col gap-2" aria-live="polite">
        {items.map((t, i) => (
          <li key={i} className={`flex items-start gap-2.5 text-sm ${t.done ? 'text-text-muted' : 'text-text-secondary'}`}>
            <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full ${t.done ? 'bg-success text-text-inverse' : 'border-2 border-surface-500'}`}>
              {t.done && <CheckIcon size={10} className="pop-in" />}
            </span>
            <span className="min-w-0 [&_code]:whitespace-nowrap [&_code]:rounded-xs [&_code]:bg-surface-700 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-text-primary">{t.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A one-line verdict under an answer. */
export function Note({ tone, children }: { tone: 'good' | 'bad' | 'info'; children: ReactNode }) {
  const c = tone === 'good' ? 'bg-success/[0.16]' : tone === 'bad' ? 'bg-danger/[0.16]' : 'bg-surface-800';
  return (
    <p role="status" className={`rise-in flex gap-2.5 rounded-md px-3.5 py-3 text-sm leading-relaxed text-text-primary ${c}`}>
      {tone === 'good' && <CheckIcon size={18} className="mt-0.5 shrink-0 text-success" />}
      {tone === 'bad' && <CloseIcon size={18} className="mt-0.5 shrink-0 text-danger" />}
      <span className="min-w-0">{children}</span>
    </p>
  );
}

export const inputClass = 'w-full rounded-md border border-border-light bg-surface-950 px-3 py-2.5 font-mono text-sm text-text-primary focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20';
