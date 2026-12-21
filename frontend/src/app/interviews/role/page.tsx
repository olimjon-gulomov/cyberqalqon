'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { stagger } from 'animejs';
import Markdown from '@/components/Markdown';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { ApiError, fetchInterviewRole, InterviewRoleDetail, startAdaptiveInterview } from '@/lib/api';
import { PyRunner } from '@/lib/pyRunner';
import { ROUND_LABEL, fill } from '@/lib/interview';
import { play } from '@/lib/anime';
import { Badge, BackLink, Button, ButtonLink, ErrorNote, Skeleton } from '@/components/ui';
import { BookIcon, CheckIcon, ChevronRightIcon, TimerIcon } from '@/components/icons';
import { useQuery } from '@/lib/useQuery';
import RoleArt from '@/components/interview/RoleArt';
import { AdaptiveExplainer, FormatStrip } from '@/components/interview/FormatExplainer';
import { Persona } from '@/components/interview/Interviewer';
import { pick } from '@/components/interview/lines';

export default function InterviewRolePage() {
  const { lang, user } = useApp();
  const tr = makeT(lang);
  const t = pick(lang);
  const router = useRouter();
  const query = useQuery();
  const slug = query?.get('slug') ?? '';
  const [role, setRole] = useState<InterviewRoleDetail | null>(null);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(0);
  const [engine, setEngine] = useState<'loading' | 'ready' | 'error'>('loading');
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState('');
  const hero = useRef<HTMLElement>(null);

  useEffect(() => {
    let alive = true;
    if (!query) return;
    if (!slug) return setError(true);
    fetchInterviewRole(slug, lang)
      .then(d => alive && setRole(d.role))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [query, slug, lang]);

  // Pre-flight: load Python now so its files are cached before the room opens.
  useEffect(() => {
    const r = new PyRunner();
    r.warm().then(() => setEngine('ready')).catch(() => setEngine('error'));
    return () => r.stop();
  }, []);

  useLayoutEffect(() => {
    if (!role) return;
    play(hero.current?.querySelectorAll('[data-anim="rise"]') ?? null, { opacity: [0, 1], translate: ['0px 14px', '0px 0px'], duration: 650, delay: stagger(100, { start: 80 }), ease: 'outExpo' }, 2000);
  }, [role]);

  /** Start an adaptive sitting here, then open the room on it. */
  async function start() {
    if (!role || starting) return;
    setStarting(true);
    setStartError('');
    try {
      const d = await startAdaptiveInterview(role.slug, lang);
      router.push(`/interviews/room?id=${encodeURIComponent(d.session.id)}`);
    } catch (e) {
      setStarting(false);
      if (e instanceof ApiError && e.code === 'AGE_RESTRICTED') setStartError(tr('ageNoCode'));
      else if (e instanceof ApiError && (e.isOffline || e.isTimeout || e.status >= 500 || e.status === 429)) setStartError(`${tr('ivErrNetTitle')}. ${tr('ivErrNetBody')}`);
      else setStartError(tr('loadError'));
    }
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <ErrorNote>{tr('loadError')}</ErrorNote>
        <Link href="/interviews" className="text-sm font-semibold text-cyan-300 hover:underline">{tr('ivAllInterviews')}</Link>
      </div>
    );
  }
  if (!role) return <Skeleton className="h-96 w-full" />;

  const checks = [
    { ok: true, text: fill(tr('ivCheckTime'), { m: role.minutes }) },
    { ok: true, text: tr('ivCheckQuiet') },
    {
      ok: engine === 'ready',
      busy: engine === 'loading',
      text: tr(engine === 'ready' ? 'ivCheckEngineReady' : engine === 'error' ? 'ivCheckEngineError' : 'ivCheckEngineLoading'),
    },
  ];
  const rules = [
    t('Har bosqichning oʻz taymeri bor. Vaqt tugasa, qolgan savollar oʻtkazib yuboriladi.', 'У каждого этапа свой таймер. Когда время выходит, оставшиеся вопросы пропускаются.', 'Each stage has its own timer. When time runs out, the remaining questions are skipped.'),
    tr('ivRule2'),
    t('Toʻgʻri yoki xato ekanini darhol bilasiz; toʻgʻri variant va izohlar baholash varaqasida.', 'Верно или нет, вы узнаёте сразу; правильный вариант и объяснения - в оценочном листе.', 'You see right or wrong at once. The correct option and explanations are in the scorecard.'),
    tr('ivRule4'),
  ];
  const labels = { concepts: tr(ROUND_LABEL.concepts), scenario: tr(ROUND_LABEL.scenario), coding: tr(ROUND_LABEL.coding) };

  return (
    <div className="page-enter">
      <BackLink href="/interviews">{tr('ivAllInterviews')}</BackLink>

      <header ref={hero} className="relative mt-3 overflow-hidden rounded-xl border border-border bg-surface-900 shadow-card">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0 px-5 py-6 sm:px-8 sm:py-8">
            <div data-anim="rise" className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">{tr(role.level === 'junior' ? 'ivLevelJunior' : 'ivLevelMiddle')}</Badge>
              {role.needs_review && <Badge tone="warning">{tr('trackDraft')}</Badge>}
              <span className="flex items-center gap-1 text-xs text-text-muted">
                <TimerIcon size={13} /> <span className="num font-semibold text-text-secondary">{role.minutes}</span> {tr('ivMin')}
              </span>
            </div>
            <h1 data-anim="rise" className="mt-3 text-2xl font-extrabold tracking-tight text-text-primary sm:text-3xl">{role.title}</h1>
            <p data-anim="rise" className="mt-2 max-w-[62ch] text-sm leading-relaxed text-text-secondary">{role.summary}</p>
            <ul data-anim="rise" className="mt-4 flex flex-wrap gap-1.5" aria-label={tr('ivSkillsAssessed')}>
              {role.skills.map(s => (
                <li key={s.key} className="rounded-full border border-border bg-surface-800 px-2 py-0.5 text-xs text-text-secondary">{s.label}</li>
              ))}
            </ul>
          </div>
          <div className="relative hidden border-l border-border bg-surface-950/70 px-4 pt-6 md:block">
            <RoleArt slug={role.slug} />
          </div>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0">
          {/* The adaptive format, shown rather than told. */}
          <section aria-labelledby="iv-format">
            <div className="flex items-start gap-3">
              <Persona mood="talking" className="h-14 w-14 shrink-0" />
              <div>
                <h2 id="iv-format" className="text-lg font-bold tracking-tight text-text-primary">{t('Intervyu qanday oʻtadi', 'Как проходит интервью', 'How the interview works')}</h2>
                <p className="mt-1 text-sm text-text-muted">
                  {t('Men, Dilnoza, sizga savol beraman va javoblaringizga qarab yoʻlni oʻzgartiraman.', 'Я, Дилноза, задаю вопросы и меняю маршрут по вашим ответам.', 'I, Dilnoza, ask the questions and change the route based on your answers.')}
                </p>
              </div>
            </div>
            <FormatStrip rounds={role.rounds} lang={lang} labels={labels} className="mt-4" />
            <div className="mt-3">
              <AdaptiveExplainer lang={lang} />
            </div>
          </section>

          {/* Study briefs: the learning content the questions are drawn from. */}
          <section aria-labelledby="iv-brief" className="mt-10">
            <h2 id="iv-brief" className="text-lg font-bold tracking-tight text-text-primary">{tr('ivBriefTitle')}</h2>
            <p className="mt-1 text-sm text-text-muted">{tr('ivBriefSub')}</p>
            <ol className="mt-4 flex flex-col gap-2">
              {role.brief.map((b, i) => {
                const isOpen = open === i;
                return (
                  <li key={b.title} className={`overflow-hidden rounded-xl border bg-surface-900 transition-colors ${isOpen ? 'border-cyan-400/30' : 'border-border'}`}>
                    <h3>
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? -1 : i)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface-800"
                      >
                        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-sm font-bold transition-colors ${isOpen ? 'border-cyan-400 bg-cyan-400 text-text-inverse' : 'border-border text-text-muted'}`}>
                          {i + 1}
                        </span>
                        <span className="flex-1 font-semibold text-text-primary">{b.title}</span>
                        <ChevronRightIcon size={16} className={`text-text-muted transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`} />
                      </button>
                    </h3>
                    <div className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`} inert={!isOpen}>
                      <div className="min-h-0 overflow-hidden">
                        <div className="border-t border-border px-4 py-4 sm:px-5">
                          <div className="lesson text-[0.9375rem] leading-relaxed">
                            <Markdown>{b.body}</Markdown>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>

            {role.modules.length > 0 && (
              <div className="mt-8">
                <h2 className="text-sm font-bold text-text-primary">{tr('ivRelatedLessons')}</h2>
                <ul className="mt-3 grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                  {role.modules.map(m => (
                    <li key={m.slug}>
                      <Link href={`/modules/${m.slug}`} className="flex min-h-10 items-center gap-2 border-b border-border/60 py-2 text-sm text-text-secondary transition-colors hover:text-cyan-300">
                        <BookIcon size={15} className="shrink-0 text-text-muted" />
                        <span className="truncate">{m.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        {/* Rules and pre-flight, sticky beside the reading. */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-xl border border-border bg-surface-900 p-5 shadow-card edge-light">
            <h2 className="text-sm font-bold text-text-primary">{tr('ivBeforeStart')}</h2>
            <ul className="mt-3 flex flex-col gap-2.5" aria-live="polite">
              {checks.map(c => (
                <li key={c.text} className="flex items-center gap-2.5 text-sm text-text-secondary">
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                      c.ok ? 'bg-success/15 text-success' : c.busy ? 'animate-spin border-2 border-surface-600 border-t-cyan-400' : 'bg-warning/15 text-warning'
                    }`}
                  >
                    {c.ok && <CheckIcon size={12} className="pop-in" />}
                  </span>
                  {c.text}
                </li>
              ))}
            </ul>
            {user ? (
              <Button size="lg" className="mt-5 w-full" onClick={() => void start()} disabled={starting}>
                {starting ? <span className="caret">{t('Xona tayyorlanmoqda', 'Готовим комнату', 'Preparing the room')}</span> : tr('ivStart')}
              </Button>
            ) : (
              <ButtonLink href={`/auth?next=${encodeURIComponent(`/interviews/role?slug=${role.slug}`)}`} size="lg" className="mt-5 w-full">
                {tr('ivSignInToStart')}
              </ButtonLink>
            )}
            {startError && <ErrorNote className="mt-3">{startError}</ErrorNote>}
          </div>

          <div className="rounded-xl border border-border bg-surface-900 p-5">
            <h2 className="text-sm font-bold text-text-primary">{tr('ivRulesTitle')}</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {rules.map(r => (
                <li key={r} className="flex gap-2 text-xs leading-relaxed text-text-secondary">
                  <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-text-muted">{fill(tr('ivBankNote'), { c: role.bank.concepts, s: role.bank.scenarios })}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
