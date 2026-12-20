'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import LogoMark from '@/components/LogoMark';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fetchMe, updateMe } from '@/lib/api';
import { isAgeGroup } from '@/lib/ageGroups';
import { safeNextPath } from '@/lib/redirect';
import { safeStorage } from '@/lib/safeStorage';

/**
 * Where Google and GitHub sign-in land. The API puts the session token in the
 * URL fragment (never sent to any server); it is stored, the fragment is
 * wiped from history at once, and the learner continues where they started.
 */
export default function OAuthCallbackPage() {
  const { lang, setUser, ageGroup } = useApp();
  const tr = makeT(lang);
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const token = params.get('token');
    const next = safeNextPath(params.get('next'));
    // Drop the token from the address bar and history before anything else.
    window.history.replaceState(null, '', window.location.pathname);
    if (!token) {
      router.replace('/auth/?oauth_error=failed');
      return;
    }
    safeStorage.set('cq_token', token);
    fetchMe()
      .then(async me => {
        // An age group picked before signing in carries over to a new account.
        if (!isAgeGroup(me.age_group) && isAgeGroup(ageGroup)) me = await updateMe({ age_group: ageGroup }).catch(() => me);
        setUser(me);
        router.replace(next);
      })
      .catch(() => {
        safeStorage.remove('cq_token');
        setFailed(true);
        router.replace('/auth/?oauth_error=failed');
      });
    // Runs once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid min-h-[50vh] place-items-center" aria-busy={!failed}>
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-lg border border-border bg-surface-900 shadow-card">
          <LogoMark size={36} />
        </span>
        <p role="status" className="text-base font-semibold text-text-secondary">{tr('oauthSigningIn')}</p>
      </div>
    </div>
  );
}
