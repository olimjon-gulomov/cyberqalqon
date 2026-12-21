'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { stagger } from 'animejs';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import {
  ApiError,
  AdaptiveSession,
  InterviewConfidence,
  InterviewItem,
  InterviewRole,
  InterviewRoundKind,
  answerInterview,
  fetchAdaptiveSession,
  finishAdaptiveInterview,
  startAdaptiveInterview,
} from '@/lib/api';
import { PyRunner } from '@/lib/pyRunner';
import { evaluate, sampleIndexes, type Evaluation } from '@/lib/runner';
import { ROUND_LABEL, clock } from '@/lib/interview';
import { play } from '@/lib/anime';
import { Button, ButtonLink, Card, EmptyState, ErrorNote, Skeleton } from '@/components/ui';
import { AlertIcon, ChatIcon, CheckIcon, LockIcon, RefreshIcon, SignalOffIcon, TimerIcon } from '@/components/icons';
import { useQuery } from '@/lib/useQuery';
import { Persona, Speech, type Mood } from '@/components/interview/Interviewer';
import { ConfidencePicker, LevelGauge, OptionCards, RoundTrack } from '@/components/interview/RoomParts';
import IncidentBoard from '@/components/interview/IncidentBoard';
import CodingRound from '@/components/interview/CodingRound';
import { FormatStrip } from '@/components/interview/FormatExplainer';
import { LEVEL_NAME, MOOD_OF, SAY, line, pick, reactionTo, type Situation } from '@/components/interview/lines';

type Phase = 'loading' | 'error' | 'legacy' | 'intro' | 'live' | 'complete';
type Times = { start: [number, number, number]; secs: [number, number, number] };
type Failed = { kind: 'answer'; choice: number | null } | { kind: 'drain'; stages: InterviewRoundKind[]; reason: Situation | null; then: 'finish' | null } | null;

interface Saved {
  id: string;
  intro: boolean;
  times: Times;
  code: string;
  draft: { item: string; choice: number | null; confidence: InterviewConfidence } | null;
}

const STORE = 'cq_iv_room2';
const STAGES: InterviewRoundKind[] = ['concepts', 'scenario', 'coding'];
const wait = (ms: number) => new Promise(r => window.setTimeout(r, ms));
const isV2 = (s: unknown): s is AdaptiveSession => Boolean(s && (s as AdaptiveSession).version === 2);
const isStale = (e: unknown) => e instanceof ApiError && (e.code === 'STALE_ITEM' || e.status === 409);

function loadSaved(id: string): Saved | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(STORE) ?? 'null') as Saved | null;
    return s && s.id === id ? s : null;
  } catch {
    return null;
  }
}

export default function InterviewRoomPage() {
  const { lang, user, ready } = useApp();
  const tr = makeT(lang);
  const t = pick(lang);
  const router = useRouter();
  const params = useQuery();

  const [session, setSession] = useState<AdaptiveSession | null>(null);
  const [legacyRole, setLegacyRole] = useState<InterviewRole | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [loadError, setLoadError] = useState('');
  const [speech, setSpeech] = useState<{ id: number; lead: string | null; text: string }>({ id: 0, lead: null, text: '' });
  const [mood, setMood] = useState<Mood>('idle');
  const [typing, setTyping] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [confidence, setConfidence] = useState<InterviewConfidence>(2);
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [flash, setFlash] = useState<{ index: number | null; verdict: 'right' | 'wrong' } | null>(null);
  const [failed, setFailed] = useState<Failed>(null);
  const [failNet, setFailNet] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [times, setTimes] = useState<Times>({ start: [0, 0, 0], secs: [0, 0, 0] });
  const [intro, setIntro] = useState(false);
  const [code, setCode] = useState('');
  const [engine, setEngine] = useState<'loading' | 'ready' | 'error'>('loading');
  const [running, setRunning] = useState(false);
  const [sample, setSample] = useState<Evaluation | null>(null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [finishError, setFinishError] = useState(false);

  const runner = useRef<PyRunner | null>(null);
  const sessionRef = useRef<AdaptiveSession | null>(null);
  const timesRef = useRef<Times>(times);
  const itemStart = useRef(Date.now());
  const skipTyping = useRef<(() => void) | null>(null);
  const moodTimer = useRef(0);
  const working = useRef(false);
  const completeRef = useRef<HTMLDivElement>(null);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => window.clearTimeout(moodTimer.current);
  }, []);

  const putSession = (s: AdaptiveSession) => {
    sessionRef.current = s;
    setSession(s);
  };
  const putTimes = (next: Times) => {
    timesRef.current = next;
    setTimes(next);
  };
  const say = useCallback((lead: string | null, text: string) => setSpeech(p => ({ id: p.id + 1, lead, text })), []);
  const react = (m: Mood) => {
    window.clearTimeout(moodTimer.current);
    setMood(m);
    if (m !== 'idle') moodTimer.current = window.setTimeout(() => setMood('idle'), 2800);
  };

  /** What she says when an item lands: the reaction, then the question. */
  const speakFor = useCallback(
    (s: AdaptiveSession, lines: string[]) => {
      if (s.current) return say(lines.length ? lines.join(' ') : null, s.current.q);
      const last = lines.pop() ?? line('toCoding', lang, { title: s.rounds[2].task.title, m: s.rounds[2].minutes });
      say(lines.length ? lines.join(' ') : null, last);
    },
    [lang, say]
  );

  /** Close the clocks of the rounds left behind and start the new one. */
  const enterStage = (from: InterviewRoundKind, to: InterviewRoundKind) => {
    const a = STAGES.indexOf(from);
    const b = STAGES.indexOf(to);
    if (b <= a) return;
    const at = Date.now();
    const next: Times = { start: [...timesRef.current.start], secs: [...timesRef.current.secs] };
    for (let i = a; i < b; i++) {
      if (next.start[i]) next.secs[i] = Math.round(Math.min(4 * 3600, (at - next.start[i]) / 1000));
      next.start[i + 1] = next.start[i + 1] || at;
    }
    next.start[b] = at;
    putTimes(next);
  };

  /* ── Load or start the session ───────────────────────────────────────── */
  const begin = useCallback(
    (s: AdaptiveSession) => {
      const saved = loadSaved(s.id);
      putSession(s);
      setCode(saved?.code ?? s.rounds[2].task.starter);
      itemStart.current = Date.now();
      const fresh = s.history.length === 0 && s.stage === 'concepts' && !saved?.intro;
      const i = STAGES.indexOf(s.stage);
      const base: Times = saved?.times ?? { start: [0, 0, 0], secs: [0, 0, 0] };
      if (!fresh && !base.start[i]) base.start[i] = Date.now();
      putTimes(base);
      if (saved?.draft && s.current && saved.draft.item === s.current.id) {
        setChoice(saved.draft.choice);
        setConfidence(saved.draft.confidence);
      }
      if (fresh) {
        setPhase('intro');
        say(null, t(...SAY.hello).replace('{role}', s.role.title));
        return;
      }
      setIntro(true);
      setPhase('live');
      speakFor(s, [line('resume', lang)]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, say, speakFor]
  );

  useEffect(() => {
    if (!ready || !params) return;
    if (!user) {
      setPhase('error');
      setLoadError('auth');
      return;
    }
    let alive = true;
    const id = params.get('id');
    const role = params.get('role');

    (async () => {
      try {
        if (id) {
          const d = await fetchAdaptiveSession(id, lang);
          if (!alive) return;
          if (d.report) return router.replace(`/interviews/report?id=${id}`);
          if (isV2(d.session)) begin(d.session);
          else if (d.session) {
            setLegacyRole(d.session.role);
            setPhase('legacy');
          } else throw new Error('missing');
        } else if (role) {
          const d = await startAdaptiveInterview(role, lang);
          if (!alive) return;
          // Reloading the page now resumes this sitting instead of starting another.
          window.history.replaceState(null, '', `${window.location.pathname}?id=${d.session.id}`);
          if (isV2(d.session)) begin(d.session);
          else {
            setLegacyRole((d.session as { role: InterviewRole }).role);
            setPhase('legacy');
          }
        } else {
          throw new Error('missing');
        }
      } catch (e) {
        if (!alive) return;
        setPhase('error');
        // Say what actually went wrong: a cold or unreachable server is not a lost interview.
        const reachable = e instanceof ApiError && !e.isOffline && !e.isTimeout && e.status < 500 && e.status !== 429;
        setLoadError(e instanceof ApiError && e.code === 'AGE_RESTRICTED' ? 'age' : reachable || !(e instanceof ApiError) ? 'lost' : 'network');
      }
    })();
    return () => {
      alive = false;
    };
    // Load once per mount; language switches mid-interview keep the sitting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user?.id, params]);

  // Python starts loading the moment the room opens.
  useEffect(() => {
    const r = new PyRunner();
    runner.current = r;
    r.warm().then(() => setEngine('ready')).catch(() => setEngine('error'));
    return () => r.stop();
  }, []);

  // Persist the parts the server does not keep: clocks, code, the answer being picked.
  useEffect(() => {
    if (!session || (phase !== 'live' && phase !== 'intro')) return;
    const saved: Saved = {
      id: session.id,
      intro,
      times,
      code,
      draft: session.current ? { item: session.current.id, choice, confidence } : null,
    };
    try {
      sessionStorage.setItem(STORE, JSON.stringify(saved));
    } catch {
      /* storage blocked: the sitting resumes from the server alone */
    }
  }, [session, phase, intro, times, code, choice, confidence]);

  useEffect(() => {
    if (phase !== 'live') return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [phase]);

  const stageIdx = session ? STAGES.indexOf(session.stage) : 0;
  const limit = (session?.rounds[stageIdx].minutes ?? 0) * 60;
  const startedAt = times.start[stageIdx];
  const elapsed = phase === 'live' && startedAt ? Math.max(0, (now - startedAt) / 1000) : 0;
  const remaining = limit - elapsed;

  /* ── Moving on: after an answer, a stale item or skipped items ───────── */
  const advance = useCallback(
    (before: AdaptiveSession, after: AdaptiveSession, situations: Situation[]) => {
      if (before.stage !== after.stage) enterStage(before.stage, after.stage);
      putSession(after);
      setChoice(null);
      setConfidence(2);
      setFlash(null);
      setSample(null);
      itemStart.current = Date.now();
      const vars = { title: after.rounds[1].title, m: after.rounds[1].minutes };
      const lines = situations.map(s =>
        s === 'toCoding' ? line(s, lang, { title: after.rounds[2].task.title, m: after.rounds[2].minutes }) : line(s, lang, vars)
      );
      react(MOOD_OF[situations[0]] ?? 'talking');
      speakFor(after, lines);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, speakFor]
  );

  /** The server moved on without us (another tab): catch up. */
  const resync = useCallback(async () => {
    const s = sessionRef.current;
    if (!s) return;
    const d = await fetchAdaptiveSession(s.id, lang);
    if (d.report) return router.replace(`/interviews/report?id=${s.id}`);
    if (isV2(d.session)) advance(s, d.session, ['stale']);
  }, [lang, router, advance]);

  // drain is defined below; an answer that arrives after the deadline hands over to it.
  const drainRef = useRef<((stages: InterviewRoundKind[], reason: Situation | null, then: 'finish' | null) => Promise<void>) | null>(null);

  const send = useCallback(
    async (value: number | null) => {
      const s = sessionRef.current;
      const item = s?.current;
      if (!s || !item || working.current) return;
      working.current = true;
      skipTyping.current?.();
      setBusy(true);
      setThinking(true);
      setFailed(null);
      const ms = Math.max(0, Math.min(30 * 60_000, Date.now() - itemStart.current));
      let expired = false;
      try {
        const d = await answerInterview(s.id, { item: item.id, choice: value, confidence: value === null ? 1 : confidence, ms }, lang);
        setThinking(false);
        setFlash({ index: value, verdict: d.result.verdict });
        react(value === null ? 'idle' : d.result.verdict === 'right' ? 'happy' : 'concerned');
        await wait(reduced.current ? 150 : 750);
        advance(s, d.session, reactionTo(item, d.result.verdict, value, s, d.session));
      } catch (e) {
        if (e instanceof ApiError && e.code === 'SESSION_EXPIRED') {
          // Time is over on the server: skip what is left and finish.
          expired = true;
        } else if (isStale(e)) {
          try {
            await resync();
          } catch {
            setFailNet(true);
            setFailed({ kind: 'answer', choice: value });
          }
        } else {
          setFailNet(e instanceof ApiError ? e.isOffline || e.isTimeout || e.status >= 500 : true);
          setFailed({ kind: 'answer', choice: value });
        }
      } finally {
        working.current = false;
        setThinking(false);
        setBusy(false);
      }
      if (expired) void drainRef.current?.(['concepts', 'scenario'], 'timeUp', 'finish');
    },
    [confidence, lang, advance, resync]
  );

  /** Run the full test set on the current code; null when untouched. */
  const finalCoding = useCallback(async () => {
    const task = sessionRef.current?.rounds[2].task;
    if (!task || !runner.current) return null;
    if (!code.trim() || code.trim() === task.starter.trim()) return null;
    const reply = await runner.current.run(code, task.entry, task.tests.map(x => x.args));
    const ev = evaluate(task.tests, reply);
    return { passed: ev.compileError || ev.runnerError ? 0 : ev.passed, total: task.tests.length, code: code.slice(0, 11_000) };
  }, [code]);

  const finish = useCallback(async () => {
    const s = sessionRef.current;
    if (!s || working.current) return;
    working.current = true;
    setFinishError(false);
    setConfirmEnd(false);
    // Close the coding clock (or whichever round is open).
    const i = STAGES.indexOf(s.stage);
    const tm: Times = { start: [...timesRef.current.start], secs: [...timesRef.current.secs] };
    if (tm.start[i]) tm.secs[i] = Math.round(Math.min(4 * 3600, (Date.now() - tm.start[i]) / 1000));
    putTimes(tm);
    setRunning(true);
    const coding = await finalCoding().catch(() => null);
    setRunning(false);
    setPhase('complete');
    react('idle');
    say(null, t(...SAY.complete));
    try {
      await Promise.all([finishAdaptiveInterview(s.id, { coding, round_seconds: tm.secs }, lang), wait(reduced.current ? 300 : 2000)]);
      try {
        sessionStorage.removeItem(STORE);
      } catch {
        /* ignore */
      }
      router.push(`/interviews/report?id=${s.id}`);
    } catch {
      // Finished already (a double click, another tab)? Then the report is there.
      const d = await fetchAdaptiveSession(s.id, lang).catch(() => null);
      if (d?.report) return router.push(`/interviews/report?id=${s.id}`);
      setFinishError(true);
    } finally {
      working.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalCoding, lang, router, say]);

  /** Skip what is left of the given rounds (time up, or ending early). */
  const drain = useCallback(
    async (stages: InterviewRoundKind[], reason: Situation | null, then: 'finish' | null) => {
      let s = sessionRef.current;
      if (!s || working.current) return;
      working.current = true;
      const before = s;
      setBusy(true);
      setThinking(true);
      setFailed(null);
      let ok = true;
      try {
        while (s.current && stages.includes(s.stage)) {
          const item: InterviewItem = s.current;
          try {
            const d = await answerInterview(s.id, { item: item.id, choice: null, confidence: 1, ms: Math.max(0, Date.now() - itemStart.current) }, lang);
            s = d.session;
          } catch (e) {
            if (!isStale(e)) throw e;
            const d = await fetchAdaptiveSession(s.id, lang);
            if (!isV2(d.session)) throw e;
            s = d.session;
          }
          itemStart.current = Date.now();
        }
      } catch (e) {
        ok = false;
        setFailNet(e instanceof ApiError ? e.isOffline || e.isTimeout || e.status >= 500 : true);
        setFailed({ kind: 'drain', stages, reason, then });
      } finally {
        working.current = false;
        setThinking(false);
        setBusy(false);
      }
      const situations: Situation[] = [];
      if (reason) situations.push(reason);
      if (before.stage === 'concepts' && s.stage === 'scenario') situations.push('toScenario');
      if (before.stage !== 'coding' && s.stage === 'coding') situations.push('toCoding');
      if (s !== before) advance(before, s, situations);
      if (ok && then === 'finish') await finish();
    },
    [lang, advance, finish]
  );

  drainRef.current = drain;

  const retry = () => {
    if (!failed) return;
    if (failed.kind === 'answer') void send(failed.choice);
    else void drain(failed.stages, failed.reason, failed.then);
  };

  // Time up: the round closes itself.
  useEffect(() => {
    if (phase !== 'live' || !session || busy || failed || limit <= 0 || remaining > 0) return;
    if (session.stage === 'coding') void finish();
    else void drain([session.stage], 'timeUp', null);
  }, [phase, session, busy, failed, limit, remaining, drain, finish]);

  // Keyboard: 1-4 choose, Enter answers (not while typing in a field or on a button).
  useEffect(() => {
    if (phase !== 'live' || !session?.current) return;
    const count = session.current.options.length;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('input, textarea, select, [contenteditable="true"], .cm-editor')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= Math.min(4, count) && !busy) {
        skipTyping.current?.();
        setChoice(n - 1);
      } else if (e.key === 'Enter' && !busy) {
        // Enter on a focused option answers with that option.
        const opt = el.closest<HTMLElement>('[data-opt]');
        if (opt) {
          e.preventDefault();
          const i = Number(opt.dataset.opt);
          setChoice(i);
          void send(i);
        } else if (choice !== null && (!el.closest('button, a') || el.closest('[role="radio"]'))) {
          // Enter also answers from the confidence picker, the last step before answering.
          e.preventDefault();
          void send(choice);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, session, choice, busy, send]);

  const runSamples = useCallback(async () => {
    const task = sessionRef.current?.rounds[2].task;
    if (!task || !runner.current || running) return;
    setRunning(true);
    const only = sampleIndexes(task.tests);
    const picked = task.tests.filter((_, i) => only.includes(i));
    const reply = await runner.current.run(code, task.entry, picked.map(x => x.args));
    setSample(evaluate(task.tests, reply, only));
    setEngine(reply.error === 'load-timeout' || reply.error === 'worker-error' ? 'error' : 'ready');
    setRunning(false);
  }, [code, running]);

  const startConcepts = () => {
    const s = sessionRef.current;
    if (!s) return;
    const tm: Times = { start: [Date.now(), 0, 0], secs: [0, 0, 0] };
    putTimes(tm);
    setIntro(true);
    setPhase('live');
    itemStart.current = Date.now();
    say(t(...SAY.concepts).replace('{n}', String(s.rounds[0].total)).replace('{m}', String(s.rounds[0].minutes)), s.current?.q ?? '');
  };

  // The finish moment: the ring draws and the tick pops.
  useLayoutEffect(() => {
    if (phase !== 'complete' || !completeRef.current) return;
    const el = completeRef.current;
    play(el.querySelector('[data-anim="ring"]'), { strokeDashoffset: [302, 0], duration: 1100, ease: 'inOutCubic' }, 1800);
    play(el.querySelector('[data-anim="tick"]'), { scale: [0, 1], opacity: [0, 1], duration: 600, delay: 700, ease: 'outBack' }, 1800);
    play(el.querySelectorAll('[data-anim="line"]'), { opacity: [0, 1], translate: ['0px 10px', '0px 0px'], duration: 500, delay: stagger(120, { start: 300 }), ease: 'outExpo' }, 1800);
  }, [phase]);

  /* ── Render ──────────────────────────────────────────────────────────── */
  const allLink = <Link href="/interviews" className="text-sm font-semibold text-cyan-300 hover:underline">{tr('ivAllInterviews')}</Link>;

  if (phase === 'error') {
    const role = params?.get('role');
    const here = typeof window === 'undefined' ? '/interviews' : window.location.pathname + window.location.search;
    const view =
      loadError === 'auth'
        ? {
            icon: <LockIcon size={28} className="text-cyan-300" />,
            title: tr('ivSignInToStart'),
            body: tr('ivErrAuthBody'),
            action: <ButtonLink href={`/auth?next=${encodeURIComponent(here)}`}>{tr('login')}</ButtonLink>,
          }
        : loadError === 'age'
          ? { icon: <LockIcon size={28} className="text-text-muted" />, title: tr('ageNoCode'), body: '', action: allLink }
          : loadError === 'network'
            ? {
                icon: <SignalOffIcon size={28} className="text-warning" />,
                title: tr('ivErrNetTitle'),
                body: tr('ivErrNetBody'),
                action: (
                  <div className="flex flex-wrap items-center justify-center gap-4">
                    <Button onClick={() => window.location.reload()}>
                      <RefreshIcon size={16} aria-hidden="true" /> {tr('retry')}
                    </Button>
                    {allLink}
                  </div>
                ),
              }
            : {
                icon: <AlertIcon size={28} className="text-danger" />,
                title: tr('ivSessionLost'),
                body: tr('ivErrLostBody'),
                action: (
                  <div className="flex flex-wrap items-center justify-center gap-4">
                    {role && <ButtonLink href={`/interviews/role?slug=${encodeURIComponent(role)}`}>{tr('ivStartNew')}</ButtonLink>}
                    {allLink}
                  </div>
                ),
              };
    return (
      <div className="mx-auto max-w-lg py-10 sm:py-16">
        <Card className="rise-in">
          <EmptyState icon={view.icon} title={view.title} body={view.body || undefined} action={view.action} />
        </Card>
      </div>
    );
  }

  if (phase === 'legacy' && legacyRole) {
    return (
      <div className="mx-auto max-w-xl py-10 sm:py-16">
        <Card className="rise-in overflow-hidden">
          <div className="flex flex-col items-center gap-4 px-6 py-10 text-center">
            <Persona mood="talking" className="h-28 w-28" />
            <h1 className="text-xl font-bold text-text-primary">{t('Bu intervyu eski formatda boshlangan', 'Это интервью начато в старом формате', 'This interview was started in the old format')}</h1>
            <p className="max-w-[44ch] text-sm leading-relaxed text-text-secondary">
              {t(
                `Endi intervyu jonli va moslashuvchan: savollar javoblaringizga qarab qiyinlashadi yoki soddalashadi. «${legacyRole.title}» uchun yangisini boshlang.`,
                `Теперь интервью живое и адаптивное: вопросы усложняются или упрощаются по вашим ответам. Начните новое на роль «${legacyRole.title}».`
              , `The interview is now live and adaptive: questions get harder or easier with your answers. Start a new one for the role “${legacyRole.title}”.`)}
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
              <ButtonLink href={`/interviews/room?role=${encodeURIComponent(legacyRole.slug)}`}>{tr('ivStartNew')}</ButtonLink>
              {allLink}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Skeleton className="h-[32rem] w-full" />
        <Skeleton className="hidden h-[32rem] w-full lg:block" />
      </div>
    );
  }

  const shownMood: Mood = phase === 'complete' ? 'celebrate' : thinking ? 'thinking' : typing ? 'talking' : mood;
  const name = t('Dilnoza · SOC rahbari', 'Дилноза · руководитель SOC', 'Dilnoza · SOC lead');
  const item = session.current;
  const warn = phase === 'live' && remaining <= 60;
  const danger = phase === 'live' && remaining <= 15;
  const labels: [string, string, string] = [tr(ROUND_LABEL.concepts), tr(ROUND_LABEL.scenario), tr(ROUND_LABEL.coding)];

  const stats = (() => {
    let right = 0, wrong = 0, probes = 0, held = 0;
    for (const h of session.history) {
      if (h.item.kind === 'concept') {
        if (h.verdict === 'right' && h.choice !== null) right++;
        else wrong++;
      }
      if (h.item.kind === 'probe') {
        probes++;
        if (h.verdict === 'right' && h.choice !== null) held++;
      }
    }
    return { right, wrong, probes, held };
  })();

  /* The interviewer and her line: on top of every stage. */
  const stage = (
    <div className="flex items-start gap-3 sm:gap-5">
      <div className="relative shrink-0">
        <Persona mood={shownMood} className="h-20 w-20 sm:h-32 sm:w-32" />
      </div>
      <div className="min-w-0 flex-1 pt-1">
        {phase === 'live' && item && (
          <p className="mb-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            {item.kind === 'concept' && (
              <>
                <span className="rounded-full bg-surface-800 px-2 py-0.5 text-text-secondary">
                  {t('Savol', 'Вопрос', 'Question')} <span className="num text-text-primary">{session.progress.concepts_done + 1}</span>/{session.progress.concepts_total}
                </span>
                <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-cyan-300">
                  {t('Daraja', 'Уровень', 'Level')} {item.level} · {t(...LEVEL_NAME[item.level])}
                </span>
              </>
            )}
            {item.kind === 'probe' && (
              <span className="rounded-full bg-warning/15 px-2 py-0.5 text-warning">{t('«Nega?» · aniqlovchi savol', '«Почему?» · уточняющий вопрос', '“Why?” · follow-up question')}</span>
            )}
            {item.kind === 'step' && (
              <span className="rounded-full bg-danger/15 px-2 py-0.5 text-danger">
                {t('Qaror', 'Решение', 'Decision')} <span className="num">{item.index + 1}</span>/{session.rounds[1].total}
              </span>
            )}
            <span className="truncate rounded-full border border-border px-2 py-0.5 text-text-muted">{item.skill_label}</span>
          </p>
        )}
        <Speech id={speech.id} lead={speech.lead} text={speech.text} name={name} onTyping={setTyping} skipRef={skipTyping} />
      </div>
    </div>
  );

  const answerPanel = phase === 'live' && item && (
    <div className="mt-5 flex flex-col gap-4">
      <OptionCards
        itemKey={item.id}
        options={item.options}
        choice={choice}
        onChoose={i => {
          skipTyping.current?.();
          setChoice(i);
        }}
        flash={flash}
        disabled={busy}
        label={item.q}
      />
      {/* The buttons wrap under the picker when the column is too narrow for both. */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[min(100%,22rem)] flex-1">
          <ConfidencePicker value={confidence} onChange={setConfidence} lang={lang} disabled={busy} />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" onClick={() => void send(null)} disabled={busy}>
            {tr('ivSkip')}
          </Button>
          <Button size="lg" onClick={() => choice !== null && void send(choice)} disabled={choice === null || busy} className="min-w-[9rem]">
            {busy ? <span className="caret">{t('Yuborilmoqda', 'Отправка', 'Sending')}</span> : tr('ivSubmitAnswer')}
            {!busy && <kbd className="hidden rounded border border-text-inverse/30 px-1 font-mono text-[0.6875rem] opacity-70 sm:inline">Enter</kbd>}
          </Button>
        </div>
      </div>
      <p className="hidden text-xs text-text-muted sm:block">{tr('ivKeysHint')}</p>
    </div>
  );

  const failNote = failed && (
    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-warning/40 bg-warning/[0.07] px-4 py-3" role="alert">
      <SignalOffIcon size={18} className="shrink-0 text-warning" />
      <p className="min-w-0 flex-1 text-sm text-text-primary">
        {failNet
          ? t('Javob yetib bormadi. U saqlanib turibdi - qayta yuboring.', 'Ответ не дошёл. Он сохранён - отправьте ещё раз.', 'The answer did not go through. It is saved, so send it again.')
          : t('Server javobni qabul qilmadi. Qayta urinib koʻring.', 'Сервер не принял ответ. Попробуйте ещё раз.', 'The server did not accept the answer. Try again.')}
      </p>
      <Button size="sm" variant="secondary" onClick={retry} disabled={busy}>
        <RefreshIcon size={15} aria-hidden="true" /> {tr('retry')}
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Top bar: role, the whole interview at a glance, level, clock. */}
      <div className="sticky top-[var(--nav-top,4rem)] z-20 -mx-4 border-b border-border bg-bg/90 px-4 py-3 backdrop-blur transition-[top] duration-300 ease-out lg:top-16 sm:mx-0 sm:rounded-xl sm:border sm:bg-surface-900/90">
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden min-w-0 shrink-0 md:block md:w-44">
            <p className="truncate text-sm font-bold text-text-primary">{session.role.title}</p>
            <p className="text-xs text-text-muted">{tr('ivTitle')}</p>
          </div>
          <RoundTrack session={session} lang={lang} labels={labels} />
          {session.stage === 'concepts' && phase === 'live' && (
            <div className="hidden shrink-0 sm:block">
              <LevelGauge level={session.progress.level} lang={lang} compact />
            </div>
          )}
          <div
            role="timer"
            aria-label={tr('ivTimeLeft')}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-bold tabular-nums transition-colors ${
              danger ? 'animate-pulse border-danger/60 bg-danger/10 text-danger' : warn ? 'border-warning/50 bg-warning/10 text-warning' : 'border-border text-text-primary'
            }`}
          >
            <TimerIcon size={15} />
            {clock(phase === 'live' ? remaining : limit)}
          </div>
        </div>
      </div>

      {phase === 'intro' && (
        <section className="rise-in relative overflow-hidden rounded-xl border border-border bg-surface-900 p-5 shadow-card sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgb(var(--border))_1px,transparent_1px),linear-gradient(90deg,rgb(var(--border))_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
          <div className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
            <Persona mood={shownMood} className="mx-auto h-40 w-40 sm:h-52 sm:w-52" />
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight text-text-primary sm:text-3xl">{session.role.title}</h1>
              <Speech id={speech.id} lead={speech.lead} text={speech.text} name={name} onTyping={setTyping} skipRef={skipTyping} className="mt-4" />
            </div>
          </div>
          <FormatStrip
            rounds={[
              { kind: 'concepts', minutes: session.rounds[0].minutes, count: session.rounds[0].total },
              { kind: 'scenario', minutes: session.rounds[1].minutes, count: session.rounds[1].total },
              { kind: 'coding', minutes: session.rounds[2].minutes, count: 1 },
            ]}
            lang={lang}
            labels={{ concepts: labels[0], scenario: labels[1], coding: labels[2] }}
            className="relative mt-8"
          />
          <div className="relative mt-8 flex flex-wrap items-center gap-4">
            <Button size="xl" onClick={startConcepts}>
              {tr('ivReady')}
            </Button>
            <p className="text-sm text-text-muted">{t('Soat «Tayyorman» bosilganda boshlanadi.', 'Часы запустятся, когда вы нажмёте «Готов».', 'The clock starts when you press “Ready”.')}</p>
          </div>
        </section>
      )}

      {phase === 'live' && item && item.kind !== 'step' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <section className="min-w-0 rounded-xl border border-border bg-surface-900 p-4 shadow-card edge-light sm:p-6" aria-label={tr('ivQuestion')}>
            {stage}
            {answerPanel}
            {failNote}
          </section>
          <aside className="flex flex-col gap-4 lg:sticky lg:top-36 lg:self-start">
            <div className="rounded-xl border border-border bg-surface-900 p-5 shadow-card">
              <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-text-muted">{t('Savollar darajasi', 'Сложность вопросов', 'Question difficulty')}</h2>
              <div className="mt-3 flex justify-center">
                <LevelGauge level={session.progress.level} lang={lang} />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-text-muted">
                {t('Toʻgʻri javob darajani oshiradi, xato - pasaytiradi. Toʻgʻri javobdan soʻng «nega?» deb soʻrashim mumkin.', 'Верный ответ поднимает уровень, ошибка - снижает. После верного ответа я могу спросить «почему?».', 'A right answer raises the level and a mistake lowers it. After a right answer I may ask “why?”.')}
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-surface-900 p-4 text-center" aria-live="polite">
              <div>
                <dt className="text-[0.6875rem] text-text-muted">{t('Toʻgʻri', 'Верно', 'Right')}</dt>
                <dd className="num text-xl font-extrabold text-success">{stats.right}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] text-text-muted">{t('Xato', 'Ошибки', 'Wrong')}</dt>
                <dd className="num text-xl font-extrabold text-danger">{stats.wrong}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] text-text-muted">{t('«Nega?»', '«Почему?»', '“Why?”')}</dt>
                <dd className="num text-xl font-extrabold text-warning">
                  {stats.held}<span className="text-sm text-text-muted">/{stats.probes}</span>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      )}

      {phase === 'live' && item?.kind === 'step' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <IncidentBoard session={session} lang={lang} />
          <section className="min-w-0 rounded-xl border border-border bg-surface-900 p-4 shadow-card edge-light sm:p-6 lg:sticky lg:top-36 lg:self-start" aria-label={tr('ivStep')}>
            {stage}
            {answerPanel}
            {failNote}
          </section>
        </div>
      )}

      {phase === 'live' && !item && session.stage === 'coding' && (
        <>
          <section className="rounded-xl border border-border bg-surface-900 p-4 shadow-card edge-light sm:p-5">{stage}</section>
          <CodingRound
            task={session.rounds[2].task}
            code={code}
            onCode={setCode}
            engine={engine}
            running={running}
            sample={sample}
            onRun={() => void runSamples()}
            onFinish={() => void finish()}
            busy={busy}
            lang={lang}
            tr={tr}
          />
          {failNote}
        </>
      )}

      {phase === 'complete' && (
        <div ref={completeRef} className="grid min-h-[24rem] place-items-center rounded-xl border border-border bg-surface-900 p-8 text-center shadow-card">
          <div className="flex flex-col items-center gap-5">
            <div className="relative h-40 w-40">
              <svg viewBox="0 0 110 110" aria-hidden="true" className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="55" cy="55" r="48" fill="none" stroke="rgb(var(--surface-700))" strokeWidth="4" />
                <circle data-anim="ring" cx="55" cy="55" r="48" fill="none" stroke="rgb(var(--success))" strokeWidth="4" strokeLinecap="round" strokeDasharray="302" strokeDashoffset="0" />
              </svg>
              <div className="absolute inset-3">
                <Persona mood="celebrate" className="h-full w-full" />
              </div>
              <span data-anim="tick" className="absolute -bottom-1 -right-1 grid h-10 w-10 place-items-center rounded-full bg-success text-text-inverse ring-4 ring-surface-900">
                <CheckIcon size={20} />
              </span>
            </div>
            <div>
              <p data-anim="line" className="text-2xl font-extrabold tracking-tight text-text-primary">{t('Intervyu yakunlandi', 'Интервью завершено', 'Interview finished')}</p>
              <p data-anim="line" className="mt-1 text-sm text-text-secondary" aria-live="polite">{speech.text}</p>
            </div>
            {finishError ? (
              <div className="flex flex-col items-center gap-3">
                <ErrorNote>{tr('networkError')}</ErrorNote>
                <Button onClick={() => void finish()}>
                  <RefreshIcon size={16} aria-hidden="true" /> {tr('retry')}
                </Button>
              </div>
            ) : (
              <p data-anim="line" className="text-sm font-semibold text-cyan-300">
                {tr('ivGrading')}
                <span className="caret" />
              </p>
            )}
          </div>
        </div>
      )}

      {phase === 'live' && (
        <div className="flex items-center justify-between gap-2 text-sm">
          <p className="flex items-center gap-1.5 text-xs text-text-muted">
            <ChatIcon size={14} /> {t('Javoblar har birida saqlanadi: sahifa yangilansa ham davom etasiz.', 'Каждый ответ сохраняется: после перезагрузки вы продолжите.', 'Every answer is saved, so you can continue after a reload.')}
          </p>
          {confirmEnd ? (
            <div className="rise-in flex flex-wrap items-center justify-end gap-2">
              <span className="text-text-muted">{tr('ivEndConfirm')}</span>
              <Button size="sm" variant="ghost" onClick={() => setConfirmEnd(false)}>{tr('ivCancel')}</Button>
              <Button
                size="sm"
                variant="danger"
                disabled={busy}
                onClick={() => {
                  setConfirmEnd(false);
                  if (session.stage === 'coding') void finish();
                  else void drain(['concepts', 'scenario'], null, 'finish');
                }}
              >
                {tr('ivEndYes')}
              </Button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmEnd(true)} className="min-h-10 shrink-0 text-xs font-semibold text-text-muted transition-colors hover:text-danger">
              {tr('ivEndEarly')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
