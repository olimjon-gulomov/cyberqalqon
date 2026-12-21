'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import Markdown from '@/components/Markdown';
import { play } from '@/lib/anime';
import type { AdaptiveSession, InterviewItem } from '@/lib/api';
import { AlertIcon, CheckIcon, ChevronRightIcon, CloseIcon, SearchIcon } from '@/components/icons';
import { pick } from './lines';

type Step = Extract<InterviewItem, { kind: 'step' }>;
type Entry =
  | { kind: 'evidence'; step: number; body: string; key: string; fresh: boolean }
  | { kind: 'consequence'; step: number; body: string; key: string; fresh: boolean }
  | { kind: 'decision'; step: number; text: string; verdict: 'right' | 'wrong' | 'skip'; key: string };

const LOG = '[&_code]:font-mono [&_code]:text-[0.85em] [&_p]:my-1 [&_pre]:my-1.5 [&_pre]:overflow-x-auto [&_pre]:whitespace-pre [&_pre]:rounded-md [&_pre]:bg-surface-950 [&_pre]:p-2.5 [&_pre]:font-mono [&_pre]:text-xs [&_pre]:leading-relaxed';

function entriesOf(s: AdaptiveSession): Entry[] {
  const out: Entry[] = [];
  const add = (st: Step, fresh: boolean) => {
    if (st.consequence) out.push({ kind: 'consequence', step: st.index, body: st.consequence, key: `${st.id}-c`, fresh });
    if (st.evidence) out.push({ kind: 'evidence', step: st.index, body: st.evidence, key: `${st.id}-e`, fresh });
  };
  for (const h of s.history) {
    if (h.item.kind !== 'step') continue;
    add(h.item, false);
    out.push({
      kind: 'decision',
      step: h.item.index,
      text: h.choice === null ? '' : h.item.options[h.choice],
      verdict: h.choice === null ? 'skip' : h.verdict,
      key: `${h.item.id}-d`,
    });
  }
  if (s.current?.kind === 'step') add(s.current, true);
  return out;
}

/**
 * The scenario round as an incident board: the case file on top, then a
 * timeline where each step's evidence drops in as a new card (logs in mono),
 * a bad call's consequence lands as a red card with a shake, and every
 * decision the learner made sits between them.
 */
export default function IncidentBoard({ session, lang }: { session: AdaptiveSession; lang: string }) {
  const t = pick(lang);
  const sc = session.rounds[1];
  const entries = entriesOf(session);
  const [showCtx, setShowCtx] = useState(true);
  const feed = useRef<HTMLOListElement>(null);
  const currentId = session.current?.id ?? '';

  useLayoutEffect(() => {
    const el = feed.current;
    if (!el) return;
    play(el.querySelectorAll('[data-fresh="evidence"]'), { opacity: [0, 1], translate: ['0px -22px', '0px 0px'], scale: [0.96, 1], duration: 650, ease: 'outBack' }, 1500);
    const bad = el.querySelectorAll('[data-fresh="consequence"]');
    play(bad, {
      translate: ['0px 0px', '-10px 0px', '9px 0px', '-6px 0px', '4px 0px', '-2px 0px', '0px 0px'],
      boxShadow: ['0 0 0 0px rgb(var(--danger) / 0.6)', '0 0 0 14px rgb(var(--danger) / 0)'],
      duration: 620,
      delay: 120,
      ease: 'outQuad',
    }, 1600);
    // Keep the newest card in view inside the board.
    const last = el.lastElementChild as HTMLElement | null;
    const box = el.parentElement;
    if (last && box && box.scrollHeight > box.clientHeight) box.scrollTop = box.scrollHeight;
  }, [currentId]);

  const stepNo = session.current?.kind === 'step' ? session.current.index + 1 : session.progress.scenario_done;

  return (
    <section aria-label={t('Hodisa paneli', 'Панель инцидента', 'Incident board')} className="overflow-hidden rounded-xl border border-border bg-surface-900 shadow-card">
      <header className="flex items-center gap-3 border-b border-border bg-surface-950/60 px-4 py-3">
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="absolute inset-0 animate-ping rounded-full bg-danger/60" />
          <span className="relative h-2.5 w-2.5 rounded-full bg-danger" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-danger">{t('Faol hodisa', 'Активный инцидент', 'Active incident')}</p>
          <h2 className="truncate text-sm font-bold text-text-primary">{sc.title}</h2>
        </div>
        <span className="num shrink-0 rounded-md border border-border px-2 py-1 text-xs font-semibold text-text-secondary">
          {t('Qadam', 'Шаг', 'Step')} {Math.min(stepNo, sc.total)}/{sc.total}
        </span>
      </header>

      <div className="max-h-[min(70vh,44rem)] overflow-y-auto">
        <div className="border-b border-border px-4 py-3">
          <button type="button" onClick={() => setShowCtx(v => !v)} aria-expanded={showCtx} className="flex min-h-10 w-full items-center gap-2 text-left text-xs font-bold uppercase tracking-[0.1em] text-text-secondary hover:text-text-primary">
            <SearchIcon size={14} className="text-cyan-300" />
            <span className="flex-1">{t('Holat materiallari', 'Материалы дела', 'Case files')}</span>
            <ChevronRightIcon size={14} className={`transition-transform ${showCtx ? 'rotate-90' : ''}`} />
          </button>
          {showCtx && (
            <div className={`lesson rise-in pb-1 text-sm leading-relaxed text-text-secondary ${LOG}`}>
              <Markdown>{sc.context}</Markdown>
            </div>
          )}
        </div>

        <ol ref={feed} className="relative flex flex-col gap-3 px-4 py-4 before:absolute before:bottom-4 before:left-[1.6rem] before:top-4 before:w-px before:bg-border">
          {entries.length === 0 && (
            <li className="pl-8 text-xs text-text-muted">{t('Dalillar shu yerda paydo boʻladi.', 'Улики будут появляться здесь.', 'Evidence will appear here.')}</li>
          )}
          {entries.map(e => {
            if (e.kind === 'decision') {
              return (
                <li key={e.key} className="relative flex items-start gap-3 pl-0.5">
                  <span className={`relative z-10 mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ring-4 ring-surface-900 ${e.verdict === 'right' ? 'bg-success text-text-inverse' : e.verdict === 'wrong' ? 'bg-danger text-onaccent' : 'bg-surface-600 text-text-primary'}`}>
                    {e.verdict === 'right' ? <CheckIcon size={11} /> : e.verdict === 'wrong' ? <CloseIcon size={11} /> : <span className="text-[0.625rem] font-bold">-</span>}
                  </span>
                  <p className="min-w-0 text-xs leading-relaxed text-text-muted">
                    <span className="font-semibold text-text-secondary">{t('Sizning qaroringiz', 'Ваше решение', 'Your decision')} · {t('qadam', 'шаг', 'step')} {e.step + 1}:</span>{' '}
                    {e.text || t('oʻtkazildi', 'пропущено', 'skipped')}
                  </p>
                </li>
              );
            }
            const bad = e.kind === 'consequence';
            return (
              <li key={e.key} className="relative flex items-start gap-3">
                <span className={`relative z-10 mt-3 grid h-6 w-6 shrink-0 place-items-center rounded-md ring-4 ring-surface-900 ${bad ? 'bg-danger text-onaccent' : 'bg-cyan-400 text-text-inverse'}`}>
                  {bad ? <AlertIcon size={13} /> : <SearchIcon size={13} />}
                </span>
                <div
                  data-fresh={e.fresh ? e.kind : undefined}
                  className={`min-w-0 flex-1 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed ${bad ? 'border-danger/50 bg-danger/[0.08]' : 'border-cyan-400/30 bg-surface-950/70'} ${e.fresh ? '' : 'opacity-90'}`}
                >
                  <p className={`flex items-center gap-2 text-[0.6875rem] font-bold uppercase tracking-[0.1em] ${bad ? 'text-danger' : 'text-cyan-300'}`}>
                    {bad ? t('Nima boʻldi', 'Что произошло', 'What happened') : t('Yangi dalil', 'Новая улика', 'New evidence')}
                    {e.fresh && <span className={`rounded-full px-1.5 text-[0.625rem] normal-case tracking-normal ${bad ? 'bg-danger/15' : 'bg-cyan-400/15'}`}>{t('hozirgina', 'только что', 'just now')}</span>}
                  </p>
                  <div className={`lesson mt-1 text-text-primary ${LOG}`}>
                    <Markdown>{e.body}</Markdown>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
