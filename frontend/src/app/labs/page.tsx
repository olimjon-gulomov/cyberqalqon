'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { isLabId, type LabId } from '@/lib/blocks';
import { solvedLabs } from '@/lib/labs/progress';
import { useQuery } from '@/lib/useQuery';
import { stagger } from 'animejs';
import { motionOk, play } from '@/lib/anime';
import { GROUPS, GROUP_ORDER, LABS, LAB_ORDER, labsIn, type LabGroup } from '@/components/labs/meta';
import LabPanel from '@/components/labs/LabPanel';
import LabTile from '@/components/labs/LabTile';
import ZoneArt from '@/components/labs/ZoneArt';
import { BookIcon, ChevronRightIcon, ContentIcon } from '@/components/icons';

const ZONES: LabGroup[] = ['scam', 'password', 'network', 'crypto'];

/** The ring around the solved count: fills to its share as the page opens. */
function Ring({ n, m }: { n: number; m: number }) {
  const ref = useRef<SVGCircleElement>(null);
  const C = 2 * Math.PI * 42;
  const off = C * (1 - (m ? n / m : 0));
  useLayoutEffect(() => {
    play(ref.current, { strokeDashoffset: [C, off], duration: 1200, ease: 'outExpo', delay: 200 }, 2200);
  }, [C, off]);
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
      <circle cx="50" cy="50" r="42" fill="none" stroke="rgb(var(--surface-700))" strokeWidth="8" />
      <circle ref={ref} cx="50" cy="50" r="42" fill="none" stroke="rgb(var(--success))" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={off} />
    </svg>
  );
}

/**
 * Cybersecurity Visual Lab: four zones (phishing, passwords, network,
 * encryption) and the rest of the labs below, the open one in the middle.
 */
export default function LabsPage() {
  const { lang } = useApp();
  const tr = makeT(lang);
  const query = useQuery();
  const [id, setId] = useState<LabId>(LAB_ORDER[0]);
  const [solved, setSolved] = useState<LabId[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);

  useEffect(() => {
    const q = query?.get('lab') ?? '';
    setSolved(solvedLabs());
    if (!isLabId(q)) return;
    setId(q);
    // A link to one lab lands on that lab, not on the hub's hero. The page
    // can still settle (fonts, sign-in state) after the first jump, so it is
    // repeated once unless the reader has scrolled on their own since.
    let at = -1;
    const go = () => {
      stage.current?.scrollIntoView({ block: 'start' });
      at = window.scrollY;
    };
    const first = window.setTimeout(go, 120);
    const again = window.setTimeout(() => {
      const top = stage.current?.getBoundingClientRect().top ?? 0;
      if (window.scrollY === at && Math.abs(top - 80) > 40) go();
    }, 700);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(again);
    };
  }, [query]);

  useLayoutEffect(() => {
    const el = hero.current;
    if (!el) return;
    play(el.querySelectorAll('[data-anim="word"]'), { opacity: [0, 1], translate: ['0px 14px', '0px 0px'], duration: 700, delay: stagger(140, { start: 150 }), ease: 'outExpo' }, 2000);
    play(el.querySelectorAll('[data-anim="zone"]'), { opacity: [0, 1], translate: ['0px 18px', '0px 0px'], duration: 650, delay: stagger(80, { start: 300 }), ease: 'outExpo' }, 2200);
  }, []);

  function open(next: LabId) {
    setId(next);
    window.history.replaceState(null, '', `?lab=${next}`);
    stage.current?.scrollIntoView({ behavior: motionOk(stage.current) ? 'smooth' : 'auto', block: 'start' });
  }
  const openZone = (g: LabGroup) => open(labsIn(g).find(l => !solved.includes(l)) ?? labsIn(g)[0]);
  const nextLab = LAB_ORDER[(LAB_ORDER.indexOf(id) + 1) % LAB_ORDER.length];
  const motto = tr('labsMotto').split('|');

  return (
    <div>
      <header ref={hero} className="relative overflow-hidden rounded-xl border border-border bg-surface-900 px-5 py-7 sm:px-8 sm:py-9">
        {/* A faint circuit grid behind the title. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgb(var(--border))_1px,transparent_1px),linear-gradient(90deg,rgb(var(--border))_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
        <div className="relative flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          <div className="min-w-0 max-w-[40rem]">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-cyan-300">{tr('labsEyebrow')}</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-4xl">{tr('labsHero')}</h1>
            <p className="mt-3 flex flex-wrap gap-x-3 text-lg font-bold sm:text-xl" aria-label={motto.join(' ')}>
              {motto.map((w, i) => (
                <span key={w} data-anim="word" aria-hidden="true" className={i === 0 ? 'text-cyan-300' : i === 1 ? 'text-warning' : 'text-success'}>{w}</span>
              ))}
            </p>
            <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-text-secondary">{tr('labsSubtitle')}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative h-24 w-24 shrink-0">
              <Ring n={solved.length} m={LAB_ORDER.length} />
              <span className="num absolute inset-0 grid place-items-center text-xl font-bold text-text-primary">{solved.length}<span className="sr-only">/</span></span>
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">{tr('labsProgress')}</p>
              <p className="text-sm text-text-secondary">{fill(tr('labsSolved'), { n: solved.length, m: LAB_ORDER.length })}</p>
            </div>
          </div>
        </div>

        <ul className="relative mt-8 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {ZONES.map(g => {
            const labs = labsIn(g);
            const done = labs.filter(l => solved.includes(l)).length;
            const here = LABS[id].group === g;
            return (
              <li key={g} data-anim="zone">
                <button
                  type="button"
                  onClick={() => openZone(g)}
                  aria-current={here ? 'true' : undefined}
                  className={`group flex h-full w-full flex-col overflow-hidden rounded-lg border bg-surface-950/70 text-left transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-cyan-500/60 ${here ? 'border-cyan-500/60' : 'border-border'}`}
                >
                  <span className="block h-16 w-full px-3 pt-2 sm:h-24 sm:px-6 sm:pt-3"><ZoneArt group={g} /></span>
                  <span className="flex flex-1 flex-col px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
                    <span className="flex items-center gap-2 text-sm font-bold leading-snug text-text-primary sm:text-base">
                      <ContentIcon name={GROUPS[g].icon} size={18} className="hidden shrink-0 text-cyan-300 sm:block" /> {GROUPS[g].title[lang]}
                    </span>
                    <span className="mt-0.5 text-xs text-text-secondary sm:text-sm">{GROUPS[g].tagline[lang]}</span>
                    <span className="mt-3 flex items-center gap-2">
                      <span className="flex flex-1 gap-1">
                        {labs.map(l => <span key={l} className={`h-1.5 flex-1 rounded-full ${solved.includes(l) ? 'bg-success' : 'bg-surface-700'}`} />)}
                      </span>
                      <span className="num text-xs font-semibold text-text-muted">{done}/{labs.length}</span>
                      <ChevronRightIcon size={15} className="text-text-muted transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </header>

      <div ref={stage} className="scroll-mt-20 pt-8">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-text-secondary">
          <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
          {tr('labsNow')} · {GROUPS[LABS[id].group].title[lang]}
        </p>
        <LabPanel key={id} id={id} onSolved={() => setSolved(solvedLabs())} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <Link href={`/modules/${LABS[id].lesson}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cyan-300 hover:underline">
            <BookIcon size={17} /> {tr('labsLesson')}
          </Link>
          <button type="button" onClick={() => open(nextLab)} className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-text-secondary transition-colors hover:bg-surface-800 hover:text-text-primary">
            {tr('labsNext')}: {LABS[nextLab].title[lang]} <ChevronRightIcon size={15} />
          </button>
        </div>
      </div>

      {GROUP_ORDER.map(g => (
        <section key={g} aria-labelledby={`grp-${g}`} className="mt-10">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <h2 id={`grp-${g}`} className="flex items-center gap-2 text-xl font-bold tracking-tight text-text-primary">
              <ContentIcon name={GROUPS[g].icon} size={20} className="text-cyan-300" /> {GROUPS[g].title[lang]}
            </h2>
            <p className="text-sm text-text-muted">{GROUPS[g].tagline[lang]}</p>
          </div>
          {/* Phones: one swipeable row per group instead of a tall stack of cards. */}
          <ul className="rail max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:py-1 mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2 lg:grid-cols-3">
            {labsIn(g).map(l => (
              <li key={l} aria-current={l === id ? 'true' : undefined} className={`rounded-lg max-sm:w-[80%] max-sm:shrink-0 max-sm:snap-start ${l === id ? 'ring-2 ring-cyan-400/70 ring-offset-2 ring-offset-bg' : ''}`}>
                <LabTile id={l} solved={solved.includes(l)} onOpen={() => open(l)} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-8 text-sm text-text-muted">{tr('labsLocalNote')}</p>
    </div>
  );
}
