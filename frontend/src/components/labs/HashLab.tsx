'use client';
import { useEffect, useState } from 'react';
import { COMMON } from '@/lib/labs/password';
import { Button } from '@/components/ui';
import { inputClass, Note, pick, Tasks, type LabProps } from './parts';

const sha256 = async (s: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
const hex = (b: number[]) => b.map(x => x.toString(16).padStart(2, '0')).join('');

export default function HashLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [a, setA] = useState('salom');
  const [b, setB] = useState('salom');
  const [ha, setHa] = useState<number[]>([]);
  const [hb, setHb] = useState<number[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [salted, setSalted] = useState(false);
  const [tries, setTries] = useState<{ salted: boolean; found: string | null } | null>(null);
  const [stolenPlain, setStolenPlain] = useState(false);
  const [stolenSalt, setStolenSalt] = useState(false);

  useEffect(() => {
    let on = true;
    Promise.all([sha256(a), sha256(b)]).then(([x, y]) => { if (on) { setHa(x); setHb(y); } });
    return () => { on = false; };
  }, [a, b]);

  const bitsOf = (h: number[]) => h.flatMap(x => Array.from({ length: 8 }, (_, i) => (x >> (7 - i)) & 1));
  const A = bitsOf(ha);
  const B = bitsOf(hb);
  const diff = A.filter((x, i) => x !== B[i]).length;

  useEffect(() => {
    if (a && b && a !== b && Math.abs(a.length - b.length) <= 1 && diff > 60) setFlipped(true);
  }, [a, b, diff]);

  // The "stolen database" holds the hash of a common password.
  async function crack() {
    const salt = salted ? 'x9f2' : '';
    const target = hex(await sha256(salt + 'qwerty123'));
    let found: string | null = null;
    // The attacker's ready-made table was built without the salt.
    for (const guess of COMMON) if (hex(await sha256(guess)) === target) { found = guess; break; }
    setTries({ salted, found });
    const plain = stolenPlain || Boolean(found);
    const saltOk = stolenSalt || (salted && !found);
    setStolenPlain(plain);
    setStolenSalt(saltOk);
  }
  useEffect(() => {
    if (flipped && stolenPlain && stolenSalt) onSolved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped, stolenPlain, stolenSalt]);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="flex min-w-0 flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {([[a, setA, ha, t('Birinchi matn', 'Первый текст', 'First text')], [b, setB, hb, t('Ikkinchi matn', 'Второй текст', 'Second text')]] as const).map(([v, set, h, label]) => (
            <label key={label} className="min-w-0 text-sm font-medium text-text-secondary">
              {label}
              <input value={v} onChange={e => set(e.target.value)} maxLength={80} autoComplete="off" spellCheck={false} className={`${inputClass} mt-1.5`} />
              <span className="mt-2 block break-all font-mono text-xs leading-relaxed text-text-muted">{hex(h)}</span>
            </label>
          ))}
        </div>
        <div>
          <p className="text-sm text-text-secondary">
            {t('Farqli bitlar', 'Отличается бит', 'Bits that differ')}: <span className="num font-bold text-text-primary">{diff}</span> / 256
            <span className="num text-text-muted"> ({Math.round((diff / 256) * 100)}%)</span>
          </p>
          <div aria-hidden="true" className="mt-2 grid gap-0.5" style={{ gridTemplateColumns: 'repeat(32, minmax(0, 1fr))' }}>
            {Array.from({ length: 256 }, (_, i) => (
              <span key={i} className={`aspect-square rounded-[2px] transition-colors duration-300 ${A[i] === B[i] ? 'bg-surface-800' : 'bg-cyan-400'}`} />
            ))}
          </div>
        </div>
        <div className="border-t border-border pt-4">
          <p className="text-sm font-semibold text-text-primary">{t('Oʻgʻirlangan baza: tayyor jadval bilan hujum', 'Украденная база: атака готовой таблицей', 'Stolen database: attack with a ready-made table')}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
            <label className="flex min-h-11 items-center gap-2.5 text-sm text-text-secondary">
              <input type="checkbox" checked={salted} onChange={e => { setSalted(e.target.checked); setTries(null); }} className="h-4 w-4 accent-[rgb(var(--cyan-400))]" />
              {t('Parolga tuz qoʻshilgan', 'К паролю добавлена соль', 'Salt is added to the password')}
            </label>
            <Button size="sm" variant="secondary" onClick={crack}>{t('Jadvaldan qidirish', 'Искать по таблице', 'Look up in the table')}</Button>
          </div>
          {tries && (
            <div className="mt-3">
              {tries.found
                ? <Note tone="bad">{t(`Topildi: ${tries.found}. Mashhur parolning tuzsiz hashi jadvalda tayyor turadi.`, `Найден: ${tries.found}. Хеш популярного пароля без соли уже лежит в готовой таблице.`, `Found: ${tries.found}. The unsalted hash of a popular password is already sitting in a ready-made table.`)}</Note>
                : <Note tone="good">{t('Jadval yordam bermadi: tuz hashni oʻzgartirdi. Lekin zaif parolni baribir birma-bir sinab topish mumkin, shuning uchun bcrypt yoki Argon2 ham kerak.', 'Таблица не помогла: соль изменила хеш. Но слабый пароль всё равно можно подобрать перебором, поэтому нужны ещё bcrypt или Argon2.', 'The table did not help: the salt changed the hash. But a weak password can still be found by trying guesses one by one, so you also need bcrypt or Argon2.')}</Note>}
            </div>
          )}
        </div>
      </div>
      <Tasks
        label={t('Topshiriqlar', 'Задания', 'Tasks')}
        items={[
          { done: flipped, text: t('Ikkinchi matnda bitta harfni oʻzgartiring', 'Измените одну букву во втором тексте', 'Change one letter in the second text') },
          { done: stolenPlain, text: t('Tuzsiz hashni jadvaldan toping', 'Найдите по таблице хеш без соли', 'Find the unsalted hash in the table') },
          { done: stolenSalt, text: t('Tuzni yoqing va qidiruvni takrorlang', 'Включите соль и повторите поиск', 'Turn on salt and repeat the search') },
        ]}
      />
    </div>
  );
}
