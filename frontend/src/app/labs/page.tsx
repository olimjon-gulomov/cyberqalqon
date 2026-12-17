'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { isLabId, type LabId } from '@/lib/blocks';
import { solvedLabs } from '@/lib/labs/progress';
import { LABS, LAB_ORDER } from '@/components/labs/meta';
import LabPanel from '@/components/labs/LabPanel';
import LabTile from '@/components/labs/LabTile';
import { BookIcon } from '@/components/icons';

/** Every lab on one page: the open one on top, the rest below to switch to. */
export default function LabsPage() {
  const { lang } = useApp();
  const tr = makeT(lang);
  const [id, setId] = useState<LabId>(LAB_ORDER[0]);
  const [solved, setSolved] = useState<LabId[]>([]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('lab') ?? '';
    if (isLabId(q)) setId(q);
    setSolved(solvedLabs());
  }, []);

  function open(next: LabId) {
    setId(next);
    window.history.replaceState(null, '', `?lab=${next}`);
    window.scrollTo({ top: 0 });
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{tr('labsTitle')}</h1>
          <p className="mt-2 max-w-[62ch] text-base text-text-secondary">{tr('labsSubtitle')}</p>
        </div>
        <p className="text-sm font-semibold text-text-secondary">{fill(tr('labsSolved'), { n: solved.length, m: LAB_ORDER.length })}</p>
      </header>

      <div className="mt-7"><LabPanel key={id} id={id} onSolved={() => setSolved(solvedLabs())} /></div>
      <Link href={`/modules/${LABS[id].lesson}`} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cyan-300 hover:underline">
        <BookIcon size={17} /> {tr('labsLesson')}
      </Link>

      <h2 className="mt-9 text-xl font-bold tracking-tight text-text-primary">{tr('labsAll')}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LAB_ORDER.filter(l => l !== id).map(l => (
          <li key={l}><LabTile id={l} solved={solved.includes(l)} onOpen={() => open(l)} /></li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-text-muted">{tr('labsLocalNote')}</p>
    </div>
  );
}
