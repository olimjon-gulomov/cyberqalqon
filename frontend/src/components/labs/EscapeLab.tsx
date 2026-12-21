'use client';
import { useEffect, useRef, useState } from 'react';
import { Lightbulb, Timer, DoorOpen } from '@phosphor-icons/react/dist/ssr';
import { utils } from 'animejs';
import { loop, play } from '@/lib/anime';
import { caesar, DOOR_CODE, failuresByIp, ipOf, isAttacker, isRealBank, LOG, NOTE_CIPHER, splitUrl, URLS, USB_ACTIONS, safeUsb, type UsbAction } from '@/lib/labs/escape';
import { Button } from '@/components/ui';
import { CheckIcon, CloseIcon } from '@/components/icons';
import { inputClass, Note, pick, Tasks, type LabProps } from './parts';

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const shake = (el: Element | null) => play(el, { translate: ['0px 0px', '-9px 0px', '8px 0px', '-5px 0px', '2px 0px', '0px 0px'], duration: 440, ease: 'outSine' }, 1200);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** One door of the corridor: locked, in focus, or swung open with light behind it. */
function Door({ i, state }: { i: number; state: 'open' | 'current' | 'locked' }) {
  const open = state === 'open';
  return (
    <div className={`flex flex-col items-center transition-opacity duration-500 ${state === 'locked' ? 'opacity-40' : ''}`}>
      <div className={`relative aspect-[3/5] w-full max-w-24 rounded-t-md border-4 border-b-0 border-surface-600 bg-surface-950 [perspective:520px] ${state === 'current' ? 'shadow-[0_0_0_3px_rgb(var(--cyan-400)/0.45)]' : ''}`}>
        <div className={`absolute inset-0 bg-gradient-to-b from-cyan-300/80 via-cyan-400/40 to-warning/30 transition-opacity duration-700 motion-reduce:transition-none ${open ? 'opacity-100' : 'opacity-0'}`} />
        <div className="absolute inset-0 origin-left transition-transform duration-[900ms] ease-out motion-reduce:transition-none [transform-style:preserve-3d]" style={{ transform: open ? 'rotateY(-74deg)' : 'none' }}>
          <div className="absolute inset-0 flex flex-col gap-1.5 bg-surface-700 p-1.5">
            <span className="flex-1 rounded-xs border border-surface-500/60" />
            <span className="flex-[1.4] rounded-xs border border-surface-500/60" />
          </div>
          <span className="absolute right-1.5 top-1/2 h-1.5 w-1.5 rounded-full bg-surface-400" />
          <span data-lock={i} className="absolute right-1 top-[34%] block">
            <svg viewBox="0 0 16 20" className="h-5 w-4">
              <path d="M4 9V6a4 4 0 0 1 8 0v3" fill="none" strokeWidth="2" className={`transition-transform duration-500 ${open ? 'stroke-success' : 'stroke-surface-300'}`} style={{ transform: open ? 'translateY(-4px)' : 'none' }} />
              <rect x="2" y="9" width="12" height="10" rx="2" className={open ? 'fill-success' : state === 'current' ? 'fill-warning' : 'fill-surface-500'} />
            </svg>
          </span>
          {state === 'current' && <span data-led className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-danger" />}
        </div>
      </div>
      <div className={`h-2 w-[110%] rounded-[50%] bg-cyan-300/40 blur-[3px] transition-opacity duration-700 ${open ? 'opacity-100' : 'opacity-0'}`} />
      <span className="num mt-1 text-xs font-semibold text-text-muted">{i + 1}</span>
    </div>
  );
}

export default function EscapeLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [opened, setOpened] = useState(0);
  const [at, setAt] = useState(0);
  const [hints, setHints] = useState<Set<number>>(new Set());
  const [secs, setSecs] = useState(0);
  const [shift, setShift] = useState(0);
  const [code, setCode] = useState('');
  const [codeBad, setCodeBad] = useState(false);
  const [badUrls, setBadUrls] = useState<Set<number>>(new Set());
  const [ip, setIp] = useState<string | null>(null);
  const [ipText, setIpText] = useState('');
  const [ipBad, setIpBad] = useState(false);
  const [usb, setUsb] = useState<UsbAction | null>(null);
  const corridor = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const shaky = useRef<HTMLDivElement>(null);
  const burst = useRef<HTMLDivElement>(null);
  const told = useRef(false);
  const solvedHere = at < opened;

  useEffect(() => {
    if (opened >= 4) return;
    const id = window.setInterval(() => setSecs(s => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [opened]);
  useEffect(() => {
    if (opened === 4 && !told.current) { told.current = true; onSolved(); }
  }, [opened, onSolved]);
  useEffect(() => {
    if (opened > 0) play(corridor.current?.querySelector(`[data-lock="${opened - 1}"]`), { scale: [1.6, 1], rotate: [-20, 0], duration: 700, ease: 'outBack' });
  }, [opened]);
  useEffect(() => loop(corridor.current?.querySelector('[data-led]'), { opacity: [1, 0.2], duration: 700, alternate: true, ease: 'inOutSine' }), [at, opened]);
  useEffect(() => {
    play(card.current, { opacity: [0, 1], translate: ['32px 0px', '0px 0px'], duration: 480, ease: 'outExpo' });
    if (at === 4) {
      play(burst.current?.querySelectorAll('[data-shard]'), {
        x: () => utils.random(-130, 130), y: () => utils.random(-90, 60),
        opacity: [1, 0], scale: [1.2, 0.3], duration: 1100, ease: 'outExpo',
      }, 1600);
    }
  }, [at]);
  useEffect(() => {
    if (at === 2 && solvedHere) play(card.current?.querySelectorAll('[data-bar]'), { scaleX: [0, 1], duration: 700, ease: 'outExpo' });
    if (at !== 3 || solvedHere) return;
    return loop(card.current?.querySelectorAll('[data-glow]'), { opacity: [0.25, 0.9], duration: 900, alternate: true, ease: 'inOutSine' });
  }, [at, solvedHere]);

  const unlock = () => setOpened(o => Math.max(o, at + 1));
  const press = (k: string) => {
    if (solvedHere) return;
    setCodeBad(false);
    if (k === 'C') return setCode('');
    if (k === 'OK') {
      if (code === DOOR_CODE) return unlock();
      setCodeBad(true); setCode(''); shake(shaky.current); return;
    }
    if (code.length < 4) setCode(code + k);
  };
  const checkIp = () => {
    if (isAttacker(ipText)) { setIpBad(false); unlock(); } else { setIpBad(true); shake(shaky.current); }
  };

  const titles = [
    t('Monitordagi stiker', 'Стикер на мониторе', 'Sticker on the monitor'),
    t('Qaysi havola haqiqiy?', 'Какая ссылка настоящая?', 'Which link is real?'),
    t('Jurnaldagi hujumchi', 'Атакующий в журнале', 'Attacker in the log'),
    t('Avtoturargohdagi fleshka', 'Флешка на парковке', 'USB stick in the car park'),
  ];
  const hintText = [
    t('Bu Sezar shifri: har bir harf alifboda bir necha qadam surilgan. Siljishni oʻzgartirib, maʼnoli soʻzlar chiqquncha aylantiring.', 'Это шифр Цезаря: каждая буква сдвинута по алфавиту на несколько шагов. Меняйте сдвиг, пока не появятся осмысленные слова.', 'This is a Caesar cipher: every letter is shifted along the alphabet by a few steps. Change the shift until real words appear.'),
    t('Domenni oʻngdan oʻqing: oxirgi ikki qism (nom.example) egasini bildiradi. Oldidagi hamma narsani istalgan kishi yozishi mumkin.', 'Читайте домен справа: владельца определяют две последние части (имя.example). Всё, что слева, может написать кто угодно.', 'Read the domain from the right: the last two parts (name.example) show the owner. Anyone can write what comes before them.'),
    t('IP manzil ustiga bosing: uning hamma qatorlari yonadi. Bitta manzil qisqa vaqtda koʻp marta xato qilgan.', 'Нажмите на IP: подсветятся все его строки. Один адрес ошибся много раз за короткое время.', 'Click an IP: all its lines light up. One address failed many times in a short time.'),
    t('Yorliq «Maosh 2026» ataylab qiziqtirish uchun yozilgan. Notanish qurilmani hech qayerga ulamaslik kerak.', 'Надпись «Зарплаты 2026» сделана, чтобы разжечь любопытство. Незнакомое устройство нельзя подключать никуда.', 'The label "Salaries 2026" is there to spark curiosity. Never plug an unknown device into anything.'),
  ];
  const urlWhy = [
    t('Egasi secure-login.example: «mybank.example.» bu yerda shunchaki qism nomi, uni har kim yozib qoʻyadi.', 'Владелец - secure-login.example: «mybank.example.» здесь просто поддомен, его может вписать кто угодно.', 'The owner is secure-login.example: "mybank.example." is just a subdomain here, and anyone can write it.'),
    t('rnybank: «m» oʻrniga «r» va «n». Kichik shriftda deyarli farq qilmaydi.', 'rnybank: вместо «m» стоят «r» и «n». Мелким шрифтом почти не отличить.', 'rnybank: "r" and "n" stand in place of "m". In small print it is almost impossible to tell apart.'),
    t('Toʻgʻri: oxiri mybank.example, «login.» esa bankning oʻz qism domeni.', 'Верно: в конце mybank.example, а «login.» - собственный поддомен банка.', 'Correct: it ends in mybank.example, and "login." is the bank\'s own subdomain.'),
    t('my-bank.example butunlay boshqa domen: bitta defis boshqa egani anglatadi.', 'my-bank.example - совсем другой домен: один дефис означает другого владельца.', 'my-bank.example is a completely different domain: one hyphen means a different owner.'),
  ];
  const usbText: Record<UsbAction, [string, string, boolean]> = {
    'work-pc': [t('Ish kompyuteriga ulab, egasini topaman', 'Вставлю в рабочий компьютер и найду владельца', 'I will plug it into my work computer and find the owner'), t('Aynan shu tuzoq. Fleshka oʻzini klaviatura qilib koʻrsatib, bir soniyada buyruq yozishi mumkin: endi butun ish tarmogʻi xavf ostida.', 'Именно на это и рассчитана ловушка. Флешка может притвориться клавиатурой и за секунду набрать команды: под угрозой вся рабочая сеть.', 'This is exactly what the trap is built for. The stick can pretend to be a keyboard and type commands in a second: the whole work network is at risk.'), false],
    'home-pc': [t('Uyda ulayman, ish kompyuteri xavfsiz qoladi', 'Вставлю дома, рабочий компьютер не пострадает', 'I will plug it in at home, so my work computer stays safe'), t('Uy kompyuterida ham parollar, bank va ish pochtasi bor. Zararli dastur u yerdan ham ishga yetib keladi.', 'На домашнем компьютере тоже пароли, банк и рабочая почта. Вредонос доберётся до работы и оттуда.', 'Your home computer has passwords, banking and work email too. The malware can reach your work from there.'), false],
    'it-desk': [t('Ulamay, IT-xavfsizlik boʻlimiga topshiraman', 'Не подключаю, отдаю в отдел ИБ', 'I do not plug it in and hand it to the IT security team'), t('Toʻgʻri. IT uni ajratilgan muhitda tekshiradi va hodisani qayd etadi: fleshka ataylab tashlangan boʻlishi mumkin, demak boshqalar ham topgan.', 'Верно. ИБ проверит её в изолированной среде и зарегистрирует инцидент: флешку могли подбросить нарочно, значит, другие тоже могли найти такие.', 'Correct. IT security will check it in an isolated environment and log the incident: the stick may have been dropped on purpose, so others may have found similar ones.'), true],
    'old-laptop': [t('Internetsiz eski noutbukda ochaman', 'Открою на старом ноутбуке без интернета', 'I will open it on an old laptop with no internet'), t('Yaxshiroq, lekin baribir xavf: qurilma noutbukning oʻzini buzishi mumkin, hujumni esa hech kim qayd etmaydi. Qarorni IT chiqarsin.', 'Лучше, но всё равно риск: устройство может повредить сам ноутбук, а об атаке никто не узнает. Пусть решает ИБ.', 'Better, but still risky: the device can damage the laptop itself, and nobody will learn about the attack. Let IT security decide.'), false],
  };
  const solvedWhy = [
    t('Eshik ochildi. Sezar shifri hech narsani himoya qilmaydi: 25 ta variantni bir daqiqada sinab chiqish mumkin. Asl xato esa parolni monitorga yopishtirish.', 'Дверь открыта. Шифр Цезаря ничего не защищает: 25 вариантов перебираются за минуту. А настоящая ошибка - клеить пароль на монитор.', 'The door is open. A Caesar cipher protects nothing: 25 options can be tried in a minute. The real mistake is sticking a password on the monitor.'),
    urlWhy[2],
    t('203.0.113.77 ikki daqiqada 6 marta, turli loginlar bilan urindi: bu parol tanlash (brute force). Bunday manzil avtomatik bloklanadi.', '203.0.113.77 за две минуты 6 раз пробовал разные логины: это подбор пароля (brute force). Такой адрес блокируют автоматически.', 'In two minutes 203.0.113.77 tried different logins 6 times: this is password guessing (brute force). Such an address is blocked automatically.'),
    usbText['it-desk'][1],
  ];

  const stage = () => {
    if (at === 0) return (
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <div className="rounded-md border-[6px] border-surface-700 bg-surface-950 p-3">
            <p className="font-mono text-xs text-text-muted">login: admin<br />password: ____</p>
            <p className="ml-auto mt-2 w-fit max-w-full -rotate-2 rounded-xs bg-warning/25 px-3 py-2.5 font-mono text-sm font-semibold text-text-primary shadow-md">{NOTE_CIPHER}</p>
          </div>
          <div className="mt-3 rounded-md bg-surface-800 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm text-text-secondary">{t('Siljish', 'Сдвиг', 'Shift')}: <span className="num font-bold text-text-primary">{shift}</span></span>
              <span className="flex gap-1.5">
                {[-1, 1].map(d => <button key={d} type="button" onClick={() => setShift((shift + d + 26) % 26)} aria-label={d < 0 ? t('Siljishni kamaytirish', 'Уменьшить сдвиг', 'Decrease shift') : t('Siljishni oshirish', 'Увеличить сдвиг', 'Increase shift')} className="grid h-10 w-10 place-items-center rounded-sm bg-surface-700 font-mono text-lg font-bold text-text-primary hover:bg-surface-600">{d < 0 ? '−' : '+'}</button>)}
              </span>
            </div>
            <div aria-hidden="true" className="mt-2 grid grid-cols-[repeat(26,minmax(0,1fr))] text-center font-mono text-[9px] leading-4 sm:text-[11px]">
              {ABC.map(c => <span key={c} className="text-text-muted">{c}</span>)}
              {ABC.map(c => <span key={c + 'p'} className="font-bold text-cyan-300">{caesar(c, -shift)}</span>)}
            </div>
            <p className={`mt-2 rounded-xs px-2 py-1.5 font-mono text-sm transition-colors ${shift === 3 ? 'bg-success/15 text-text-primary' : 'text-text-secondary'}`} aria-live="polite">{caesar(NOTE_CIPHER, -shift)}</p>
          </div>
        </div>
        <div ref={shaky} className="mx-auto w-48 rounded-lg border border-border-light bg-surface-800 p-3">
          <div className={`num mb-3 flex h-11 items-center justify-center gap-2 rounded-sm bg-surface-950 font-mono text-xl tracking-widest ${codeBad ? 'text-danger' : 'text-cyan-300'}`} aria-label={t('Kiritilgan kod', 'Введённый код', 'Entered code')}>
            {solvedHere ? DOOR_CODE : [0, 1, 2, 3].map(k => <span key={k}>{code[k] ?? '·'}</span>)}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map(k => (
              <button key={k} type="button" disabled={solvedHere} onClick={() => press(k)} className={`h-11 rounded-sm font-mono text-base font-bold transition-colors disabled:opacity-50 ${k === 'OK' ? 'bg-cyan-400 text-text-inverse hover:bg-cyan-300' : 'bg-surface-700 text-text-primary hover:bg-surface-600'}`}>{k}</button>
            ))}
          </div>
        </div>
        {codeBad && <div className="sm:col-span-2"><Note tone="bad">{t('Kod notoʻgʻri. Siljishni aylantiring: soʻzlar maʼnoli boʻlganda raqamlarni oʻqing.', 'Код неверный. Крутите сдвиг: когда слова станут осмысленными, прочитайте цифры.', 'Wrong code. Turn the shift: when the words make sense, read the digits.')}</Note></div>}
      </div>
    );
    if (at === 1) return (
      <div ref={shaky} className="flex flex-col gap-2.5">
        <p className="text-sm text-text-secondary">{t('Bankingiz: ', 'Ваш банк: ', 'Your bank: ')}<code className="font-mono text-text-primary">mybank.example</code>. {t('Qaysi havola haqiqiy kirish sahifasini ochadi?', 'Какая ссылка откроет настоящую страницу входа?', 'Which link opens the real sign-in page?')}</p>
        {URLS.map((u, k) => {
          const s = splitUrl(u);
          const real = isRealBank(u);
          const show = solvedHere || badUrls.has(k);
          return (
            <div key={u}>
              <button type="button" disabled={solvedHere || badUrls.has(k)} onClick={() => { if (real) unlock(); else { setBadUrls(new Set(badUrls).add(k)); shake(shaky.current); } }} className={`flex w-full items-center gap-2 rounded-md border bg-surface-950 px-3 py-2.5 text-left transition-colors ${show ? (real ? 'border-success' : 'border-danger/60') : 'border-border-light hover:border-cyan-400'}`}>
                <span aria-hidden="true" className="flex shrink-0 gap-1">{[0, 1, 2].map(d => <span key={d} className="h-2 w-2 rounded-full bg-surface-600" />)}</span>
                <span className="min-w-0 flex-1 font-mono text-xs [overflow-wrap:anywhere] sm:text-sm">
                  <span className="text-text-muted">{s.scheme}</span>
                  <span className={show ? 'text-text-muted' : 'text-text-primary'}>{s.sub}</span>
                  <span className={show ? `rounded-xs px-0.5 font-bold text-text-primary ${real ? 'bg-success/25' : 'bg-danger/25'}` : 'text-text-primary'}>{s.domain}</span>
                  <span className="text-text-muted">{s.path}</span>
                </span>
                {show && (real ? <CheckIcon size={16} className="shrink-0 text-success" /> : <CloseIcon size={16} className="shrink-0 text-danger" />)}
              </button>
              {show && !real && <p className="rise-in mt-1 text-sm text-danger">{urlWhy[k]}</p>}
            </div>
          );
        })}
      </div>
    );
    if (at === 2) {
      const counts = failuresByIp(LOG);
      return (
        <div className="flex flex-col gap-3">
          <div className="overflow-x-auto rounded-md bg-surface-950 p-3 font-mono text-xs leading-6 sm:text-sm">
            {LOG.map((l, k) => {
              const a = ipOf(l);
              return (
                <p key={k} className={`whitespace-nowrap rounded-xs px-1.5 transition-colors ${ip === a ? 'bg-cyan-400/15' : ''}`}>
                  <span className="text-text-muted">{l.slice(0, 9)}</span>
                  <span className={l.includes('Failed') ? 'text-danger' : 'text-success'}>{l.slice(9, l.lastIndexOf(' from'))}</span>
                  <span className="text-text-muted"> from </span>
                  <button type="button" onClick={() => setIp(ip === a ? null : a)} aria-pressed={ip === a} className="rounded-xs px-0.5 text-text-primary underline decoration-dotted underline-offset-4 hover:bg-surface-700">{a}</button>
                </p>
              );
            })}
          </div>
          {ip && <p className="rise-in text-sm text-text-secondary" aria-live="polite"><code className="font-mono text-text-primary">{ip}</code>: <span className="num font-semibold text-danger">{counts.find(c => c[0] === ip)?.[1] ?? 0}</span> {t('ta muvaffaqiyatsiz urinish', 'неудачных попыток', 'failed attempts')}</p>}
          {solvedHere ? (
            <div className="flex flex-col gap-1.5" aria-hidden="true">
              {counts.map(([a, n]) => (
                <div key={a} className="flex items-center gap-2 font-mono text-xs">
                  <span className="w-28 shrink-0 text-text-muted">{a}</span>
                  <span data-bar className={`h-3 origin-left rounded-xs ${n > 2 ? 'bg-danger' : 'bg-surface-500'}`} style={{ width: `${n * 12}%` }} />
                  <span className="num text-text-secondary">{n}</span>
                </div>
              ))}
            </div>
          ) : (
            <div ref={shaky} className="flex gap-2">
              <input value={ipText} onChange={e => { setIpText(e.target.value); setIpBad(false); }} onKeyDown={e => e.key === 'Enter' && checkIp()} placeholder="0.0.0.0" aria-label={t('Hujumchining IP manzili', 'IP-адрес атакующего', 'Attacker\'s IP address')} className={inputClass} />
              <Button onClick={checkIp}>{t('Tekshirish', 'Проверить', 'Check')}</Button>
            </div>
          )}
          {ipBad && <Note tone="bad">{t('Bu manzil emas. Kim eng koʻp va ketma-ket xato qilganini qidiring: bitta xato oddiy adashish boʻlishi mumkin.', 'Не тот адрес. Ищите того, кто ошибался чаще всех и подряд: одна ошибка - это может быть просто опечатка.', 'Not that address. Look for the one that failed most often and in a row: a single failure can just be a typo.')}</Note>}
        </div>
      );
    }
    return (
      <div className="grid gap-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
        <svg viewBox="0 0 240 150" className="w-full rounded-md bg-surface-950" aria-hidden="true">
          {[30, 90, 150, 210].map(x => <rect key={x} x={x} y="18" width="3" height="52" className="fill-surface-600" />)}
          <rect x="44" y="26" width="36" height="40" rx="7" className="fill-surface-700" />
          <rect x="49" y="32" width="26" height="10" rx="3" className="fill-surface-600" />
          <rect x="164" y="26" width="36" height="40" rx="7" className="fill-surface-700" />
          <rect x="169" y="32" width="26" height="10" rx="3" className="fill-surface-600" />
          <circle data-glow cx="120" cy="112" r="20" className="fill-warning/30" />
          <g transform="rotate(-18 120 112)">
            <rect x="104" y="106" width="26" height="12" rx="2" className="fill-surface-300" />
            <rect x="130" y="108" width="8" height="8" className="fill-surface-500" />
          </g>
          <text x="120" y="142" textAnchor="middle" className="fill-warning font-mono text-[10px] font-bold">{t('MAOSH 2026', 'ЗАРПЛАТЫ 2026', 'SALARIES 2026')}</text>
        </svg>
        <div ref={shaky} className="flex flex-col gap-2">
          <p className="text-sm text-text-secondary">{t('Ertalab ofis avtoturargohida fleshka topdingiz. Yorligʻida «Maosh 2026». Nima qilasiz?', 'Утром на парковке у офиса вы нашли флешку с надписью «Зарплаты 2026». Что сделаете?', 'In the morning, in the office car park, you find a USB stick labelled "Salaries 2026". What do you do?')}</p>
          {USB_ACTIONS.map(a => (
            <button key={a} type="button" disabled={solvedHere} aria-pressed={usb === a} onClick={() => { setUsb(a); if (safeUsb(a)) unlock(); else shake(shaky.current); }} className={`min-h-10 rounded-md px-3 py-2 text-left text-sm transition-colors disabled:cursor-default ${usb === a ? (usbText[a][2] ? 'bg-success/20 text-text-primary' : 'bg-danger/15 text-text-primary') : 'bg-surface-800 text-text-secondary hover:bg-surface-700'}`}>{usbText[a][0]}</button>
          ))}
          {usb && !safeUsb(usb) && <Note tone="bad">{usbText[usb][1]}</Note>}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div ref={corridor} aria-hidden="true" className="grid grid-cols-4 items-end gap-3 rounded-lg bg-gradient-to-b from-surface-900 to-surface-800 px-4 pb-2 pt-4 sm:gap-6 sm:px-8">
        {[0, 1, 2, 3].map(i => <Door key={i} i={i} state={i < opened ? 'open' : i === at ? 'current' : 'locked'} />)}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-text-secondary">
        <span className="font-semibold text-text-primary">{at < 4 ? <>{t('Xona', 'Комната', 'Room')} <span className="num">{at + 1}/4</span>: {titles[at]}</> : t('Siz tashqaridasiz!', 'Вы снаружи!', 'You are outside!')}</span>
        <span className="ml-auto inline-flex items-center gap-1.5"><Timer size={16} weight="duotone" className="text-cyan-300" /><span className="num" aria-label={t('Oʻtgan vaqt', 'Прошло времени', 'Time elapsed')}>{clock(secs)}</span></span>
        <span className="inline-flex items-center gap-1.5"><Lightbulb size={16} weight="duotone" className="text-warning" /><span className="num">{hints.size}</span> {t('maslahat', 'подсказок', 'hints')}</span>
      </div>
      <div ref={card} key={at} className="flex flex-col gap-4">
        {at < 4 ? (
          <>
            {stage()}
            {!solvedHere && (hints.has(at)
              ? <Note tone="info">{hintText[at]}</Note>
              : <div><Button variant="secondary" size="sm" onClick={() => setHints(new Set(hints).add(at))}><Lightbulb size={16} weight="duotone" /> {t('Maslahat (+1 hisobga)', 'Подсказка (+1 в счёт)', 'Hint (+1 to the count)')}</Button></div>)}
            {solvedHere && (
              <>
                <Note tone="good">{solvedWhy[at]}</Note>
                <div><Button variant={at === 3 ? 'success' : 'primary'} onClick={() => setAt(at + 1)}>{at === 3 ? t('Tashqariga chiqish', 'Выйти наружу', 'Get out') : t('Keyingi xonaga', 'В следующую комнату', 'To the next room')} <DoorOpen size={18} weight="duotone" /></Button></div>
              </>
            )}
          </>
        ) : (
          <div ref={burst} className="relative flex flex-col items-center gap-3 rounded-lg bg-surface-950 px-4 py-8 text-center">
            {Array.from({ length: 14 }, (_, k) => <span key={k} data-shard aria-hidden="true" className={`absolute left-1/2 top-14 h-2 w-2 rounded-xs opacity-0 ${['bg-cyan-300', 'bg-success', 'bg-warning'][k % 3]}`} />)}
            <DoorOpen size={56} weight="duotone" className="text-success" />
            <p className="text-xl font-bold text-text-primary" role="status">{t('Qochdingiz! Toʻrt eshik ham ochiq.', 'Вы выбрались! Все четыре двери открыты.', 'You escaped! All four doors are open.')}</p>
            <div className="flex gap-6 text-sm text-text-secondary">
              <span>{t('Vaqt', 'Время', 'Time')}: <span className="num font-bold text-text-primary">{clock(secs)}</span></span>
              <span>{t('Maslahatlar', 'Подсказки', 'Hints')}: <span className="num font-bold text-text-primary">{hints.size}/4</span></span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-text-secondary">{t('Parolni koʻrinadigan joyda saqlamang, domenni oʻngdan oʻqing, jurnaldagi takrorlarga eʼtibor bering va notanish qurilmani ulamang.', 'Не храните пароль на виду, читайте домен справа, замечайте повторы в журнале и не подключайте чужие устройства.', 'Do not keep a password in plain sight, read the domain from the right, notice repeats in the log, and do not plug in strangers\' devices.')}</p>
          </div>
        )}
      </div>
      <Tasks label={t('Topshiriqlar', 'Задания', 'Tasks')} items={titles.map((x, i) => ({ done: opened > i, text: <>{t(`${i + 1}-eshik`, `Дверь ${i + 1}`, `Door ${i + 1}`)}: {x}</> }))} />
    </div>
  );
}
