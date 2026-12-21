'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { makeT, type Lang } from '@/lib/i18n';
import { fetchMyStanding, type MyStanding } from '@/lib/api';
import { fill } from '@/lib/share';
import ShareDialog from '@/components/leaderboard/ShareDialog';
import { ChevronRightIcon, InviteIcon, TrophyIcon } from '@/components/icons';

/**
 * This week's league on the dashboard: your place, and the one learner you
 * can pass next with the XP it takes. Adults on the board only.
 */
export default function LeagueStrip({ lang, userId }: { lang: Lang; userId: string }) {
  const tr = makeT(lang);
  const [s, setS] = useState<MyStanding | null>(null);
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchMyStanding().then(d => alive && setS(d)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [userId]);

  if (!s || !s.listed) return null;
  const { rank, xp, players, ahead } = s.week;
  const pct = ahead ? Math.max(4, Math.min(100, Math.round((xp / ahead.xp) * 100))) : 100;

  const line =
    rank === null
      ? tr('standUnranked')
      : ahead
        ? fill(tr('standGap'), { xp: ahead.gap, name: ahead.display_name })
        : tr('standTop');

  return (
    <section aria-labelledby="league-h" className="league-in relative mt-3 overflow-hidden rounded-lg border border-border bg-surface-900">
      <span aria-hidden="true" className="pointer-events-none absolute -left-10 -top-16 h-40 w-40 rounded-full bg-warning/[0.08] blur-3xl" />
      <div className="relative flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:px-5">
        <Link href="/leaderboard" className="group flex min-w-0 flex-1 items-center gap-4">
          <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-lg border border-warning/35 bg-gradient-to-b from-warning/20 to-warning/[0.03]">
            {rank === null ? (
              <TrophyIcon size={24} className="text-warning" />
            ) : (
              <span className="num text-xl font-black text-warning">#{rank}</span>
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span id="league-h" className="flex items-center gap-2 text-sm font-semibold text-text-primary">
              {tr('weeklyLeague')}
              {rank !== null && players > 0 && (
                <span className="num text-xs font-medium text-text-muted">{fill(tr('standOf'), { n: players })}</span>
              )}
            </span>
            <span className="mt-0.5 block text-sm leading-snug text-text-secondary sm:truncate">{line}</span>
            {ahead && (
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-surface-700" aria-hidden="true">
                <span className="league-bar block h-full rounded-full bg-gradient-to-r from-warning/70 to-warning" style={{ width: `${pct}%` }} />
              </span>
            )}
          </span>
          <ChevronRightIcon size={18} className="hidden shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-text-primary sm:block" />
        </Link>
        <button
          type="button"
          onClick={() => setInviting(true)}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-4 text-sm font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/20"
        >
          <InviteIcon size={18} aria-hidden="true" />
          {s.invited > 0 ? fill(tr('standInvited'), { n: s.invited }) : tr('inviteTitle')}
        </button>
      </div>
      {inviting && <ShareDialog lang={lang} onClose={() => setInviting(false)} />}
    </section>
  );
}
