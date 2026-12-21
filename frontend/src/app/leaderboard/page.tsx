'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { ApiError, fetchLeaderboard, type LeaderboardBoard, type LeaderboardEntry } from '@/lib/api';
import { levelFromXp } from '@/lib/gamification';
import { useQuery } from '@/lib/useQuery';
import { countUp, podiumIn, riseRows } from '@/lib/anime';
import LearnerSheet from '@/components/LearnerSheet';
import ShareDialog from '@/components/leaderboard/ShareDialog';
import { Avatar, Button, Card, EmptyState, Skeleton } from '@/components/ui';
import { ChevronRightIcon, CompassIcon, FlagIcon, FlameIcon, FriendsIcon, InviteIcon, ShareIcon, TrophyBadgeIcon, TrophyIcon } from '@/components/icons';

const BOARDS: { id: LeaderboardBoard; label: string; short?: string; Icon: typeof TrophyIcon }[] = [
  { id: 'week', label: 'weeklyLeague', short: 'lbShortWeek', Icon: TrophyIcon },
  { id: 'all', label: 'allTime', short: 'lbShortAll', Icon: TrophyBadgeIcon },
  { id: 'streak', label: 'lbBoardStreak', Icon: FlameIcon },
  { id: 'friends', label: 'lbBoardFriends', Icon: FriendsIcon },
];

const PLACE = {
  1: { text: 'text-warning', step: 'h-28 sm:h-32 border-warning/40 bg-gradient-to-b from-warning/25 to-warning/[0.04]', ring: 'ring-warning/60' },
  2: { text: 'text-text-secondary', step: 'h-20 sm:h-24 border-border-light bg-gradient-to-b from-surface-500/40 to-surface-800/30', ring: 'ring-surface-300/50' },
  3: { text: 'text-success', step: 'h-14 sm:h-16 border-success/35 bg-gradient-to-b from-success/20 to-success/[0.03]', ring: 'ring-success/50' },
} as const;

export default function LeaderboardPage() {
  const { lang, user } = useApp();
  const tr = makeT(lang);
  const query = useQuery();

  const [board, setBoard] = useState<LeaderboardBoard>('week');
  const [rows, setRows] = useState<LeaderboardEntry[] | null>(null);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [sharing, setSharing] = useState<'rank' | 'invite' | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const podium = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  // A shared link (?u=<id>) opens that learner's card.
  useEffect(() => {
    const u = query?.get('u');
    if (u) setOpen(u);
  }, [query]);

  const openLearner = useCallback((id: string, from: HTMLElement) => {
    opener.current = from;
    setOpen(id);
    window.history.replaceState(null, '', `${window.location.pathname}?u=${encodeURIComponent(id)}`);
  }, []);

  const closeLearner = useCallback(() => {
    setOpen(null);
    window.history.replaceState(null, '', window.location.pathname);
    opener.current?.focus();
  }, []);

  // The friends board needs an account; signing out falls back to the league.
  useEffect(() => {
    if (!user && board === 'friends') setBoard('week');
  }, [user, board]);

  useEffect(() => {
    if (board === 'friends' && !user) return;
    setRows(null);
    setError(null);
    fetchLeaderboard(board, 50)
      .then(d => {
        setRows(d.leaderboard);
        setMyRank(d.my_rank);
      })
      .catch((err: ApiError) => setError(err.isOffline ? tr('networkError') : tr('loadError')));
    // `tr` follows `lang`; depend on the primitive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, attempt, lang, user?.id]);

  // New standings arrive with motion: the podium builds, rows rise, scores count.
  useLayoutEffect(() => {
    if (!rows?.length) return;
    podiumIn(podium.current);
    riseRows(Array.from(listRef.current?.children ?? []));
    countUp(podium.current);
  }, [rows]);

  const unit = board === 'streak' ? tr('lbDays') : 'XP';
  const boards = user ? BOARDS : BOARDS.filter(b => b.id !== 'friends');
  const boardName = tr(BOARDS.find(b => b.id === board)!.label);
  const mine = rows?.find(r => r.user_id === user?.id);
  const top = rows && rows.length >= 3 ? rows.slice(0, 3) : [];
  const rest = rows ? rows.slice(top.length) : [];

  return (
    <div className="flex flex-col">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-text-primary sm:text-3xl">{tr('leaderboard')}</h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          {board === 'week' ? tr('weeklySubtitle') : board === 'all' ? tr('lbSubtitle') : board === 'friends' ? tr('lbFriendsSubtitle') : tr('lbStreakSubtitle')}
        </p>
      </header>

      <div role="tablist" aria-label={tr('lbPeriodLabel')} className={`mt-5 grid ${boards.length === 4 ? 'grid-cols-4' : 'grid-cols-3'} gap-1 rounded-lg border border-border bg-surface-900 p-1`}>
        {boards.map(({ id, label, short, Icon }) => (
          <button
            key={id}
            role="tab"
            id={`lb-tab-${id}`}
            aria-selected={board === id}
            aria-controls="lb-panel"
            onClick={() => setBoard(id)}
            className={`inline-flex items-center justify-center gap-2 rounded-md px-2 py-2 text-sm font-semibold transition-colors touch:min-h-11 ${
              board === id
                ? 'bg-cyan-500/15 text-cyan-300 shadow-[inset_0_0_0_1px_rgb(var(--cyan-500)/0.35)]'
                : 'text-text-secondary hover:bg-surface-800 hover:text-text-primary'
            }`}
          >
            <Icon size={16} aria-hidden="true" className="hidden sm:block" />
            <span className="truncate sm:hidden">{tr(short ?? label)}</span>
            <span className="hidden truncate sm:inline">{tr(label)}</span>
          </button>
        ))}
      </div>

      {user && (
        myRank !== null ? (
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-cyan-500/35 bg-cyan-500/[0.07] py-2 pl-4 pr-2">
            <span className="flex-1 text-sm font-medium text-cyan-300">{tr('yourRank')}</span>
            <span className="num text-lg font-bold text-text-primary">#{myRank}</span>
            <button
              type="button"
              onClick={() => setSharing('rank')}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-3 text-sm font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/25"
            >
              <ShareIcon size={16} aria-hidden="true" /> <span className="hidden sm:inline">{tr('shareRank')}</span><span className="sm:hidden">{tr('shareShort')}</span>
            </button>
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-border bg-surface-900 px-4 py-3 text-sm text-text-muted">
            {board === 'week' ? tr('notRanked') : tr('notRankedBody')}
          </div>
        )
      )}

      {board === 'friends' && (
        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-border bg-surface-900 p-4 sm:flex-row sm:items-center">
          <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-cyan-500/15 text-cyan-300"><InviteIcon size={20} /></span>
          <p className="flex-1 text-sm text-text-secondary">{tr('inviteBody')}</p>
          <Button size="sm" onClick={() => setSharing('invite')}>{tr('inviteTitle')}</Button>
        </div>
      )}

      <div id="lb-panel" role="tabpanel" aria-labelledby={`lb-tab-${board}`} className="mt-6">
        {error ? (
          <Card>
            <EmptyState
              icon={<CompassIcon size={26} className="text-text-muted" />}
              title={tr('loadError')}
              body={error}
              action={<Button onClick={() => setAttempt(a => a + 1)} size="sm">{tr('retry')}</Button>}
            />
          </Card>
        ) : !rows ? (
          <div className="space-y-2">
            <Skeleton className="h-56" />
            {[0, 1, 2].map(i => <Skeleton key={i} className="h-16" />)}
          </div>
        ) : board === 'friends' && rows.length < 2 ? (
          <Card>
            <EmptyState
              icon={<FriendsIcon size={26} className="text-text-muted" />}
              title={tr('lbFriendsEmptyTitle')}
              body={tr('lbFriendsEmptyBody')}
              action={<Button onClick={() => setSharing('invite')} size="sm">{tr('inviteTitle')}</Button>}
            />
          </Card>
        ) : rows.length === 0 ? (
          <Card>
            <EmptyState icon={<FlagIcon size={26} className="text-text-muted" />} title={tr('emptyLeaderboardTitle')} body={tr('emptyLeaderboardBody')} />
          </Card>
        ) : (
          <>
            {top.length === 3 && (
              <section aria-label={tr('lbPodium')} className="mb-6">
                <div ref={podium} className="grid grid-cols-3 items-end gap-2 sm:gap-4">
                  {[top[1], top[0], top[2]].map(e => {
                    const place = Math.min(e.rank, 3) as 1 | 2 | 3;
                    const p = PLACE[place];
                    const isMe = user?.id === e.user_id;
                    return (
                      <button
                        key={e.user_id}
                        type="button"
                        onClick={ev => openLearner(e.user_id, ev.currentTarget)}
                        aria-label={`${e.rank}. ${e.display_name}, ${e.score} ${unit} — ${tr('lbOpenProfile')}`}
                        className="group flex flex-col items-center text-center focus-visible:outline-none"
                      >
                        <div data-anim="champ" data-place={place} className="flex flex-col items-center">
                          {place === 1 && <TrophyIcon size={22} aria-hidden="true" className="mb-1 text-warning" />}
                          <Avatar
                            name={e.display_name}
                            size={place === 1 ? 'xl' : 'lg'}
                            className={`ring-2 ring-offset-2 ring-offset-bg transition-transform duration-200 group-hover:-translate-y-1 group-focus-visible:-translate-y-1 ${p.ring} ${isMe ? '!ring-cyan-500/70' : ''}`}
                          />
                          <p className={`mt-2 max-w-full truncate px-1 text-sm font-bold ${isMe ? 'text-cyan-300' : 'text-text-primary'}`}>{e.display_name}</p>
                          <p className={`num text-sm font-extrabold ${p.text}`}>
                            <span data-count={e.score}>{e.score}</span> <span className="text-xs font-semibold text-text-muted">{unit}</span>
                          </p>
                        </div>
                        <div
                          data-anim="step"
                          data-place={place}
                          className={`mt-2 grid w-full origin-bottom place-items-center rounded-t-lg border border-b-0 transition-[filter] group-hover:brightness-125 group-focus-visible:brightness-125 ${p.step}`}
                        >
                          <span className={`num text-3xl font-black sm:text-4xl ${p.text}`}>{e.rank}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div aria-hidden="true" className="h-px bg-gradient-to-r from-transparent via-border-light to-transparent" />
              </section>
            )}

            <ol ref={listRef} className="space-y-2" start={top.length + 1}>
              {rest.map(entry => {
                const isMe = user?.id === entry.user_id;
                const level = levelFromXp(entry.lifetime_xp ?? entry.total_xp).level;
                return (
                  <li key={entry.user_id}>
                    <button
                      type="button"
                      onClick={ev => openLearner(entry.user_id, ev.currentTarget)}
                      aria-label={`${entry.rank}. ${entry.display_name}, ${entry.score} ${unit} — ${tr('lbOpenProfile')}`}
                      className={`group flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-[background-color,border-color] duration-200 ${
                        isMe ? 'border-cyan-500/40 bg-cyan-500/[0.06] hover:bg-cyan-500/[0.1]' : 'border-border bg-surface-900 shadow-card edge-light hover:border-border-light hover:bg-surface-800'
                      }`}
                    >
                      <span className="num grid h-7 w-7 shrink-0 place-items-center rounded-md text-sm font-bold text-text-muted">{entry.rank}</span>
                      <Avatar name={entry.display_name} size="sm" ring={isMe} />
                      <div className="min-w-0 flex-1">
                        <p className={`truncate text-sm font-semibold ${isMe ? 'text-cyan-300' : 'text-text-primary'}`}>
                          {entry.display_name}
                          {isMe && <span className="ml-1.5 text-xs text-text-secondary">({tr('you')})</span>}
                          {entry.invited_me && <span className="ml-1.5 rounded-xs bg-cyan-500/15 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-cyan-300">{tr('invitedBy')}</span>}
                        </p>
                        <p className="num flex flex-wrap items-center gap-x-2.5 text-xs text-text-muted">
                          <span>{tr('level')} {level}</span>
                          {entry.streak > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-danger/90">
                              <FlameIcon size={12} aria-hidden="true" /> {entry.streak}
                            </span>
                          )}
                          {entry.badges > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-warning/90">
                              <TrophyBadgeIcon size={12} aria-hidden="true" /> {entry.badges}
                            </span>
                          )}
                          <span>{entry.modules_completed} {tr('modulesDone')}</span>
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className={`num text-sm font-bold ${board === 'streak' ? 'text-danger' : 'text-warning'}`}>{entry.score}</p>
                        <p className="text-[0.6875rem] font-semibold text-text-muted">{unit}</p>
                      </div>
                      <ChevronRightIcon size={16} aria-hidden="true" className="shrink-0 text-text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-text-primary" />
                    </button>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>

      {sharing && (
        <ShareDialog
          lang={lang}
          rank={sharing === 'rank' && myRank !== null ? { rank: myRank, score: mine?.score ?? null, unit, board: boardName } : undefined}
          onClose={() => setSharing(null)}
        />
      )}
      {open && <LearnerSheet id={open} lang={lang} isMe={user?.id === open} onClose={closeLearner} />}
    </div>
  );
}
