'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '@/context/AppContext';
import { makeT, type Lang } from '@/lib/i18n';
import { fetchInvite } from '@/lib/api';
import { levelFromXp } from '@/lib/gamification';
import { SITE_HOST, drawCard, fill, inviteUrl, telegramShareUrl, type CardCopy } from '@/lib/share';
import { CheckIcon, CloseIcon, CopyIcon, DownloadIcon, ShareIcon, TelegramIcon } from '@/components/icons';

export interface RankFacts {
  rank: number;
  /** null when the learner's row is not on the loaded page. */
  score: number | null;
  /** "XP" or "days". */
  unit: string;
  /** The board's name, e.g. "Weekly league". */
  board: string;
}

/**
 * Share a place on the board, or just an invitation. Draws a 1200×630 card,
 * offers the phone's own share sheet when it can take a picture, and always
 * Telegram, copy link and download. Every link carries the learner's invite
 * code, so a share is also an invite.
 */
export default function ShareDialog({ lang, rank, onClose }: { lang: Lang; rank?: RankFacts; onClose: () => void }) {
  const tr = makeT(lang);
  const { user } = useApp();
  const [code, setCode] = useState<string | null | undefined>(undefined);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [canShareFile, setCanShareFile] = useState(false);
  const first = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    opener.current = document.activeElement;
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      html.style.overflow = prev;
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, []);

  // The invite code (made on first ask). Without it the link still works.
  useEffect(() => {
    let alive = true;
    fetchInvite()
      .then(d => alive && setCode(d.code))
      .catch(() => alive && setCode(null));
    return () => {
      alive = false;
    };
  }, []);

  const url = inviteUrl(code ?? null, lang);
  const text = rank
    ? rank.score === null
      ? fill(tr('shareTextRankBare'), { rank: rank.rank, board: rank.board })
      : fill(tr('shareTextRank'), { rank: rank.rank, board: rank.board, score: rank.score, unit: rank.unit })
    : tr('shareTextInvite');

  // Draw the card once the code is known (it is printed in the corner).
  useEffect(() => {
    if (code === undefined) return;
    let alive = true;
    let objectUrl: string | null = null;
    const facts: string[] = [];
    const level = levelFromXp(user?.total_xp ?? 0).level;
    if (rank && rank.score !== null) facts.push(`${rank.score} ${rank.unit}`);
    if ((user?.current_streak ?? 0) > 0) facts.push(fill(tr('cardStreak'), { n: user!.current_streak! }));
    facts.push(`${tr('level')} ${level}`);
    const copy: CardCopy = rank
      ? { label: rank.board, headline: `#${rank.rank}`, name: user?.display_name ?? '', facts, footer: `${tr('cardJoin')} ${SITE_HOST}`, code }
      : { label: user?.display_name ?? 'CyberQalqon', headline: tr('cardInviteHead'), name: tr('cardInviteSub'), facts, footer: `${tr('cardJoin')} ${SITE_HOST}`, code };
    drawCard(copy)
      .then(b => {
        if (!alive) return;
        objectUrl = URL.createObjectURL(b);
        setBlob(b);
        setPreview(objectUrl);
        const file = new File([b], 'cyberqalqon.png', { type: 'image/png' });
        setCanShareFile(typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }));
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // `tr` follows `lang`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, lang, rank?.rank, rank?.score, user?.display_name]);

  const shareNative = async () => {
    try {
      if (blob && canShareFile) {
        await navigator.share({ files: [new File([blob], 'cyberqalqon.png', { type: 'image/png' })], text: `${text} ${url}` });
      } else if (navigator.share) {
        await navigator.share({ text, url });
      }
    } catch {
      // Dismissed: nothing to do.
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const hasNative = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const btn =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60';

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-title"
        className="share-in relative w-full max-w-lg overflow-hidden rounded-t-xl border border-border-light bg-surface-900 shadow-2xl sm:rounded-xl"
      >
        <span aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-cyan-500/[0.14] blur-3xl" />
        <div className="relative flex items-start justify-between gap-3 px-5 pb-3 pt-5">
          <div>
            <h2 id="share-title" className="text-lg font-extrabold tracking-tight text-text-primary">
              {rank ? tr('shareTitle') : tr('inviteTitle')}
            </h2>
            <p className="mt-1 text-sm text-text-secondary">{tr('inviteBody')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('close')}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-text-muted transition-colors hover:bg-surface-800 hover:text-text-primary"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="relative px-5">
          <div className="relative aspect-[1200/630] overflow-hidden rounded-lg border border-border bg-surface-950">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt={text} className="share-card-in h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 animate-pulse bg-surface-800" />
            )}
          </div>
        </div>

        <div className="relative grid grid-cols-2 gap-2 px-5 pb-5 pt-4">
          {hasNative && (
            <button ref={first} type="button" onClick={shareNative} className={`${btn} col-span-2 border-cyan-500/50 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25`}>
              <ShareIcon size={18} /> {tr('shareNative')}
            </button>
          )}
          <a
            href={telegramShareUrl(url, text)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn} border-border-light bg-surface-800 text-text-primary hover:border-cyan-500/40 hover:bg-surface-700`}
          >
            <TelegramIcon size={18} /> Telegram
          </a>
          <button
            ref={hasNative ? undefined : first}
            type="button"
            onClick={copyLink}
            className={`${btn} border-border-light bg-surface-800 text-text-primary hover:border-cyan-500/40 hover:bg-surface-700`}
          >
            {copied ? <CheckIcon size={18} className="pop-in text-success" /> : <CopyIcon size={18} />}
            <span aria-live="polite">{copied ? tr('linkCopied') : tr('copyLink')}</span>
          </button>
          {preview && (
            <a
              href={preview}
              download={rank ? 'cyberqalqon-rank.png' : 'cyberqalqon-invite.png'}
              className={`${btn} col-span-2 border-transparent text-text-secondary hover:bg-surface-800 hover:text-text-primary`}
            >
              <DownloadIcon size={18} /> {tr('downloadImage')}
            </a>
          )}
          <p className="col-span-2 truncate text-center text-xs text-text-muted">{url}</p>
        </div>
      </div>
    </div>,
    document.body
  );
}
