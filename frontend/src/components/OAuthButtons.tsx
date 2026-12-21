'use client';
import { useEffect, useState } from 'react';
import { GithubLogo } from '@phosphor-icons/react';
import { fetchOAuthProviders, oauthStartUrl, type OAuthProvider } from '@/lib/api';
import { makeT, type Lang } from '@/lib/i18n';

/** Google's own multicolour "G", as its sign-in branding guidelines ask. */
function GoogleG({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

const LABEL: Record<OAuthProvider, string> = { google: 'oauthGoogle', github: 'oauthGithub' };

const ALL: OAuthProvider[] = ['google', 'github'];

/**
 * "Continue with Google / GitHub". Both buttons are always on the screen and
 * work from the first paint: each is a plain link (the page goes to the API,
 * then on to the provider). A button is switched off, with a note, only when
 * the server has answered and that provider is not set up. A slow or failed
 * answer (the API host sleeps when idle and can take 10-30 s to wake) never
 * switches them off, since that read as "broken" on a cold start.
 */
export default function OAuthButtons({ lang, next }: { lang: Lang; next: string }) {
  const tr = makeT(lang);
  // null until the server answers (or if it never does): every button stays on.
  const [providers, setProviders] = useState<OAuthProvider[] | null>(null);
  const [going, setGoing] = useState<OAuthProvider | null>(null);

  useEffect(() => {
    let alive = true;
    fetchOAuthProviders()
      .then(r => alive && setProviders(r.providers.filter(p => p === 'google' || p === 'github')))
      .catch(() => {
        /* Unknown: leave the buttons on. */
      });
    return () => {
      alive = false;
    };
  }, []);

  // Coming back with the browser's back button restores a page that still says "going".
  useEffect(() => {
    const reset = (e: PageTransitionEvent) => e.persisted && setGoing(null);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const available = (p: OAuthProvider) => providers === null || providers.includes(p);
  const off = ALL.some(p => !available(p));
  const btn = 'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-border-light bg-surface-900 px-3 text-sm font-semibold text-text-primary shadow-card';
  const glyph = (p: OAuthProvider) => (p === 'google' ? <GoogleG /> : <GithubLogo size={19} weight="fill" aria-hidden="true" />);

  return (
    <div className="mb-5">
      <div className="grid gap-2.5 sm:grid-cols-2">
        {ALL.map(p => !available(p) ? (
          // Not available (yet): a button that says so, never a dead link.
          <button key={p} type="button" disabled aria-describedby={off ? 'oauth-off' : undefined} className={`${btn} cursor-not-allowed opacity-55`}>
            {glyph(p)}
            {tr(LABEL[p])}
          </button>
        ) : (
          <a
            key={p}
            href={oauthStartUrl(p, next, lang)}
            onClick={() => setGoing(p)}
            aria-busy={going === p}
            className={`${btn} transition-[background-color,border-color,transform] duration-150 hover:border-surface-500 hover:bg-surface-800 active:scale-[0.98] ${
              going && going !== p ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            {going === p ? (
              <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : glyph(p)}
            {tr(LABEL[p])}
          </a>
        ))}
      </div>
      {off && <p id="oauth-off" className="mt-2.5 text-xs leading-relaxed text-text-muted">{tr('oauthSoon')}</p>}
      <p className="mt-5 flex items-center gap-3 text-xs font-medium text-text-muted" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        {tr('oauthOr')}
        <span className="h-px flex-1 bg-border" />
      </p>
    </div>
  );
}
