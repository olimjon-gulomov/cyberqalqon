'use client';
import { useEffect, useState } from 'react';
import { analyse, crackSeconds, type Weakness } from '@/lib/labs/password';
import { inputClass, pick, Tasks, type LabLang, type LabProps } from './parts';

function duration(s: number, lang: LabLang): string {
  const u: [number, string, string][] = [[31_557_600, 'yil', 'лет'], [86_400, 'kun', 'дн.'], [3600, 'soat', 'ч'], [60, 'daqiqa', 'мин'], [1, 'soniya', 'с']];
  if (s < 1) return lang === 'ru' ? 'мгновенно' : 'bir zumda';
  if (s > 31_557_600 * 1e6) return lang === 'ru' ? 'больше миллиона лет' : 'million yildan ortiq';
  const [n, uz, ru] = u.find(x => s >= x[0])!;
  return `${Math.round(s / n).toLocaleString('ru-RU')} ${lang === 'ru' ? ru : uz}`;
}

export default function PasswordLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [pw, setPw] = useState('Toshkent2024');
  const { bits, weak } = analyse(pw);
  const [fixed, setFixed] = useState(false);
  const [phrase, setPhrase] = useState(false);

  const why: Record<Weakness, string> = {
    common: t('Ichida mashhur soʻz bor: lugʻat uni birinchi sinaydi', 'Внутри популярное слово: словарь проверит его первым'),
    year: t('Yil raqami: taxmin qilish oson', 'Год: его легко угадать'),
    sequence: t('Ketma-ket belgilar (1234, qwer)', 'Символы подряд (1234, qwer)'),
    repeat: t('Bir belgi uch marta takrorlangan', 'Один символ повторяется три раза'),
    short: t('12 belgidan qisqa', 'Короче 12 символов'),
  };

  useEffect(() => {
    if (pw && weak.length === 0 && bits >= 60) setFixed(true);
    if (bits >= 80 && weak.length === 0 && pw.split(/[\s-]+/).filter(Boolean).length >= 4) setPhrase(true);
  }, [pw, bits, weak.length]);
  useEffect(() => {
    if (fixed && phrase) onSolved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixed, phrase]);

  const speeds = [
    { who: t('Saytga kirish sahifasi, urinishlar cheklangan', 'Страница входа с лимитом попыток'), n: 10, rate: t('soniyasiga 10', '10 в секунду') },
    { who: t('Oʻgʻirlangan baza, bcrypt', 'Украденная база, bcrypt'), n: 1e4, rate: t('soniyasiga 10 ming', '10 тысяч в секунду') },
    { who: t('Oʻgʻirlangan baza, tez hash (MD5, SHA-256)', 'Украденная база, быстрый хеш (MD5, SHA-256)'), n: 1e10, rate: t('soniyasiga 10 milliard', '10 миллиардов в секунду') },
  ];
  const pct = Math.min(100, bits);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="flex min-w-0 flex-col gap-5">
        <label className="text-sm font-medium text-text-secondary">
          {t('Sinov paroli. Haqiqiy parolingizni yozmang', 'Пароль для пробы. Не вводите свой настоящий')}
          <input value={pw} onChange={e => setPw(e.target.value)} maxLength={80} autoComplete="off" autoCapitalize="off" spellCheck={false} className={`${inputClass} mt-1.5 text-base`} />
        </label>
        <div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-800">
            <div className={`h-full origin-left rounded-full transition-transform duration-500 ease-spring ${bits < 40 ? 'bg-danger' : bits < 60 ? 'bg-warning' : 'bg-success'}`} style={{ transform: `scaleX(${pct / 100})` }} />
          </div>
          <p className="mt-2 text-sm text-text-secondary">{t('Taxminiy mustahkamlik', 'Примерная стойкость')}: <span className="num font-bold text-text-primary">{bits}</span> {t('bit', 'бит')}</p>
          {weak.length > 0 && (
            <ul className="mt-2 flex flex-col gap-1 text-sm text-warning">{weak.map(w => <li key={w}>{why[w]}</li>)}</ul>
          )}
        </div>
        <dl className="divide-y divide-border rounded-md bg-surface-950 px-4">
          {speeds.map(s => (
            <div key={s.n} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-3">
              <dt className="text-sm text-text-secondary">{s.who} <span className="text-text-muted">({s.rate})</span></dt>
              <dd className="text-sm font-bold text-text-primary">{pw ? duration(crackSeconds(bits, s.n), lang) : '-'}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-col gap-4">
        <Tasks
          label={t('Topshiriqlar', 'Задания')}
          items={[
            { done: fixed, text: t('Zaif joylari yoʻq va kamida 60 bitli parol yozing', 'Составьте пароль без слабых мест, не меньше 60 бит') },
            { done: phrase, text: t('Kamida 4 ta tasodifiy soʻzdan ibora tuzing (masalan, chiziqcha bilan)', 'Составьте фразу из 4 и более случайных слов (например, через дефис)') },
          ]}
        />
        <p className="text-sm leading-relaxed text-text-muted">{t('Hisob shu sahifada bajariladi, hech narsa yuborilmaydi. Bu oʻquv bahosi, aniq kafolat emas.', 'Всё считается на этой странице, ничего не отправляется. Это учебная оценка, а не гарантия.')}</p>
      </div>
    </div>
  );
}
