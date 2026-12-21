'use client';
import { useEffect, useRef, useState } from 'react';
import { analyse, charKind, crackSeconds, weakSpots, type CharKind, type Weakness } from '@/lib/labs/password';
import { localeOf } from '@/lib/i18n';
import { inputClass, pick, Tasks, type LabLang, type LabProps } from './parts';

function duration(s: number, lang: LabLang): string {
  const u: [number, string, string, string][] = [[31_557_600, 'yil', 'лет', 'years'], [86_400, 'kun', 'дн.', 'days'], [3600, 'soat', 'ч', 'hours'], [60, 'daqiqa', 'мин', 'minutes'], [1, 'soniya', 'с', 'seconds']];
  if (s < 1) return lang === 'en' ? 'instantly' : lang === 'ru' ? 'мгновенно' : 'bir zumda';
  if (s > 31_557_600 * 1e6) return lang === 'en' ? 'over a million years' : lang === 'ru' ? 'больше миллиона лет' : 'million yildan ortiq';
  const [n, uz, ru, en] = u.find(x => s >= x[0])!;
  return `${Math.round(s / n).toLocaleString(localeOf(lang))} ${lang === 'en' ? en : lang === 'ru' ? ru : uz}`;
}

/** Where a crack time sits between "instantly" and "a million years", 0..1, on a log scale. */
const timeShare = (s: number) => Math.min(1, Math.max(0, Math.log10(Math.max(s, 1)) / Math.log10(31_557_600 * 1e6)));

const KIND: Record<CharKind, string> = {
  lower: 'bg-surface-700 text-text-primary',
  upper: 'bg-cyan-500/25 text-cyan-300',
  digit: 'bg-warning/20 text-warning',
  symbol: 'bg-success/20 text-success',
};
const LEVEL = ['bg-danger', 'bg-danger', 'bg-warning', 'bg-success', 'bg-success'];

export default function PasswordLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [pw, setPw] = useState('Toshkent2024');
  const { bits, weak } = analyse(pw);
  const spots = weakSpots(pw);
  const [fixed, setFixed] = useState(false);
  const [phrase, setPhrase] = useState(false);
  const told = useRef(false);

  const why: Record<Weakness, string> = {
    common: t('Ichida mashhur soʻz bor: lugʻat uni birinchi sinaydi', 'Внутри популярное слово: словарь проверит его первым', 'Contains a popular word: a dictionary tries it first'),
    year: t('Yil raqami: taxmin qilish oson', 'Год: его легко угадать', 'A year: easy to guess'),
    sequence: t('Ketma-ket belgilar (1234, qwer)', 'Символы подряд (1234, qwer)', 'Characters in a row (1234, qwer)'),
    repeat: t('Bir belgi uch marta takrorlangan', 'Один символ повторяется три раза', 'One character repeated three times'),
    short: t('12 belgidan qisqa', 'Короче 12 символов', 'Shorter than 12 characters'),
  };

  useEffect(() => {
    if (pw && weak.length === 0 && bits >= 60) setFixed(true);
    if (bits >= 80 && weak.length === 0 && pw.split(/[\s-]+/).filter(Boolean).length >= 4) setPhrase(true);
  }, [pw, bits, weak.length]);
  useEffect(() => {
    if (fixed && phrase && !told.current) {
      told.current = true;
      onSolved();
    }
  }, [fixed, phrase, onSolved]);

  // 0..4: very weak … very strong.
  const level = !pw ? -1 : bits < 28 ? 0 : bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  const levels = [t('Juda zaif', 'Очень слабый', 'Very weak'), t('Zaif', 'Слабый', 'Weak'), t('Oʻrtacha', 'Средний', 'Medium'), t('Kuchli', 'Сильный', 'Strong'), t('Juda kuchli', 'Очень сильный', 'Very strong')];

  const speeds = [
    { who: t('Kirish sahifasi, urinishlar cheklangan', 'Страница входа с лимитом попыток', 'Login page with a limit on attempts'), n: 10, rate: t('soniyasiga 10', '10 в секунду', '10 per second') },
    { who: t('Oʻgʻirlangan baza, bcrypt', 'Украденная база, bcrypt', 'Stolen database, bcrypt'), n: 1e4, rate: t('soniyasiga 10 ming', '10 тысяч в секунду', '10 thousand per second') },
    { who: t('Oʻgʻirlangan baza, tez hash', 'Украденная база, быстрый хеш', 'Stolen database, fast hash'), n: 1e10, rate: t('soniyasiga 10 milliard', '10 миллиардов в секунду', '10 billion per second') },
  ];

  // Concrete next steps for this password, most useful first.
  const tips: string[] = [];
  const low = pw.toLowerCase();
  const words = pw.split(/[\s-]+/).filter(Boolean).length;
  if (weak.includes('common')) tips.push(t('Mashhur soʻzni olib tashlang yoki tasodifiy soʻzga almashtiring', 'Уберите популярное слово или замените его случайным', 'Remove the popular word or replace it with a random one'));
  if (weak.includes('year')) tips.push(t('Yilni olib tashlang: tugʻilgan yil va joriy yil birinchi sinaladi', 'Уберите год: год рождения и текущий год проверяют первыми', 'Remove the year: birth year and current year are tried first'));
  if (weak.includes('sequence') || weak.includes('repeat')) tips.push(t('Klaviaturadagi qatorlar va takrorlarni olib tashlang', 'Уберите ряды клавиатуры и повторы', 'Remove keyboard rows and repeats'));
  if (pw.length < 16) tips.push(t(`Uzunlik eng muhim: yana ${16 - pw.length} ta belgi qoʻshing`, `Длина важнее всего: добавьте ещё ${16 - pw.length} симв.`, `Length matters most: add ${16 - pw.length} more characters`));
  if (words < 4 && bits < 80) tips.push(t('Eng oson yoʻl: 4 ta tasodifiy soʻz, chiziqcha bilan (masalan, «bulut-qalam-tarvuz-kompas»)', 'Самый простой путь: 4 случайных слова через дефис (например, «облако-карандаш-арбуз-компас»)', 'The easiest way: 4 random words joined with hyphens (for example, "cloud-pencil-melon-compass")'));
  if (!/[A-Z]/.test(pw) && !/[^A-Za-z0-9]/.test(pw) && low === pw && pw.length < 20) tips.push(t('Katta harf yoki belgi qoʻshish ham yordam beradi, lekin uzunlikdan kuchsizroq', 'Заглавная буква или символ тоже помогут, но слабее длины', 'A capital letter or symbol helps too, but less than length'));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="flex min-w-0 flex-col gap-5">
        <label className="text-sm font-medium text-text-secondary">
          {t('Sinov paroli. Haqiqiy parolingizni yozmang', 'Пароль для пробы. Не вводите свой настоящий', 'Test password. Do not enter your real one')}
          <input value={pw} onChange={e => setPw(e.target.value)} maxLength={80} autoComplete="off" autoCapitalize="off" spellCheck={false} className={`${inputClass} mt-1.5 text-base`} />
        </label>

        {/* The password, one tile per character: what kind it is, and what gives it away. */}
        <div aria-hidden="true">
          <div className="flex min-h-[2.75rem] flex-wrap gap-1 rounded-md bg-surface-950 p-2">
            {Array.from(pw).map((c, i) => (
              <span
                key={`${i}-${c}`}
                className={`pop-in relative grid h-8 min-w-[1.6rem] place-items-center rounded-sm px-1 font-mono text-sm font-semibold ${KIND[charKind(c)]} ${spots[i] ? 'ring-2 ring-danger' : ''}`}
              >
                {c === ' ' ? '␣' : c}
                {spots[i] && <span className="absolute -bottom-1 left-1 right-1 h-0.5 rounded-full bg-danger" />}
              </span>
            ))}
          </div>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted">
            {([['lower', t('kichik harf', 'строчная', 'lowercase')], ['upper', t('katta harf', 'заглавная', 'uppercase')], ['digit', t('raqam', 'цифра', 'digit')], ['symbol', t('belgi', 'символ', 'symbol')]] as [CharKind, string][]).map(([k, label]) => (
              <span key={k} className="inline-flex items-center gap-1.5"><span className={`h-3 w-3 rounded-[3px] ${KIND[k]}`} />{label}</span>
            ))}
            <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-[3px] ring-2 ring-danger" />{t('zaif joy', 'слабое место', 'weak spot')}</span>
          </p>
        </div>

        <div>
          <div className="flex gap-1.5" aria-hidden="true">
            {[0, 1, 2, 3, 4].map(i => (
              <span key={i} className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-800">
                <span
                  className={`block h-full origin-left rounded-full transition-transform duration-500 ease-spring ${LEVEL[Math.max(level, 0)]}`}
                  style={{ transform: `scaleX(${i <= level ? 1 : 0})`, transitionDelay: `${i * 60}ms` }}
                />
              </span>
            ))}
          </div>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-sm text-text-secondary" aria-live="polite">
            {level >= 0 && <span className={`font-bold ${level < 2 ? 'text-danger' : level < 3 ? 'text-warning' : 'text-success'}`}>{levels[level]}</span>}
            <span>{t('Taxminiy mustahkamlik', 'Примерная стойкость', 'Estimated strength')}: <span className="num font-bold text-text-primary">{bits}</span> {t('bit', 'бит', 'bits')}</span>
          </p>
          {weak.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {weak.map(w => <li key={w} className="rise-in rounded-full bg-danger/15 px-2.5 py-1 text-xs font-semibold text-danger">{why[w]}</li>)}
            </ul>
          )}
        </div>

        {/* How long each attacker needs: a bar from "instantly" to "a million years". */}
        <div className="rounded-md bg-surface-950 p-4">
          <p className="text-sm font-semibold text-text-primary">{t('Buzish uchun kerak boʻladigan vaqt', 'Сколько времени нужно на подбор', 'How long it takes to crack')}</p>
          <ul className="mt-3 flex flex-col gap-3.5">
            {speeds.map(s => {
              const sec = crackSeconds(bits, s.n);
              const share = pw ? timeShare(sec) : 0;
              return (
                <li key={s.n}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                    <span className="text-text-secondary">{s.who} <span className="text-text-muted">({s.rate})</span></span>
                    <span className={`font-bold ${share < 0.35 ? 'text-danger' : share < 0.6 ? 'text-warning' : 'text-success'}`}>{pw ? duration(sec, lang) : '-'}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-800" aria-hidden="true">
                    <div
                      className={`h-full origin-left rounded-full transition-transform duration-700 ease-spring ${share < 0.35 ? 'bg-danger' : share < 0.6 ? 'bg-warning' : 'bg-success'}`}
                      style={{ transform: `scaleX(${Math.max(share, 0.02)})` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 flex justify-between text-xs text-text-muted" aria-hidden="true"><span>{t('bir zumda', 'мгновенно', 'instantly')}</span><span>{t('1 kun', '1 день', '1 day')}</span><span>{t('million yil', 'миллион лет', 'a million years')}</span></p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <Tasks
          label={t('Topshiriqlar', 'Задания', 'Tasks')}
          items={[
            { done: fixed, text: t('Zaif joylari yoʻq va kamida 60 bitli parol yozing', 'Составьте пароль без слабых мест, не меньше 60 бит', 'Create a password with no weak spots and at least 60 bits') },
            { done: phrase, text: t('Kamida 4 ta tasodifiy soʻzdan ibora tuzing (masalan, chiziqcha bilan)', 'Составьте фразу из 4 и более случайных слов (например, через дефис)', 'Create a phrase of 4 or more random words (for example, joined with hyphens)') },
          ]}
        />
        <div>
          <p className="text-sm font-semibold text-text-primary">{t('Qanday kuchaytirish mumkin', 'Как усилить', 'How to make it stronger')}</p>
          {tips.length ? (
            <ol className="mt-2 flex flex-col gap-2">
              {tips.slice(0, 4).map((tip, i) => (
                <li key={tip} className="rise-in flex gap-2.5 text-sm leading-relaxed text-text-secondary">
                  <span className="num grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cyan-500/15 text-xs font-bold text-cyan-300">{i + 1}</span>
                  {tip}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-sm text-success">{t('Ajoyib: bu parolni kuchaytirish shart emas. Uni parol menejerida saqlang.', 'Отлично: этот пароль усиливать не нужно. Храните его в менеджере паролей.', 'Great: this password does not need strengthening. Keep it in a password manager.')}</p>
          )}
        </div>
        <p className="text-sm leading-relaxed text-text-muted">{t('Hisob shu sahifada bajariladi, hech narsa yuborilmaydi. Bu oʻquv bahosi, aniq kafolat emas.', 'Всё считается на этой странице, ничего не отправляется. Это учебная оценка, а не гарантия.', 'Everything is calculated on this page and nothing is sent. This is a learning estimate, not a guarantee.')}</p>
      </div>
    </div>
  );
}
