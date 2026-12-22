'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { pick } from '@/lib/i18n';
import { motionOk } from '@/lib/anime';
import { ArrowRightIcon, LockIcon, LockOpenIcon, RefreshIcon, ShieldIcon } from '@/components/icons';

/**
 * The landing's first proof, played like a short film: a phone joins a Wi-Fi
 * network, an attacker nearby records the four-step handshake, then guesses
 * three real-world passwords offline. Two fall in minutes; four random words
 * hold for decades. It plays once when it scrolls into view.
 *
 * Honest figures for WPA2 on one gaming graphics card (~2 million guesses a
 * second): a top-100 password is in every list, a city plus a year falls to a
 * words-times-years list in about two minutes, and four words from a
 * 7,776-word list average ~29 years.
 *
 * Everything is drawn from one clock (ms since start): the scene, the terminal
 * and the decoding passwords stay in step, and reduced motion simply jumps
 * the clock to the end.
 */

const HANDSHAKE = 2400; // four packets, then the capture lands
const CRACK = 5000;
const START_CRACK = HANDSHAKE + 300;
const END = START_CRACK + CRACK;
const OUTRO = END + 900; // the years counter runs up

const NETS = [
  { ssid: 'UyWiFi_5G', pw: '12345678', at: START_CRACK + 700 },
  { ssid: 'Ofis-Net', pw: 'Toshkent2024', at: START_CRACK + 3100 },
  { ssid: 'Aziz_Home', pw: 'olma-daryo-kitob-shamol', at: Infinity },
] as const;
const DECODE = 420;

const COMMON = ['123456', 'password', 'qwerty', '111111', 'salom123', 'iloveyou', 'admin123', 'parol123', 'qwerty123', '12345678'];
const CITIES = ['Toshkent', 'Samarqand', 'Buxoro', 'Andijon', 'Namangan', 'Xiva', 'Navoiy', 'Termiz', 'Fargona'];
const WORDS = ['olma', 'daryo', 'kitob', 'shamol', 'tog', 'quyosh', 'non', 'yulduz', 'bahor', 'choy', 'oy', 'gul'];
const GLYPHS = 'abcdefghijkmnpqrstuvwxyz0123456789#$%&*+=?@';

/** Deterministic noise, so a frame always draws the same characters. */
const noise = (a: number, b: number) => {
  const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const mod = (a: number, n: number) => ((a % n) + n) % n;

function guessAt(ms: number, k = 0): string {
  const step = Math.floor(ms / 40) - k;
  if (ms < NETS[0].at) return COMMON[mod(step, COMMON.length)];
  if (ms < NETS[1].at) return `${CITIES[mod(step, CITIES.length)]}${2015 + mod(step, 11)}`;
  const w = (i: number) => WORDS[Math.floor(noise(step, i) * WORDS.length)];
  return `${w(0)}-${w(1)}-${w(2)}-${w(3)}`;
}

const guessesAt = (ms: number) => {
  const s = Math.max(0, Math.min(ms, END) - START_CRACK) / 1000;
  return Math.round(s * 68_000_000 + s ** 3 * 9_000_000);
};

/** The password as the attacker sees it: noise until it is found, then it decodes left to right. */
function shown(pw: string, row: number, ms: number, foundAt: number): { ch: string; known: boolean }[] {
  const frame = Math.floor(ms / 55);
  const revealed = ms < foundAt ? 0 : Math.floor(((ms - foundAt) / DECODE) * pw.length);
  return Array.from(pw, (c, i) =>
    i < revealed ? { ch: c, known: true } : { ch: c === '-' ? '-' : GLYPHS[Math.floor(noise(frame + i * 7, row) * GLYPHS.length)], known: false },
  );
}

const C = (v: string, a = 1) => `rgb(var(--${v}) / ${a})`;

export default function WifiDemo() {
  const { lang } = useApp();
  const t = pick(lang);
  const root = useRef<HTMLDivElement>(null);
  const [ms, setMs] = useState(-1); // -1: not started
  const frame = useRef(0);

  const play = useCallback(() => {
    cancelAnimationFrame(frame.current);
    if (!motionOk(root.current)) {
      setMs(OUTRO);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const e = Math.min(OUTRO, now - start);
      setMs(e);
      if (e < OUTRO) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  // Plays once, the first time most of it is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [play]);

  const started = ms >= 0;
  const phase = !started ? 0 : ms < START_CRACK ? 1 : ms < END ? 2 : 3;
  const captured = ms >= HANDSHAKE;
  const cracking = phase === 2;
  const done = phase === 3;
  const fallen = NETS.filter(n => ms >= n.at).length;

  const narration = [
    t('Telefon routerga ulanadi. Yaqinda turgan hujumchi shu lahzani yozib oladi.', 'Телефон подключается к роутеру. Злоумышленник рядом записывает этот момент.', 'A phone joins the router. An attacker nearby records that moment.'),
    t('Telefon va router 4 ta xabar almashadi. Hujumchining noutbuki ularni havodan ushlaydi.', 'Телефон и роутер обмениваются 4 сообщениями. Ноутбук злоумышленника ловит их из воздуха.', 'The phone and router swap four messages. The attacker’s laptop catches them out of the air.'),
    t('Endi u uyida, oflayn parol tanlaydi: bitta oʻyin videokartasi sekundiga ~2 million.', 'Теперь он подбирает пароль дома, офлайн: одна игровая видеокарта проверяет ~2 миллиона в секунду.', 'Now they guess offline, at home: one gaming graphics card tries ~2 million a second.'),
    t('Ikkitasi bir necha daqiqada ochildi. Toʻrtta tasodifiy soʻz esa oʻnlab yil chidaydi.', 'Два пароля вскрыты за минуты. Четыре случайных слова продержатся десятилетия.', 'Two fell within minutes. Four random words hold out for decades.'),
  ][phase];

  const steps = [t('Ushlash', 'Перехват', 'Capture'), t('Buzish', 'Подбор', 'Crack'), t('Natija', 'Итог', 'Result')];
  const stepFill = (i: number) =>
    !started ? 0 : i === 0 ? Math.min(1, ms / START_CRACK) : i === 1 ? Math.min(1, Math.max(0, (ms - START_CRACK) / CRACK)) : done ? 1 : 0;

  const years = done ? Math.max(1, Math.round(29 * Math.min(1, (ms - END) / (OUTRO - END)))) : 0;
  const result = (i: number) =>
    i === 0 ? t('bir zumda', 'мгновенно', 'instantly') : i === 1 ? t('≈ 2 daqiqa', '≈ 2 минуты', '≈ 2 minutes') : t(`≈ ${years} yil`, `≈ ${years} лет`, `≈ ${years} years`);

  return (
    <div
      ref={root}
      className="relative overflow-hidden rounded-2xl border border-border-light bg-surface-950 shadow-[0_40px_80px_-40px_rgb(var(--cyan-400)/0.35)]"
    >
      {/* Ambient: a faint grid, and a glow that turns red while the attack runs. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50 [background-image:linear-gradient(rgb(var(--border)/0.6)_1px,transparent_1px),linear-gradient(90deg,rgb(var(--border)/0.6)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
      <div aria-hidden="true" className={`pointer-events-none absolute -top-24 left-1/2 h-64 w-[120%] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-700 ${cracking ? 'bg-danger/15' : done ? 'bg-success/10' : 'bg-cyan-400/10'}`} />

      {/* Title and the three-act stepper. */}
      <div className="relative flex items-center justify-between gap-3 px-4 pt-4 sm:px-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-text-primary">
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            {started && !done && <span className="absolute inset-0 rounded-full bg-danger opacity-60 motion-safe:animate-ping" />}
            <span className={`relative h-2.5 w-2.5 rounded-full ${started && !done ? 'bg-danger' : done ? 'bg-success' : 'bg-surface-500'}`} />
          </span>
          {t('Wi-Fi parolini buzish', 'Взлом пароля Wi-Fi', 'Cracking a Wi-Fi password')}
        </p>
        <button
          type="button"
          onClick={play}
          disabled={started && !done}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-semibold text-text-secondary transition-[color,border-color,opacity] hover:border-border-light hover:text-text-primary disabled:opacity-0 touch:min-h-11"
        >
          <RefreshIcon size={14} />
          {t('Qayta koʻrish', 'Смотреть снова', 'Replay')}
        </button>
      </div>
      <ol className="relative mt-3 grid grid-cols-3 gap-2 px-4 sm:px-5" aria-label={t('Bosqichlar', 'Этапы', 'Stages')}>
        {steps.map((s, i) => (
          <li key={s} aria-current={phase === i + 1 ? 'step' : undefined}>
            <span className="block h-1 overflow-hidden rounded-full bg-surface-700">
              <span
                className={`block h-full origin-left rounded-full ${i === 1 ? 'bg-danger' : i === 2 ? 'bg-success' : 'bg-cyan-400'}`}
                style={{ transform: `scaleX(${stepFill(i)})` }}
              />
            </span>
            <span className={`mt-1.5 block text-xs font-semibold transition-colors ${phase === i + 1 ? 'text-text-primary' : 'text-text-muted'}`}>
              {i + 1}. {s}
            </span>
          </li>
        ))}
      </ol>

      <Scene
        ms={ms}
        started={started}
        captured={captured}
        cracking={cracking}
        done={done}
        labels={{ phone: t('Telefon', 'Телефон', 'Phone'), router: t('Router', 'Роутер', 'Router'), attacker: t('Hujumchi', 'Хакер', 'Attacker') }}
      />

      <div className="relative px-4 pb-4 sm:px-5">
        <p aria-live="polite" className="mt-3 min-h-[2.75rem] text-sm leading-relaxed text-text-secondary">{narration}</p>

        {/* The attacker's terminal. */}
        <div className={`mt-2 overflow-hidden rounded-lg border font-mono text-[0.75rem] leading-5 transition-colors duration-500 ${cracking ? 'border-danger/40 bg-surface-950' : 'border-border bg-surface-900/70'}`}>
          <div className="flex items-center justify-between gap-2 border-b border-border/70 px-3 py-1.5 text-text-muted">
            <span className="truncate"><span className="text-danger">$</span> crack handshake.cap -w uz-top.txt</span>
            <span className="num shrink-0">
              {cracking ? `${(2104 + Math.round(noise(Math.floor(ms / 300), 3) * 60)).toLocaleString('ru-RU')} kH/s` : done ? t('tugadi', 'готово', 'done') : t('kutmoqda', 'ожидание', 'idle')}
            </span>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 px-3 py-2">
            <div className="min-w-0">
              {[0, 1, 2].map(k => (
                <p key={k} className="truncate" style={{ opacity: cracking ? 1 - k * 0.32 : 0.45 }}>
                  <span className="text-text-muted">{k === 0 ? '› ' : '  '}</span>
                  <span className={k === 0 && cracking ? 'text-text-primary' : 'text-text-muted'}>
                    {cracking ? guessAt(ms, k * 3) : k === 0 ? (done ? t('3 ta tarmoq tekshirildi', 'проверено 3 сети', '3 networks checked') : '—') : '\u00a0'}
                  </span>
                </p>
              ))}
            </div>
            <div className="text-right">
              <p className="text-text-muted">{t('sinaldi', 'проверено', 'tried')}</p>
              <p className="num text-sm font-bold text-text-primary">{guessesAt(Math.max(0, ms)).toLocaleString('ru-RU')}</p>
            </div>
          </div>
        </div>

        {/* The three networks: noise until found, then the password decodes. */}
        <ul className="mt-3 flex flex-col gap-2">
          {NETS.map((n, i) => {
            const cracked = ms >= n.at;
            const held = done && !cracked;
            // When it holds, show the visitor the password itself: this is what a strong one looks like.
            const chars = held
              ? Array.from(n.pw, ch => ({ ch, known: true }))
              : phase >= 2
                ? shown(n.pw, i, ms, n.at)
                : Array.from(n.pw, () => ({ ch: '•', known: false }));
            return (
              <li
                key={n.ssid}
                className={`relative flex items-center gap-3 overflow-hidden rounded-lg border px-3 py-2.5 transition-colors duration-300 ${
                  cracked ? 'border-danger/50 bg-danger/[0.08]' : held ? 'border-success/50 bg-success/[0.08]' : 'border-border bg-surface-900/60'
                }`}
              >
                {cracked && <span aria-hidden="true" className="wifi-flash pointer-events-none absolute inset-0 bg-danger/30" />}
                {held && <span aria-hidden="true" className="wifi-flash pointer-events-none absolute inset-0 bg-success/25" />}
                <span
                  className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                    cracked ? 'wifi-crack bg-danger/15 text-danger' : held ? 'wifi-crack bg-success/15 text-success' : 'bg-surface-800 text-text-muted'
                  }`}
                >
                  {cracked ? <LockOpenIcon size={19} /> : held ? <ShieldIcon size={19} /> : <LockIcon size={19} />}
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-text-primary">{n.ssid}</span>
                  <span className="block truncate font-mono text-xs tracking-wide" aria-label={cracked || held ? n.pw : undefined}>
                    {chars.map((c, j) => (
                      <span key={j} className={c.known ? (held ? 'text-success' : 'text-danger') : 'text-text-muted'}>
                        {c.ch}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="relative shrink-0 text-right">
                  {cracked || held ? (
                    <>
                      <span className={`wifi-stamp block text-sm font-bold ${cracked ? 'text-danger' : 'text-success'}`}>{result(i)}</span>
                      <span className="block text-xs text-text-muted">{cracked ? t('buzildi', 'взломан', 'cracked') : t('chidadi', 'устоял', 'held')}</span>
                    </>
                  ) : (
                    <span className="text-xs font-semibold text-text-muted">{cracking ? t('tanlanmoqda…', 'подбор…', 'guessing…') : ''}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>

        {/* The verdict. */}
        <div
          aria-hidden={!done}
          className={`mt-3 flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-[opacity,transform] duration-500 ${
            done ? 'translate-y-0 border-border-light bg-surface-900 opacity-100' : 'pointer-events-none translate-y-2 border-transparent opacity-0'
          }`}
        >
          <span className="num text-2xl font-bold text-danger">{fallen}/3</span>
          <span className="text-sm leading-snug text-text-secondary">
            {t('tarmoq buzildi. Farqi faqat parolning uzunligida.', 'сети взломаны. Вся разница только в длине пароля.', 'networks cracked. The only difference is the password’s length.')}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border pt-3">
          <Link href="/modules/passwords-and-mfa" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:underline">
            {t('Uzun parol nega chidaydi: «Parollar va MFA» darsi', 'Почему длинный пароль держится: урок «Пароли и MFA»', 'Why a long password holds: the Passwords and MFA lesson')}
            <ArrowRightIcon size={15} />
          </Link>
          <p className="text-xs text-text-muted">{t('Simulyatsiya. Faqat oʻz tarmogʻingizni sinang.', 'Симуляция. Проверяйте только свою сеть.', 'A simulation. Only ever test your own network.')}</p>
        </div>
      </div>
    </div>
  );
}

/* ── The scene ─────────────────────────────────────────────────────────── */

const PH = { x: 62, y: 70 };
const RT = { x: 318, y: 70 };
const LP = { x: 190, y: 150 };

function Scene({
  ms,
  started,
  captured,
  cracking,
  done,
  labels,
}: {
  ms: number;
  started: boolean;
  captured: boolean;
  cracking: boolean;
  done: boolean;
  labels: { phone: string; router: string; attacker: string };
}) {
  // Four handshake packets, alternating direction.
  const packets = [0, 1, 2, 3].map(i => {
    const from = i * 520 + 150;
    const u = (ms - from) / 450;
    if (!started || u < 0 || u > 1) return null;
    const e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
    const span = RT.x - PH.x - 70;
    const x = i % 2 === 0 ? PH.x + 35 + span * e : RT.x - 35 - span * e;
    return { i, x, o: Math.min(1, Math.min(u, 1 - u) * 6) };
  });
  const sniff = started && ms > 200 ? Math.min(1, (ms - 200) / 1800) : 0;
  const hot = cracking || done;

  return (
    <div aria-hidden="true" className="relative mx-4 mt-4 overflow-hidden rounded-xl border border-border bg-surface-900/50 sm:mx-5">
      <svg viewBox="0 0 380 190" className="block h-auto w-full">
        <defs>
          <radialGradient id="wd-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C('cyan-400', 0.3)} />
            <stop offset="100%" stopColor={C('cyan-400', 0)} />
          </radialGradient>
          <radialGradient id="wd-red" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C('danger', 0.4)} />
            <stop offset="100%" stopColor={C('danger', 0)} />
          </radialGradient>
        </defs>

        {/* Wi-Fi waves from the router. */}
        <circle cx={RT.x} cy={RT.y} r="70" fill="url(#wd-glow)" opacity={started ? 1 : 0.5} />
        {[0, 1, 2].map(i => (
          <circle
            key={i}
            className="wifi-wave"
            cx={RT.x}
            cy={RT.y}
            r="60"
            fill="none"
            stroke={C('cyan-400', 0.55)}
            strokeWidth="1.2"
            style={{ animationDelay: `${i * 0.8}s`, transformOrigin: `${RT.x}px ${RT.y}px`, transformBox: 'view-box' }}
          />
        ))}

        {/* The air between phone and router. */}
        <line x1={PH.x + 22} y1={PH.y} x2={RT.x - 34} y2={RT.y} stroke={C('border-light')} strokeDasharray="2 5" />

        {/* The attacker listening: a beam from the air to the laptop. */}
        <line
          x1={(PH.x + RT.x) / 2 + 40}
          y1={RT.y + 4}
          x2={LP.x + 18}
          y2={LP.y - 32}
          stroke={hot ? C('danger', 0.8) : C('warning', 0.85)}
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeDashoffset={-ms / 25}
          opacity={sniff}
        />
        {hot && <circle cx={LP.x} cy={LP.y - 10} r="60" fill="url(#wd-red)" />}

        {/* Phone. */}
        <g>
          <rect x={PH.x - 15} y={PH.y - 27} width="30" height="54" rx="6" fill={C('surface-800')} stroke={C('border-light')} />
          <rect x={PH.x - 11} y={PH.y - 21} width="22" height="40" rx="2" fill={C('surface-950')} />
          <path d={`M${PH.x - 6} ${PH.y - 4} q6 -6 12 0 M${PH.x - 3} ${PH.y} q3 -3 6 0`} fill="none" stroke={started ? C('cyan-300') : C('text-muted')} strokeWidth="1.4" strokeLinecap="round" />
          <circle cx={PH.x} cy={PH.y + 4} r="1.4" fill={started ? C('cyan-300') : C('text-muted')} />
          <text x={PH.x} y={PH.y + 42} textAnchor="middle" fontSize="10" fill={C('text-muted')}>{labels.phone}</text>
        </g>

        {/* Router. */}
        <g>
          <line x1={RT.x - 16} y1={RT.y - 8} x2={RT.x - 22} y2={RT.y - 30} stroke={C('border-light')} strokeWidth="3" strokeLinecap="round" />
          <line x1={RT.x + 16} y1={RT.y - 8} x2={RT.x + 22} y2={RT.y - 30} stroke={C('border-light')} strokeWidth="3" strokeLinecap="round" />
          <rect x={RT.x - 30} y={RT.y - 10} width="60" height="22" rx="5" fill={C('surface-800')} stroke={C('border-light')} />
          {[0, 1, 2, 3].map(i => (
            <circle key={i} cx={RT.x - 18 + i * 8} cy={RT.y + 1} r="1.8" fill={started && noise(Math.floor(ms / 120), i) > 0.35 ? C('success') : C('surface-600')} />
          ))}
          <text x={RT.x} y={RT.y + 30} textAnchor="middle" fontSize="10" fill={C('text-muted')}>{labels.router}</text>
        </g>

        {/* Handshake packets. */}
        {packets.map(
          p =>
            p && (
              <g key={p.i} transform={`translate(${p.x} ${PH.y})`} opacity={p.o}>
                <rect x="-16" y="-9" width="32" height="18" rx="4" fill={C('surface-950')} stroke={C('cyan-300')} />
                <text y="3.5" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono), monospace" fill={C('cyan-300')}>{p.i + 1}/4</text>
              </g>
            ),
        )}

        {/* Attacker's laptop: a GPU meter while cracking. */}
        <g>
          <path d={`M${LP.x - 30} ${LP.y - 30} h60 a3 3 0 0 1 3 3 v30 h-66 v-30 a3 3 0 0 1 3 -3z`} fill={C('surface-800')} stroke={hot ? C('danger', 0.8) : C('border-light')} />
          <rect x={LP.x - 25} y={LP.y - 25} width="50" height="25" rx="1.5" fill={C('surface-950')} />
          {hot ? (
            [0, 1, 2, 3, 4, 5, 6].map(i => {
              const hgt = done ? 3 : 4 + noise(Math.floor(ms / 90), i) * 15;
              return <rect key={i} x={LP.x - 21 + i * 6.5} y={LP.y - 3 - hgt} width="4" height={hgt} rx="1" fill={C('danger', 0.85)} />;
            })
          ) : (
            <text x={LP.x} y={LP.y - 9} textAnchor="middle" fontSize="8" fontFamily="var(--font-mono), monospace" fill={C('warning')}>
              {captured ? 'cap ✓' : started ? 'rec ●' : '...'}
            </text>
          )}
          <path d={`M${LP.x - 40} ${LP.y + 3} h80 l-6 7 h-68z`} fill={C('surface-700')} stroke={C('border-light')} />
          <text x={LP.x + 46} y={LP.y - 6} fontSize="10" fill={hot ? C('danger') : C('text-muted')}>{labels.attacker}</text>
        </g>

        {/* The captured file pops out. */}
        {captured && (
          <g className="wifi-pop" style={{ transformOrigin: `${LP.x - 72}px ${LP.y - 20}px`, transformBox: 'view-box' }}>
            <rect x={LP.x - 128} y={LP.y - 31} width="94" height="22" rx="5" fill={C('surface-950')} stroke={hot ? C('danger', 0.7) : C('warning', 0.8)} />
            <text x={LP.x - 81} y={LP.y - 16} textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono), monospace" fill={hot ? C('danger') : C('warning')}>
              handshake.cap
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
