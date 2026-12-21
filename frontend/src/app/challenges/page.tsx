'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fetchChallenges, type ChallengeLanguage, type ChallengeList, type ChallengeSummary } from '@/lib/api';
import { DIFF_KEY, STATUS_KEY, challengeHref, isLanguage, toggleValue } from '@/lib/practice';
import TaskBrowser from '@/components/practice/TaskBrowser';
import { Skeleton } from '@/components/ui';

const NONE = { status: [], difficulty: [], group: [] } as Record<string, string[]>;

export default function ChallengesPage() {
  return <Suspense fallback={<Skeleton className="h-96 w-full" />}><Keyed /></Suspense>;
}

function Keyed() {
  const v = useSearchParams().get('language');
  const language = isLanguage(v) ? v : 'python';
  return <CodeSkill key={language} language={language} />;
}

/** One code skill. The list is small, so it is filtered here, without refetching. */
function CodeSkill({ language }: { language: ChallengeLanguage }) {
  const { lang, user, ready } = useApp();
  const tr = makeT(lang);
  const [data, setData] = useState<ChallengeList | null>(null);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  const [picked, setPicked] = useState(NONE);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!ready) return;
    let alive = true;
    setFailed(false);
    fetchChallenges(lang, language)
      .then(d => alive && setData(d))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [lang, language, ready, user?.id, reload]);

  const all = data?.challenges ?? [];
  const groups = data?.skill?.groups ?? [];
  const needle = query.trim().toLowerCase();
  const shown = all.filter(
    c =>
      Object.entries(picked).every(([k, v]) => !v.length || v.includes(String(c[k as keyof ChallengeSummary]))) &&
      (!needle || `${c.title} ${c.tags.join(' ')}`.toLowerCase().includes(needle))
  );
  const options = <T extends string>(key: 'status' | 'difficulty' | 'group', values: readonly T[], label: (v: T) => string) =>
    values.map(v => ({ value: v, label: label(v), count: all.filter(c => c[key] === v).length })).filter(o => o.count > 0);

  return (
    <TaskBrowser
      art={language}
      title={data?.skill?.title ?? (language === 'sql' ? 'SQL' : 'Python')}
      description={data?.skill?.description}
      totals={data?.totals ?? null}
      note={tr('prUnverified')}
      groups={groups
        .map(g => {
          const own = all.filter(c => c.group === g.slug);
          return {
            slug: g.slug,
            title: g.title,
            lesson: g.lesson,
            solved: own.filter(c => c.status === 'solved').length,
            total: own.length,
            tasks: shown.filter(c => c.group === g.slug).map(c => ({
              id: c.slug,
              href: challengeHref(c.slug),
              title: c.title,
              level: c.difficulty,
              levelLabel: tr(DIFF_KEY[c.difficulty]),
              points: c.points,
              rate: c.success_rate,
              status: c.status,
            })),
          };
        })
        .filter(g => g.tasks.length > 0)}
      filters={[
        { key: 'status', label: tr('filterStatus'), options: user ? options('status', ['new', 'attempted', 'solved'] as const, v => tr(STATUS_KEY[v])) : [] },
        { key: 'difficulty', label: tr('filterDifficulty'), options: options('difficulty', ['easy', 'medium', 'hard'] as const, v => tr(DIFF_KEY[v])) },
        { key: 'group', label: tr('prSubtopic'), options: options('group', groups.map(g => g.slug), v => groups.find(g => g.slug === v)!.title) },
      ]}
      picked={picked}
      onPick={(key, value) => setPicked(p => ({ ...p, [key]: toggleValue(p[key], value) }))}
      onClear={() => {
        setPicked(NONE);
        setQuery('');
      }}
      query={query}
      onQuery={setQuery}
      found={shown.length}
      state={failed ? 'error' : data ? 'ready' : 'loading'}
      onRetry={() => setReload(n => n + 1)}
    />
  );
}
