'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ApiError, fetchLearner, type LearnerProfile } from '@/lib/api';
import { makeT, type Lang } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { achievementMeta, levelFromXp, tierIndex, tierKey } from '@/lib/gamification';
import { countUp, growBars, sheetIn } from '@/lib/anime';
import { Avatar, Skeleton } from '@/components/ui';
import { CloseIcon, ContentIcon, FlameIcon, TrophyIcon } from '@/components/icons';

const ACT: Record<string, string> = {
  lesson: 'lbActLesson',
  correct: 'lbActCorrect',
  review: 'lbActReview',
  assessment: 'lbActCheckpoint',
  checkpoint: 'lbActCheckpoint',
  code: 'lbActCode',
  topic: 'lbActTopic',
  streak: 'lbActStreak',
};

function ago(iso: string, lang: Lang) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  if (s < 3600) return rtf.format(-Math.max(1, Math.round(s / 60)), 'minute');
  if (s < 86400) return rtf.format(-Math.round(s / 3600), 'hour');
  return rtf.format(-Math.round(s / 86400), 'day');
}

function Stat({ label, value, suffix = '', tone = 'text-text-primary' }: { label: string; value: number | null; suffix?: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface-800/60 px-3 py-2.5">
      <p className={`num text-xl font-extrabold leading-none ${tone}`} data-count={value ?? undefined} data-suffix={suffix}>
        {value === null ? '—' : `${value}${suffix}`}
      </p>
      <p className="mt-1.5 text-xs leading-snug text-text-muted">{label}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border/70 px-5 py-4">
      <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.08em] text-text-muted">{title}</h3>
      {children}
    </section>
  );
}

/**
 * A learner's public card, opened from the leaderboard: a side sheet on wide
 * screens, a bottom sheet on phones. Shows only what the board already makes
 * public: name and learning progress, never contact or sign-in details.
 */
export default function LearnerSheet({ id, lang, isMe, onClose }: { id: string; lang: Lang; isMe: boolean; onClose: () => void }) {
  const tr = makeT(lang);
  const [data, setData] = useState<LearnerProfile | null>(null);
  const [missing, setMissing] = useState(false);
  const [failed, setFailed] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let alive = true;
    setData(null);
    setMissing(false);
    setFailed(false);
    fetchLearner(id, lang)
      .then(d => alive && setData(d))
      .catch((e: ApiError) => alive && (e.status === 404 ? setMissing(true) : setFailed(true)));
    return () => {
      alive = false;
    };
  }, [id, lang]);

  // Slide in before the first paint; keyboard focus moves into the sheet.
  useLayoutEffect(() => {
    sheetIn(panel.current, backdrop.current, !window.matchMedia('(min-width: 640px)').matches);
    closeBtn.current?.focus();
  }, []);

  // Numbers count up and charts grow once the data is on screen.
  useLayoutEffect(() => {
    if (!data) return;
    countUp(body.current);
    growBars(body.current);
  }, [data]);

  // Esc closes; Tab stays inside the sheet; the page behind does not scroll.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose();
      if (e.key !== 'Tab' || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const [first, last] = [f[0], f[f.length - 1]];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const u = data?.user;
  const level = u ? levelFromXp(u.total_xp) : null;
  const maxDay = data ? Math.max(1, ...data.days.map(d => d.xp)) : 1;
  const joined = u ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(u.joined_at)) : '';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-stretch sm:justify-end">
      <div ref={backdrop} className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="learner-name"
        className="relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-xl border border-border-light bg-surface-900 shadow-2xl sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-xl"
      >
        {/* Header: who this is. */}
        <div className="relative overflow-hidden border-b border-border/70 px-5 pb-4 pt-5">
          <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-cyan-500/[0.12] blur-3xl" />
          <span aria-hidden="true" className="mx-auto mb-3 block h-1 w-10 rounded-full bg-border-light sm:hidden" />
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            aria-label={tr('close')}
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-md text-text-muted transition-colors hover:bg-surface-800 hover:text-text-primary"
          >
            <CloseIcon size={18} />
          </button>
          {u && level ? (
            <div className="relative flex items-center gap-4 pr-8">
              <Avatar name={u.display_name} size="xl" ring={isMe} />
              <div className="min-w-0">
                <h2 id="learner-name" className="truncate text-xl font-extrabold tracking-tight text-text-primary">
                  {u.display_name}
                  {isMe && <span className="ml-2 text-sm font-semibold text-cyan-300">({tr('you')})</span>}
                </h2>
                <p className="mt-0.5 text-sm font-semibold text-cyan-300">
                  {tr(tierKey(tierIndex(level.level)))} · {tr('level')} {level.level}
                </p>
                <p className="mt-0.5 text-xs text-text-muted">
                  {tr('lbJoined')} {joined}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16" />
              <div className="flex-1 space-y-2">
                <h2 id="learner-name" className="sr-only">{tr('leaderboard')}</h2>
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-28" />
              </div>
            </div>
          )}
        </div>

        <div ref={body} className="flex-1 overflow-y-auto overscroll-contain" aria-busy={!data && !missing && !failed}>
          {missing || failed ? (
            <p role="alert" className="px-5 py-10 text-center text-sm text-text-secondary">
              {missing ? tr('lbNotFound') : tr('loadError')}
            </p>
          ) : !data || !u ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-14" />
              <Skeleton className="h-32" />
              <Skeleton className="h-24" />
            </div>
          ) : (
            <>
              {/* Where they stand. */}
              <div className="grid grid-cols-2 gap-2 px-5 py-4">
                <div className="flex items-center gap-3 rounded-lg border border-warning/25 bg-warning/[0.06] px-3 py-2.5">
                  <TrophyIcon size={22} className="shrink-0 text-warning" />
                  <div>
                    <p className="num text-lg font-extrabold leading-none text-text-primary">#{data.ranks.all}</p>
                    <p className="mt-1 text-xs text-text-muted">{tr('lbRankAll')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg border border-cyan-500/25 bg-cyan-500/[0.06] px-3 py-2.5">
                  <TrophyIcon size={22} className="shrink-0 text-cyan-300" />
                  <div>
                    <p className="num text-lg font-extrabold leading-none text-text-primary">{data.ranks.week ? `#${data.ranks.week}` : '—'}</p>
                    <p className="mt-1 text-xs text-text-muted">{tr('lbRankWeek')}</p>
                  </div>
                </div>
                <div className={`col-span-2 flex items-center gap-3 rounded-lg border px-3 py-2.5 ${u.streak > 0 ? 'border-danger/30 bg-danger/[0.06]' : 'border-border bg-surface-800/60'}`}>
                  <FlameIcon size={22} className={`shrink-0 ${u.streak > 0 ? 'text-danger' : 'text-text-muted'}`} />
                  <p className="text-sm text-text-secondary">
                    <span className="num text-lg font-extrabold text-text-primary">{u.streak}</span> {tr('lbDays')} · {tr('lbStreakNow')}
                  </p>
                  <p className="ml-auto text-xs text-text-muted">
                    {tr('lbBestStreak')}: <span className="num font-bold text-text-secondary">{u.longest_streak}</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 px-5 pb-4">
                <Stat label={tr('lbStatXp')} value={u.total_xp} tone="text-warning" />
                <Stat label={tr('lbStatAccuracy')} value={data.stats.accuracy} suffix="%" tone="text-success" />
                <Stat label={tr('lbStatModules')} value={data.stats.modules_completed} />
                <Stat label={tr('lbStatCheckpoints')} value={data.stats.checkpoints_passed} />
                <Stat label={tr('lbStatChallenges')} value={data.stats.challenges_solved} />
                <Stat label={tr('lbStatInterview')} value={data.stats.best_interview} suffix={data.stats.best_interview === null ? '' : '%'} />
              </div>

              {/* 14 days of XP, today on the right. */}
              <Section title={tr('lbActivity')}>
                <div className="flex h-20 items-end gap-1" role="img" aria-label={`${tr('lbActivity')}: ${data.days.reduce((a, d) => a + d.xp, 0)} XP`}>
                  {data.days.map((d, i) => {
                    const today = i === data.days.length - 1;
                    return (
                      <span
                        key={d.day}
                        title={`${d.day}: ${fill(tr('lbActivityXp'), { n: d.xp })}`}
                        data-anim="bar"
                        className={`flex-1 origin-bottom rounded-t-sm ${d.xp ? (today ? 'bg-cyan-400' : 'bg-cyan-500/60') : 'bg-surface-700'}`}
                        style={{ height: d.xp ? `${Math.max(10, (d.xp / maxDay) * 100)}%` : '4px' }}
                      />
                    );
                  })}
                </div>
              </Section>

              {data.domains.length > 0 && (
                <Section title={tr('lbTopics')}>
                  <ul className="space-y-3">
                    {data.domains.map(d => (
                      <li key={d.slug}>
                        <div className="mb-1.5 flex items-center gap-2 text-sm">
                          <ContentIcon name={d.icon} size={16} className="shrink-0 text-cyan-300" />
                          <span className="min-w-0 flex-1 truncate font-medium text-text-primary">{d.title}</span>
                          <span className="num text-xs text-text-muted">
                            {d.modules_completed}/{d.modules_total}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-surface-700">
                          <div
                            data-anim="meter"
                            className="h-full origin-left rounded-full bg-gradient-to-r from-cyan-500 to-success"
                            style={{ width: `${Math.round((d.modules_completed / Math.max(1, d.modules_total)) * 100)}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              <Section title={`${tr('lbBadgesTitle')} · ${data.achievements.length}`}>
                {data.achievements.length === 0 ? (
                  <p className="text-sm text-text-muted">{tr('lbNoBadges')}</p>
                ) : (
                  <ul className="grid grid-cols-4 gap-2">
                    {data.achievements.map(a => {
                      const meta = achievementMeta(a.key, lang, tr);
                      return (
                        <li
                          key={a.key}
                          data-anim="badge-tile"
                          title={meta ? `${meta.title}: ${meta.desc}` : a.key}
                          className="flex flex-col items-center gap-1.5 rounded-lg border border-warning/20 bg-warning/[0.05] px-1.5 py-2.5 text-center"
                        >
                          <ContentIcon name={meta?.icon ?? 'medal'} size={22} className="text-warning" />
                          <span className="line-clamp-2 text-[0.6875rem] font-semibold leading-tight text-text-secondary">{meta?.title ?? a.key}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Section>

              <Section title={tr('lbRecent')}>
                {data.recent.length === 0 ? (
                  <p className="text-sm text-text-muted">{tr('lbNoRecent')}</p>
                ) : (
                  <ul className="space-y-2.5">
                    {data.recent.map((r, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm">
                        <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cyan-400" />
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-text-primary">{tr(ACT[r.kind] ?? 'lbActOther')}</p>
                          {r.module_title && <p className="truncate text-xs text-text-muted">{r.module_title}</p>}
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="num text-xs font-bold text-warning">+{r.amount} XP</p>
                          <p className="text-[0.6875rem] text-text-muted">{ago(r.created_at, lang)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>

              <p className="border-t border-border/70 px-5 py-4 text-xs leading-relaxed text-text-muted">{tr('lbPrivacyNote')}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
