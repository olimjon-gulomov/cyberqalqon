'use client';
import { useEffect, useRef, useState } from 'react';
import { Globe, HardDrives, ShieldCheck } from '@phosphor-icons/react/dist/ssr';
import { utils } from 'animejs';
import { motionOk, play } from '@/lib/anime';
import { decide, type Packet, type Rule } from '@/lib/labs/net';
import { Button } from '@/components/ui';
import { CheckIcon, ChevronRightIcon, CloseIcon } from '@/components/icons';
import { Note, pick, Tasks, type LabProps } from './parts';

/** Starts in the classic broken order: the catch-all deny is first. */
const START: Rule[] = [
  { id: 'deny-all', action: 'deny', from: 'any', port: 'any' },
  { id: 'https', action: 'allow', from: 'any', port: 443 },
  { id: 'ssh-any', action: 'allow', from: 'any', port: 22 },
  { id: 'ssh-office', action: 'allow', from: '10.0.0.0/8', port: 22 },
];
const PACKETS: Packet[] = [
  { id: 'p1', from: '198.51.100.7', port: 443, want: 'allow' },
  { id: 'p2', from: '10.0.0.31', port: 22, want: 'allow' },
  { id: 'p3', from: '203.0.113.45', port: 22, want: 'deny' },
  { id: 'p4', from: '203.0.113.45', port: 3306, want: 'deny' },
];
/** One packet's turn on the stage, in ms. */
const STEP = 1150;

export default function FirewallLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [rules, setRules] = useState(START);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [sent, setSent] = useState(false);
  /** How many packets have landed; the rest are still in flight. */
  const [shown, setShown] = useState(0);
  /** The packet being checked and the rule that caught it (null: the default deny). */
  const [hit, setHit] = useState<{ lane: number; rule: string | null } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const clear = () => { timers.current.forEach(id => window.clearTimeout(id)); timers.current = []; };
  useEffect(() => clear, []);
  const active = rules.filter(r => !off.has(r.id));
  const results = PACKETS.map(p => ({ p, ...decide(active, p) }));
  const good = results.filter(r => r.action === r.p.want).length;
  const done = sent && shown === PACKETS.length;
  const solved = done && good === PACKETS.length;

  const about: Record<string, string> = {
    p1: t('Mijoz saytni ochmoqda', 'Клиент открывает сайт', 'A customer opens the website'),
    p2: t('Administrator ofisdan', 'Администратор из офиса', 'Admin from the office'),
    p3: t('Notanish manzildan SSH', 'SSH с незнакомого адреса', 'SSH from an unknown address'),
    p4: t('Bazaga tashqaridan ulanish', 'Подключение к базе извне', 'Connection to the database from outside'),
  };
  const move = (i: number, d: number) => {
    const next = [...rules];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setRules(next);
    reset();
  };
  function reset() { clear(); setSent(false); setShown(0); setHit(null); }

  /** Packets leave one by one: the matching rule lights, then the packet passes or shatters. */
  function send() {
    clear();
    setSent(true);
    if (good === PACKETS.length) onSolved();
    const root = stage.current;
    if (!root || !motionOk(root)) { setShown(PACKETS.length); setHit(null); return; }
    setShown(0);
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    results.forEach((r, i) => {
      const q = (s: string) => root.querySelector(`[data-fly="${s}-${i}"]`);
      at(i * STEP, () => {
        setHit({ lane: i, rule: r.rule });
        play(q('in'), r.action === 'allow'
          ? { opacity: [1, 1], translate: ['0% 0px', '100% 0px'], duration: 480, ease: 'inQuad' }
          : { opacity: [1, 1, 0], translate: ['0% 0px', '100% 0px', '70% 0px'], duration: 820, ease: 'inOutQuad' }, 1400);
      });
      at(i * STEP + 470, () => {
        setShown(i + 1);
        if (r.action === 'allow') play(q('out'), { opacity: [1, 1], translate: ['0% 0px', '100% 0px'], duration: 460, ease: 'outQuad' }, 1200);
        else play(root.querySelectorAll(`[data-shard="${i}"]`), { opacity: [1, 0], x: () => utils.random(-26, 4), y: () => utils.random(-22, 22), rotate: () => utils.random(-180, 180), duration: 640, ease: 'outExpo' }, 1200);
      });
    });
    at(PACKETS.length * STEP, () => setHit(null));
  }

  const num = (id: string) => rules.findIndex(r => r.id === id) + 1;
  const row = (i: number, col: number) => ({ gridRow: i + 2, gridColumn: col });
  const head = 'flex items-center justify-center gap-1.5 pb-1 text-xs font-semibold text-text-secondary';

  return (
    <div className="flex flex-col gap-6">
    {/* The stage: sources on the left, the rule stack as the wall, the server's ports on the right. The list below says the same in text. */}
    <div ref={stage} aria-hidden="true" className="grid grid-cols-[auto_minmax(14px,1fr)_auto_minmax(14px,1fr)_auto] grid-rows-[auto_repeat(4,44px)] gap-y-1.5 rounded-lg bg-surface-950 p-3 sm:p-4">
      <span className={head} style={{ gridColumn: 1 }}><Globe size={15} weight="duotone" className="text-cyan-300" /> {t('Internet', 'Интернет', 'Internet')}</span>
      <span className={head} style={{ gridColumn: 3 }}><ShieldCheck size={15} weight="duotone" className="text-cyan-300" /> {t('Fayrvol', 'Файрвол', 'Firewall')}</span>
      <span className={head} style={{ gridColumn: 5 }}><HardDrives size={15} weight="duotone" className="text-cyan-300" /> {t('Server', 'Сервер', 'Server')}</span>
      {results.map(({ p, action }, i) => {
        const landed = sent && shown > i;
        const ok = action === p.want;
        return [
          <span key={`s${i}`} style={row(i, 1)} className={`flex flex-col justify-center rounded-md border px-2 transition-colors ${hit?.lane === i ? 'border-cyan-400 bg-surface-800' : 'border-border bg-surface-900'}`}>
            <span className="num font-mono text-[11px] leading-4 text-text-primary sm:text-xs">{p.from}</span>
            <span className="flex items-center gap-1 text-[11px] leading-4 text-text-muted">
              {p.want === 'allow' ? t('oʻtsin', 'пропустить', 'allow') : t('toʻxtasin', 'остановить', 'block')}
              {landed && (ok ? <CheckIcon size={12} className="pop-in text-success" /> : <CloseIcon size={12} className="pop-in text-danger" />)}
            </span>
          </span>,
          <span key={`a${i}`} style={row(i, 2)} className={`relative mx-1 h-0.5 self-center rounded-full transition-colors ${landed ? (action === 'allow' ? 'bg-success/70' : 'bg-danger/70') : 'bg-surface-600'}`}>
            <span data-fly={`in-${i}`} className="absolute inset-0 opacity-0"><span className="absolute left-0 top-1/2 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_10px_rgb(var(--cyan-300))]" /></span>
            {[0, 1, 2, 3, 4, 5].map(k => <span key={k} data-shard={i} className="absolute right-0 top-[-2px] h-1.5 w-1.5 rounded-[1px] bg-danger opacity-0" />)}
            {landed && action === 'deny' && <span className="pop-in absolute -right-1 -top-[9px] grid h-5 w-5 place-items-center rounded-full bg-danger text-text-inverse"><CloseIcon size={11} /></span>}
          </span>,
          <span key={`b${i}`} style={row(i, 4)} className={`relative mx-1 h-0.5 self-center rounded-full transition-colors ${landed && action === 'allow' ? 'bg-success' : 'bg-surface-700'}`}>
            <span data-fly={`out-${i}`} className="absolute inset-0 opacity-0"><span className="absolute left-0 top-1/2 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-success shadow-[0_0_10px_rgb(var(--success))]" /></span>
          </span>,
          <span key={`d${i}`} style={row(i, 5)} className={`flex items-center justify-center rounded-md border px-2 font-mono text-xs font-bold transition-colors ${landed && action === 'allow' ? 'border-success bg-success/20 text-text-primary' : 'border-border bg-surface-800 text-text-muted'}`}>:{p.port}</span>,
        ];
      })}
      <div style={{ gridColumn: 3, gridRow: '2 / span 4' }} className="flex flex-col justify-center gap-1 rounded-md border-x-4 border-cyan-500/50 bg-surface-800 px-1.5 py-1">
        {active.map(r => (
          <span key={r.id} className={`flex items-center gap-1.5 rounded-xs px-1.5 py-0.5 font-mono text-[11px] leading-4 transition-colors ${hit?.rule === r.id ? (r.action === 'allow' ? 'bg-success/25 text-text-primary' : 'bg-danger/25 text-text-primary') : 'text-text-muted'}`}>
            <span className="num">#{num(r.id)}</span>
            <span className={`font-bold ${r.action === 'allow' ? 'text-success' : 'text-danger'}`}>{r.action}</span>
            <span className="hidden sm:inline">{r.from === 'any' ? '*' : r.from}:{r.port === 'any' ? '*' : r.port}</span>
          </span>
        ))}
        <span className={`rounded-xs border-t border-dashed border-border-light px-1.5 py-0.5 font-mono text-[11px] leading-4 transition-colors ${hit && hit.rule === null ? 'bg-danger/25 text-text-primary' : 'text-text-muted'}`}>* deny <span className="hidden sm:inline">{t('(standart)', '(по умолч.)', '(default)')}</span></span>
      </div>
    </div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div>
        <p className="text-sm font-semibold text-text-primary">{t('Qoidalar yuqoridan pastga tekshiriladi', 'Правила проверяются сверху вниз', 'Rules are checked from top to bottom')}</p>
        <ol className="mt-3 flex flex-col gap-2">
          {rules.map((r, i) => {
            const on = !off.has(r.id);
            return (
              <li key={r.id} className={`flex items-center gap-2.5 rounded-md bg-surface-800 py-1.5 pl-3 pr-1.5 transition-[opacity,box-shadow] ${on ? '' : 'opacity-50'} ${hit?.rule === r.id ? 'shadow-[0_0_0_2px_rgb(var(--cyan-400))]' : ''}`}>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => { const n = new Set(off); if (on) n.add(r.id); else n.delete(r.id); setOff(n); reset(); }}
                  aria-label={t('Qoida yoqilgan', 'Правило включено', 'Rule enabled')}
                  className="h-4 w-4 shrink-0 accent-[rgb(var(--cyan-400))]"
                />
                <span className="min-w-0 flex-1 font-mono text-sm">
                  <span className={`font-bold ${r.action === 'allow' ? 'text-success' : 'text-danger'}`}>{r.action}</span>{' '}
                  <span className="text-text-secondary">from</span> <span className="text-text-primary">{r.from}</span>{' '}
                  <span className="text-text-secondary">port</span> <span className="text-text-primary">{r.port}</span>
                </span>
                {[-1, 1].map(d => (
                  <button
                    key={d}
                    type="button"
                    disabled={i + d < 0 || i + d >= rules.length}
                    onClick={() => move(i, d)}
                    aria-label={d < 0 ? t('Yuqoriga', 'Выше', 'Move up') : t('Pastga', 'Ниже', 'Move down')}
                    className="grid h-9 w-8 place-items-center rounded-sm text-text-secondary transition-colors hover:bg-surface-700 hover:text-text-primary disabled:opacity-25"
                  >
                    <ChevronRightIcon size={15} className={d < 0 ? '-rotate-90' : 'rotate-90'} />
                  </button>
                ))}
              </li>
            );
          })}
        </ol>
        <div className="mt-4"><Button onClick={send}>{t('Paketlarni yuborish', 'Отправить пакеты', 'Send packets')}</Button></div>
      </div>
      <div className="flex flex-col gap-4">
        <ul className="divide-y divide-border rounded-md bg-surface-950 px-4">
          {results.map(({ p, action, rule }, idx) => {
            const ok = action === p.want;
            return (
              <li key={p.id} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-text-primary">{about[p.id]}</span>
                  <span className="num block text-sm text-text-muted">{p.from} → :{p.port}</span>
                </span>
                {sent && shown > idx ? (
                  <span className={`rise-in flex items-center gap-1.5 text-right text-sm font-semibold ${ok ? 'text-success' : 'text-danger'}`}>
                    <span>{action}<span className="block text-xs font-normal text-text-muted">{rule ? `#${num(rule)}` : t('mos qoida yoʻq', 'нет правила', 'no matching rule')}</span></span>
                    {ok ? <CheckIcon size={16} /> : <CloseIcon size={16} />}
                  </span>
                ) : (
                  <span className="text-sm text-text-muted">{p.want === 'allow' ? t('oʻtishi kerak', 'должен пройти', 'should pass') : t('toʻxtashi kerak', 'остановить', 'should be blocked')}</span>
                )}
              </li>
            );
          })}
        </ul>
        {done && (solved
          ? <Note tone="good">{t('Tayyor. Aniq ruxsatlar yuqorida, umumiy taqiq oxirida: bu «standart taqiq» tamoyili.', 'Готово. Точные разрешения сверху, общий запрет в конце: это принцип «запрещено по умолчанию».', 'Done. Specific allows on top, the general deny at the end: this is the "deny by default" principle.')}</Note>
          : <Note tone="bad">{t(`${good}/4 paket toʻgʻri. Birinchi mos kelgan qoida hal qiladi: # raqami qaysi qoida ishlaganini koʻrsatadi.`, `Верно ${good} из 4. Решает первое подходящее правило: номер # показывает, какое сработало.`, `${good}/4 packets correct. The first matching rule decides: the # number shows which rule fired.`)}</Note>)}
        <Tasks label={t('Topshiriq', 'Задание', 'Task')} items={[{ done: solved, text: t('Sayt hammaga, SSH faqat ofisga (10.0.0.0/8) ochiq boʻlsin', 'Сайт открыт всем, SSH только для офиса (10.0.0.0/8)', 'The website is open to everyone, SSH only to the office (10.0.0.0/8)') }]} />
      </div>
    </div>
    </div>
  );
}
