'use client';
import { useState } from 'react';
import { modeString } from '@/lib/labs/shell';
import { Button } from '@/components/ui';
import { Note, pick, Tasks, type LabProps } from './parts';

export default function PermissionsLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const goals = [
    { file: 'id_rsa', want: ['600', '400'], text: t('SSH maxfiy kaliti: faqat egasi oʻqiydi va yozadi', 'Приватный ключ SSH: читает и пишет только владелец', 'SSH private key: only the owner reads and writes'),
      why: t('Kalitni boshqalar oʻqiy olsa, SSH uni ishlatishdan bosh tortadi.', 'Если ключ могут читать другие, SSH откажется его использовать.', 'If others can read the key, SSH refuses to use it.') },
    { file: 'backup.sh', want: ['755'], text: t('Skript: egasi oʻzgartiradi, qolganlar faqat oʻqiydi va ishga tushiradi', 'Скрипт: владелец меняет, остальные только читают и запускают', 'Script: the owner edits, everyone else only reads and runs'),
      why: t('777 boʻlsa, istalgan foydalanuvchi skriptga oʻz buyrugʻini qoʻshib qoʻyardi.', 'С правами 777 любой пользователь вписал бы в скрипт свою команду.', 'With 777, any user could add their own command to the script.') },
    { file: 'report.csv', want: ['640'], text: t('Hisobot: egasi yozadi, guruh oʻqiydi, begonalar koʻrmaydi', 'Отчёт: владелец пишет, группа читает, посторонние не видят', 'Report: the owner writes, the group reads, outsiders see nothing'),
      why: t('Guruh huquqi jamoaga, oxirgi nol esa begonalarga tegishli.', 'Права группы - для команды, последний ноль закрывает файл от посторонних.', 'The group digit is for the team, and the last zero shuts outsiders out.') },
  ];
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState([6, 4, 4]);
  const [verdict, setVerdict] = useState<'good' | 'bad' | null>(null);
  const [done, setDone] = useState(0);
  const g = goals[step];
  const octal = mode.join('');
  const who = [t('Egasi', 'Владелец', 'Owner'), t('Guruh', 'Группа', 'Group'), t('Boshqalar', 'Остальные', 'Others')];
  const what: [number, string, string][] = [[4, 'r', t('oʻqish', 'чтение', 'read')], [2, 'w', t('yozish', 'запись', 'write')], [1, 'x', t('ishga tushirish', 'запуск', 'run')]];

  function check() {
    const ok = g.want.includes(octal);
    setVerdict(ok ? 'good' : 'bad');
    if (ok && step === done) {
      setDone(done + 1);
      if (done + 1 === goals.length) onSolved();
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-1 text-sm sm:border-spacing-1.5">
            <thead>
              <tr>
                <td />
                {what.map(([, l, name]) => (
                  <th key={l} scope="col" className="pb-1 align-bottom font-medium text-text-secondary max-sm:text-xs"><span className="font-mono text-sm text-text-primary max-sm:block">{l}</span> {name}</th>
                ))}
                <th scope="col" className="pb-1 align-bottom font-medium text-text-secondary max-sm:text-xs">{t('Yigʻindi', 'Сумма', 'Sum')}</th>
              </tr>
            </thead>
            <tbody>
              {who.map((w, i) => (
                <tr key={w}>
                  <th scope="row" className="pr-2 text-left font-medium text-text-secondary">{w}</th>
                  {what.map(([bit, l]) => {
                    const on = Boolean(mode[i] & bit);
                    return (
                      <td key={l}>
                        <button
                          type="button"
                          aria-pressed={on}
                          aria-label={`${w}: ${l}`}
                          onClick={() => { setMode(m => m.map((v, j) => (j === i ? v ^ bit : v))); setVerdict(null); }}
                          className={`h-11 w-full rounded-md font-mono text-base font-bold transition-colors ${on ? 'bg-cyan-400 text-text-inverse' : 'bg-surface-800 text-text-muted hover:bg-surface-700'}`}
                        >
                          {on ? l : '-'}
                        </button>
                      </td>
                    );
                  })}
                  <td className="num text-center text-xl font-bold text-text-primary">{mode[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <pre className="overflow-x-auto rounded-md bg-surface-950 p-4 font-mono text-sm text-text-secondary">
          <span className="text-cyan-400">$</span> chmod <span className="font-bold text-text-primary">{octal}</span> {g.file}{'\n'}
          <span className="text-cyan-400">$</span> ls -l {g.file}{'\n'}
          -<span className="text-text-primary">{modeString(octal)}</span> aziza team 2048 {g.file}
        </pre>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={check} disabled={verdict === 'good'}>{t('Tekshirish', 'Проверить', 'Check')}</Button>
          {verdict === 'good' && step < goals.length - 1 && (
            <Button variant="secondary" onClick={() => { setStep(step + 1); setVerdict(null); setMode([6, 4, 4]); }}>{t('Keyingi fayl', 'Следующий файл', 'Next file')}</Button>
          )}
        </div>
        {verdict === 'good' && <Note tone="good">{t('Toʻgʻri.', 'Верно.', 'Correct.')} {g.why}</Note>}
        {verdict === 'bad' && <Note tone="bad">{t('Hali emas. Har bir qatorni topshiriqdagi soʻzlar bilan solishtiring: oʻqish 4, yozish 2, ishga tushirish 1.', 'Пока нет. Сверьте каждую строку с заданием: чтение 4, запись 2, запуск 1.', 'Not yet. Compare each row with the task: read 4, write 2, run 1.')}</Note>}
      </div>
      <Tasks label={t('Topshiriqlar', 'Задания', 'Tasks')} items={goals.map((x, i) => ({ done: i < done, text: <><code>{x.file}</code> {x.text}</> }))} />
    </div>
  );
}
