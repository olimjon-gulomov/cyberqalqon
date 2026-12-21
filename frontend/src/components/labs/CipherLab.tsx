'use client';
import { useEffect, useRef, useState } from 'react';
import { stagger } from 'animejs';
import { allShifts, caesar, CYRILLIC, fromBytes, keystream, LATIN, streamCipher, toBytes, toHex } from '@/lib/labs/cipher';
import { motionOk, play } from '@/lib/anime';
import { Button } from '@/components/ui';
import { CheckIcon } from '@/components/icons';
import { Note, pick, Tasks, type LabLang, type LabProps } from './parts';

type T = ReturnType<typeof pick>;
const SHARED = 'olma-77';
const KEYS = ['olma-78', SHARED, 'anor-77'];
const tile = 'relative grid h-10 w-8 place-items-center rounded-sm font-mono text-base font-bold sm:w-9';

export default function CipherLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState([false, false, false]);
  const mark = (i: number) => setDone(d => (d[i] ? d : d.map((v, j) => v || j === i)));
  const fired = useRef(false);
  useEffect(() => {
    if (done.every(Boolean) && !fired.current) { fired.current = true; onSolved(); }
  }, [done, onSolved]);

  const tabs = [t('1. Sezar siljishi', '1. Шифр Цезаря', '1. Caesar shift'), t('2. Simmetrik: XOR', '2. Симметричный: XOR', '2. Symmetric: XOR'), t('3. Asimmetrik', '3. Асимметричный', '3. Asymmetric')];
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-1.5 rounded-md bg-surface-950 p-1.5">
        {tabs.map((label, i) => (
          <button key={i} type="button" aria-pressed={stage === i} onClick={() => setStage(i)}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-sm px-2 text-xs font-semibold transition-colors sm:text-sm ${stage === i ? 'bg-surface-700 text-text-primary' : 'text-text-secondary hover:text-text-primary'}`}>
            {done[i] && <CheckIcon size={14} className="shrink-0 text-success" />}{label}
          </button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          {stage === 0 && <CaesarStage t={t} lang={lang} onDone={() => mark(0)} />}
          {stage === 1 && <XorStage t={t} lang={lang} onDone={() => mark(1)} />}
          {stage === 2 && <BoxStage t={t} lang={lang} onDone={() => mark(2)} />}
        </div>
        <Tasks label={t('Topshiriqlar', 'Задания', 'Tasks')} items={[
          { done: done[0], text: t('Sezar: ushlangan xatni oʻqing', 'Цезарь: прочитайте перехваченное письмо', 'Caesar: read the intercepted letter') },
          { done: done[1], text: t('XOR: xatni kelishilgan kalit bilan oching', 'XOR: откройте письмо договорным ключом', 'XOR: open the letter with the agreed key') },
          { done: done[2], text: t('Asimmetrik: qulfni yuboring, kalitni saqlang, qutini oching', 'Асимметричный: отправьте замок, оставьте ключ, откройте ящик', 'Asymmetric: send the padlock, keep the key, open the box') },
        ]} />
      </div>
    </div>
  );
}

/* ── A. Caesar ───────────────────────────────────────────────────────────── */

function CaesarStage({ t, lang, onDone }: { t: T; lang: LabLang; onDone: () => void }) {
  const abc = lang === 'ru' ? CYRILLIC : LATIN;
  const n = abc.length;
  const secret = lang === 'ru' ? 9 : 7;
  const cipher = caesar(lang === 'ru' ? 'КЛЮЧ ПОД СТОЛОМ' : lang === 'en' ? 'KEY UNDER THE TABLE' : 'KALIT STOL TAGIDA', secret, abc);
  const [k, setK] = useState(0);
  const [brute, setBrute] = useState(false);
  const plain = caesar(cipher, -k, abc);
  const read = k === secret;
  const tilesRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const first = useRef(true);

  useEffect(() => { if (read) onDone(); }, [read, onDone]);
  // Each tile flips and runs a quick slot machine of letters before it settles.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const root = tilesRef.current;
    if (!root || !motionOk(root)) return;
    const tiles = root.querySelectorAll<HTMLElement>('[data-tile]');
    play(tiles, { rotateX: [-90, 0], duration: 360, delay: stagger(26), ease: 'outBack' });
    const timers: number[] = [];
    const slots = Array.from(root.querySelectorAll<HTMLElement>('[data-scr]'));
    slots.forEach((s, i) => {
      const id = window.setInterval(() => { s.textContent = abc[Math.floor(Math.random() * n)]; }, 45);
      timers.push(id, window.setTimeout(() => { window.clearInterval(id); s.textContent = ''; }, 200 + i * 26));
    });
    return () => { timers.forEach(id => { window.clearInterval(id); window.clearTimeout(id); }); slots.forEach(s => { s.textContent = ''; }); };
  }, [k, abc, n]);
  useEffect(() => {
    if (brute) play(listRef.current?.children, { opacity: [0, 1], translate: ['-12px 0px', '0px 0px'], duration: 300, delay: stagger(35), ease: 'outQuad' }, 2500);
  }, [brute]);

  const step = 360 / n;
  const ring = (r: number, cls: string) => Array.from(abc, (ch, i) => {
    const a = ((i * step - 90) * Math.PI) / 180;
    return <text key={i} x={100 + r * Math.cos(a)} y={100 + r * Math.sin(a)} textAnchor="middle" dominantBaseline="central" className={cls} fontSize={n > 26 ? 9 : 10.5}>{ch}</text>;
  });

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-text-secondary">{t('Har bir harf alifboda bir xil qadamga suriladi: shu qadam kalitdir. Ushlangan xatni oʻqish uchun kalitni toping.', 'Каждая буква сдвигается по алфавиту на одно и то же число шагов: это число и есть ключ. Найдите ключ, чтобы прочитать перехваченное письмо.', 'Every letter is shifted along the alphabet by the same number of steps. That number is the key. Find the key to read the intercepted letter.')}</p>
      <div className="grid items-center gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
        <div className="mx-auto w-44 sm:w-full">
          <svg viewBox="0 0 200 200" className="w-full" aria-hidden="true">
            <circle cx="100" cy="100" r="97" className="fill-surface-950 stroke-border" />
            <circle cx="100" cy="100" r="76" className="fill-surface-800 stroke-border" />
            <path d="M93 2 L107 2 L100 13 Z" className="fill-cyan-400" />
            <g className="font-mono">{ring(87, 'fill-text-secondary')}</g>
            <g className="font-mono font-bold transition-transform duration-500 ease-spring motion-reduce:transition-none" style={{ transform: `rotate(${-k * step}deg)`, transformOrigin: '100px 100px' }}>{ring(64, 'fill-cyan-300')}</g>
            <text x="100" y="96" textAnchor="middle" className="num fill-text-primary font-bold" fontSize="26">{k}</text>
            <text x="100" y="116" textAnchor="middle" className="fill-text-muted" fontSize="10">{t('kalit', 'ключ', 'key')}</text>
          </svg>
          <p className="num mt-1 text-center font-mono text-sm text-text-secondary">{abc[0]} → <span className="text-cyan-300">{abc[k]}</span>, {abc[1]} → <span className="text-cyan-300">{abc[(k + 1) % n]}</span> …</p>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">{t('Ushlangan shifr', 'Перехваченный шифр', 'Intercepted cipher')}</p>
            <p className="mt-1 break-all font-mono text-base tracking-[0.2em] text-danger">{cipher}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">{t('Kalit bilan ochilgani', 'Расшифровка этим ключом', 'Decrypted with this key')}</p>
            <span className="sr-only" aria-live="polite">{plain}</span>
            <div ref={tilesRef} className="mt-1.5 flex flex-wrap gap-1 [perspective:400px]" aria-hidden="true">
              {plain.split(' ').map((word, w) => (
                <span key={w} className="mr-2 flex gap-1">
                  {Array.from(word, (ch, i) => (
                    <span key={i} data-tile className={`${tile} ${read ? 'bg-success/20 text-success' : 'bg-surface-800 text-text-primary'}`}>
                      {ch}<span data-scr aria-hidden="true" className="absolute inset-0 grid place-items-center rounded-sm bg-surface-700 text-cyan-300 empty:hidden" />
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setK((k + n - 1) % n)} aria-label={t('Kalit −1', 'Ключ −1', 'Key −1')} className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-surface-800 text-lg font-bold text-text-primary hover:bg-surface-700">−</button>
            <input type="range" min={0} max={n - 1} value={k} onChange={e => setK(Number(e.target.value))} aria-label={t('Kalit (siljish)', 'Ключ (сдвиг)', 'Key (shift)')} className="h-10 min-w-0 flex-1 accent-[rgb(var(--cyan-400))]" />
            <button type="button" onClick={() => setK((k + 1) % n)} aria-label={t('Kalit +1', 'Ключ +1', 'Key +1')} className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-surface-800 text-lg font-bold text-text-primary hover:bg-surface-700">+</button>
          </div>
        </div>
      </div>
      {read && <Note tone="good">{t(`Oʻqildi! Lekin hujumchi ham buni bir zumda qiladi: kalit atigi ${n - 1} ta, kompyuter hammasini darhol sinab chiqadi. Shuning uchun haqiqiy shifrlarda kalitlar soni astronomik.`, `Прочитано! Но атакующий справится так же быстро: ключей всего ${n - 1}, компьютер переберёт их мгновенно. Поэтому у настоящих шифров ключей астрономически много.`, `Read! But an attacker is just as fast: there are only ${n - 1} keys, and a computer tries them all instantly. That is why real ciphers have astronomically many keys.`)}</Note>}
      {!brute
        ? <div><Button variant="secondary" size="sm" onClick={() => setBrute(true)}>{t(`Barcha ${n - 1} kalitni sinash`, `Перебрать все ключи: ${n - 1}`, `Try all ${n - 1} keys`)}</Button></div>
        : (
          <div className="flex flex-col gap-2">
            <ol ref={listRef} className="grid max-h-56 grid-cols-1 gap-x-4 overflow-y-auto rounded-md bg-surface-950 p-2 font-mono text-xs sm:grid-cols-2">
              {allShifts(cipher, abc).map(r => (
                <li key={r.key}>
                  <button type="button" onClick={() => setK(r.key)} className={`flex min-h-8 w-full gap-3 rounded-xs px-2 text-left ${r.key === secret ? 'bg-success/20 font-bold text-success' : 'text-text-muted hover:bg-surface-800'}`}>
                    <span className="num w-5 shrink-0 text-right">{r.key}</span><span className="truncate">{r.text}</span>
                  </button>
                </li>
              ))}
            </ol>
            <Note tone="info">{t('Kompyuter hamma kalitni bir zumda sinadi va oʻqiladigan qator darhol koʻrinib qoldi. Kalitlar kam boʻlsa, shifr himoya qilmaydi. Yashil qatorni bosing.', 'Компьютер перебрал все ключи за миг, и читаемая строка сразу видна. Если ключей мало, шифр не защищает. Нажмите на зелёную строку.', 'The computer tried every key in a moment, and the readable line stands out at once. With few keys, a cipher does not protect anything. Click the green line.')}</Note>
          </div>
        )}
    </div>
  );
}

/* ── B. XOR on bytes ─────────────────────────────────────────────────────── */

function XorStage({ t, lang, onDone }: { t: T; lang: LabLang; onDone: () => void }) {
  const msg = lang === 'ru' ? 'В парке в 6' : lang === 'en' ? 'Park, at 6 pm' : 'Bogʻda, 6 da';
  const chars = Array.from(msg);
  const plainBytes = toBytes(msg);
  const cipher = streamCipher(plainBytes, SHARED);
  const [key, setKey] = useState<string | null>(null);
  const [col, setCol] = useState(0);
  const ks = key ? keystream(key, cipher.length) : [];
  const out = key ? cipher.map((b, i) => b ^ ks[i]) : [];
  const ok = key === SHARED;
  // Byte groups per character, so a two-byte letter keeps one column.
  const groups: number[][] = [];
  let at = 0;
  chars.forEach(ch => { const len = toBytes(ch).length; groups.push(Array.from({ length: len }, (_, j) => at + j)); at += len; });
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (ok) onDone(); }, [ok, onDone]);
  useEffect(() => {
    if (!key) return;
    const root = gridRef.current;
    play(root?.querySelectorAll('[data-k]'), { opacity: [0, 1], translate: ['0px -14px', '0px 0px'], duration: 320, delay: stagger(45), ease: 'outQuad' });
    play(root?.querySelectorAll('[data-o]'), { rotateX: [-90, 0], duration: 380, delay: stagger(45, { start: 180 }), ease: 'outBack' });
  }, [key]);

  const hex = (idx: number[], src: number[]) => idx.map(i => toHex([src[i]])[0]).join(' ');
  const bits = (b: number | undefined) => (b === undefined ? '········' : b.toString(2).padStart(8, '0'));
  const b0 = groups[col][0];
  const rowLabel = 'w-16 shrink-0 text-xs font-semibold text-text-muted sm:w-20';
  const colW = (g: number[]) => (g.length > 1 ? 3.75 : 2.75);
  const cell = 'num grid h-8 w-full place-items-center rounded-xs px-1 font-mono text-xs';

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-text-secondary">{t('Kompyuter harflarni emas, baytlarni shifrlaydi. Har bir bayt kalit oqimidagi bayt bilan XOR (⊕) qilinadi. Shu kalit bilan yana XOR qilinsa, asl matn qaytadi.', 'Компьютер шифрует не буквы, а байты. Каждый байт складывается по XOR (⊕) с байтом ключевого потока. Повторный XOR с тем же ключом возвращает исходный текст.', 'A computer encrypts bytes, not letters. Each byte is combined by XOR (⊕) with a byte of the key stream. XOR with the same key again brings back the original text.')}</p>
      <p className="rounded-md border border-dashed border-warning/60 bg-warning/10 px-3.5 py-2.5 text-sm text-text-primary">
        {t('Aziza va Bekzod kalitni oldindan, yuzma-yuz kelishib olgan:', 'Азиза и Бекзод заранее договорились о ключе при встрече:', 'Aziza and Bekzod agreed on the key in advance, in person:')} <code className="font-mono font-bold text-warning">{SHARED}</code>
      </p>
      <div ref={gridRef} className="overflow-x-auto rounded-md bg-surface-950 p-3">
        <div className="flex flex-col gap-1.5 [perspective:500px]" style={{ minWidth: `${5.5 + groups.reduce((a, g) => a + colW(g) + 0.25, 0)}rem` }}>
          {[
            { label: t('Shifr', 'Шифр', 'Cipher'), render: (g: number[]) => <span className={`${cell} bg-danger/15 text-danger`}>{hex(g, cipher)}</span> },
            { label: '⊕ ' + t('kalit', 'ключ', 'key'), render: (g: number[]) => <span data-k className={`${cell} bg-warning/15 text-warning`}>{key ? hex(g, ks) : '··'}</span> },
            { label: '= ' + t('natija', 'итог', 'result'), render: (g: number[]) => <span data-o className={`${cell} ${ok ? 'bg-success/15 text-success' : 'bg-surface-800 text-text-secondary'}`}>{key ? hex(g, out) : '··'}</span> },
            { label: t('Matn', 'Текст', 'Text'), render: (g: number[], i: number) => <span data-o className={`${cell} text-base font-bold ${ok ? 'text-success' : 'text-text-primary'}`}>{key ? (ok ? chars[i] : fromBytes(g.map(j => out[j]))) : '?'}</span> },
          ].map((row, r) => (
            <div key={r} className="flex items-center gap-1">
              <span className={rowLabel}>{row.label}</span>
              {groups.map((g, i) => (
                r === 0
                  ? <button key={i} type="button" onClick={() => setCol(i)} aria-label={`${t('Ustun', 'Столбец', 'Column')} ${i + 1}`} style={{ width: `${colW(g)}rem` }} className={`grid shrink-0 rounded-sm p-0.5 ${col === i ? 'ring-1 ring-cyan-400' : ''}`}>{row.render(g, i)}</button>
                  : <span key={i} style={{ width: `${colW(g)}rem` }} className={`grid shrink-0 rounded-sm p-0.5 ${col === i ? 'ring-1 ring-cyan-400' : ''}`}>{row.render(g, i)}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="num rounded-md bg-surface-800 px-3 py-2 font-mono text-xs leading-6 text-text-secondary">
          <p className="mb-1 font-sans text-text-muted">{t('Bitlarda (tanlangan ustun): bir xil bitlar → 0, har xil → 1', 'По битам (выбранный столбец): одинаковые биты → 0, разные → 1', 'By bits (selected column): same bits → 0, different bits → 1')}</p>
          <p><span className="text-danger">{bits(cipher[b0])}</span></p>
          <p><span className="text-warning">{bits(key ? ks[b0] : undefined)}</span> ⊕</p>
          <p className="border-t border-border"><span className={ok ? 'text-success' : 'text-text-primary'}>{bits(key ? out[b0] : undefined)}</span> =</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-text-primary">{t('Qaysi kalit bilan ochamiz?', 'Каким ключом открыть?', 'Which key do we open it with?')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {KEYS.map(k => (
              <button key={k} type="button" aria-pressed={key === k} onClick={() => setKey(k)}
                className={`min-h-10 rounded-md border px-3 font-mono text-sm transition-colors ${key === k ? 'border-cyan-400 bg-cyan-500/15 text-text-primary' : 'border-border-light bg-surface-800 text-text-secondary hover:text-text-primary'}`}>{k}</button>
            ))}
          </div>
        </div>
      </div>
      {key && (ok
        ? <Note tone="good">{t('Ochildi. Simmetrik shifrda bitta kalit ham qulflaydi, ham ochadi (AES ham shunday, faqat ancha murakkab). Muammo: bu kalitni avval qandaydir xavfsiz yoʻl bilan ulashish kerak. 3-bosqichga oʻting.', 'Открыто. В симметричном шифре один ключ и запирает, и отпирает (так устроен и AES, только намного сложнее). Проблема: этот ключ сначала нужно как-то безопасно передать. Переходите к шагу 3.', 'Opened. In a symmetric cipher one key both locks and unlocks (AES works this way too, only far more complex). The problem: you first have to share this key safely somehow. Go to step 3.')}</Note>
        : <Note tone="bad">{key === 'olma-78'
          ? t('Kalitda bitta belgi farq qiladi, natija esa butunlay bemaʼni. Yaxshi shifrda «deyarli toʻgʻri» kalit boʻlmaydi.', 'Ключ отличается одним символом, а результат - полная бессмыслица. У хорошего шифра не бывает «почти правильного» ключа.', 'The key differs by one character, and the result is total nonsense. A good cipher has no "almost right" key.')
          : t('Begona kalit: baytlar tasodifiy shovqinga aylandi. Kelishilgan kalitni tanlang.', 'Чужой ключ: байты превратились в случайный шум. Выберите договорной ключ.', 'Wrong key: the bytes turned into random noise. Choose the agreed key.')}</Note>)}
    </div>
  );
}

/* ── C. Public padlock, private key ──────────────────────────────────────── */

type Step = 'choose' | 'leak' | 'padlock' | 'sent' | 'open';
const AZ = 95, BK = 265, WIRE = 70;

function Padlock({ open = false, cls = 'stroke-cyan-400' }: { open?: boolean; cls?: string }) {
  return (
    <g className={`fill-none ${cls}`} strokeWidth="2.2" strokeLinecap="round">
      <path d={open ? 'M-5 -3 V-9 a5 5 0 0 1 10 0 V-7' : 'M-5 -3 V-8 a5 5 0 0 1 10 0 V-3'} />
      <rect x="-7.5" y="-3" width="15" height="11" rx="2.5" className="fill-surface-900" />
    </g>
  );
}
function KeyGlyph({ cls = 'stroke-warning' }: { cls?: string }) {
  return <g className={`fill-none ${cls}`} strokeWidth="2.2" strokeLinecap="round"><circle cx="-6" cy="0" r="4.5" /><path d="M-1.5 0 H9 M5 0 V4 M8 0 V3" /></g>;
}

function BoxStage({ t, lang, onDone }: { t: T; lang: LabLang; onDone: () => void }) {
  const [step, setStep] = useState<Step>('choose');
  const tokRef = useRef<SVGGElement>(null);
  const eveRef = useRef<SVGGElement>(null);
  const msg = lang === 'ru' ? 'В парке в 6' : lang === 'en' ? 'Park, at 6 pm' : 'Bogʻda, 6 da';
  const scrambled = toHex(streamCipher(toBytes(msg), 'pub-bekzod')).join(' ');

  useEffect(() => { if (step === 'open') onDone(); }, [step, onDone]);
  useEffect(() => {
    const from = step === 'sent' ? AZ - BK : step === 'padlock' || step === 'leak' ? BK - AZ : 0;
    if (from) play(tokRef.current, { translate: [`${from}px 0px`, '0px 0px'], duration: 1100, ease: 'inOutQuad' });
    if (step === 'open') play(tokRef.current, { scale: [0.6, 1], duration: 500, ease: 'outBack' });
    if (step !== 'choose' && step !== 'open') play(eveRef.current, { translate: ['-30px -82px', '0px 0px'], opacity: [0, 1], duration: 600, delay: 550, ease: 'outQuad' });
  }, [step]);

  const tokX = step === 'sent' || step === 'open' ? BK : AZ;
  const person = (x: number, name: string, cls: string) => (
    <g transform={`translate(${x} ${WIRE})`}>
      <circle cy="-26" r="10" className={cls} />
      <path d="M-15 4 a15 15 0 0 1 30 0 Z" transform="translate(0 -6)" className={cls} />
      <text y="22" textAnchor="middle" fontSize="12" className="fill-text-primary font-semibold">{name}</text>
    </g>
  );
  const eveSees = step === 'leak' ? t('Bekzodning YOPIQ kaliti!', 'ЗАКРЫТЫЙ ключ Бекзода!', 'Bekzod\'s PRIVATE key!')
    : step === 'padlock' ? t('Ochiq qulf (faqat qulflaydi)', 'Открытый замок (только запирает)', 'Public padlock (it only locks)')
    : step === 'sent' || step === 'open' ? scrambled : t('hozircha hech narsa', 'пока ничего', 'nothing yet');

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-text-secondary">{t('Kalitni oldindan uchrashib ulashish shart emas. Bekzodda ikki kalit bor: ochiq kalit (qulf) va yopiq kalit. Qulfni har kim olishi mumkin, u faqat qulflaydi. Ochish esa faqat yopiq kalit bilan.', 'Ключ можно не передавать заранее при встрече. У Бекзода два ключа: открытый (замок) и закрытый. Замок может взять кто угодно, он только запирает. А открыть можно только закрытым ключом.', 'You do not have to share a key in person beforehand. Bekzod has two keys: a public one (the padlock) and a private one. Anyone can take the padlock, and it only locks. Opening is possible only with the private key.')}</p>
      <svg viewBox="0 0 360 190" className="w-full rounded-md bg-surface-950" aria-hidden="true">
        <line x1="62" y1={WIRE} x2="298" y2={WIRE} className="stroke-surface-600" strokeWidth="3" strokeLinecap="round" />
        <line x1="180" y1={WIRE} x2="180" y2="138" className="stroke-danger/60" strokeWidth="1.5" strokeDasharray="4 4" />
        {person(34, t('Aziza', 'Азиза', 'Aziza'), 'fill-cyan-500/40')}
        {person(326, t('Bekzod', 'Бекзод', 'Bekzod'), 'fill-success/40')}
        <g transform="translate(180 158)">
          <ellipse rx="16" ry="9" className="fill-danger/20 stroke-danger" strokeWidth="1.5" />
          <circle r="4" className="fill-danger" />
          <text y="26" textAnchor="middle" fontSize="11" className="fill-danger font-semibold">{t('Eva tinglaydi', 'Ева подслушивает', 'Eve is listening')}</text>
          {(step === 'leak' || step === 'padlock' || step === 'sent' || step === 'open') && (
            <g ref={eveRef} transform="translate(30 -6)">{step === 'leak' ? <KeyGlyph cls="stroke-danger" /> : step === 'padlock' ? <Padlock cls="stroke-text-muted" /> : <text fontSize="11" className="fill-text-muted font-mono">x9#q…</text>}</g>
          )}
        </g>
        {/* Bekzod keeps the private key at his side, unless it was sent. */}
        {step !== 'leak' && <g transform={`translate(326 ${WIRE + 42})`}><KeyGlyph /></g>}
        {step === 'choose' && <g transform={`translate(${BK} ${WIRE - 22})`}><Padlock /></g>}
        {step !== 'choose' && (
          <g transform={`translate(${tokX} ${WIRE})`}>
            <g ref={tokRef} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
              {step === 'leak' && <KeyGlyph />}
              {step === 'padlock' && <Padlock open />}
              {(step === 'sent' || step === 'open') && (
                <g>
                  <rect x="-16" y="-13" width="32" height="24" rx="3" className={step === 'open' ? 'fill-success/25 stroke-success' : 'fill-surface-700 stroke-surface-400'} strokeWidth="1.5" />
                  {step === 'sent' ? <g transform="translate(0 -1) scale(0.8)"><Padlock /></g> : <text y="4" textAnchor="middle" fontSize="13" className="fill-success font-bold">✉</text>}
                </g>
              )}
            </g>
          </g>
        )}
        {step === 'open' && <text x={BK} y={WIRE - 24} textAnchor="middle" fontSize="12" className="fill-success font-semibold">{msg}</text>}
      </svg>
      <div className="rounded-md bg-surface-800 px-3.5 py-2.5 text-sm" aria-live="polite">
        <span className="font-semibold text-danger">{t('Eva simda koʻradi:', 'Ева видит на проводе:', 'Eve sees on the wire:')}</span>{' '}
        <span className={`break-all ${step === 'sent' || step === 'open' ? 'font-mono text-xs text-text-secondary' : step === 'leak' ? 'font-semibold text-danger' : 'text-text-secondary'}`}>{eveSees}</span>
      </div>
      {step === 'choose' && (
        <div>
          <p className="text-sm font-semibold text-text-primary">{t('Bekzod Azizaga qaysi birini yuboradi? Simdagi hamma narsani Eva ham koʻradi.', 'Что Бекзод отправит Азизе? Всё, что идёт по проводу, видит и Ева.', 'What will Bekzod send to Aziza? Eve sees everything on the wire too.')}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Button variant="secondary" onClick={() => setStep('padlock')}>{t('Ochiq kalit (qulf)', 'Открытый ключ (замок)', 'Public key (padlock)')}</Button>
            <Button variant="secondary" onClick={() => setStep('leak')}>{t('Yopiq kalit', 'Закрытый ключ', 'Private key')}</Button>
          </div>
        </div>
      )}
      {step === 'leak' && (
        <>
          <Note tone="bad">{t('Eva yopiq kalitning nusxasini oldi: endi u Bekzodga keladigan har bir xatni ochadi. Yopiq kalit hech qachon egasining qurilmasidan chiqmaydi.', 'Ева скопировала закрытый ключ: теперь она откроет любое письмо для Бекзода. Закрытый ключ никогда не покидает устройство владельца.', 'Eve copied the private key. Now she can open any letter meant for Bekzod. A private key never leaves its owner\'s device.')}</Note>
          <div><Button variant="secondary" size="sm" onClick={() => setStep('choose')}>{t('Qaytadan', 'Заново', 'Start over')}</Button></div>
        </>
      )}
      {step === 'padlock' && (
        <>
          <Note tone="info">{t('Qulf Azizada. Eva ham uni koʻrdi, lekin qulf bilan faqat qulflash mumkin, ochib boʻlmaydi.', 'Замок у Азизы. Ева тоже его видела, но замком можно только запереть, а не открыть.', 'Aziza has the padlock. Eve saw it too, but a padlock can only lock, not open.')}</Note>
          <div><Button onClick={() => setStep('sent')}>{t('Xatni qutiga solib, qulflab yuborish', 'Положить письмо в ящик, запереть и отправить', 'Put the letter in the box, lock it and send it')}</Button></div>
        </>
      )}
      {step === 'sent' && (
        <>
          <Note tone="info">{t('Quti Bekzodda. Eva simda faqat tushunarsiz baytlarni koʻrdi.', 'Ящик у Бекзода. Ева видела на проводе только непонятные байты.', 'Bekzod has the box. Eve saw only unreadable bytes on the wire.')}</Note>
          <div><Button variant="success" onClick={() => setStep('open')}>{t('Yopiq kalit bilan ochish', 'Открыть закрытым ключом', 'Open with the private key')}</Button></div>
        </>
      )}
      {step === 'open' && <Note tone="good">{t('Ochildi! Bu RSA va ECC gʻoyasi: ochiq kalit bemalol tarqatiladi, yopiq kalit egasida qoladi. Amalda (HTTPS) shu yoʻl bilan tezkor simmetrik kalit ulashiladi, keyin xatlarni AES shifrlaydi.', 'Открыто! Это идея RSA и ECC: открытый ключ раздают свободно, закрытый остаётся у владельца. На практике (HTTPS) так передают быстрый симметричный ключ, а дальше письма шифрует AES.', 'Opened! This is the idea behind RSA and ECC: the public key is handed out freely, and the private key stays with its owner. In practice (HTTPS) this is how a fast symmetric key is shared, and then AES encrypts the messages.')}</Note>}
    </div>
  );
}
