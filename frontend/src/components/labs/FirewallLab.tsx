'use client';
import { useState } from 'react';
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

export default function FirewallLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [rules, setRules] = useState(START);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [sent, setSent] = useState(false);
  const active = rules.filter(r => !off.has(r.id));
  const results = PACKETS.map(p => ({ p, ...decide(active, p) }));
  const good = results.filter(r => r.action === r.p.want).length;
  const solved = sent && good === PACKETS.length;

  const about: Record<string, string> = {
    p1: t('Mijoz saytni ochmoqda', 'Клиент открывает сайт'),
    p2: t('Administrator ofisdan', 'Администратор из офиса'),
    p3: t('Notanish manzildan SSH', 'SSH с незнакомого адреса'),
    p4: t('Bazaga tashqaridan ulanish', 'Подключение к базе извне'),
  };
  const move = (i: number, d: number) => {
    const next = [...rules];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setRules(next);
    setSent(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div>
        <p className="text-sm font-semibold text-text-primary">{t('Qoidalar yuqoridan pastga tekshiriladi', 'Правила проверяются сверху вниз')}</p>
        <ol className="mt-3 flex flex-col gap-2">
          {rules.map((r, i) => {
            const on = !off.has(r.id);
            return (
              <li key={r.id} className={`flex items-center gap-2.5 rounded-md bg-surface-800 py-1.5 pl-3 pr-1.5 transition-opacity ${on ? '' : 'opacity-50'}`}>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => { const n = new Set(off); if (on) n.add(r.id); else n.delete(r.id); setOff(n); setSent(false); }}
                  aria-label={t('Qoida yoqilgan', 'Правило включено')}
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
                    aria-label={d < 0 ? t('Yuqoriga', 'Выше') : t('Pastga', 'Ниже')}
                    className="grid h-9 w-8 place-items-center rounded-sm text-text-secondary transition-colors hover:bg-surface-700 hover:text-text-primary disabled:opacity-25"
                  >
                    <ChevronRightIcon size={15} className={d < 0 ? '-rotate-90' : 'rotate-90'} />
                  </button>
                ))}
              </li>
            );
          })}
        </ol>
        <div className="mt-4"><Button onClick={() => { setSent(true); if (good === PACKETS.length) onSolved(); }}>{t('Paketlarni yuborish', 'Отправить пакеты')}</Button></div>
      </div>
      <div className="flex flex-col gap-4">
        <ul className="divide-y divide-border rounded-md bg-surface-950 px-4">
          {results.map(({ p, action, rule }) => {
            const ok = action === p.want;
            return (
              <li key={p.id} className="flex items-center gap-3 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-text-primary">{about[p.id]}</span>
                  <span className="num block text-sm text-text-muted">{p.from} → :{p.port}</span>
                </span>
                {sent ? (
                  <span className={`rise-in flex items-center gap-1.5 text-right text-sm font-semibold ${ok ? 'text-success' : 'text-danger'}`}>
                    <span>{action}<span className="block text-xs font-normal text-text-muted">{rule ? `#${rules.findIndex(r => r.id === rule) + 1}` : t('mos qoida yoʻq', 'нет правила')}</span></span>
                    {ok ? <CheckIcon size={16} /> : <CloseIcon size={16} />}
                  </span>
                ) : (
                  <span className="text-sm text-text-muted">{p.want === 'allow' ? t('oʻtishi kerak', 'должен пройти') : t('toʻxtashi kerak', 'остановить')}</span>
                )}
              </li>
            );
          })}
        </ul>
        {sent && (solved
          ? <Note tone="good">{t('Tayyor. Aniq ruxsatlar yuqorida, umumiy taqiq oxirida: bu «standart taqiq» tamoyili.', 'Готово. Точные разрешения сверху, общий запрет в конце: это принцип «запрещено по умолчанию».')}</Note>
          : <Note tone="bad">{t(`${good}/4 paket toʻgʻri. Birinchi mos kelgan qoida hal qiladi: # raqami qaysi qoida ishlaganini koʻrsatadi.`, `Верно ${good} из 4. Решает первое подходящее правило: номер # показывает, какое сработало.`)}</Note>)}
        <Tasks label={t('Topshiriq', 'Задание')} items={[{ done: solved, text: t('Sayt hammaga, SSH faqat ofisga (10.0.0.0/8) ochiq boʻlsin', 'Сайт открыт всем, SSH только для офиса (10.0.0.0/8)') }]} />
      </div>
    </div>
  );
}
