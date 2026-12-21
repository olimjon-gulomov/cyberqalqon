'use client';
import { useMemo, useState } from 'react';
import { inputClass, Note, pick, Tasks, type LabProps } from './parts';

/** Fixed log: normal logins, one typo by a real user, one brute force that ends in a login. */
const LOG: string[] = (() => {
  const out: string[] = [];
  const add = (time: string, text: string) => out.push(`Mar 12 ${time} web1 sshd: ${text}`);
  add('01:58:10', 'Accepted publickey for deploy from 10.0.0.12 port 50112');
  add('02:05:31', 'Failed password for aziz from 10.0.0.31 port 52208');
  add('02:05:39', 'Accepted password for aziz from 10.0.0.31 port 52208');
  const users = ['root', 'admin', 'test', 'oracle', 'backup', 'ubuntu'];
  for (let i = 0; i < 18; i++) {
    const s = 2 + i * 3;
    add(`02:${13 + Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, `Failed password for ${i < 12 ? users[i % 6] : 'backup'} from 203.0.113.45 port ${41000 + i * 7}`);
    if (i === 5) add('02:13:18', 'Accepted publickey for deploy from 10.0.0.12 port 50190');
    if (i === 9) add('02:13:30', 'Failed password for malika from 10.0.0.27 port 53001');
  }
  add('02:14:01', 'Accepted password for backup from 203.0.113.45 port 41200');
  add('02:14:20', 'sudo: backup : COMMAND=/usr/sbin/useradd support2');
  add('02:16:44', 'Accepted password for malika from 10.0.0.27 port 53010');
  return out;
})();

export default function LogsLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [filter, setFilter] = useState('');
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const shown = useMemo(() => LOG.filter(l => l.toLowerCase().includes(filter.trim().toLowerCase())), [filter]);

  const steps = [
    {
      q: t('Hujum qaysi manzildan kelyapti?', 'С какого адреса идёт атака?', 'Which address is the attack coming from?'),
      options: ['10.0.0.31', '203.0.113.45', '10.0.0.27', '10.0.0.12'],
      answer: '203.0.113.45',
      good: t('Bir daqiqada 18 ta xato va turli loginlar: bu odam emas, dastur.', '18 ошибок за минуту и разные логины: так работает программа, а не человек.', '18 failures in a minute with different logins: that is a program, not a person.'),
      bad: t('Bu manzilda bitta xato bor, keyin oddiy kirish. Filtrga Failed deb yozing va IP manzillarni sanang.', 'У этого адреса максимум одна ошибка, потом обычный вход. Введите в фильтр Failed и посчитайте IP-адреса.', 'This address has at most one failure, then a normal login. Type Failed in the filter and count the IP addresses.'),
    },
    {
      q: t('Hujumchi qaysi hisobga kira oldi?', 'В какую учётную запись он смог войти?', 'Which account did he manage to log in to?'),
      options: ['root', 'aziz', 'backup', t('Hech qaysi', 'Ни в одну', 'None')],
      answer: 'backup',
      good: t('02:14:01 da «Accepted password for backup», soʻng support2 foydalanuvchisi yaratilgan.', 'В 02:14:01 есть «Accepted password for backup», затем создан пользователь support2.', 'At 02:14:01 there is "Accepted password for backup", then the user support2 was created.'),
      bad: t('Filtrga Accepted deb yozing va hujumchi IP manzilini qidiring.', 'Введите в фильтр Accepted и найдите IP атакующего.', 'Type Accepted in the filter and look for the attacker\'s IP.'),
    },
    {
      q: t('Birinchi navbatda nima qilasiz?', 'Что сделаете в первую очередь?', 'What will you do first?'),
      options: [
        t('Serverni tarmoqdan ajrataman va dalillarni saqlayman', 'Изолирую сервер от сети и сохраню улики', 'I will isolate the server from the network and preserve the evidence'),
        t('Faqat IP manzilni bloklayman', 'Только заблокирую IP-адрес', 'I will only block the IP address'),
        t('Serverni oʻchirib, qayta oʻrnataman', 'Выключу и переустановлю сервер', 'I will wipe and reinstall the server'),
        t('Ertalabgacha kutaman', 'Подожду до утра', 'I will wait until morning'),
      ],
      answer: t('Serverni tarmoqdan ajrataman va dalillarni saqlayman', 'Изолирую сервер от сети и сохраню улики', 'I will isolate the server from the network and preserve the evidence'),
      good: t('Hujumchi ichkarida va zaxira hisob yaratgan. IP ni bloklash kam, oʻchirish esa dalillarni yoʻqotadi.', 'Атакующий уже внутри и создал запасной аккаунт. Блокировки IP мало, а переустановка уничтожит улики.', 'The attacker is already inside and created a backup account. Blocking the IP is not enough, and reinstalling would destroy the evidence.'),
      bad: t('Hujumchi allaqachon ichkarida: u boshqa IP dan support2 hisobi bilan qaytadi. Avval ajratish, keyin tahlil.', 'Атакующий уже внутри и вернётся с другого IP через support2. Сначала изоляция, потом разбор.', 'The attacker is already inside and will come back from another IP through support2. Isolate first, analyze later.'),
    },
  ];
  const cur = steps[step];

  function answer(o: string) {
    if (o !== cur.answer) return setWrong(o);
    setWrong(null);
    setStep(step + 1);
    if (step + 1 === steps.length) onSolved();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <div className="flex items-end gap-3">
          <label className="min-w-0 flex-1 text-sm font-medium text-text-secondary">
            {t('Filtr', 'Фильтр', 'Filter')}
            <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Failed, Accepted, 10.0.0..." autoComplete="off" autoCapitalize="off" spellCheck={false} className={`${inputClass} mt-1.5`} />
          </label>
          <span className="num pb-3 text-sm text-text-muted" aria-live="polite">{shown.length}/{LOG.length}</span>
        </div>
        <pre tabIndex={0} aria-label="auth.log" className="mt-3 h-72 overflow-auto rounded-md bg-surface-950 p-4 font-mono text-xs leading-relaxed">
          {shown.length ? shown.map(l => (
            <span key={l} className={`block whitespace-pre ${l.includes('Accepted') ? 'text-success' : l.includes('Failed') ? 'text-text-secondary' : 'text-warning'}`}>{l}</span>
          )) : <span className="text-text-muted">{t('Hech narsa topilmadi', 'Ничего не найдено', 'Nothing found')}</span>}
        </pre>
      </div>
      <div className="flex flex-col gap-4">
        {cur ? (
          <fieldset>
            <legend className="text-base font-semibold text-text-primary">{cur.q}</legend>
            <div className="mt-3 flex flex-col gap-2">
              {cur.options.map(o => (
                <button key={o} type="button" onClick={() => answer(o)} className={`rounded-md border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${wrong === o ? 'border-danger/60 bg-danger/10 text-danger' : 'border-border-light text-text-primary hover:border-cyan-400 hover:bg-surface-800'}`}>{o}</button>
              ))}
            </div>
          </fieldset>
        ) : <p className="text-base font-semibold text-text-primary">{t('Hodisa ochildi', 'Инцидент раскрыт', 'Incident solved')}</p>}
        {wrong && <Note tone="bad">{cur.bad}</Note>}
        {!wrong && step > 0 && <Note tone="good">{steps[step - 1].good}</Note>}
        <Tasks label={t('Tergov', 'Расследование', 'Investigation')} items={steps.map((s, i) => ({ done: i < step, text: s.q }))} />
      </div>
    </div>
  );
}
