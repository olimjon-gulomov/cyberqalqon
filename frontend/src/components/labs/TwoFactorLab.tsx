'use client';
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { Detective, DeviceMobile, LockKey, ShieldCheck, ShieldSlash, SimCard, Usb, Vault } from '@phosphor-icons/react/dist/ssr';
import { stagger } from 'animejs';
import { Button } from '@/components/ui';
import { CheckIcon } from '@/components/icons';
import { loop, motionOk, play } from '@/lib/anime';
import { checkCode, codeAt, secondsLeft, STEP, windowOf, type CodeVerdict } from '@/lib/labs/twofa';
import { inputClass, Note, pick, Tasks, type LabProps } from './parts';

/** The fictional secret shared by the bank and Aziza's authenticator app. */
const SECRET = 'MYBANK-AZIZA-7Q2X';
/** Aziza's password, as it sits in a fictional breach dump. */
const LEAKED = 'Qwerty2024!';
/** Station centres along the lane, in % of its width. */
const X = { account: 12.5, code: 37.5, pass: 62.5, attacker: 87.5 };
/** Where the attacker's token comes to rest: on the vault, or just before the code shield. */
const END = { breached: { pct: X.account, px: 30 }, blocked: { pct: X.code, px: 44 } };
const RING = 2 * Math.PI * 15;
const px = (x: number) => `${x}px 0px`;

type Outcome = keyof typeof END;
type Factor = 'sms' | 'app' | 'key';

export default function TwoFactorLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [now, setNow] = useState<number | null>(null);
  const [on, setOn] = useState(false);
  const [attempt, setAttempt] = useState<{ n: number; outcome: Outcome } | null>(null);
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const [seen, setSeen] = useState<Set<Outcome>>(new Set());
  const [code, setCode] = useState('');
  const [verdict, setVerdict] = useState<CodeVerdict | null>(null);
  const [factor, setFactor] = useState<Factor | null>(null);
  const [signedOnce, setSignedOnce] = useState(false);
  const laneRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<HTMLSpanElement>(null);
  const codeRef = useRef<HTMLSpanElement>(null);
  const shieldRef = useRef<HTMLSpanElement>(null);
  const vaultRef = useRef<HTMLSpanElement>(null);
  const pulseRef = useRef<HTMLSpanElement>(null);
  const metersRef = useRef<HTMLDivElement>(null);
  const solvedRef = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const win = now === null ? null : windowOf(now);
  const shown = win === null ? null : codeAt(SECRET, win);
  const left = now === null ? STEP : secondsLeft(now);
  const signedIn = verdict === 'ok';
  const done = [seen.has('breached'), seen.has('blocked'), signedOnce, factor === 'key'];

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => { window.clearInterval(id); window.clearTimeout(timer.current); };
  }, []);
  useEffect(() => { if (win !== null) play(codeRef.current, { opacity: [0, 1], translate: ['0px -8px', '0px 0px'], duration: 380, ease: 'outExpo' }, 900); }, [win]);
  useEffect(() => loop(pulseRef.current, { scale: [1, 1.7], opacity: [0.55, 0], duration: 1500, ease: 'outQuad' }), []);
  useEffect(() => {
    if (done.every(Boolean) && !solvedRef.current) { solvedRef.current = true; onSolved(); }
  });

  // The token rides from the attacker to where it ends, stopping at each check.
  useLayoutEffect(() => {
    const lane = laneRef.current;
    if (!attempt || !lane) return;
    const w = lane.clientWidth;
    const e = END[attempt.outcome];
    const d = (pct: number) => (pct / 100) * w - ((e.pct / 100) * w + e.px);
    const legs = attempt.outcome === 'blocked'
      ? [{ to: px(d(X.pass)), duration: 600 }, { to: px(d(X.pass)), duration: 250 }, { to: px(0), duration: 450 }, { to: px(16), duration: 110 }, { to: px(0), duration: 200 }]
      : [{ to: px(d(X.pass)), duration: 600 }, { to: px(d(X.pass)), duration: 250 }, { to: px(d(X.code)), duration: 500 }, { to: px(0), duration: 500 }];
    play(tokenRef.current, { translate: [{ from: px(d(X.attacker)), ...legs[0] }, ...legs.slice(1)], ease: 'inOutQuad' }, 2600);
  }, [attempt]);
  // When it lands: the shield slams shut, or the vault shudders open.
  useLayoutEffect(() => {
    if (phase !== 'done' || !attempt) return;
    if (attempt.outcome === 'blocked') {
      play(shieldRef.current, { scale: [1.9, 1], rotate: [-20, 0], boxShadow: ['0 0 0 0px rgb(var(--success) / 0.6)', '0 0 0 20px rgb(var(--success) / 0)'], duration: 600, ease: 'outBack' }, 1200);
    } else {
      play(vaultRef.current, { translate: ['0px 0px', '-6px 0px', '6px 0px', '-4px 0px', '3px 0px', '0px 0px'], boxShadow: ['0 0 0 0px rgb(var(--danger) / 0.6)', '0 0 0 22px rgb(var(--danger) / 0)'], duration: 650 }, 1200);
    }
  }, [phase, attempt]);
  useLayoutEffect(() => {
    if (factor) play(metersRef.current?.querySelectorAll('[data-seg]'), { scaleX: [0, 1], duration: 420, delay: stagger(40), ease: 'outExpo' }, 1800);
  }, [factor]);

  function attack() {
    const outcome: Outcome = on ? 'blocked' : 'breached';
    window.clearTimeout(timer.current);
    setAttempt(a => ({ n: (a?.n ?? 0) + 1, outcome }));
    setPhase('running');
    const land = () => { setPhase('done'); setSeen(s => new Set(s).add(outcome)); };
    if (motionOk(laneRef.current)) timer.current = window.setTimeout(land, outcome === 'blocked' ? 1300 : 1850);
    else land();
  }
  function toggle() {
    window.clearTimeout(timer.current);
    setOn(!on); setAttempt(null); setPhase('idle');
    if (on) { setVerdict(null); setCode(''); }
  }
  function signIn(e: FormEvent) {
    e.preventDefault();
    const v = checkCode(SECRET, code, Date.now());
    setVerdict(v);
    if (v === 'ok') setSignedOnce(true);
    if (v === 'ok') play(vaultRef.current, { scale: [0.7, 1], ease: 'outBack', duration: 500 }, 1000);
  }

  const landed = phase === 'done' ? attempt?.outcome : undefined;
  const ringTone = left <= 5 ? 'stroke-danger' : left <= 10 ? 'stroke-warning' : 'stroke-cyan-400';
  const station = 'grid h-14 w-14 place-items-center rounded-full border-2 transition-colors duration-300';
  const vaultTone = landed === 'breached' ? 'border-danger bg-danger/20 text-danger' : signedIn ? 'border-success bg-success/20 text-success' : 'border-border-light bg-surface-800 text-text-secondary';
  const shieldTone = !on ? 'border-dashed border-surface-600 bg-surface-900 text-text-muted' : landed === 'blocked' ? 'border-success bg-success/20 text-success' : 'border-cyan-400 bg-cyan-500/15 text-cyan-300';
  const passTone = landed ? 'border-warning bg-warning/15 text-warning' : 'border-border-light bg-surface-800 text-text-secondary';

  const factors: { id: Factor; icon: typeof Usb; name: string; how: string; power: number; risk: string }[] = [
    { id: 'sms', icon: SimCard, name: t('SMS kod', 'SMS-код', 'SMS code'), how: t('Kod SMS bilan keladi', 'Код приходит по SMS', 'The code arrives by SMS'), power: 2, risk: t('SIM-kartani qayta chiqarish yoki soxta saytda kodni aytib qoʻyish mumkin.', 'SIM-карту могут перевыпустить, а код можно ввести на поддельном сайте.', 'The SIM card can be reissued, and the code can be typed into a fake site.') },
    { id: 'app', icon: DeviceMobile, name: t('Ilova kodi', 'Код из приложения', 'App code'), how: t('Kod telefonda hisoblanadi', 'Код считается на телефоне', 'The code is computed on your phone'), power: 3, risk: t('SIM-almashtirish ishlamaydi, lekin soxta saytga kodni oʻzingiz yozib bersangiz, u 30 soniya ichida ishlatiladi.', 'Подмена SIM не поможет, но код, введённый на фальшивом сайте, успеют использовать за 30 секунд.', 'A SIM swap will not help, but a code typed into a fake site can be used within 30 seconds.') },
    { id: 'key', icon: Usb, name: t('Xavfsizlik kaliti', 'Ключ безопасности', 'Security key'), how: t('USB/NFC kalitga tegasiz', 'Касаетесь USB/NFC-ключа', 'You tap a USB/NFC key'), power: 5, risk: t('Kalit sayt manzilini oʻzi tekshiradi: soxta mybank-login.example hech narsa olmaydi.', 'Ключ сам проверяет адрес сайта: фальшивый mybank-login.example ничего не получит.', 'The key checks the site address itself: the fake mybank-login.example gets nothing.') },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-5">
        <div className="mx-auto w-full max-w-[14rem] rounded-[2rem] border-4 border-surface-700 bg-surface-950 p-3 shadow-lg">
          <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-surface-700" />
          <p className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-text-muted"><ShieldCheck size={14} weight="duotone" className="text-cyan-400" /> Authenticator</p>
          <div className={`mt-2 rounded-xl p-3 transition-colors ${on ? 'bg-surface-800' : 'bg-surface-900'}`}>
            <p className="truncate text-xs text-text-muted">MyBank · aziza@mybank.example</p>
            {on ? (
              <div className="mt-2 flex items-center justify-between gap-2">
                <span ref={codeRef} className="num font-mono text-2xl font-bold tracking-wider text-cyan-300" aria-label={t('Joriy kod', 'Текущий код', 'Current code')}>
                  {shown ? `${shown.slice(0, 3)} ${shown.slice(3)}` : '••• •••'}
                </span>
                <span className="relative grid h-10 w-10 shrink-0 place-items-center">
                  <svg aria-hidden="true" viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
                    <circle cx="18" cy="18" r="15" fill="none" strokeWidth="3" stroke="rgb(var(--surface-700))" />
                    <circle cx="18" cy="18" r="15" fill="none" strokeWidth="3" strokeLinecap="round" className={`${ringTone} transition-[stroke-dashoffset] duration-300 ease-linear`} strokeDasharray={RING} strokeDashoffset={RING * (1 - left / STEP)} />
                  </svg>
                  <span className="num text-xs font-semibold text-text-secondary" aria-label={t(`${left} soniya qoldi`, `осталось ${left} с`, `${left} s left`)}>{left}</span>
                </span>
              </div>
            ) : <p className="mt-2 text-sm text-text-secondary">{t('2FA oʻchiq: ilovada kod yoʻq.', '2FA выключена: в приложении нет кода.', '2FA is off: the app shows no code.')}</p>}
          </div>
          <p className="mt-3 px-1 text-xs leading-relaxed text-text-muted">{t('Kod maxfiy kalit va soatdan hisoblanadi. U faqat shu telefonda bor.', 'Код вычисляется из секретного ключа и часов. Он есть только на этом телефоне.', 'The code is computed from a secret key and the clock. It exists only on this phone.')}</p>
        </div>
        <Tasks label={t('Topshiriqlar', 'Задания', 'Tasks')} items={[
          { done: done[0], text: t('2FA oʻchiq holda hujumni koʻring', 'Посмотрите атаку без 2FA', 'Watch the attack without 2FA') },
          { done: done[1], text: t('2FA ni yoqing: hujumchi qayerda toʻxtaydi?', 'Включите 2FA: где остановится атакующий?', 'Turn on 2FA: where does the attacker stop?') },
          { done: done[2], text: t('Telefondagi joriy kod bilan oʻzingiz kiring', 'Войдите сами с текущим кодом с телефона', 'Sign in yourself with the current code from the phone') },
          { done: done[3], text: t('Fishingga chidamli usulni toping', 'Найдите способ, устойчивый к фишингу', 'Find the method that resists phishing') },
        ]} />
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" role="switch" aria-checked={on} onClick={toggle} className="flex h-11 items-center gap-3 rounded-md bg-surface-800 px-3 text-sm font-semibold text-text-primary hover:bg-surface-700">
            <span aria-hidden="true" className={`relative h-6 w-11 rounded-full transition-colors ${on ? 'bg-success' : 'bg-surface-600'}`}>
              <span className={`absolute top-1 h-4 w-4 rounded-full bg-onaccent shadow transition-[left] duration-200 ${on ? 'left-6' : 'left-1'}`} />
            </span>
            {t('Ikki bosqichli himoya (2FA)', 'Двухфакторная защита (2FA)', 'Two-factor protection (2FA)')}
          </button>
          <Button variant="danger" onClick={attack} disabled={phase === 'running'}><Detective size={18} weight="duotone" /> {t('Hujumni koʻrish', 'Запустить атаку', 'Run the attack')}</Button>
        </div>

        <div ref={laneRef} className="relative h-40 overflow-hidden rounded-lg bg-surface-950">
          <div aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-[42px] h-1 rounded-full bg-surface-700" />
          <div className="absolute inset-x-0 top-3.5 grid grid-cols-4">
            {[
              { ref: vaultRef, tone: vaultTone, icon: <Vault size={26} weight="duotone" />, name: t('Hisob', 'Аккаунт', 'Account'), state: landed === 'breached' ? t('Buzildi!', 'Взломан!', 'Breached!') : signedIn ? t('Aziza kirdi', 'Вошла Азиза', 'Aziza signed in') : t('Pul va xatlar', 'Деньги и письма', 'Money and mail') },
              { ref: shieldRef, tone: shieldTone, icon: on ? <ShieldCheck size={26} weight="duotone" /> : <ShieldSlash size={26} weight="duotone" />, name: t('Kod', 'Код', 'Code'), state: !on ? t('Oʻchiq', 'Выключен', 'Off') : landed === 'blocked' ? t('Toʻxtatdi', 'Остановил', 'Stopped it') : t('Kutyapti', 'Ждёт код', 'Waits for code') },
              { ref: null, tone: passTone, icon: <LockKey size={26} weight="duotone" />, name: t('Parol', 'Пароль', 'Password'), state: landed ? t('Mos keldi', 'Подошёл', 'Matched') : t('Tekshiradi', 'Проверяет', 'Checks') },
              { ref: null, tone: 'border-danger/60 bg-danger/10 text-danger', icon: <Detective size={26} weight="duotone" />, name: t('Hujumchi', 'Атакующий', 'Attacker'), state: '203.0.113.45' },
            ].map((s, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <span className="relative">
                  {i === 3 && <span ref={pulseRef} aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-danger opacity-0" />}
                  <span ref={s.ref} className={`${station} ${s.tone}`}>{s.icon}</span>
                </span>
                <span className="mt-2 text-xs font-semibold text-text-primary">{s.name}</span>
                <span className={`num text-xs ${i === 0 && landed === 'breached' ? 'font-bold text-danger' : 'text-text-muted'}`}>{s.state}</span>
              </div>
            ))}
          </div>
          {attempt && (
            <span key={attempt.n} aria-hidden="true" className="absolute top-[44px] -translate-x-1/2 -translate-y-1/2" style={{ left: `calc(${END[attempt.outcome].pct}% + ${END[attempt.outcome].px}px)` }}>
              <span ref={tokenRef} className="block h-5 w-5 rounded-full border-2 border-onaccent bg-danger shadow-[0_0_14px_rgb(var(--danger)/0.7)]" />
            </span>
          )}
        </div>
        <p className="rounded-md bg-surface-800 px-3 py-2 font-mono text-xs text-text-secondary [overflow-wrap:anywhere]">
          <span className="text-danger">shop.example leak:</span> aziza@mybank.example : {LEAKED}
        </p>

        <div aria-live="polite">
          {phase === 'running' && <Note tone="info">{t('Hujumchi sizib chiqqan parol bilan kirmoqda…', 'Атакующий входит с утёкшим паролем…', 'The attacker is signing in with the leaked password…')}</Note>}
          {landed === 'breached' && <Note tone="bad"><strong>{t('Hisob buzildi.', 'Аккаунт взломан.', 'The account is breached.')}</strong> {t('Parol toʻgʻri, boshqa hech narsa soʻralmadi. Bitta parol bir necha saytda boʻlsa, bitta sizish hammasini ochadi.', 'Пароль верный, больше ничего не спросили. Если один пароль стоит на нескольких сайтах, одна утечка открывает их все.', 'The password was right, and nothing else was asked. If one password is used on several sites, one leak opens them all.')}</Note>}
          {landed === 'blocked' && <Note tone="good"><strong>{t('Hujumchi toʻxtadi.', 'Атакующий остановлен.', 'The attacker is stopped.')}</strong> {t('Parol mos keldi, lekin kod faqat Azizaning telefonida va 30 soniyada eskiradi. Parolni baribir almashtiring: u endi sir emas.', 'Пароль подошёл, но код есть только на телефоне Азизы и стареет за 30 секунд. Пароль всё равно смените: он больше не секрет.', 'The password matched, but the code exists only on Aziza\'s phone and expires in 30 seconds. Change the password anyway: it is no longer a secret.')}</Note>}
        </div>

        <form onSubmit={signIn} className={`rounded-lg border border-border p-4 transition-opacity ${on ? '' : 'opacity-60'}`}>
          <p className="text-sm font-semibold text-text-primary">{t('Endi siz — Aziza. Telefondagi kod bilan kiring', 'Теперь вы — Азиза. Войдите с кодом с телефона', 'Now you are Aziza. Sign in with the code from the phone')}</p>
          <p className="mt-1 text-sm text-text-muted">{on ? t('Sinab koʻring: kodni yozib, u yangilanguncha kuting.', 'Попробуйте: впишите код и дождитесь, пока он сменится.', 'Try it: type the code and wait until it changes.') : t('Avval 2FA ni yoqing.', 'Сначала включите 2FA.', 'Turn on 2FA first.')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input value="••••••••••" readOnly aria-label={t('Parol', 'Пароль', 'Password')} className={`${inputClass} max-w-[8rem] flex-none`} />
            <input value={code} onChange={e => { setCode(e.target.value.replace(/[^\d ]/g, '').slice(0, 7)); setVerdict(null); }} disabled={!on || signedIn} inputMode="numeric" autoComplete="one-time-code" placeholder="000 000" aria-label={t('6 xonali kod', 'Код из 6 цифр', '6-digit code')} className={`${inputClass} num max-w-[8rem] flex-none tracking-widest`} />
            <Button type="submit" disabled={!on || signedIn}>{signedIn ? <><CheckIcon size={16} /> {t('Kirdingiz', 'Вы вошли', 'Signed in')}</> : t('Kirish', 'Войти', 'Sign in')}</Button>
          </div>
          {verdict && <div className="mt-3">
            {verdict === 'ok' && <Note tone="good">{t('Kirdingiz. Parol — siz biladigan narsa, kod — qoʻlingizdagi telefon. Hujumchida faqat bittasi bor.', 'Вы вошли. Пароль — то, что вы знаете, код — телефон у вас в руке. У атакующего есть только первое.', 'You are in. The password is something you know, and the code comes from the phone in your hand. The attacker has only the first one.')}</Note>}
            {verdict === 'expired' && <Note tone="bad">{t('Bu kod eskirgan. Har 30 soniyada yangisi chiqadi, eskisi ishlamay qoladi: shuning uchun oʻgʻirlangan kod ham tez yaroqsiz boʻladi. Yangi kodni kiriting.', 'Этот код устарел. Каждые 30 секунд появляется новый, а старый перестаёт работать: поэтому и украденный код быстро бесполезен. Введите новый.', 'This code has expired. A new one appears every 30 seconds and the old one stops working, so a stolen code quickly becomes useless. Enter the new one.')}</Note>}
            {verdict === 'wrong' && <Note tone="bad">{t('Kod mos kelmadi. Uni telefondagi ilovadan oling: u kalit va vaqtdan hisoblanadi, taxmin qilib boʻlmaydi.', 'Код не подошёл. Возьмите его из приложения на телефоне: он вычисляется из ключа и времени, угадать его нельзя.', 'The code did not match. Take it from the app on the phone: it is computed from the key and the time, and it cannot be guessed.')}</Note>}
            {verdict === 'format' && <Note tone="info">{t('Kod 6 ta raqamdan iborat.', 'Код состоит из 6 цифр.', 'The code has 6 digits.')}</Note>}
          </div>}
        </form>
      </div>

      <div className="lg:col-span-2">
        <p className="text-sm font-semibold text-text-primary">{t('Soxta mybank-login.example sayti parol va kodni soʻradi. Qaysi ikkinchi bosqich baribir himoya qiladi?', 'Поддельный сайт mybank-login.example просит пароль и код. Какой второй фактор всё равно защитит?', 'The fake site mybank-login.example asks for your password and code. Which second factor still protects you?')}</p>
        <div ref={metersRef} className="mt-3 grid gap-3 sm:grid-cols-3">
          {factors.map(f => {
            const picked = factor === f.id;
            const Icon = f.icon;
            return (
              <button key={f.id} type="button" onClick={() => setFactor(f.id)} disabled={factor === 'key'} aria-pressed={picked} className={`flex flex-col gap-2 rounded-lg border-2 p-4 text-left transition-colors ${picked ? (f.id === 'key' ? 'border-success bg-success/10' : 'border-danger bg-danger/10') : 'border-border bg-surface-800 hover:border-cyan-500/50'}`}>
                <span className="flex items-center gap-2 font-semibold text-text-primary"><Icon size={22} weight="duotone" className="text-cyan-300" /> {f.name}</span>
                <span className="text-sm text-text-muted">{f.how}</span>
                {factor && <>
                  <span aria-label={t(`Kuch: ${f.power}/5`, `Надёжность: ${f.power} из 5`, `Strength: ${f.power} of 5`)} className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(k => <span key={k} data-seg className={`h-2 flex-1 origin-left rounded-full ${k <= f.power ? (f.power >= 5 ? 'bg-success' : f.power >= 3 ? 'bg-warning' : 'bg-danger') : 'bg-surface-600'}`} />)}
                  </span>
                  <span className="text-sm leading-relaxed text-text-secondary">{f.risk}</span>
                </>}
              </button>
            );
          })}
        </div>
        {factor && <div className="mt-3">
          {factor === 'key'
            ? <Note tone="good">{t('Toʻgʻri. Kalit kodni koʻrsatmaydi, u sayt bilan oʻzi gaplashadi va domenni tekshiradi. Shuning uchun uni fishing bilan aldab boʻlmaydi.', 'Верно. Ключ не показывает код: он сам говорит с сайтом и проверяет домен. Поэтому его нельзя выманить фишингом.', 'Correct. The key does not show a code: it talks to the site itself and checks the domain. That is why phishing cannot trick it.')}</Note>
            : <Note tone="bad">{t('Bu ham yaxshi, lekin kodni soxta saytga oʻzingiz yozib bersangiz, hujumchi uni darhol ishlatadi. Kodsiz usulni tanlang.', 'Это тоже неплохо, но код, который вы сами введёте на фальшивом сайте, атакующий сразу использует. Выберите способ без кода.', 'This is good too, but a code you type into a fake site is used by the attacker at once. Choose the method without a code.')}</Note>}
        </div>}
      </div>
    </div>
  );
}
