'use client';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT, type Lang } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import type { LabId } from '@/lib/blocks';
import { CheckIcon, ContentIcon } from '@/components/icons';
import { LABS } from './meta';

/** A small still from each lab, drawn with the lab's own vocabulary. */
function Still({ id, lang }: { id: LabId; lang: Lang }) {
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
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
    case 'twofa': return <div className="flex items-center gap-3"><span className="grid h-14 w-9 place-items-center rounded-md border-2 border-surface-500 font-mono text-[10px] font-bold text-cyan-300">482<br />913</span><span className={row}><p><span className="text-success">✓</span> {t('parol', 'пароль', 'password')}</p><p><span className="text-danger">✗</span> {t('kod', 'код', 'code')} <span className="text-text-muted">· {t('hujumchi', 'атакующий', 'attacker')}</span></p></span></div>;
    case 'social': return <div className="flex flex-col gap-1.5 text-xs"><span className="w-fit rounded-lg rounded-bl-sm bg-surface-700 px-2.5 py-1">{t('SMS kodni ayting, tezroq!', 'Назовите код из SMS, быстрее!', 'Tell me the SMS code, quickly!')}</span><span className="flex gap-1"><span className="rounded-full bg-danger/20 px-2 py-0.5 font-semibold text-danger">{t('shoshiltirish', 'спешка', 'rush')}</span><span className="rounded-full bg-warning/20 px-2 py-0.5 font-semibold text-warning">{t('obroʻ', 'авторитет', 'authority')}</span></span></div>;
    case 'attack': return <div className="flex items-center gap-1.5">{['bg-success', 'bg-success', 'bg-danger', 'bg-surface-600', 'bg-surface-600'].map((c, i) => <span key={i} className="flex items-center gap-1.5"><span className={`h-3.5 w-3.5 rounded-full ${c}`} />{i < 4 && <span className="h-0.5 w-4 bg-surface-500" />}</span>)}</div>;
    case 'malware': return <div className={row}><p className="text-text-muted">startup + <span className="text-danger">updater.exe</span></p><p>🔒 {t('hisobot', 'отчёт', 'report')}.docx <span className="text-danger">.locked</span></p></div>;
    case 'cipher': return <div className="flex gap-1 font-mono text-sm font-bold">{'SALOM'.split('').map((c, i) => <span key={i} className="grid h-8 w-7 place-items-center rounded-sm bg-surface-700">{c}</span>)}<span className="px-1 text-text-muted">→</span>{'VDORP'.split('').map((c, i) => <span key={i} className="grid h-8 w-7 place-items-center rounded-sm bg-cyan-500/20 text-cyan-300">{c}</span>)}</div>;
    case 'network': return <div className="flex items-center gap-2">{[0, 1, 2].map(i => <span key={i} className={`h-4 w-4 rounded-full border-2 ${i === 2 ? 'border-danger bg-danger/25' : 'border-cyan-400 bg-cyan-500/20'}`} />)}<span className="h-0.5 w-10 bg-surface-500" /><span className={row}><span className="text-danger">203.0.113.77</span></span></div>;
    case 'escape': return <div className="flex items-end gap-2">{[1, 1, 0, 0].map((open, i) => <span key={i} className={`grid h-12 w-8 place-items-center rounded-t-md border-2 text-xs ${open ? 'border-success text-success' : 'border-surface-500 text-text-muted'}`}>{open ? '✓' : '🔒'}</span>)}</div>;
  }
}

export default function LabTile({ id, solved, onOpen }: { id: LabId; solved: boolean; onOpen?: () => void }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const m = LABS[id];
  const cls = 'group flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-surface-900 text-left transition-colors hover:border-surface-500';
  const body = (
    <>
      <span aria-hidden="true" className="flex h-24 w-full items-center overflow-hidden bg-surface-800 px-5 text-text-primary"><Still id={id} lang={lang} /></span>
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
