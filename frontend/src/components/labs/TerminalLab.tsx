'use client';
import { useEffect, useRef, useState } from 'react';
import { COMMANDS, initialShell, missionsDone, run, type Mission, type ShellState } from '@/lib/labs/shell';
import { pick, Tasks, type LabProps } from './parts';

interface Line { prompt: string; cmd: string; out: string; ok: boolean }
const prompt = (s: ShellState) => `student@web1:${s.cwd.replace('/home/student', '~')}$`;

export default function TerminalLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [state, setState] = useState(() => initialShell(lang));
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState('');
  const [done, setDone] = useState<Set<Mission>>(new Set());
  const [back, setBack] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [lines]);

  function enter() {
    const cmd = value;
    const r = run(state, cmd);
    setValue('');
    setBack(0);
    if (r.clear) return setLines([]);
    setLines(l => [...l.slice(-60), { prompt: prompt(state), cmd, out: r.out, ok: r.ok }]);
    setState(r.state);
    const next = new Set(Array.from(done).concat(missionsDone(cmd, r)));
    if (next.size !== done.size) {
      setDone(next);
      if (next.size === 4) onSolved();
    }
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    const history = lines.map(l => l.cmd).filter(Boolean);
    if (e.key === 'Enter') enter();
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const n = Math.min(history.length, Math.max(0, back + (e.key === 'ArrowUp' ? 1 : -1)));
      setBack(n);
      setValue(n ? history[history.length - n] : '');
    } else if (e.key === 'Tab' && value && !e.shiftKey) {
      // Complete a command or a file name, as a real shell does.
      const head = value.split(' ');
      const last = head[head.length - 1];
      const pool = head.length === 1 ? COMMANDS : run(state, 'ls -a').out.split('  ').filter(Boolean);
      const hit = last ? pool.filter(p => p.startsWith(last)) : [];
      if (hit.length === 1) {
        e.preventDefault();
        setValue([...head.slice(0, -1), hit[0]].join(' '));
      }
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
      <div
        ref={box}
        onClick={() => !window.getSelection()?.toString() && input.current?.focus()}
        className="h-80 cursor-text overflow-y-auto rounded-md bg-surface-950 p-4 font-mono text-sm leading-relaxed"
      >
        <p className="text-text-muted">{t('Boshlash uchun ls yozing va Enter bosing. Buyruqlar roʻyxati: help', 'Введите ls и нажмите Enter. Список команд: help', 'Type ls and press Enter. List of commands: help')}</p>
        <div aria-live="polite">
          {lines.map((l, i) => (
            <div key={i} className="mt-1.5">
              <p className="break-all"><span className="text-cyan-400">{l.prompt}</span> <span className="text-text-primary">{l.cmd}</span></p>
              {l.out && <pre className={`whitespace-pre-wrap break-all font-mono ${l.ok ? 'text-text-secondary' : 'text-danger'}`}>{l.out}</pre>}
            </div>
          ))}
        </div>
        <label className="mt-1.5 flex gap-2">
          <span className="shrink-0 text-cyan-400">{prompt(state)}</span>
          <input
            ref={input}
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={onKey}
            aria-label={t('Buyruq', 'Команда', 'Command')}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-text-primary outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </label>
      </div>
      <Tasks
        label={t('Topshiriqlar', 'Задания', 'Tasks')}
        items={[
          { done: done.has('list'), text: <>{t('Papkada nima borligini koʻring', 'Посмотрите, что в папке', 'See what is in the folder')}: <code>ls</code></> },
          { done: done.has('hidden'), text: <>{t('Yashirin faylni toping va oʻqing', 'Найдите и прочитайте скрытый файл', 'Find and read the hidden file')}: <code>ls -la</code>, <code>cat</code></> },
          { done: done.has('log'), text: <>{t('auth.log dan muvaffaqiyatsiz kirishlarni ajrating', 'Выберите из auth.log неудачные входы', 'Pick out the failed logins from auth.log')}: <code>grep</code></> },
          { done: done.has('chmod'), text: <>{t('Maxfiy kalitni faqat egasiga oching', 'Оставьте ключ доступным только владельцу', 'Make the key accessible only to its owner')}: <code>chmod 600 .ssh/id_rsa</code></> },
        ]}
      />
    </div>
  );
}
