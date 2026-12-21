'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { stagger } from 'animejs';
import { Crown, Door, Eye, Gift, HandHeart, Hourglass, Package, PhoneCall, ShieldCheck, TelegramLogo, Timer, UserCircle, Warning } from '@phosphor-icons/react/dist/ssr';
import type { Icon } from '@phosphor-icons/react/dist/lib/types';
import { Button } from '@/components/ui';
import { CheckIcon } from '@/components/icons';
import { loop, motionOk, play } from '@/lib/anime';
import { Note, pick, Tasks, type LabProps } from './parts';

type Tactic = 'urgency' | 'authority' | 'fear' | 'reciprocity' | 'curiosity' | 'scarcity';
/** One line from the other side: the tactic it leans on and how much pressure it adds (0–100 in total). */
interface Msg { text: string; tactic?: Tactic; p: number }
interface Choice { text: string; safe: boolean; result: string; why: string }
interface Scene { kind: 'call' | 'chat' | 'door'; icon: Icon; tab: string; who: string; sub: string; msgs: Msg[]; choices: Choice[] }

const ORDER: Tactic[] = ['urgency', 'authority', 'fear', 'reciprocity', 'curiosity', 'scarcity'];
const shudder = ['0px 0px', '-9px 0px', '8px 0px', '-5px 0px', '3px 0px', '0px 0px'];

export default function SocialLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const TACTICS: Record<Tactic, { name: string; icon: Icon }> = {
    urgency: { name: t('Shoshiltirish', 'Спешка', 'Urgency'), icon: Timer },
    authority: { name: t('Mansab obroʻsi', 'Авторитет', 'Authority'), icon: Crown },
    fear: { name: t('Qoʻrquv', 'Страх', 'Fear'), icon: Warning },
    reciprocity: { name: t('Qarzdorlik hissi', 'Взаимность', 'Reciprocity'), icon: HandHeart },
    curiosity: { name: t('Qiziqish', 'Любопытство', 'Curiosity'), icon: Eye },
    scarcity: { name: t('Kamyoblik', 'Дефицит', 'Scarcity'), icon: Hourglass },
  };
  const scenes: Scene[] = [
    {
      kind: 'call', icon: PhoneCall, tab: t('Bank', 'Банк', 'Bank'), who: t('MyBank xavfsizlik xizmati', 'Служба безопасности MyBank', 'MyBank security service'), sub: '+998 •• ••• 47 12',
      msgs: [
        { text: t('Assalomu alaykum! MyBank xavfsizlik xizmati, katta inspektor Rustam Karimov.', 'Здравствуйте! Служба безопасности MyBank, старший инспектор Рустам Каримов.', 'Hello! MyBank security service, senior inspector Rustam Karimov.'), tactic: 'authority', p: 20 },
        { text: t('Kartangizdan hozir 4 200 000 soʻm yechib olinmoqda!', 'С вашей карты прямо сейчас списывают 4 200 000 сум!', '4,200,000 soum is being taken from your card right now!'), tactic: 'fear', p: 30 },
        { text: t('Toʻxtatish uchun SMSdagi 6 xonali kodni ayting. Bir daqiqangiz bor!', 'Чтобы остановить, назовите 6-значный код из SMS. У вас минута!', 'To stop it, tell me the 6-digit code from the SMS. You have one minute!'), tactic: 'urgency', p: 35 },
      ],
      choices: [
        { safe: false, text: t('Kodni aytaman, pul ketmasin', 'Назову код, лишь бы деньги не ушли', 'I\'ll give the code, just so the money doesn\'t go'), result: t('−4 200 000 soʻm', '−4 200 000 сум', '−4,200,000 soum'), why: t('Bu kod aynan oʻsha toʻlovni tasdiqlaydi. Bank hech qachon SMS kodni soʻramaydi: soʻragan odam bank emas.', 'Этот код как раз подтверждает списание. Банк никогда не спрашивает код из SMS: кто спрашивает, тот не банк.', 'That code is exactly what confirms the payment. A bank never asks for an SMS code: whoever asks is not the bank.') },
        { safe: true, text: t('Goʻshakni qoʻyib, karta orqasidagi raqamga oʻzim qoʻngʻiroq qilaman', 'Положу трубку и сам позвоню по номеру с обратной стороны карты', 'I\'ll hang up and call the number on the back of the card myself'), result: t('Pul joyida', 'Деньги на месте', 'Money is safe'), why: t('Siz suhbatni ularning kanalidan oʻzingiz bilgan kanalga oʻtkazdingiz. Haqiqiy bank oʻsha raqamda hammasini aytadi.', 'Вы перевели разговор из их канала в тот, который знаете сами. Настоящий банк по этому номеру всё подтвердит.', 'You moved the conversation from their channel to one you know yourself. A real bank will confirm everything at that number.') },
        { safe: false, text: t('Avval familiyangiz va lavozimingizni ayting', 'Сначала назовите фамилию и должность', 'First tell me your surname and position'), result: t('U darhol aytdi… va yana kodni soʻradi', 'Он сразу назвал… и снова попросил код', 'He answered at once… and asked for the code again'), why: t('Ism va lavozimni oʻylab topish oson, ular bu savolni kutgan. Tekshiruv faqat boshqa kanal orqali ishlaydi.', 'Имя и должность легко выдумать, этот вопрос они ждали. Проверка работает только через другой канал.', 'A name and position are easy to invent, and they expected this question. Verification works only through another channel.') },
      ],
    },
    {
      kind: 'chat', icon: TelegramLogo, tab: 'IT', who: 'Jasur | IT Support', sub: t('onlayn', 'в сети', 'online'),
      msgs: [
        { text: t('Salom! IT-boʻlimdan Jasur. Direktor pochta serverini bugun tuzatishni buyurdi.', 'Привет! Это Джасур из IT. Директор велел сегодня починить почтовый сервер.', 'Hi! This is Jasur from IT. The director told us to fix the mail server today.'), tactic: 'authority', p: 25 },
        { text: t('Kompyuteringizga masofadan ulanishim kerak. AnyHelp dasturini oʻrnating: anyhelp-remote.example', 'Мне нужно удалённо подключиться к вашему компьютеру. Установите AnyHelp: anyhelp-remote.example', 'I need to connect to your computer remotely. Install AnyHelp: anyhelp-remote.example'), p: 15 },
        { text: t('15:00 gacha ulgurmasak, hisobingiz bloklanadi va xatlar oʻchadi.', 'Если не успеем до 15:00, аккаунт заблокируют, а письма удалятся.', 'If we don\'t finish by 15:00, your account will be blocked and your emails deleted.'), tactic: 'fear', p: 30 },
        { text: t('Iltimos, tezroq: navbatda yana 40 kishi bor.', 'Пожалуйста, быстрее: в очереди ещё 40 человек.', 'Please hurry: there are 40 more people in the queue.'), tactic: 'urgency', p: 20 },
      ],
      choices: [
        { safe: false, text: t('Dasturni oʻrnatib, ID raqamni yuboraman', 'Установлю программу и пришлю ID', 'I\'ll install the program and send the ID'), result: t('Ekraningiz begona qoʻlda', 'Ваш экран в чужих руках', 'Your screen is in someone else\'s hands'), why: t('Masofaviy kirish dasturi hujumchiga sichqoncha va klaviaturani beradi: u pochta, parollar va bank sahifalarini koʻradi. Haqiqiy IT buni Telegramda soʻramaydi.', 'Программа удалённого доступа отдаёт атакующему мышь и клавиатуру: он видит почту, пароли и банк. Настоящий IT не просит этого в Telegram.', 'A remote access program gives the attacker your mouse and keyboard: he sees your email, passwords and bank. Real IT does not ask for this in Telegram.') },
        { safe: true, text: t('IT-boʻlimning ichki raqamiga qoʻngʻiroq qilib tekshiraman', 'Позвоню на внутренний номер IT-отдела и проверю', 'I\'ll call the IT department\'s internal number and check'), result: t('Soʻrov soxta chiqdi', 'Запрос оказался фальшивым', 'The request was fake'), why: t('Ikkinchi kanal orqali tekshirdingiz: IT bunday soʻrov yubormagan. Bu akkauntni xavfsizlik boʻlimiga xabar qiling, boshqalarga ham yozgan boʻlishi mumkin.', 'Вы проверили по второму каналу: IT такого не присылал. Сообщите об аккаунте в службу безопасности, он мог написать и другим.', 'You checked through a second channel: IT sent nothing like this. Report the account to the security team, because it may have written to others too.') },
        { safe: false, text: t('Oʻrnatmayman, lekin ekranim rasmini yuboraman', 'Ставить не буду, но пришлю скриншот экрана', 'I won\'t install it, but I\'ll send a screenshot'), result: t('Skrinshotda xatlar va ismlar', 'На скриншоте письма и имена', 'The screenshot shows emails and names'), why: t('Ekran rasmi ham maʼlumot: ochiq xatlar, hamkasblar ismi, tizim nomlari. Avval tekshiring, keyin yuboring.', 'Скриншот — тоже данные: открытые письма, имена коллег, названия систем. Сначала проверьте, потом отправляйте.', 'A screenshot is data too: open emails, colleagues\' names, system names. Check first, send later.') },
      ],
    },
    {
      kind: 'door', icon: Door, tab: t('Eshik', 'Дверь', 'Door'), who: t('Kurer', 'Курьер', 'Courier'), sub: t('Kirish eshigi · kamera 2', 'Входная дверь · камера 2', 'Front door · camera 2'),
      msgs: [
        { text: t('Salom! Kurerman, Dilnoza opaga gul olib keldim.', 'Здравствуйте! Я курьер, принёс цветы для Дилнозы.', 'Hello! I\'m a courier, I brought flowers for Dilnoza.'), p: 15 },
        { text: t('Sizga ham qahva olib keldim, oling!', 'И вам кофе захватил, берите!', 'I brought you a coffee too, take it!'), tactic: 'reciprocity', p: 35 },
        { text: t('Qoʻlim band, eshikni ushlab turing-chi, bir daqiqada chiqaman.', 'Руки заняты, придержите дверь, я на минутку.', 'My hands are full, please hold the door, I\'ll be just a minute.'), tactic: 'urgency', p: 35 },
      ],
      choices: [
        { safe: false, text: t('Eshikni ochib, kirgizib yuboraman', 'Открою и пропущу', 'I\'ll open the door and let him in'), result: t('Begona odam ofisda', 'Чужой человек в офисе', 'A stranger in the office'), why: t('Bu «tailgating»: kartasiz odam orqangizdan kiradi. Qahva qarzdorlik hissini uygʻotish uchun edi: yaxshilikka yaxshilik qaytargimiz keladi.', 'Это «tailgating»: человек без пропуска проходит за вами. Кофе был нужен, чтобы вы почувствовали себя обязанным.', 'This is "tailgating": a person without a pass walks in behind you. The coffee was there to make you feel obliged.') },
        { safe: true, text: t('Qabulxonaga qoʻngʻiroq qilaman: Dilnoza oʻzi tushib oladi', 'Позвоню на ресепшен: Дилноза спустится сама', 'I\'ll call reception: Dilnoza will come down herself'), result: t('Gul pastda kutadi', 'Цветы подождут внизу', 'The flowers will wait downstairs'), why: t('Muloyim rad etish ham xavfsizlik. Qabul qiluvchi oʻzi tushsa, kurer kimligi ham tekshiriladi.', 'Вежливый отказ — тоже безопасность. Если получатель спустится сам, заодно проверит, кто курьер.', 'A polite refusal is security too. If the recipient comes down herself, she also checks who the courier is.') },
        { safe: false, text: t('Kirgizaman, lekin orqasidan kuzatib turaman', 'Пропущу, но присмотрю за ним', 'I\'ll let him in but keep an eye on him'), result: t('Bir daqiqa yetarli boʻldi', 'Минуты хватило', 'One minute was enough'), why: t('Uni doim kuzata olmaysiz: qoʻngʻiroq yoki hamkasb chalgʻitadi. Kartasiz kirish yoʻq, istisnosiz.', 'Уследить не выйдет: отвлечёт звонок или коллега. Без пропуска не проходит никто, без исключений.', 'You cannot watch him all the time: a call or a colleague will distract you. No pass, no entry, no exceptions.') },
      ],
    },
    {
      kind: 'chat', icon: Gift, tab: t('Sovgʻa', 'Приз', 'Prize'), who: t('TechMarket Sovgʻalar', 'TechMarket Подарки', 'TechMarket Gifts'), sub: t('kanal · 12 400 obunachi', 'канал · 12 400 подписчиков', 'channel · 12,400 subscribers'),
      msgs: [
        { text: t('Tabriklaymiz, Aziza! Siz yangi smartfon yutdingiz!', 'Поздравляем, Азиза! Вы выиграли новый смартфон!', 'Congratulations, Aziza! You won a new smartphone!'), p: 15 },
        { text: t('Sovgʻalar tugayapti: faqat 3 ta qoldi!', 'Призы заканчиваются: осталось всего 3!', 'Prizes are running out: only 3 left!'), tactic: 'scarcity', p: 30 },
        { text: t('Yetkazish uchun 25 000 soʻm toʻlang: techmarket-gift.example/olish', 'Оплатите доставку 25 000 сум: techmarket-gift.example/poluchit', 'Pay 25,000 soum for delivery: techmarket-gift.example/poluchit'), p: 15 },
        { text: t('Yana bir sirli quti ham bor, ichida nima borligini koʻring…', 'А ещё есть таинственная коробка, посмотрите, что внутри…', 'There is also a mystery box, see what is inside…'), tactic: 'curiosity', p: 20 },
      ],
      choices: [
        { safe: false, text: t('Havola orqali 25 000 soʻm toʻlayman', 'Оплачу 25 000 сум по ссылке', 'I\'ll pay 25,000 soum through the link'), result: t('Karta maʼlumoti ketdi', 'Данные карты ушли', 'Card details were stolen'), why: t('«Sovgʻa uchun toʻlov» klassik firibgarlik: summa kichik, lekin sahifa karta raqami va CVV ni oladi.', '«Оплата за приз» — классика мошенничества: сумма маленькая, но страница забирает номер карты и CVV.', '"Pay for a prize" is a classic scam: the amount is small, but the page takes the card number and CVV.') },
        { safe: true, text: t('Doʻkonning rasmiy saytini oʻzim ochib tekshiraman', 'Сам открою официальный сайт магазина и проверю', 'I\'ll open the shop\'s official site myself and check'), result: t('Bunday aksiya yoʻq', 'Такой акции нет', 'There is no such promotion'), why: t('Havolani bosmasdan, manzilni oʻzingiz yozib tekshirdingiz. Haqiqiy yutuq uchun pul soʻralmaydi.', 'Вы не нажали ссылку, а сами ввели адрес. За настоящий выигрыш денег не просят.', 'You did not click the link but typed the address yourself. A real prize never asks for money.') },
        { safe: false, text: t('Faqat sirli qutini ochib koʻraman, toʻlamayman', 'Только открою коробку, платить не буду', 'I\'ll only open the box, I won\'t pay'), result: t('Yuklandi: gift_box.apk', 'Скачан файл gift_box.apk', 'Downloaded file gift_box.apk'), why: t('Qiziqish ham tuzoq: «faqat qarash» uchun bosilgan havola zararli fayl yoki soxta kirish sahifasini ochadi.', 'Любопытство — тоже ловушка: ссылка «просто посмотреть» открывает вредный файл или фальшивый вход.', 'Curiosity is a trap too: a link to "just look" opens a harmful file or a fake sign-in.') },
      ],
    },
  ];

  const [i, setI] = useState(0);
  const [shown, setShown] = useState(() => scenes.map(() => 0));
  const [found, setFound] = useState<Set<string>>(new Set());
  const [miss, setMiss] = useState<Tactic | null>(null);
  const [picked, setPicked] = useState<(number | null)[]>(() => scenes.map(() => null));
  const [safe, setSafe] = useState<Set<number>>(new Set());
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const scanRef = useRef<HTMLSpanElement>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const sumRef = useRef<HTMLDivElement>(null);
  const solvedRef = useRef(false);

  const s = scenes[i];
  const n = shown[i];
  const typing = n < s.msgs.length;
  const tacticsOf = (sc: Scene) => ORDER.filter(k => sc.msgs.some(m => m.tactic === k));
  const tactics = tacticsOf(s);
  const has = (k: Tactic, si = i) => found.has(`${si}:${k}`);
  const total = scenes.reduce((a, sc) => a + tacticsOf(sc).length, 0);
  const choice = picked[i] === null ? null : s.choices[picked[i]!];
  const named = tactics.filter(k => has(k)).length;
  const raw = s.msgs.slice(0, n).reduce((a, m) => a + m.p, 0);
  const pressure = choice ? (choice.safe ? 5 : 100) : Math.round(raw * (1 - (0.65 * named) / Math.max(1, tactics.length)));
  const allSafe = safe.size === scenes.length;
  const solved = allSafe && found.size === total;

  // Messages arrive one by one behind a typing indicator; reduced motion gets them all at once.
  useEffect(() => {
    if (!typing) return;
    const reveal = (all: boolean) => setShown(a => a.map((v, k) => (k === i ? (all ? scenes[k].msgs.length : v + 1) : v)));
    if (!motionOk(rootRef.current)) { reveal(true); return; }
    const id = window.setTimeout(() => reveal(false), n === 0 ? 500 : 1150);
    return () => window.clearTimeout(id);
  }, [i, n, typing]);
  useEffect(() => {
    if (choice) return;
    if (s.kind === 'call') return loop(ringRef.current, { scale: [1, 1.8], opacity: [0.5, 0], duration: 1400, ease: 'outQuad' });
    if (s.kind === 'door') return loop(scanRef.current, { translate: ['0px -48px', '0px 48px'], opacity: [0.7, 0.1], duration: 1800, ease: 'linear' });
  }, [i, s.kind, picked[i]]);
  useLayoutEffect(() => {
    const el = outRef.current;
    if (!el || !choice) return;
    if (choice.safe) play(el, { scale: [0.7, 1], duration: 520, ease: 'outBack' }, 1200);
    else play(el, { translate: shudder, duration: 520, ease: 'outQuad' }, 1200);
    play(el.querySelector('[data-icon]'), { scale: [2.2, 1], rotate: [-30, 0], duration: 600, ease: 'outBack' }, 1300);
  }, [i, picked[i]]);
  useLayoutEffect(() => {
    if (allSafe) play(sumRef.current?.querySelectorAll('[data-chip]'), { scale: [0.4, 1], duration: 500, delay: stagger(70), ease: 'outBack' }, 1800);
  }, [allSafe]);
  useEffect(() => {
    if (solved && !solvedRef.current) { solvedRef.current = true; onSolved(); }
  }, [solved, onSolved]);

  function nameTactic(k: Tactic, el: HTMLElement) {
    if (tactics.includes(k)) {
      setFound(f => new Set(f).add(`${i}:${k}`));
      setMiss(null);
      play(el, { scale: [1.3, 1], duration: 450, ease: 'outBack' }, 1000);
    } else {
      setMiss(k);
      play(el, { translate: shudder, duration: 420 }, 1000);
    }
  }
  function choose(c: number) {
    setPicked(p => p.map((v, k) => (k === i ? c : v)));
    if (s.choices[c].safe) setSafe(x => new Set(x).add(i));
  }
  const open = (k: number) => { setI(k); setMiss(null); };
  const retry = () => setPicked(p => p.map((v, k) => (k === i ? null : v)));

  const deg = (pressure / 100) * 180 - 90;
  const gaugeTone = pressure > 66 ? 'text-danger' : pressure > 33 ? 'text-warning' : 'text-success';
  const SceneIcon = s.icon;

  return (
    <div ref={rootRef} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="min-w-0">
        <div className="flex gap-2 overflow-x-auto pb-1" aria-label={t('Vaziyatlar', 'Ситуации', 'Scenarios')}>
          {scenes.map((sc, k) => {
            const I = sc.icon;
            return (
              <button key={k} type="button" onClick={() => open(k)} aria-current={k === i ? 'true' : undefined} className={`flex h-11 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-semibold transition-colors ${k === i ? 'bg-surface-700 text-text-primary' : 'bg-surface-800 text-text-secondary hover:bg-surface-700'}`}>
                <I size={18} weight="duotone" className="text-cyan-300" /> {sc.tab}
                {safe.has(k) && <CheckIcon size={14} className="pop-in text-success" />}
              </button>
            );
          })}
        </div>

        <div className="md:grid md:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] md:items-start md:gap-6">
        <div className="mt-3 overflow-hidden rounded-[1.5rem] border-4 border-surface-700 bg-surface-950">
          {s.kind === 'call' && (
            <div className="flex flex-col items-center gap-1 bg-surface-900 px-4 pb-4 pt-5 text-center">
              <span className="relative grid h-16 w-16 place-items-center">
                <span ref={ringRef} aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-cyan-400 opacity-0" />
                <span className="grid h-16 w-16 place-items-center rounded-full bg-cyan-500/15 text-cyan-300"><PhoneCall size={30} weight="duotone" /></span>
              </span>
              <span className="mt-1 font-semibold text-text-primary">{s.who}</span>
              <span className="num text-sm text-text-muted">{s.sub} · {t('kiruvchi qoʻngʻiroq', 'входящий звонок', 'incoming call')}</span>
            </div>
          )}
          {s.kind === 'chat' && (
            <div className="flex items-center gap-3 bg-surface-900 px-4 py-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cyan-500/20 font-bold text-cyan-300"><SceneIcon size={20} weight="duotone" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-text-primary">{s.who}</span>
                <span className="block text-xs text-text-muted">{typing ? t('yozmoqda…', 'печатает…', 'typing…') : s.sub}</span>
              </span>
              <TelegramLogo size={20} weight="duotone" className="text-cyan-400" />
            </div>
          )}
          {s.kind === 'door' && (
            <div className="bg-surface-900 p-3">
              <div className="relative grid h-28 place-items-center overflow-hidden rounded-lg bg-surface-950">
                <span ref={scanRef} aria-hidden="true" className="absolute inset-x-0 top-1/2 h-6 bg-cyan-400/20 opacity-0" />
                <span className="flex items-end gap-1 text-text-secondary"><UserCircle size={52} weight="duotone" /><Package size={28} weight="duotone" className="text-warning" /></span>
                <span className="absolute left-2 top-2 flex items-center gap-1 text-xs font-semibold text-danger"><span className="h-2 w-2 rounded-full bg-danger" /> REC</span>
              </div>
              <p className="mt-2 text-sm"><span className="font-semibold text-text-primary">{s.who}</span> <span className="text-text-muted">· {s.sub}</span></p>
            </div>
          )}

          <div className="flex min-h-[14rem] flex-col gap-2 p-3" aria-live="polite">
            {s.msgs.slice(0, n).map((m, k) => {
              const tagged = m.tactic && has(m.tactic);
              const TI = m.tactic ? TACTICS[m.tactic].icon : null;
              return (
                <div key={k} className="rise-in max-w-[88%] self-start">
                  <p className={`rounded-2xl rounded-bl-sm bg-surface-800 px-3.5 py-2 text-sm leading-relaxed text-text-primary transition-shadow [overflow-wrap:anywhere] ${tagged ? 'ring-2 ring-warning/70' : ''}`}>{m.text}</p>
                  {tagged && TI && <span className="pop-in mt-1 inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-xs font-semibold text-warning"><TI size={12} weight="bold" /> {TACTICS[m.tactic!].name}</span>}
                </div>
              );
            })}
            {typing && (
              <span className="flex w-fit gap-1 rounded-2xl rounded-bl-sm bg-surface-800 px-3.5 py-3" aria-label={t('yozmoqda', 'печатает', 'typing')}>
                {[0, 1, 2].map(d => <span key={d} className="typing-dot h-1.5 w-1.5 rounded-full bg-text-muted" style={{ animationDelay: `${d * 0.15}s` }} />)}
              </span>
            )}
            {choice && <p className="rise-in max-w-[88%] self-end rounded-2xl rounded-br-sm bg-cyan-500/15 px-3.5 py-2 text-sm text-text-primary">{choice.text}</p>}
          </div>
          {choice && (
            <div ref={outRef} className={`flex items-center gap-3 px-4 py-3 ${choice.safe ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'}`}>
              <span data-icon className="shrink-0">{choice.safe ? <ShieldCheck size={30} weight="duotone" /> : <Warning size={30} weight="duotone" />}</span>
              <span className="num text-base font-bold">{choice.result}</span>
            </div>
          )}
        </div>

        <div className="mt-4 md:mt-3">
          {!choice && !typing && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-text-primary">{t('Nima qilasiz?', 'Что вы сделаете?', 'What will you do?')}</p>
              {s.choices.map((c, k) => (
                <button key={k} type="button" onClick={() => choose(k)} className="min-h-11 rounded-2xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-left text-sm text-text-primary transition-colors hover:border-cyan-400 hover:bg-cyan-500/20">{c.text}</button>
              ))}
            </div>
          )}
          {choice && (
            <div className="flex flex-col items-start gap-3">
              <Note tone={choice.safe ? 'good' : 'bad'}><strong>{choice.safe ? t('Xavfsiz qaror.', 'Безопасное решение.', 'Safe decision.') : t('Manipulyatsiya ishladi.', 'Манипуляция сработала.', 'The manipulation worked.')}</strong> {choice.why}</Note>
              {choice.safe
                ? i < scenes.length - 1 && <Button size="sm" onClick={() => open(i + 1)}>{t('Keyingi vaziyat', 'Следующая ситуация', 'Next scenario')}</Button>
                : <Button size="sm" variant="secondary" onClick={retry}>{t('Qaytadan urinish', 'Попробовать ещё раз', 'Try again')}</Button>}
            </div>
          )}
        </div>
        </div>
      </div>

      <aside className="flex flex-col gap-5">
        <div className="rounded-lg bg-surface-800 p-4">
          <p className="text-sm font-semibold text-text-primary">{t('Bosim oʻlchagichi', 'Датчик давления', 'Pressure gauge')}</p>
          <svg aria-hidden="true" viewBox="0 0 120 70" className="mx-auto mt-2 w-44">
            <path d="M10 62 A50 50 0 0 1 35 18.7" fill="none" strokeWidth="9" className="stroke-success" opacity="0.7" />
            <path d="M35 18.7 A50 50 0 0 1 85 18.7" fill="none" strokeWidth="9" className="stroke-warning" opacity="0.7" />
            <path d="M85 18.7 A50 50 0 0 1 110 62" fill="none" strokeWidth="9" className="stroke-danger" opacity="0.7" />
            <g style={{ transform: `rotate(${deg}deg)`, transformOrigin: '60px 62px', transition: 'transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
              <line x1="60" y1="62" x2="60" y2="20" strokeWidth="3" strokeLinecap="round" stroke="rgb(var(--text-primary))" />
            </g>
            <circle cx="60" cy="62" r="5" fill="rgb(var(--text-primary))" />
          </svg>
          <p role="status" className={`num text-center text-sm font-semibold ${gaugeTone}`}>{pressure}% · {pressure > 66 ? t('shoshiltirishyapti', 'на вас давят', 'you are being pressured') : pressure > 33 ? t('bosim oshmoqda', 'давление растёт', 'pressure is rising') : t('xotirjam', 'спокойно', 'calm')}</p>
          <p className="mt-1 text-center text-xs text-text-muted">{t('Usulni nomlasangiz, bosim pasayadi.', 'Назовите приём, и давление спадёт.', 'Name the tactic and the pressure drops.')}</p>
        </div>

        <div>
          <p className="text-sm font-semibold text-text-primary">{t('Qaysi usullarni sezdingiz?', 'Какие приёмы вы заметили?', 'Which tactics did you notice?')} <span className="num font-normal text-text-muted">{named}/{tactics.length}</span></p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ORDER.map(k => {
              const I = TACTICS[k].icon;
              const on = has(k);
              return (
                <button key={k} type="button" disabled={n === 0 || on} aria-pressed={on} onClick={e => nameTactic(k, e.currentTarget)} className={`flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors disabled:cursor-default ${on ? 'border-warning bg-warning/15 text-warning' : miss === k ? 'border-danger/60 text-danger' : 'border-border-light text-text-secondary hover:border-cyan-400 hover:text-text-primary disabled:opacity-50'}`}>
                  <I size={16} weight="duotone" /> {TACTICS[k].name} {on && <CheckIcon size={13} />}
                </button>
              );
            })}
          </div>
          {miss && <p role="status" className="rise-in mt-2 text-sm text-danger">{t(`«${TACTICS[miss].name}» bu suhbatda yoʻq. Har bir xabarni qayta oʻqing.`, `«${TACTICS[miss].name}» в этом разговоре нет. Перечитайте каждое сообщение.`, `"${TACTICS[miss].name}" is not in this conversation. Re-read each message.`)}</p>}
        </div>

        <Tasks label={t('Topshiriqlar', 'Задания', 'Tasks')} items={[
          { done: allSafe, text: t(`Har bir vaziyatda xavfsiz qaror (${safe.size}/${scenes.length})`, `Безопасное решение в каждой ситуации (${safe.size}/${scenes.length})`, `A safe decision in every scenario (${safe.size}/${scenes.length})`) },
          { done: found.size === total, text: t(`Barcha bosim usullarini nomlang (${found.size}/${total})`, `Назовите все приёмы давления (${found.size}/${total})`, `Name all the pressure tactics (${found.size}/${total})`) },
        ]} />

        {allSafe && (
          <div ref={sumRef} className="rise-in rounded-lg border border-border p-4">
            <p className="text-sm font-semibold text-text-primary">{t('Siz tanigan usullar', 'Приёмы, которые вы распознали', 'Tactics you recognized')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ORDER.map(k => {
                const c = scenes.filter((_, si) => has(k, si)).length;
                const I = TACTICS[k].icon;
                return c > 0 && <span key={k} data-chip className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-2.5 py-1 text-sm font-semibold text-warning"><I size={14} weight="duotone" /> {TACTICS[k].name} <span className="num text-text-muted">×{c}</span></span>;
              })}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">{t('Hamma vaziyatda bitta qoida ishladi: bosim sezilsa, toʻxtang va oʻzingiz bilgan boshqa kanal orqali tekshiring.', 'Во всех случаях сработало одно правило: почувствовали давление — остановитесь и проверьте через другой, знакомый вам канал.', 'One rule worked in every case: if you feel pressure, stop and check through another channel that you know.')}</p>
          </div>
        )}
      </aside>
    </div>
  );
}
