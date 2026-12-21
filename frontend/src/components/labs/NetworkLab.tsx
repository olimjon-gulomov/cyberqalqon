'use client';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { Cloud, DeviceMobile, HardDrives, Laptop, Moon, Network, Printer, SecurityCamera, ShieldCheck, Sun, Television, WifiHigh } from '@phosphor-icons/react/dist/ssr';
import type { IconProps } from '@phosphor-icons/react';
import { loop, play } from '@/lib/anime';
import { Button } from '@/components/ui';
import { Note, pick, Tasks, type LabProps } from './parts';

type Id = 'internet' | 'router' | 'ap' | 'nas' | 'printer' | 'laptop' | 'phone' | 'tv' | 'camera';
interface Flow { id: string; route: Id[]; n: number; bad?: boolean }
interface Conn { at: string; dst: string; size: string; bad?: boolean }
interface Event { d: Id; dst: string; size: string; bad?: boolean }

/** Map positions in viewBox units (0 0 100 80). */
const POS: Record<Id, [number, number]> = {
  internet: [50, 8], router: [50, 26], nas: [13, 40], printer: [87, 40], ap: [50, 47],
  laptop: [12, 64], phone: [37, 66], tv: [63, 66], camera: [88, 64],
};
const LINKS: [Id, Id][] = [['router', 'internet'], ['nas', 'router'], ['printer', 'router'], ['ap', 'router'], ['laptop', 'ap'], ['phone', 'ap'], ['tv', 'ap'], ['camera', 'ap']];
const ICON: Record<Id, ComponentType<IconProps>> = { internet: Cloud, router: Network, ap: WifiHigh, nas: HardDrives, printer: Printer, laptop: Laptop, phone: DeviceMobile, tv: Television, camera: SecurityCamera };
const IP: Record<Id, string> = { internet: '', router: '192.168.1.1', ap: '192.168.1.2', nas: '192.168.1.10', laptop: '192.168.1.21', phone: '192.168.1.22', tv: '192.168.1.30', camera: '192.168.1.40', printer: '192.168.1.50' };
const MAC: Partial<Record<Id, string>> = { router: 'a4:1f:01', ap: 'a4:1f:02', nas: '00:11:32', laptop: '3c:22:fb', phone: 'f0:99:b6', tv: '7c:64:56', camera: 'e4:24:6c', printer: '00:1b:a9' };
const PORTS: Partial<Record<Id, string[]>> = { router: ['53 DNS', '443 admin'], nas: ['445 SMB', '5000 web'], printer: ['631 IPP', '9100'], tv: ['8008 cast'], camera: ['23 telnet', '80 http', '554 rtsp'] };
const CONNS: Partial<Record<Id, Conn[]>> = {
  laptop: [{ at: '14:02', dst: 'news.example:443', size: '2.1 MB' }, { at: '14:05', dst: 'mail.example:443', size: '0.3 MB' }, { at: '14:06', dst: '192.168.1.50:9100', size: '0.8 MB' }, { at: '14:10', dst: '192.168.1.10:445', size: '5 MB' }],
  phone: [{ at: '14:03', dst: 'messenger.example:443', size: '0.4 MB' }, { at: '03:00', dst: 'photos.example:443', size: '1.2 MB' }],
  tv: [{ at: '20:15', dst: 'video.example:443', size: '1.8 GB' }],
  camera: [{ at: '14:00', dst: 'cam-cloud.example:443', size: '0.2 MB' }, { at: '02:47', dst: '203.0.113.77:6667', size: '18 MB', bad: true }, { at: '03:12', dst: '203.0.113.77:6667', size: '26 MB', bad: true }],
  nas: [{ at: '01:00', dst: 'backup.example:443', size: '2.4 GB' }, { at: '14:10', dst: '← 192.168.1.21', size: '5 MB' }],
  printer: [{ at: '14:06', dst: '← 192.168.1.21', size: '0.8 MB' }],
};
const DAY: Event[] = [
  { d: 'laptop', dst: 'news.example:443', size: '48 KB' }, { d: 'tv', dst: 'video.example:443', size: '2.4 MB' }, { d: 'phone', dst: 'messenger.example:443', size: '3 KB' },
  { d: 'laptop', dst: '192.168.1.50:9100', size: '120 KB' }, { d: 'camera', dst: 'cam-cloud.example:443', size: '1 KB' }, { d: 'laptop', dst: '192.168.1.10:445', size: '310 KB' },
];
const NIGHT: Event[] = [
  { d: 'nas', dst: 'backup.example:443', size: '8.1 MB' }, { d: 'camera', dst: '203.0.113.77:6667', size: '1.9 MB', bad: true }, { d: 'phone', dst: 'photos.example:443', size: '40 KB' },
  { d: 'camera', dst: '203.0.113.77:6667', size: '2.2 MB', bad: true }, { d: 'nas', dst: 'backup.example:443', size: '7.6 MB' }, { d: 'camera', dst: '203.0.113.77:6667', size: '1.7 MB', bad: true },
];

function flows(night: boolean, blocked: boolean): Flow[] {
  if (!night) return [
    { id: 'lap-up', route: ['laptop', 'ap', 'router', 'internet'], n: 2 }, { id: 'lap-dn', route: ['internet', 'router', 'ap', 'laptop'], n: 2 },
    { id: 'phone', route: ['internet', 'router', 'ap', 'phone'], n: 2 }, { id: 'tv', route: ['internet', 'router', 'ap', 'tv'], n: 3 },
    { id: 'cam', route: ['camera', 'ap', 'router', 'internet'], n: 1 }, { id: 'print', route: ['laptop', 'ap', 'router', 'printer'], n: 1 },
    { id: 'nas', route: ['nas', 'router', 'ap', 'laptop'], n: 1 },
  ];
  return [
    { id: 'backup', route: ['nas', 'router', 'internet'], n: 3 }, { id: 'sync', route: ['phone', 'ap', 'router', 'internet'], n: 1 },
    { id: 'bad', route: blocked ? ['camera', 'ap', 'router'] : ['camera', 'ap', 'router', 'internet'], n: 4, bad: true },
  ];
}
const SEG = 650; // ms per hop

export default function NetworkLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [night, setNight] = useState(false);
  const [sel, setSel] = useState<Id | null>(null);
  const [gw, setGw] = useState(false);
  const [flagged, setFlagged] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [pwd, setPwd] = useState(false);
  const [note, setNote] = useState<{ tone: 'good' | 'bad' | 'info'; text: string } | null>(null);
  const [tick, setTick] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const shieldRef = useRef<HTMLSpanElement>(null);
  const fired = useRef(false);
  const all = gw && flagged && blocked && pwd;
  const live = flows(night, blocked);

  useEffect(() => { if (all && !fired.current) { fired.current = true; onSolved(); } }, [all, onSolved]);
  useEffect(() => { const id = window.setInterval(() => setTick(n => n + 1), 1500); return () => window.clearInterval(id); }, []);
  // Packets: each one loops along its route, hop by hop. Decoration only: the
  // line widths and the traffic log below say the same thing in still form.
  useEffect(() => {
    const stops = Array.from(svgRef.current?.querySelectorAll<SVGCircleElement>('[data-route]') ?? []).map(el => {
      const pts = el.dataset.route!.split(';');
      const dur = (pts.length - 1) * SEG;
      const ends = el.dataset.bad === 'stop';
      return loop(el, {
        translate: pts, opacity: ends ? [0, 1, 1, 1, 0] : [0, 1, 1, 1, 1, 0],
        duration: dur, delay: Number(el.dataset.delay), ease: 'linear',
      });
    });
    const ring = svgRef.current?.querySelector('[data-ring]');
    if (ring) stops.push(loop(ring, { scale: [1, 2.4], opacity: [0.7, 0], duration: 900, ease: 'outQuad' }));
    return () => stops.forEach(s => s());
  }, [night, blocked]);
  useEffect(() => { if (blocked) play(shieldRef.current, { scale: [0.2, 1], duration: 600, ease: 'outBack' }); }, [blocked]);
  useEffect(() => { play(cardRef.current, { opacity: [0, 1], translate: ['0px 10px', '0px 0px'], duration: 320, ease: 'outQuad' }); }, [sel]);

  const name: Record<Id, string> = {
    internet: t('Internet', 'Интернет', 'Internet'), router: t('Router', 'Роутер', 'Router'), ap: 'Wi-Fi', nas: 'NAS', printer: t('Printer', 'Принтер', 'Printer'),
    laptop: t('Noutbuk', 'Ноутбук', 'Laptop'), phone: t('Telefon', 'Телефон', 'Phone'), tv: 'Smart TV', camera: t('IP-kamera', 'IP-камера', 'IP camera'),
  };
  const about: Record<Id, string> = {
    internet: t('Tashqi dunyo: saytlar, xizmatlar va notanish manzillar. Bu endi sizning tarmogʻingiz emas.', 'Внешний мир: сайты, сервисы и незнакомые адреса. Это уже не ваша сеть.', 'The outside world: websites, services and unknown addresses. This is no longer your network.'),
    router: t('Uy tarmogʻining eshigi: har bir paket internetga shu yerdan chiqadi va shu yerdan kiradi. Ichida fayrvol bor.', 'Дверь домашней сети: каждый пакет выходит в интернет и входит обратно через неё. Внутри файрвол.', 'The door of the home network: every packet leaves for the internet and comes back through it. The firewall is inside.'),
    ap: t('Simsiz ulanish nuqtasi: telefon, noutbuk, TV va kamera routerga shu orqali yetadi.', 'Точка доступа: телефон, ноутбук, TV и камера попадают к роутеру через неё.', 'Access point: the phone, laptop, TV and camera reach the router through it.'),
    nas: t('Oilaviy fayl ombori. Har kecha 01:00 da bulutga zaxira nusxa yuboradi.', 'Семейное хранилище файлов. Каждую ночь в 01:00 отправляет резервную копию в облако.', 'The family file storage. Every night at 01:00 it sends a backup to the cloud.'),
    printer: t('Chop etish buyrugʻini faqat uy tarmogʻidan oladi.', 'Принимает задания печати только из домашней сети.', 'Accepts print jobs only from the home network.'),
    laptop: t('Aziza ishlaydigan noutbuk.', 'Ноутбук, за которым работает Азиза.', 'The laptop Aziza works on.'),
    phone: t('Telefon: messenjer va rasmlar zaxirasi.', 'Телефон: мессенджер и резервная копия фото.', 'Phone: messenger and photo backup.'),
    tv: t('Kechqurun film koʻrsatadi: trafik koʻp, lekin manzil tanish.', 'По вечерам показывает фильмы: трафика много, но адрес знакомый.', 'Plays movies in the evening: lots of traffic, but the address is familiar.'),
    camera: t('Hovlidagi kamera.', 'Камера во дворе.', 'The camera in the yard.'),
  };
  const why: Partial<Record<Id, string>> = {
    nas: t('Kechasi koʻp yuboradi, lekin backup.example:443 ga: tanish zaxira xizmati, HTTPS, belgilangan vaqtda. Hajmning oʻzi belgi emas.', 'Ночью отправляет много, но на backup.example:443: знакомый сервис резервных копий, HTTPS, по расписанию. Объём сам по себе не признак.', 'It sends a lot at night, but to backup.example:443: a familiar backup service, HTTPS, on a schedule. Volume alone is not a sign.'),
    tv: t('Video koʻp joy oladi, lekin video.example:443 kutilgan manzil.', 'Видео занимает много, но video.example:443 - ожидаемый адрес.', 'Video takes a lot, but video.example:443 is an expected address.'),
  };

  const tap = (id: Id) => {
    setSel(id);
    if (gw) return setNote(null);
    if (id === 'router') { setGw(true); return setNote({ tone: 'good', text: t('Toʻgʻri: router shlyuz (gateway). Hamma chiziqlar unda uchrashadi, shuning uchun fayrvol aynan shu yerda turadi.', 'Верно: роутер - это шлюз (gateway). Все линии сходятся в нём, поэтому файрвол стоит именно здесь.', 'Correct: the router is the gateway. All lines meet in it, so the firewall sits right here.') }); }
    setNote({
      tone: 'info', text: id === 'ap' ? t('Yaqin: Wi-Fi orqali faqat simsiz qurilmalar oʻtadi. NAS va printer routerga kabel bilan ulangan.', 'Близко: через Wi-Fi идут только беспроводные устройства. NAS и принтер подключены к роутеру кабелем.', 'Close: only wireless devices go through Wi-Fi. The NAS and printer are connected to the router by cable.')
        : id === 'internet' ? t('Internet tarmoqdan tashqarida. Shlyuz esa uy tarmogʻi bilan internet orasidagi eshik.', 'Интернет вне сети. А шлюз - это дверь между домашней сетью и интернетом.', 'The internet is outside the network. The gateway is the door between the home network and the internet.')
        : t('Bu qurilma faqat oʻz trafigini yuboradi. Chiziqlar qayerda uchrashishini koʻring.', 'Это устройство отправляет только свой трафик. Посмотрите, где сходятся линии.', 'This device sends only its own traffic. Look at where the lines meet.'),
    });
  };
  const flag = (id: Id) => {
    if (id !== 'camera') return setNote({ tone: 'bad', text: why[id] ?? t('Uning ulanishlari tanish xizmatlarga ketadi yoki umuman tashqariga chiqmaydi.', 'Его соединения идут к знакомым сервисам или вообще не выходят наружу.', 'Its connections go to familiar services or never leave the network.') });
    setFlagged(true);
    setNote({ tone: 'good', text: t('Topildi. Kameraning tungi 03:00 da port 6667 (IRC, botnetlarning klassik buyruq kanali) orqali yalangʻoch IP manzilga oʻnlab MB yuborishiga sabab yoʻq. U, ehtimol, zararlangan: zavod paroli admin/admin eshikni ochib bergan.', 'Найдено. Камере незачем в 03:00 слать десятки МБ на голый IP-адрес через порт 6667 (IRC, классический канал управления ботнетом). Скорее всего, она заражена: заводской пароль admin/admin открыл дверь.', 'Found it. A camera has no reason to send tens of MB to a bare IP address at 03:00 over port 6667 (IRC, a classic botnet control channel). It is most likely infected: the factory password admin/admin opened the door.') });
  };
  const block = () => {
    setBlocked(true);
    setNote({ tone: 'good', text: t('Router endi 203.0.113.77 ga ketayotgan paketlarni tashlab yuboradi: qizil paketlar qalqonda toʻxtaydi, qolgan tarmoq ishlashda davom etadi. Endi parolni almashtiring, aks holda kamera yana zararlanadi.', 'Роутер теперь отбрасывает пакеты на 203.0.113.77: красные пакеты останавливаются у щита, остальная сеть работает как прежде. Теперь смените пароль, иначе камеру заразят снова.', 'The router now drops packets to 203.0.113.77: red packets stop at the shield, and the rest of the network works as before. Now change the password, or the camera will be infected again.') });
  };
  const changePwd = () => {
    setPwd(true);
    setNote({ tone: 'good', text: t('Zavod parollari qoʻllanmalarda ochiq yozilgan, botlar aynan ularni sinaydi. Endi kamerada noyob parol bor. Yana: proshivkani yangilang va IoT qurilmalarni alohida mehmon Wi-Fi tarmogʻiga chiqaring.', 'Заводские пароли открыто напечатаны в инструкциях, боты перебирают именно их. Теперь у камеры уникальный пароль. Ещё: обновите прошивку и вынесите IoT-устройства в отдельную гостевую Wi-Fi сеть.', 'Factory passwords are printed openly in manuals, and bots try exactly those. Now the camera has a unique password. Also: update the firmware and move IoT devices to a separate guest Wi-Fi network.') });
  };

  const load = new Map<string, { n: number; bad: boolean }>();
  live.forEach(f => f.route.slice(1).forEach((b, i) => {
    const k = [f.route[i], b].sort().join('-');
    const cur = load.get(k) ?? { n: 0, bad: false };
    load.set(k, { n: cur.n + f.n, bad: cur.bad || !!f.bad });
  }));
  const pool = night ? NIGHT : DAY;
  const clock = (n: number) => { const v = (night ? 3 * 3600 + 12 * 60 : 14 * 3600) + Math.max(0, n) * 7; return [Math.floor(v / 3600) % 24, Math.floor(v / 60) % 60, v % 60].map(x => String(x).padStart(2, '0')).join(':'); };
  const rows = Array.from({ length: 5 }, (_, j) => ({ key: tick - j, e: pool[(((tick - j) % pool.length) + pool.length) % pool.length], s: tick - j }));
  const s = sel;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 rounded-md bg-surface-950 p-1">
            {[false, true].map(n => (
              <button key={String(n)} type="button" aria-pressed={night === n} onClick={() => setNight(n)}
                className={`flex min-h-10 items-center gap-1.5 rounded-sm px-3 text-sm font-semibold transition-colors ${night === n ? 'bg-surface-700 text-text-primary' : 'text-text-secondary hover:text-text-primary'}`}>
                {n ? <Moon size={16} weight="duotone" /> : <Sun size={16} weight="duotone" />}<span className="num">{n ? '03:12' : '14:00'}</span> {n ? t('tun', 'ночь', 'night') : t('kun', 'день', 'day')}
              </button>
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-muted" aria-label={t('Belgilar', 'Обозначения', 'Legend')}>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-cyan-400" />{t('oddiy trafik', 'обычный трафик', 'normal traffic')}</li>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-danger" />{t('shubhali', 'подозрительный', 'suspicious')}</li>
            <li className="flex items-center gap-1.5"><span className="h-1 w-4 rounded-full bg-surface-500" />{t('qalinlik = hajm', 'толщина = объём', 'thickness = volume')}</li>
            <li className="flex items-center gap-1.5"><ShieldCheck size={13} weight="duotone" className="text-success" />{t('toʻsilgan', 'заблокировано', 'blocked')}</li>
          </ul>
        </div>
        <div className={`relative aspect-[5/4] w-full overflow-hidden rounded-lg border border-border transition-colors duration-700 ${night ? 'bg-surface-950' : 'bg-surface-900'}`}>
          <svg ref={svgRef} viewBox="0 0 100 80" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <rect x="4" y="18" width="92" height="59" rx="3" className="fill-none stroke-border" strokeWidth="0.3" strokeDasharray="1.5 1" />
            <text x="6" y="21.5" fontSize="2.4" className="fill-text-muted">{t('Uy tarmogʻi 192.168.1.0/24', 'Домашняя сеть 192.168.1.0/24', 'Home network 192.168.1.0/24')}</text>
            {LINKS.map(([a, b]) => {
              const l = load.get([a, b].sort().join('-'));
              return <line key={a + b} x1={POS[a][0]} y1={POS[a][1]} x2={POS[b][0]} y2={POS[b][1]} strokeLinecap="round" className={`transition-all duration-500 ${l?.bad ? 'stroke-danger/50' : 'stroke-surface-600'}`} strokeWidth={0.5 + (l?.n ?? 0) * 0.28} strokeDasharray={b === 'ap' ? '1.2 0.8' : undefined} />;
            })}
            {live.flatMap(f => Array.from({ length: f.n }, (_, i) => (
              <circle key={`${f.id}-${i}-${night}-${blocked}`} r="0.9" cx="0" cy="0" className={`opacity-0 ${f.bad ? 'fill-danger' : 'fill-cyan-400'}`}
                data-route={f.route.map(id => `${POS[id][0]}px ${POS[id][1]}px`).join(';')} data-bad={f.bad && blocked ? 'stop' : ''}
                data-delay={Math.round((i * (f.route.length - 1) * SEG) / f.n)} />
            )))}
            {blocked && night && <circle data-ring cx={POS.router[0]} cy={POS.router[1]} r="4" className="fill-none stroke-danger" strokeWidth="0.5" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />}
          </svg>
          {(Object.keys(POS) as Id[]).map(id => {
            const Icon = ICON[id];
            const bad = id === 'camera' && flagged && !blocked;
            return (
              <div key={id} className="absolute -translate-x-1/2 -translate-y-5 sm:-translate-y-6" style={{ left: `${POS[id][0]}%`, top: `${(POS[id][1] / 80) * 100}%` }}>
                <button type="button" onClick={() => tap(id)} aria-pressed={sel === id} aria-label={`${name[id]}${IP[id] ? `, ${IP[id]}` : ''}`}
                  className="group flex w-16 flex-col items-center gap-0.5 sm:w-20">
                  <span className={`relative grid h-10 w-10 place-items-center rounded-full border-2 transition-colors sm:h-12 sm:w-12 ${sel === id ? 'border-cyan-400 bg-cyan-500/20' : bad ? 'border-danger bg-danger/15' : id === 'router' && blocked ? 'border-success bg-surface-800' : 'border-border-light bg-surface-800 group-hover:border-surface-400'}`}>
                    <Icon size={20} weight="duotone" className={bad ? 'text-danger' : id === 'internet' ? 'text-text-secondary' : 'text-cyan-300'} />
                    {bad && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full border-2 border-danger motion-reduce:animate-none" />}
                    {id === 'router' && blocked && <span ref={shieldRef} className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-success text-text-inverse"><ShieldCheck size={14} weight="duotone" /></span>}
                  </span>
                  <span className="max-w-full truncate rounded-xs bg-surface-950/70 px-1 text-[11px] font-semibold leading-4 text-text-primary">{name[id]}</span>
                  {IP[id] && <span className="num hidden text-[10px] leading-3 text-text-muted sm:block">.{IP[id].split('.')[3]}</span>}
                </button>
              </div>
            );
          })}
        </div>
        <div className="rounded-md bg-surface-950 px-3 py-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">{t('Trafik jurnali', 'Журнал трафика', 'Traffic log')}</p>
          <ol role="log" aria-live="off" className="mt-1 flex h-[6.75rem] flex-col overflow-hidden font-mono text-[11px] leading-[1.35rem] sm:text-xs">
            {rows.map(({ key, e, s: n }, j) => {
              const stop = e.bad && blocked;
              return (
                <li key={key} className={`flex gap-2 whitespace-nowrap ${j === 0 ? 'rise-in' : ''} ${e.bad ? 'text-danger' : 'text-text-secondary'}`}>
                  <span className="num text-text-muted">{clock(n)}</span>
                  <span className="truncate">{IP[e.d]} → {e.dst}</span>
                  <span className="num ml-auto shrink-0">{stop ? t('TOʻSILDI', 'БЛОК', 'BLOCKED') : e.size}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div ref={cardRef} className="rounded-lg border border-border bg-surface-800 p-4">
          {!s ? (
            <p className="text-sm text-text-secondary">{t('Xaritadagi qurilmani bosing: u nima, qaysi portlari ochiq va kim bilan gaplashayotganini koʻrasiz.', 'Нажмите на устройство на карте: увидите, что это, какие порты открыты и с кем оно общается.', 'Click a device on the map to see what it is, which ports are open and who it talks to.')}</p>
          ) : (
            <>
              <p className="text-base font-bold text-text-primary">{name[s]}</p>
              {IP[s] && <p className="num font-mono text-xs text-text-muted">{IP[s]} · MAC {MAC[s]}:…</p>}
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{about[s]}</p>
              {s === 'camera' && <p className="mt-1 font-mono text-sm text-text-primary">login: admin / {pwd ? <span className="text-success">••••••••••••••</span> : <span className="text-danger">admin</span>}</p>}
              {PORTS[s] && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {PORTS[s]!.map(p => <span key={p} className={`rounded-xs px-1.5 py-0.5 font-mono text-xs ${p.startsWith('23') ? 'bg-danger/15 text-danger' : 'bg-surface-700 text-text-secondary'}`}>{p}</span>)}
                </div>
              )}
              {s === 'router' && (
                <ul className="mt-3 flex flex-col gap-1 font-mono text-xs">
                  {blocked && <li className="text-danger">deny 192.168.1.40 → 203.0.113.77</li>}
                  <li><span className="text-success">allow</span> 192.168.1.0/24 → any</li>
                  <li><span className="text-danger">deny</span> any → 192.168.1.0/24</li>
                </ul>
              )}
              {CONNS[s] && (
                <ul className="mt-3 divide-y divide-border rounded-md bg-surface-950 px-3 font-mono text-xs">
                  {CONNS[s]!.map(c => (
                    <li key={c.at + c.dst} className={`flex gap-2 py-1.5 ${c.bad ? 'text-danger' : 'text-text-secondary'} ${c.bad && blocked ? 'line-through opacity-70' : ''}`}>
                      <span className="num text-text-muted">{c.at}</span><span className="min-w-0 flex-1 truncate">{c.dst}</span><span className="num">{c.size}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {!['internet', 'router', 'ap'].includes(s) && !(s === 'camera' && flagged) && <Button size="sm" variant="secondary" onClick={() => flag(s)}>{t('Shubhali deb belgilash', 'Отметить как подозрительное', 'Mark as suspicious')}</Button>}
                {s === 'camera' && flagged && !blocked && <Button size="sm" onClick={block}>{t('Routerda 203.0.113.77 ni toʻsish', 'Заблокировать 203.0.113.77 на роутере', 'Block 203.0.113.77 on the router')}</Button>}
                {s === 'camera' && flagged && !pwd && <Button size="sm" variant="secondary" onClick={changePwd}>{t('Zavod parolini almashtirish', 'Сменить заводской пароль', 'Change the factory password')}</Button>}
              </div>
            </>
          )}
        </div>
        {note && <Note tone={note.tone}>{note.text}</Note>}
        {all && <Note tone="good">{t('Tarmoq toza. Siz shlyuzni topdingiz, trafikdan zararlangan qurilmani aniqladingiz, uni routerda ajratdingiz va kirish eshigini yopdingiz.', 'Сеть чиста. Вы нашли шлюз, вычислили заражённое устройство по трафику, изолировали его на роутере и закрыли дверь, через которую в него вошли.', 'The network is clean. You found the gateway, spotted the infected device from its traffic, isolated it on the router and closed the door it got in through.')}</Note>}
        <Tasks label={t('Topshiriqlar', 'Задания', 'Tasks')} items={[
          { done: gw, text: t('Shlyuzni toping: har bir paket oʻtadigan qurilmani bosing', 'Найдите шлюз: нажмите на устройство, через которое идёт каждый пакет', 'Find the gateway: click the device every packet passes through') },
          { done: flagged, text: t('Tunga oʻting va begona manzilga ulanayotgan qurilmani «Shubhali» deb belgilang', 'Переключитесь на ночь и отметьте устройство, которое связывается с чужим адресом', 'Switch to night and mark the device that talks to a foreign address') },
          { done: blocked, text: t('Uni router fayrvolida toʻsing', 'Заблокируйте его на файрволе роутера', 'Block it on the router firewall') },
          { done: pwd, text: t('Kameraning zavod parolini almashtiring', 'Смените заводской пароль камеры', 'Change the camera\'s factory password') },
        ]} />
      </div>
    </div>
  );
}
