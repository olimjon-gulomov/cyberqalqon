'use client';
import { useEffect, useRef, useState } from 'react';
import { stagger } from 'animejs';
import { Binoculars, CloudArrowUp, Database, Detective, EnvelopeSimple, HardDrives, Laptop, ShieldCheck } from '@phosphor-icons/react/dist/ssr';
import type { Icon } from '@phosphor-icons/react/dist/lib/types';
import { Button } from '@/components/ui';
import { ChevronRightIcon, RefreshIcon } from '@/components/icons';
import { loop, play } from '@/lib/anime';
import { Note, pick, Tasks, type LabProps } from './parts';

type NodeId = 'net' | 'out' | 'gw' | 'pc' | 'fs' | 'db' | 'soc';
type Pt = { x: number; y: number };
/** Node centres in percent of the map. */
const POS: Record<NodeId, Pt> = {
  net: { x: 11, y: 52 }, out: { x: 11, y: 86 }, gw: { x: 30, y: 52 }, pc: { x: 50, y: 52 },
  fs: { x: 70, y: 24 }, db: { x: 88, y: 52 }, soc: { x: 40, y: 15 },
};
const ICON: Record<NodeId, Icon> = { net: Detective, out: CloudArrowUp, gw: EnvelopeSimple, pc: Laptop, fs: HardDrives, db: Database, soc: Binoculars };
const WIRES: [NodeId, NodeId][] = [['net', 'gw'], ['gw', 'pc'], ['pc', 'fs'], ['fs', 'db']];
const WATCHED: NodeId[] = ['gw', 'pc', 'fs', 'db'];
/** Each stage: where the attacker starts, where it wants to go, where the shield lands, the right defence. */
const ROUTE: { from: NodeId; to: NodeId; shield: Pt; ok: number; time: string; src: string; alert: string }[] = [
  { from: 'net', to: 'gw', shield: { x: 20.5, y: 52 }, ok: 0, time: '02:41:07', src: 'IDS', alert: 'port scan 203.0.113.66 → blocked' },
  { from: 'gw', to: 'pc', shield: { x: 40, y: 52 }, ok: 1, time: '02:58:33', src: 'MAIL', alert: 'faktura_dekabr.docm → sandbox: malicious → quarantine' },
  { from: 'out', to: 'pc', shield: { x: 39.5, y: 63 }, ok: 2, time: '03:12:09', src: 'IAM', alert: 'aziza@ password OK, MFA failed → denied' },
  { from: 'pc', to: 'fs', shield: { x: 60, y: 38 }, ok: 0, time: '03:29:51', src: 'FW-INT', alert: '10.0.20.15 → 10.0.10.5:445 denied (segment)' },
  { from: 'db', to: 'out', shield: { x: 69, y: 60.5 }, ok: 1, time: '03:47:20', src: 'DLP', alert: 'clients_2026.zip → 203.0.113.200 blocked' },
];
const RINGS = [100, 82, 64, 46, 28];
const line = (a: Pt, b: Pt, cls: string, key?: string) => (
  <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={cls} vectorEffect="non-scaling-stroke" />
);

export default function AttackLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const stages = [
    {
      name: t('Razvedka', 'Разведка', 'Reconnaissance'),
      what: t('Hujumchi Qalqon Savdo serverlarini skanerlab, qaysi portlar ochiqligini bilmoqchi va saytdan xodimlar pochtasini yigʻmoqda.', 'Атакующий сканирует серверы «Qalqon Savdo», ищет открытые порты и собирает с сайта адреса сотрудников.', 'The attacker is scanning the Qalqon Savdo servers for open ports and collecting staff email addresses from the website.'),
      proof: '203.0.113.66 → 198.51.100.10 :1-1024  (1024 / 30s)',
      options: [
        [t('Perimetr IDS: skanerlashni taniydi va manzilni bloklaydi', 'IDS на периметре: узнаёт сканирование и блокирует адрес', 'Perimeter IDS: spots the scan and blocks the address'), t('Bir manzildan yarim daqiqada mingta port: odam bunday ishlamaydi. IDS bu naqshni taniydi, xavfsizlik devori manzilni bloklaydi, SOC ogohlantirish oladi.', 'Тысяча портов с одного адреса за полминуты: так люди не работают. IDS узнаёт шаблон, межсетевой экран блокирует адрес, SOC получает тревогу.', 'A thousand ports from one address in half a minute: people do not work like that. The IDS recognizes the pattern, the firewall blocks the address, and the SOC gets an alert.')],
        [t('Maʼlumotlar bazasini shifrlash', 'Шифрование базы данных', 'Database encryption'), t('Shifrlash saqlangan maʼlumotni himoya qiladi, lekin tarmoq chetidagi skanerni koʻrmaydi ham, toʻxtatmaydi ham.', 'Шифрование защищает хранимые данные, но сканер на краю сети не видит и не останавливает.', 'Encryption protects stored data, but it does not see or stop a scanner at the network edge.')],
        [t('Parollarni har oy almashtirish', 'Менять пароли каждый месяц', 'Change passwords every month'), t('Skanerlashda parol kerak emas: hujumchi hali eshiklarni sanayapti, kirishga urinmayapti.', 'Для сканирования пароли не нужны: атакующий пока считает двери, а не входит.', 'A scan needs no passwords: the attacker is still counting doors, not entering.')],
      ],
    },
    {
      name: t('Fishing xat', 'Фишинг', 'Phishing'),
      what: t('Azizaga «buxgalteriya»dan hisob-faktura keldi. Ilovada makrosli hujjat bor.', 'Азизе пришёл «счёт от бухгалтерии». Во вложении документ с макросом.', 'Aziza got an "invoice from accounting". The attachment is a document with a macro.'),
      proof: 'buxgalteriya@qalqon-savd0.example  + faktura_dekabr.docm',
      options: [
        [t('Tarmoq segmentatsiyasi', 'Сегментация сети', 'Network segmentation'), t('Segmentatsiya ichki zonalarni ajratadi, xat esa pochta orqali qonuniy yoʻl bilan keladi: chegara unga toʻsiq emas.', 'Сегментация разделяет внутренние зоны, а письмо приходит законным путём через почту: граница ему не мешает.', 'Segmentation separates internal zones, but the email arrives the normal way through the mail system: the boundary does not stop it.')],
        [t('Pochta filtri va qumdon (sandbox)', 'Почтовый фильтр и песочница', 'Mail filter and sandbox'), t('Filtr soxta domenni koʻradi (savd0: nol bilan), qumdon ilovani yopiq muhitda ochib, u yashirincha nimadir yuklamoqchi ekanini aniqlaydi. Xat karantinga tushadi.', 'Фильтр видит поддельный домен (savd0 с нулём), а песочница открывает вложение в изоляции и замечает, что оно пытается что-то скачать. Письмо уходит в карантин.', 'The filter sees the fake domain (savd0 with a zero), and the sandbox opens the attachment in isolation and notices that it tries to download something. The email goes to quarantine.')],
        [t('DLP: chiqayotgan maʼlumot nazorati', 'DLP: контроль исходящих данных', 'DLP: control of outgoing data'), t('DLP tashqariga chiqayotgan maʼlumotni kuzatadi. Bu yerda esa xavf ichkariga kirmoqda.', 'DLP следит за тем, что уходит наружу. А здесь угроза входит внутрь.', 'DLP watches what leaves the network. Here the threat is coming in.')],
      ],
    },
    {
      name: t('Oʻgʻirlangan parol', 'Украденный пароль', 'Stolen password'),
      what: t('Azizaning boshqa saytdan sizib chiqqan paroli hujumchida. U tunda Azizaning hisobiga kirmoqchi.', 'У атакующего пароль Азизы, утёкший с другого сайта. Ночью он входит в её аккаунт.', 'The attacker has Aziza\'s password, leaked from another site. At night he logs in to her account.'),
      proof: 'login aziza@qalqon-savdo.example  203.0.113.200  password: OK',
      options: [
        [t('Murakkabroq parol talab qilish', 'Требовать пароль посложнее', 'Require a stronger password'), t('Parol allaqachon hujumchida. Qanchalik murakkab boʻlmasin, u toʻgʻri kiritiladi.', 'Пароль уже у атакующего. Каким бы сложным он ни был, вводится он верно.', 'The attacker already has the password. However complex it is, it is entered correctly.')],
        [t('Pochta filtri', 'Почтовый фильтр', 'Mail filter'), t('Bu safar xat yoʻq: hujumchi toʻgʻridan-toʻgʻri kirish sahifasiga keldi.', 'На этот раз письма нет: атакующий пришёл прямо на страницу входа.', 'There is no email this time: the attacker came straight to the sign-in page.')],
        [t('Ikki bosqichli autentifikatsiya (MFA)', 'Двухфакторная аутентификация (MFA)', 'Two-factor authentication (MFA)'), t('Parol toʻgʻri, lekin kod Azizaning telefoniga keldi, telefon esa hujumchida yoʻq. Kirish rad etiladi, tungi urinish SOCga tushadi.', 'Пароль верный, но код пришёл на телефон Азизы, а телефона у атакующего нет. Вход отклонён, ночная попытка попадает в SOC.', 'The password is right, but the code goes to Aziza\'s phone, and the attacker does not have it. Login is denied and the night attempt reaches the SOC.')],
      ],
    },
    {
      name: t('Tarmoq ichida harakat', 'Движение по сети', 'Lateral movement'),
      what: t('Hujumchi Azizaning noutbukida. Endi undan fayl serveri va domen kontrolleriga oʻtmoqchi.', 'Атакующий на ноутбуке Азизы. Теперь он хочет перейти на файловый сервер и контроллер домена.', 'The attacker is on Aziza\'s laptop. Now he wants to move to the file server and the domain controller.'),
      proof: 'pc-aziza 10.0.20.15 → fs01 10.0.10.5 :445 :3389',
      options: [
        [t('Tarmoq segmentatsiyasi', 'Сегментация сети', 'Network segmentation'), t('Ofis noutbuklari alohida segmentda va serverlarning boshqaruv portlariga ulana olmaydi. Ichki devor urinishni rad etadi va qayd qiladi.', 'Офисные ноутбуки в отдельном сегменте и не достают до портов управления серверов. Внутренний экран отклоняет попытку и записывает её.', 'Office laptops sit in a separate segment and cannot reach the servers\' management ports. The internal firewall denies the attempt and logs it.')],
        [t('Zaxira nusxa olish', 'Резервное копирование', 'Backups'), t('Zaxira hujumdan keyin tiklanishga yordam beradi, lekin hujumchining serverga oʻtishini toʻxtatmaydi.', 'Резервная копия помогает восстановиться после атаки, но не мешает перейти на сервер.', 'A backup helps you recover after an attack, but it does not stop the move to the server.')],
        [t('Pochta filtri', 'Почтовый фильтр', 'Mail filter'), t('Hujumchi allaqachon ichkarida va xat yubormayapti: u tarmoq orqali toʻgʻridan-toʻgʻri ulanmoqda.', 'Атакующий уже внутри и писем не шлёт: он подключается прямо по сети.', 'The attacker is already inside and sends no emails: he connects directly over the network.')],
      ],
    },
    {
      name: t('Maʼlumot oʻgʻirlash', 'Кража данных', 'Data theft'),
      what: t('Hujumchi mijozlar bazasini arxivlab, tunda tashqi serverga yubormoqchi.', 'Атакующий упаковал базу клиентов и ночью отправляет её на внешний сервер.', 'The attacker packed the customer database and is sending it to an external server at night.'),
      proof: 'db01 → 203.0.113.200:443  clients_2026.zip  4.2 GB',
      options: [
        [t('Ikki bosqichli autentifikatsiya (MFA)', 'Двухфакторная аутентификация (MFA)', 'Two-factor authentication (MFA)'), t('MFA kirish paytida tekshiradi. Bu yerda hujumchi hech qayerga kirmayapti, u maʼlumotni olib chiqmoqda.', 'MFA проверяет при входе. Здесь атакующий никуда не входит, он выносит данные.', 'MFA checks at sign-in. Here the attacker is not signing in anywhere, he is taking data out.')],
        [t('DLP va chiquvchi trafik qoidasi', 'DLP и правило исходящего трафика', 'DLP and an outbound traffic rule'), t('Tunda bazadan notanish manzilga 4 GB: DLP mijozlar maʼlumotini taniydi, chiquvchi qoida bazaga internetga chiqishni taqiqlaydi. Uzatish uziladi.', 'Четыре гигабайта ночью с базы на чужой адрес: DLP узнаёт данные клиентов, а правило запрещает базе выход в интернет. Передача обрывается.', 'Four gigabytes at night from the database to a foreign address: DLP recognizes customer data, and the rule forbids the database from reaching the internet. The transfer is cut off.')],
        [t('Qumdon (sandbox)', 'Песочница', 'Sandbox'), t('Qumdon kirib kelayotgan fayllarni sinaydi. Chiqib ketayotgan arxivni u koʻrmaydi.', 'Песочница проверяет входящие файлы. Уходящий архив она не видит.', 'The sandbox tests incoming files. It does not see an outgoing archive.')],
      ],
    },
  ];
  const label: Record<NodeId, string> = {
    net: t('Hujumchi', 'Атакующий', 'Attacker'), out: t('Tashqi server', 'Внешний сервер', 'External server'), gw: t('Pochta shlyuzi', 'Почтовый шлюз', 'Mail gateway'), pc: t('Aziza', 'Азиза', 'Aziza'),
    fs: t('Server · DC', 'Сервер · DC', 'Server · DC'), db: t('Mijozlar bazasi', 'База клиентов', 'Customer database'), soc: 'SOC · SIEM',
  };

  const [stage, setStage] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [caught, setCaught] = useState<boolean[]>(() => ROUTE.map(() => false));
  const [log, setLog] = useState<{ time: string; src: string; text: string }[]>([]);
  const [final, setFinal] = useState(false);
  const [beat, setBeat] = useState<{ kind: 'block' | 'breach'; n: number; at: number } | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const ringsRef = useRef<SVGSVGElement>(null);
  const solvedRef = useRef(false);

  const R = ROUTE[stage];
  const S = stages[stage];
  const result = picked === null ? 'idle' : picked === R.ok ? 'blocked' : 'breached';
  const at = final ? 'net' : result === 'breached' ? R.to : R.from;
  const done = caught.filter(Boolean).length;

  function choose(i: number) {
    setPicked(i);
    if (i === R.ok) {
      setCaught(c => c.map((v, k) => v || k === stage));
      setLog(l => [...l, { time: R.time, src: R.src, text: R.alert }]);
    }
    setBeat(b => ({ kind: i === R.ok ? 'block' : 'breach', n: (b?.n ?? 0) + 1, at: stage }));
  }
  function next() {
    if (stage < ROUTE.length - 1) { setStage(stage + 1); setPicked(null); return; }
    setFinal(true);
    setLog(l => [...l, { time: '03:47:21', src: 'SIEM', text: t('5 ogohlantirish → 1 hodisa: 203.0.113.66', '5 тревог → 1 инцидент: 203.0.113.66', '5 alerts → 1 incident: 203.0.113.66') }]);
  }

  useEffect(() => {
    if (final && !solvedRef.current) { solvedRef.current = true; onSolved(); }
  }, [final, onSolved]);

  // Each verdict: the shield springs up and the token bounces off it, or the target node flashes.
  useEffect(() => {
    const map = mapRef.current;
    if (!beat || !map) return;
    const R = ROUTE[beat.at];
    if (beat.kind === 'block') {
      const { width, height } = map.getBoundingClientRect();
      const a = POS[R.from];
      const dx = ((R.shield.x - a.x) / 100) * width * 0.8;
      const dy = ((R.shield.y - a.y) / 100) * height * 0.8;
      play(map.querySelector('[data-anim="token"]'), { translate: ['0px 0px', `${dx}px ${dy}px`, '0px 0px'], duration: 800, ease: 'inOutQuad' }, 1600);
      play(map.querySelector(`[data-shield="${beat.at}"]`), { scale: [0.2, 1], rotate: [-40, 0], duration: 600, delay: 300, ease: 'outBack' }, 1800);
      play(map.querySelector('[data-node="soc"]'), { boxShadow: ['0 0 0 0px rgb(var(--danger) / 0.7)', '0 0 0 22px rgb(var(--danger) / 0)'], duration: 900, delay: 500, ease: 'outQuad' }, 2000);
      play(logRef.current?.lastElementChild, { opacity: [0, 1], translate: ['-14px 0px', '0px 0px'], duration: 450, delay: 500, ease: 'outExpo' }, 1600);
    } else {
      play(map.querySelector(`[data-node="${R.to}"]`), { boxShadow: ['0 0 0 0px rgb(var(--danger) / 0.8)', '0 0 0 20px rgb(var(--danger) / 0)'], duration: 900, delay: 650, ease: 'outQuad' }, 2200);
    }
  }, [beat]);

  // Decoration: telemetry marches to the SOC, the attacker pings, the threatened path crawls.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const stops = [
      loop(map.querySelectorAll('[data-anim="telemetry"]'), { strokeDashoffset: [0, -10], duration: 900, ease: 'linear' }),
      loop(map.querySelector('[data-anim="ping"]'), { scale: [1, 2.2], opacity: [0.7, 0], duration: 1500, ease: 'outQuad' }),
      loop(map.querySelector('[data-anim="threat"]'), { strokeDashoffset: [0, -12], duration: 700, ease: 'linear' }),
    ];
    return () => stops.forEach(s => s());
  }, [stage, result, final]);

  useEffect(() => {
    if (final) play(ringsRef.current?.querySelectorAll('[data-anim="ring"]'), { scale: [0.55, 1], opacity: [0, 1], duration: 700, delay: stagger(110), ease: 'outBack' }, 2200);
  }, [final]);

  const threatCls = result === 'breached' ? 'stroke-danger' : result === 'blocked' ? 'stroke-surface-500' : 'stroke-danger';
  const breachedNode = result === 'breached' && !final ? R.to : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <div ref={mapRef} className="relative aspect-square w-full overflow-hidden rounded-lg border border-border bg-surface-950 sm:aspect-[16/10]">
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {WIRES.map(([a, b]) => line(POS[a], POS[b], 'stroke-surface-600 [stroke-width:2]', a + b))}
            {WATCHED.map(n => (
              <line key={n} data-anim="telemetry" x1={POS[n].x} y1={POS[n].y} x2={POS.soc.x} y2={POS.soc.y} vectorEffect="non-scaling-stroke" className="stroke-cyan-500/40 [stroke-dasharray:3_7] [stroke-width:1.5]" />
            ))}
            {!final && (
              <line key={`${stage}-${result}`} data-anim={result === 'idle' ? 'threat' : undefined} x1={POS[R.from].x} y1={POS[R.from].y} x2={POS[R.to].x} y2={POS[R.to].y} vectorEffect="non-scaling-stroke"
                className={`${threatCls} [stroke-width:2.5] ${result === 'breached' ? '' : '[stroke-dasharray:6_6]'}`} />
            )}
          </svg>
          {(Object.keys(POS) as NodeId[]).map(n => {
            const Glyph = ICON[n];
            const enemy = n === 'net' || n === 'out';
            const hot = n === breachedNode;
            return (
              <div key={n} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${POS[n].x}%`, top: `${POS[n].y}%` }}>
                <div data-node={n} className={`grid h-10 w-10 place-items-center rounded-full border-2 transition-colors duration-500 sm:h-12 sm:w-12 ${hot ? 'border-danger bg-danger/25 text-danger' : enemy ? 'border-danger/50 bg-surface-900 text-danger' : n === 'soc' ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300' : 'border-border-light bg-surface-800 text-text-primary'}`}>
                  <Glyph size={20} weight="duotone" aria-hidden="true" />
                </div>
                <span className="mt-1 max-w-[4.5rem] text-center rounded-xs bg-surface-950/80 px-1 text-[10px] font-medium leading-4 text-text-secondary sm:text-xs">{label[n]}</span>
              </div>
            );
          })}
          {ROUTE.map((r, i) => caught[i] && (
            <div key={i} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${r.shield.x}%`, top: `${r.shield.y}%` }}>
              <div data-shield={i} className="grid h-7 w-7 place-items-center rounded-full bg-success text-text-inverse shadow-md sm:h-8 sm:w-8">
                <ShieldCheck size={17} weight="duotone" aria-hidden="true" />
              </div>
            </div>
          ))}
          <div className={`absolute -translate-x-1/2 -translate-y-1/2 motion-safe:transition-[left,top] motion-safe:duration-700 ${final ? 'opacity-40' : ''}`} style={{ left: `${POS[at].x}%`, top: `${POS[at].y}%` }}>
            {/* A badge on the node's upper-right corner, a fixed offset at any map size. */}
            <div className="translate-x-[20px] -translate-y-[20px]">
            <div data-anim="token" className="relative grid h-6 w-6 place-items-center rounded-full bg-danger text-onaccent shadow-md ring-2 ring-surface-950">
              <span data-anim="ping" aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-danger opacity-0" />
              <Detective size={13} weight="duotone" aria-hidden="true" />
            </div>
            </div>
          </div>
        </div>
        <section className="rounded-lg border border-border bg-surface-950 p-3.5" aria-label={t('SOC ogohlantirishlari', 'Тревоги SOC', 'SOC alerts')}>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
            <span className={`h-2 w-2 rounded-full ${log.length ? 'bg-danger' : 'bg-success'}`} /> SOC · {t('ogohlantirishlar jurnali', 'журнал тревог', 'alert log')}
          </p>
          <ol ref={logRef} aria-live="polite" className="mt-2 flex min-h-[3rem] flex-col gap-1 font-mono text-xs leading-5">
            {log.length === 0 && <li className="text-text-muted">{t('Hozircha tinch.', 'Пока тихо.', 'All quiet for now.')}</li>}
            {log.map((e, i) => (
              <li key={i} className="num flex gap-2 rounded-xs px-1">
                <span className="text-text-muted">{e.time}</span>
                <span className={`w-12 shrink-0 font-bold ${e.src === 'SIEM' ? 'text-cyan-300' : 'text-danger'}`}>{e.src}</span>
                <span className="min-w-0 break-words text-text-primary">{e.text}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <ol className="grid grid-cols-5 gap-1.5" aria-label={t('Hujum zanjiri', 'Цепочка атаки', 'Attack chain')}>
          {stages.map((s, i) => (
            <li key={i} className="flex flex-col gap-1">
              <span className={`h-1.5 rounded-full transition-colors ${caught[i] ? 'bg-success' : i === stage && !final ? 'bg-danger' : 'bg-surface-700'}`} />
              <span className={`truncate text-[11px] leading-4 ${i === stage && !final ? 'font-semibold text-text-primary' : 'text-text-muted'}`}>{i + 1}. {s.name}</span>
            </li>
          ))}
        </ol>

        {!final ? (
          <div key={stage} className="rise-in flex flex-col gap-3">
            {stage > 0 && <p className="text-sm text-text-muted">{t('Hech bir himoya mukammal emas. Faraz qilaylik, hujumchi boshqa yoʻl topdi.', 'Ни одна защита не идеальна. Допустим, атакующий нашёл обходной путь.', 'No defence is perfect. Suppose the attacker found a way around it.')}</p>}
            <p className="text-base font-bold text-text-primary">{stage + 1}/5 · {S.name}</p>
            <p className="text-sm leading-relaxed text-text-secondary">{S.what}</p>
            <p className="num break-all rounded-md bg-surface-800 px-3 py-2 font-mono text-xs text-text-primary">{S.proof}</p>
            <p className="text-sm font-semibold text-text-primary">{t('Qaysi himoya buni aniqlaydi yoki toʻxtatadi?', 'Какая защита это заметит или остановит?', 'Which defence will notice or stop this?')}</p>
            <div className="flex flex-col gap-2">
              {S.options.map(([text], i) => {
                const mine = picked === i;
                const tone = mine ? (i === R.ok ? 'border-success bg-success/15' : 'border-danger bg-danger/15') : 'border-border-light bg-surface-800 hover:border-cyan-500/50';
                return (
                  <button key={i} type="button" disabled={picked !== null} onClick={() => choose(i)} aria-pressed={mine}
                    className={`flex min-h-[44px] items-center gap-2.5 rounded-md border px-3 py-2 text-left text-sm text-text-primary transition-colors disabled:cursor-default ${tone} ${picked !== null && !mine ? 'opacity-60' : ''}`}>
                    <ShieldCheck size={18} weight="duotone" aria-hidden="true" className={mine && i === R.ok ? 'text-success' : 'text-cyan-400'} />
                    <span className="min-w-0 flex-1">{text}</span>
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <Note tone={result === 'blocked' ? 'good' : 'bad'}>
                {result === 'blocked'
                  ? S.options[picked][1]
                  : <>{t('Hujum oʻtib ketdi. ', 'Атака прошла. ', 'The attack got through. ')}{S.options[picked][1]}</>}
              </Note>
            )}
            {result === 'breached' && <div><Button type="button" variant="secondary" onClick={() => setPicked(null)}><RefreshIcon size={16} /> {t('Qayta urinish', 'Попробовать снова', 'Try again')}</Button></div>}
            {result === 'blocked' && (
              <div><Button type="button" onClick={next}>
                {stage < 4 ? t('Keyingi bosqich', 'Следующий этап', 'Next stage') : t('Himoya qatlamlarini koʻrish', 'Посмотреть слои защиты', 'See the defence layers')} <ChevronRightIcon size={16} />
              </Button></div>
            )}
          </div>
        ) : (
          <div className="rise-in flex flex-col gap-3">
            <p className="text-base font-bold text-text-primary">{t('Chuqur himoya', 'Эшелонированная защита', 'Defence in depth')}</p>
            <div className="flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
              <svg ref={ringsRef} viewBox="0 0 220 220" className="h-48 w-48 shrink-0" aria-hidden="true">
                {RINGS.map((r, i) => (
                  <g key={r} data-anim="ring" style={{ transformBox: 'view-box', transformOrigin: '110px 110px' }}>
                    <circle cx="110" cy="110" r={r - 7} fill="none" className="stroke-cyan-400" strokeWidth="13" strokeOpacity={0.22 + i * 0.14} />
                    <text x="110" y={110 - r + 11} textAnchor="middle" className="num fill-text-primary text-[10px] font-bold">{i + 1}</text>
                    {(() => {
                      const a = ((-140 + i * 70) * Math.PI) / 180;
                      const p = (d: number) => ({ x: 110 + Math.cos(a) * d, y: 110 + Math.sin(a) * d });
                      return <>{line(p(112), p(r + 2), 'stroke-danger [stroke-width:2.5]')}<circle cx={p(r + 2).x} cy={p(r + 2).y} r="4" className="fill-danger" /></>;
                    })()}
                  </g>
                ))}
                <circle cx="110" cy="110" r="17" className="fill-success/25 stroke-success" strokeWidth="2" />
                <text x="110" y="114" textAnchor="middle" className="fill-success text-[11px] font-bold">DB</text>
              </svg>
              <ol className="flex w-full flex-col gap-1.5 text-sm">
                {stages.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="num grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cyan-500/20 text-xs font-bold text-cyan-300">{i + 1}</span>
                    <span className="min-w-0 text-text-secondary"><span className="font-semibold text-text-primary">{s.options[ROUTE[i].ok][0]}</span> · {s.name}</span>
                  </li>
                ))}
              </ol>
            </div>
            <Note tone="good">{t('Hujumni bitta devor emas, beshta qatlam toʻxtatdi. Biri oʻtkazib yuborsa, keyingisi ushlaydi, SIEM esa besh ogohlantirishni bitta hodisaga bogʻlaydi: SOC buni bitta hujum deb koʻradi.', 'Атаку остановила не одна стена, а пять слоёв. Пропустит один - поймает следующий, а SIEM связывает пять тревог в один инцидент: SOC видит, что это одна атака.', 'The attack was stopped not by one wall but by five layers. If one misses it, the next catches it, and the SIEM links five alerts into one incident: the SOC sees it is a single attack.')}</Note>
          </div>
        )}

        <Tasks label={t('Topshiriqlar', 'Задания', 'Tasks')} items={[
          { done: done === 5, text: t(`Hujumni har bosqichda toʻxtating (${done}/5)`, `Остановите атаку на каждом этапе (${done} из 5)`, `Stop the attack at every stage (${done}/5)`) },
          { done: final, text: t('Toʻliq zanjirni va himoya qatlamlarini koʻring', 'Посмотрите всю цепочку и слои защиты', 'See the whole chain and the defence layers') },
        ]} />
      </div>
    </div>
  );
}
