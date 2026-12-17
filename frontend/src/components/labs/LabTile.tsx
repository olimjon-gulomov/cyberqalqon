'use client';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import type { LabId } from '@/lib/blocks';
import { CheckIcon, ContentIcon } from '@/components/icons';
import { LABS } from './meta';

/** A small still from each lab, drawn with the lab's own vocabulary. */
function Still({ id }: { id: LabId }) {
  const row = 'font-mono text-xs leading-5 whitespace-nowrap';
  switch (id) {
    case 'terminal': return <div className={row}><p><span className="text-cyan-400">$</span> ls -la</p><p className="text-text-muted">-rw-r--r-- todo.txt</p><p className="text-warning">-rw-r--r-- .hidden_note</p></div>;
    case 'phishing': return <div className={row}><p>support@co<span className="rounded-xs bg-danger/25 text-danger">rn</span>pany.example</p><p className="text-text-muted">parol_forma.html</p></div>;
    case 'sqli': return <div className={row}><p className="text-text-muted">WHERE name = &apos;</p><p><span className="rounded-xs bg-danger/25 text-danger">admin&apos; --</span><span className="text-text-muted opacity-50">&apos; AND pass</span></p></div>;
    case 'logs': return <div className={row}><p className="text-text-muted">Failed  203.0.113.45</p><p className="text-text-muted">Failed  203.0.113.45</p><p className="text-success">Accepted 203.0.113.45</p></div>;
    case 'firewall': return <div className={row}><p><span className="text-success">allow</span> any :443</p><p><span className="text-success">allow</span> 10.0.0.0/8 :22</p><p><span className="text-danger">deny</span>  any any</p></div>;
    case 'hash': return <div className={row}><p>salom <span className="text-text-muted">038f270c...</span></p><p>salo<span className="text-cyan-300">n</span> <span className="text-text-muted">1a26b7de...</span></p></div>;
    case 'permissions': return <div className="flex items-end gap-3 font-mono"><span className="text-3xl font-bold leading-none">640</span><span className="text-xs text-text-muted">rw-r-----</span></div>;
    case 'subnet': return <div className="flex gap-[3px]">{Array.from({ length: 16 }, (_, i) => <span key={i} className={`h-6 w-2 rounded-[2px] ${i < 10 ? 'bg-cyan-400' : 'bg-surface-600'}`} />)}</div>;
    case 'password': return <div className={row}><p>olma-daryo-kitob-shamol</p><span className="mt-1.5 flex gap-1">{[1, 1, 1, 1, 0].map((on, i) => <span key={i} className={`h-1.5 w-8 rounded-full ${on ? 'bg-success' : 'bg-surface-600'}`} />)}</span></div>;
  }
}

export default function LabTile({ id, solved, onOpen }: { id: LabId; solved: boolean; onOpen?: () => void }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const m = LABS[id];
  const cls = 'group flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-surface-900 text-left transition-colors hover:border-surface-500';
  const body = (
    <>
      <span aria-hidden="true" className="flex h-24 w-full items-center overflow-hidden bg-surface-800 px-5 text-text-primary"><Still id={id} /></span>
      <span className="flex flex-1 flex-col p-5">
        <span className="flex items-center gap-2 text-base font-bold text-text-primary">
          <ContentIcon name={m.icon} size={18} className="shrink-0 text-cyan-300" /> {m.title[lang]}
        </span>
        <span className="mt-1.5 text-sm leading-relaxed text-text-secondary">{m.goal[lang]}</span>
        <span className="mt-auto flex items-center justify-between pt-4 text-sm text-text-muted">
          {fill(tr('minShort'), { m: m.minutes })}
          {solved && <span className="inline-flex items-center gap-1.5 font-semibold text-success"><CheckIcon size={15} /> {tr('labDone')}</span>}
        </span>
      </span>
    </>
  );
  return onOpen
    ? <button type="button" onClick={onOpen} className={cls}>{body}</button>
    : <Link href={`/labs?lab=${id}`} className={cls}>{body}</Link>;
}
