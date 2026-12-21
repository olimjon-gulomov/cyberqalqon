'use client';
import { useEffect, useRef, useState } from 'react';
import LogoMark from '@/components/LogoMark';
import Wordmark from '@/components/Wordmark';
import type { Lang } from '@/lib/i18n';

export type GateField = 'email' | 'username' | 'password' | null;
export type GateStatus = 'idle' | 'loading' | 'done';

const C = (n: number, a = 1) => `rgb(var(--cyan-${n}) / ${a})`;
const S = (n: number, a = 1) => `rgb(var(--surface-${n}) / ${a})`;
const OK = (a = 1) => `rgb(var(--success) / ${a})`;
const BAD = (a = 1) => `rgb(var(--danger) / ${a})`;

/* Scene geometry (viewBox 440 x 300). */
const VX = 220;
const VY = 150;
const DEV = { x: 52, y: 150 };
const SRV = { x: 388, y: 150 };
const P_IN = { a: { x: 84, y: 150 }, c: { x: 130, y: 96 }, b: { x: 138, y: 150 } };
const P_OUT = { a: { x: 302, y: 150 }, c: { x: 310, y: 204 }, b: { x: 356, y: 150 } };
const quad = (p: typeof P_IN, u: number) => ({
  x: (1 - u) ** 2 * p.a.x + 2 * (1 - u) * u * p.c.x + u * u * p.b.x,
  y: (1 - u) ** 2 * p.a.y + 2 * (1 - u) * u * p.c.y + u * u * p.b.y,
});
const HEX = '0123456789abcdef';
const hex2 = () => HEX[(Math.random() * 16) | 0] + HEX[(Math.random() * 16) | 0];

const POOL = 10;
type Packet = { t: number; on: boolean; label: string };

type Line = { id: number; text: string; tone: 'ok' | 'info' | 'warn' | 'bad' | 'win' };

/**
 * The sign-in "gate": a live picture of what signing in does. Each keystroke
 * leaves your device as a packet, passes the vault (the server's check) and
 * reaches the server as cipher text; the vault's rings spin up while the
 * server checks, its doors open on success and flash red on a wrong password.
 * A terminal under it narrates the same in plain words.
 *
 * Purely illustrative: nothing typed is shown or derived (packets carry a dot
 * or random hex). aria-hidden except the terminal's last line, which is a
 * polite status for screen readers. Reduced motion keeps a still scene that
 * still changes state.
 */
export default function AuthGate({
  lang,
  mode,
  field,
  keys,
  score,
  status,
  alarm,
  compact = false,
}: {
  lang: Lang;
  mode: 'login' | 'register';
  field: GateField;
  keys: number;
  score: number;
  status: GateStatus;
  alarm: number;
  compact?: boolean;
}) {
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  const svg = useRef<SVGSVGElement>(null);
  const rings = useRef<(SVGGElement | null)[]>([]);
  const packets = useRef<(SVGGElement | null)[]>([]);
  const state = useRef({ boost: 0, angles: [0, 0, 0], pool: Array.from({ length: POOL }, (): Packet => ({ t: 0, on: false, label: '' })), status, still: false });
  const [denied, setDenied] = useState(0);

  state.current.status = status;

  // One loop drives the rings and the packets; stops when hidden or unmounted.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const s = state.current;
    s.still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(el.closest('.low-bandwidth'));
    if (s.still) return;
    let frame = 0;
    let last = performance.now();
    const SPEED = [7, -11, 18];
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = s.status;
      if (st === 'loading') s.boost = Math.min(320, s.boost + 600 * dt);
      else s.boost *= Math.pow(0.08, dt);
      const calm = st === 'done' ? 0.15 : 1;
      s.angles = s.angles.map((a, i) => a + (SPEED[i] * calm + Math.sign(SPEED[i]) * s.boost * (0.6 + i * 0.25)) * dt);
      rings.current.forEach((g, i) => g && (g.style.transform = `rotate(${s.angles[i] % 360}deg)`));

      s.pool.forEach((p, i) => {
        const g = packets.current[i];
        if (!g) return;
        if (!p.on) {
          g.style.opacity = '0';
          return;
        }
        p.t += dt * (st === 'loading' ? 1.6 : 1.1);
        if (p.t >= 2) {
          p.on = false;
          g.style.opacity = '0';
          return;
        }
        // 0..0.85 inbound arc, 0.85..1.15 inside the vault (hidden), 1.15..2 outbound arc.
        let pos;
        let cipher = false;
        if (p.t < 0.85) pos = quad(P_IN, p.t / 0.85);
        else if (p.t < 1.15) pos = { x: VX, y: VY };
        else {
          pos = quad(P_OUT, (p.t - 1.15) / 0.85);
          cipher = true;
        }
        const hidden = p.t >= 0.85 && p.t < 1.15;
        g.style.opacity = hidden ? '0' : '1';
        g.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
        g.dataset.cipher = cipher ? '1' : '0';
        const txt = g.querySelector('text');
        if (txt) txt.textContent = cipher ? p.label : '•';
      });
      frame = requestAnimationFrame(tick);
    };
    const onVis = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // A keystroke: launch a packet and kick the rings.
  const firstKeys = useRef(keys);
  useEffect(() => {
    if (keys === firstKeys.current) return;
    const s = state.current;
    s.boost = Math.min(320, s.boost + 45);
    const free = s.pool.find(p => !p.on);
    if (free) {
      free.on = true;
      free.t = 0;
      free.label = hex2();
    }
  }, [keys]);

  // A wrong password: flash, shake and the "access denied" glitch.
  const firstAlarm = useRef(alarm);
  useEffect(() => {
    if (alarm === firstAlarm.current) return;
    setDenied(n => n + 1);
    const timer = window.setTimeout(() => setDenied(0), 1600);
    return () => window.clearTimeout(timer);
  }, [alarm]);

  /* ── The terminal ─────────────────────────────────────────────────────── */
  const nextId = useRef(0);
  const intro = (): Line[] =>
    [
      t('HTTPS aloqa: shifrlangan', 'Соединение HTTPS: зашифровано', 'HTTPS connection: encrypted'),
      t('Parol ochiq saqlanmaydi, faqat xesh', 'Пароль не хранится открыто, только хеш', 'The password is not stored in the open, only a hash'),
      t('Parol terish urinishlari cheklangan', 'Попытки подбора пароля ограничены', 'Password guessing attempts are limited'),
      t('Sessiya 30 kundan keyin tugaydi', 'Сессия истекает через 30 дней', 'The session expires after 30 days'),
    ].map(text => ({ id: nextId.current++, text, tone: 'ok' as const }));
  const [lines, setLines] = useState<Line[]>(intro);
  const say = (text: string, tone: Line['tone'] = 'info') =>
    setLines(ls => (ls[ls.length - 1]?.text === text ? ls : [...ls, { id: nextId.current++, text, tone }].slice(-6)));

  // Language switch: restart the log in the new language.
  const firstLang = useRef(lang);
  useEffect(() => {
    if (lang === firstLang.current) return;
    firstLang.current = lang;
    setLines(intro());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    if (field === 'email') say(t('email: faqat parolni tiklash uchun', 'email: только для восстановления пароля', 'email: only for password recovery'));
    if (field === 'username') say(mode === 'register' ? t('login: profil va reytingdagi nomingiz', 'логин: ваше имя в профиле и рейтинге', 'username: your name in the profile and leaderboard') : t('identifikator kutilmoqda…', 'ожидаю идентификатор…', 'waiting for the identifier…'));
    if (field === 'password') say(t('parol → bcrypt xesh (12 raund)', 'пароль → хеш bcrypt (12 раундов)', 'password → bcrypt hash (12 rounds)'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [field]);

  const typedOnce = useRef(false);
  useEffect(() => {
    if (keys === firstKeys.current || typedOnce.current) return;
    typedOnce.current = true;
    say(t('har bir belgi shifrlangan paketda ketadi', 'каждый символ уходит в зашифрованном пакете', 'every character leaves in an encrypted packet'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys]);

  const lastScore = useRef(score);
  useEffect(() => {
    if (mode === 'register' && score === 4 && lastScore.current < 4) say(t('parol kuchli: 4/4 qoida bajarildi', 'пароль надёжный: 4/4 правила', 'password is strong: 4/4 rules'), 'ok');
    lastScore.current = score;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score]);

  useEffect(() => {
    if (status === 'loading') say(t('server tekshirmoqda…', 'сервер проверяет…', 'server is checking…'), 'warn');
    if (status === 'done') say(t('RUXSAT BERILDI · sessiya ochildi', 'ДОСТУП РАЗРЕШЁН · сессия открыта', 'ACCESS GRANTED · session opened'), 'win');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => {
    if (alarm === firstAlarm.current) return;
    say(t('RAD ETILDI · maʼlumotlarni tekshiring', 'ОТКАЗАНО · проверьте данные', 'DENIED · check your details'), 'bad');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alarm]);

  /* ── Scene ────────────────────────────────────────────────────────────── */
  const bolts = mode === 'register' ? score : field === 'password' || keys > 0 ? 4 : 0;
  const open = status === 'done';
  const red = denied > 0;
  const ringCol = red ? BAD(0.8) : open ? OK(0.9) : C(400, 0.7);

  const scene = (
    <svg
      ref={svg}
      viewBox={compact ? '118 48 204 204' : '0 0 440 300'}
      aria-hidden="true"
      className={`h-auto w-full ${red ? 'gate-shake' : ''}`}
      fill="none"
    >
      <defs>
        <radialGradient id="gate-core" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={open ? OK(0.9) : C(300, 0.6)} />
          <stop offset="1" stopColor={open ? OK(0) : C(400, 0)} />
        </radialGradient>
        <linearGradient id="gate-door" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={S(700)} />
          <stop offset="1" stopColor={S(800)} />
        </linearGradient>
      </defs>

      {!compact && (
        <>
          {/* Wires: dashes flow toward the server. */}
          <path d={`M${P_IN.a.x} ${P_IN.a.y} Q${P_IN.c.x} ${P_IN.c.y} ${P_IN.b.x} ${P_IN.b.y}`} stroke={C(400, 0.35)} strokeWidth="2" strokeDasharray="4 6" className="gate-flow" />
          <path d={`M${P_OUT.a.x} ${P_OUT.a.y} Q${P_OUT.c.x} ${P_OUT.c.y} ${P_OUT.b.x} ${P_OUT.b.y}`} stroke={OK(0.4)} strokeWidth="2" strokeDasharray="4 6" className="gate-flow" />
          <text x={(P_IN.a.x + P_IN.b.x) / 2} y="112" textAnchor="middle" fontSize="9" fontWeight="700" letterSpacing="1.5" fill={S(400)} fontFamily="ui-monospace, monospace">TLS</text>
          <text x={(P_OUT.a.x + P_OUT.b.x) / 2} y="196" textAnchor="middle" fontSize="9" fontWeight="700" letterSpacing="1.5" fill={S(400)} fontFamily="ui-monospace, monospace">HASH</text>

          {/* Your device. */}
          <g>
            <rect x={DEV.x - 30} y={DEV.y - 22} width="60" height="38" rx="5" fill={S(800)} stroke={C(400, field ? 0.9 : 0.45)} strokeWidth="1.6" className="transition-[stroke] duration-300" />
            <rect x={DEV.x - 24} y={DEV.y - 16} width="48" height="26" rx="2" fill={S(950)} />
            {[0, 1, 2].map(i => (
              <rect key={i} x={DEV.x - 19} y={DEV.y - 11 + i * 7} width={i === 2 ? 18 : 34 - i * 8} height="3" rx="1.5" fill={i === 2 && field ? C(400) : S(600)} className={i === 2 && field ? 'gate-blink' : ''} />
            ))}
            <path d={`M${DEV.x - 36} ${DEV.y + 20} h72 l-5 6 h-62 z`} fill={S(700)} />
            <text x={DEV.x} y={DEV.y + 44} textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="1.2" fill={S(300)} fontFamily="ui-monospace, monospace">{t('SIZ', 'ВЫ', 'YOU')}</text>
          </g>

          {/* The server. */}
          <g>
            {[0, 1, 2].map(i => (
              <g key={i}>
                <rect x={SRV.x - 24} y={SRV.y - 30 + i * 20} width="48" height="16" rx="3" fill={S(800)} stroke={open ? OK(0.8) : S(600)} strokeWidth="1.4" className="transition-[stroke] duration-500" />
                <circle cx={SRV.x - 15} cy={SRV.y - 22 + i * 20} r="2.2" fill={open ? OK() : i === 0 && status === 'loading' ? C(300) : S(500)} className={status === 'loading' ? 'gate-blink' : ''} />
                <rect x={SRV.x - 6} y={SRV.y - 23.5 + i * 20} width="22" height="3" rx="1.5" fill={S(600)} />
              </g>
            ))}
            <text x={SRV.x} y={SRV.y + 44} textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="1.2" fill={S(300)} fontFamily="ui-monospace, monospace">{t('SERVER', 'СЕРВЕР', 'SERVER')}</text>
          </g>
        </>
      )}

      {/* The vault. */}
      <circle cx={VX} cy={VY} r="96" fill="url(#gate-core)" opacity={open ? 0.9 : status === 'loading' ? 0.55 : 0.3} className="transition-opacity duration-500" />
      <g ref={el => void (rings.current[0] = el)} style={{ transformOrigin: `${VX}px ${VY}px`, transformBox: 'view-box' }}>
        <circle cx={VX} cy={VY} r="82" stroke={ringCol} strokeWidth="1.5" strokeDasharray="2 7" className="transition-[stroke] duration-300" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <line key={i} x1={VX + Math.cos(a) * 76} y1={VY + Math.sin(a) * 76} x2={VX + Math.cos(a) * 88} y2={VY + Math.sin(a) * 88} stroke={ringCol} strokeWidth={i % 3 === 0 ? 2.5 : 1.2} className="transition-[stroke] duration-300" />;
        })}
      </g>
      <g ref={el => void (rings.current[1] = el)} style={{ transformOrigin: `${VX}px ${VY}px`, transformBox: 'view-box' }}>
        {[0, 1, 2, 3].map(i => (
          <path
            key={i}
            d={arc(VX, VY, 64, i * 90 + 8, i * 90 + 72)}
            stroke={ringCol}
            strokeWidth="5"
            strokeLinecap="round"
            opacity={0.85}
            className="transition-[stroke] duration-300"
          />
        ))}
      </g>
      {/* Bolts: one per password rule met (sign-up), all four once a password is typed (sign-in). */}
      {[45, 135, 225, 315].map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const on = i < bolts;
        return (
          <rect
            key={deg}
            x={VX + Math.cos(a) * 64 - 5}
            y={VY + Math.sin(a) * 64 - 5}
            width="10"
            height="10"
            rx="2"
            transform={`rotate(${deg} ${VX + Math.cos(a) * 64} ${VY + Math.sin(a) * 64})`}
            fill={red ? BAD() : on ? (open ? OK() : C(300)) : S(700)}
            stroke={on ? C(400) : S(500)}
            strokeWidth="1"
            className="transition-[fill] duration-300"
          />
        );
      })}
      <g ref={el => void (rings.current[2] = el)} style={{ transformOrigin: `${VX}px ${VY}px`, transformBox: 'view-box' }}>
        <circle cx={VX} cy={VY} r="48" stroke={S(600)} strokeWidth="1" />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i * Math.PI) / 12;
          return <line key={i} x1={VX + Math.cos(a) * 44} y1={VY + Math.sin(a) * 44} x2={VX + Math.cos(a) * 48} y2={VY + Math.sin(a) * 48} stroke={S(500)} strokeWidth="1" />;
        })}
        <line x1={VX} y1={VY - 48} x2={VX} y2={VY - 38} stroke={ringCol} strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Behind the doors: the core that lights up when access is granted. */}
      <circle cx={VX} cy={VY} r="36" fill={open ? OK(0.25) : S(950)} className="transition-[fill] duration-500" />
      {open && <path d={`M${VX - 13} ${VY + 1} l9 9 18 -19`} stroke={OK()} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="check-draw" />}

      {/* The doors: two halves that slide apart on success. */}
      <g className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ transform: open ? 'translateX(-34px)' : 'none', opacity: open ? 0 : 1, transitionProperty: 'transform, opacity' }}>
        <path d={`M${VX} ${VY - 36} A36 36 0 0 0 ${VX} ${VY + 36} Z`} fill="url(#gate-door)" stroke={red ? BAD() : C(400, 0.6)} strokeWidth="1.5" />
      </g>
      <g className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ transform: open ? 'translateX(34px)' : 'none', opacity: open ? 0 : 1, transitionProperty: 'transform, opacity' }}>
        <path d={`M${VX} ${VY - 36} A36 36 0 0 1 ${VX} ${VY + 36} Z`} fill="url(#gate-door)" stroke={red ? BAD() : C(400, 0.6)} strokeWidth="1.5" />
      </g>
      {!open && (
        <g>
          {/* The lock on the seam. */}
          <path d={`M${VX - 7} ${VY - 4} v-5 a7 7 0 0 1 14 0 v5`} stroke={red ? BAD() : status === 'loading' ? C(300) : S(300)} strokeWidth="2.4" strokeLinecap="round" />
          <rect x={VX - 10} y={VY - 5} width="20" height="16" rx="3" fill={red ? BAD() : status === 'loading' ? C(400) : S(400)} className={status === 'loading' ? 'gate-blink' : ''} />
          <circle cx={VX} cy={VY + 3} r="2.4" fill={S(900)} />
        </g>
      )}

      {/* Packets. */}
      {!compact &&
        Array.from({ length: POOL }, (_, i) => (
          <g key={i} ref={el => void (packets.current[i] = el)} style={{ opacity: 0 }} className="gate-packet">
            <rect x="-11" y="-8" width="22" height="16" rx="4" />
            <text x="0" y="3.5" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily="ui-monospace, monospace">•</text>
          </g>
        ))}

    </svg>
  );

  if (compact) return scene;

  const tone: Record<Line['tone'], string> = {
    ok: 'text-success',
    info: 'text-text-secondary',
    warn: 'text-warning',
    bad: 'text-danger',
    win: 'text-success font-bold',
  };
  const mark: Record<Line['tone'], string> = { ok: '✓', info: '›', warn: '…', bad: '✕', win: '★' };

  return (
    <div className="relative hidden overflow-hidden rounded-2xl border border-border-light bg-surface-900/80 shadow-card backdrop-blur-sm lg:flex lg:flex-col">
      {/* A scan line sweeping the panel. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-cyan-400/10 to-transparent motion-safe:animate-[cq-gate-scan_6s_linear_infinite]" />
      <div className="relative flex h-full flex-col gap-5 p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogoMark size={32} className="shrink-0" />
            <Wordmark className="text-lg" />
          </div>
          <span className="flex items-center gap-2 rounded-full border border-border bg-surface-950/60 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-text-muted">
            <span className={`h-1.5 w-1.5 rounded-full ${red ? 'bg-danger' : open ? 'bg-success' : 'bg-cyan-400'} motion-safe:animate-pulse`} />
            {red ? t('Rad etildi', 'Отказано', 'Denied') : open ? t('Ochiq', 'Открыто', 'Open') : status === 'loading' ? t('Tekshiruv', 'Проверка', 'Checking') : t('Himoyalangan', 'Защищено', 'Protected')}
          </span>
        </div>

        <div className="relative -mx-2">
          {scene}
          <p
            key={red ? `d${denied}` : open ? 'open' : 'idle'}
            aria-hidden="true"
            className={`absolute inset-x-0 bottom-1 text-center font-mono text-sm font-extrabold uppercase tracking-[0.22em] ${
              red ? 'gate-glitch text-danger' : open ? 'rise-in text-success' : 'text-transparent'
            }`}
          >
            {red ? t('Ruxsat yoʻq', 'Доступ запрещён', 'Access denied') : open ? t('Ruxsat berildi', 'Доступ разрешён', 'Access granted') : '.'}
          </p>
        </div>

        <div className="mt-auto overflow-hidden rounded-xl border border-border bg-surface-950/80 font-mono text-[0.75rem] leading-relaxed">
          <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-danger/70" />
            <span className="h-2 w-2 rounded-full bg-warning/70" />
            <span className="h-2 w-2 rounded-full bg-success/70" />
            <span className="ml-2 text-[0.6875rem] text-text-muted">auth.log</span>
          </div>
          <ul className="flex h-[8.75rem] flex-col justify-end px-3 py-2">
            {lines.map((l, i) => (
              <li key={l.id} className={`term-line flex gap-2 truncate ${tone[l.tone]}`} style={{ animationDelay: l.id < 4 ? `${l.id * 160}ms` : undefined, opacity: i < lines.length - 5 ? 0.5 : undefined }}>
                <span className="shrink-0 text-text-muted">{mark[l.tone]}</span>
                <span className="truncate">{l.text}</span>
              </li>
            ))}
            <li className="flex gap-2 text-text-muted">
              <span>$</span>
              <span className="inline-block h-3.5 w-1.5 translate-y-0.5 bg-cyan-400 motion-safe:animate-[cq-caret_1s_steps(1)_infinite]" />
            </li>
          </ul>
          <p className="sr-only" aria-live="polite">{lines[lines.length - 1]?.text}</p>
        </div>
      </div>
    </div>
  );
}

function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const p = (d: number) => [cx + r * Math.cos((d * Math.PI) / 180), cy + r * Math.sin((d * Math.PI) / 180)];
  const [x1, y1] = p(from);
  const [x2, y2] = p(to);
  return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`;
}
