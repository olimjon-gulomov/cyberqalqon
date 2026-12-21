'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fetchProblems, type ApiError, type ProblemsPayload } from '@/lib/api';
import { DIFF_KEY, STATUS_KEY, TYPE_KEY, solveHref, toggleValue } from '@/lib/practice';
import TaskBrowser, { type TaskGroup } from '@/components/practice/TaskBrowser';
import { Button, Skeleton } from '@/components/ui';

const PAGE = 60;
const KEYS = ['status', 'difficulty', 'lesson', 'type'] as const;

export default function TopicPage() {
  return <Suspense fallback={<Skeleton className="h-80 w-full rounded-2xl" />}><Keyed /></Suspense>;
}

function Keyed() {
  const q = useSearchParams();
  const domain = q.get('domain') ?? '';
  const track = q.get('track') ?? '';
  return <Topic key={`${domain}|${track}`} domain={domain} track={track} initial={q} />;
}

function Topic({ domain, track, initial }: { domain: string; track: string; initial: URLSearchParams }) {
  const { lang, user, ready, ageGroup } = useApp();
  const tr = makeT(lang);
  const [picked, setPicked] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(KEYS.map(k => [k, (initial.get(k) ?? '').split(',').filter(Boolean)]))
  );
  const [query, setQuery] = useState(initial.get('q') ?? '');
  const [q, setQ] = useState(query);
  const [data, setData] = useState<ProblemsPayload | null>(null);
  const [failed, setFailed] = useState<'error' | 'missing' | null>(null);
  const [busy, setBusy] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => setQ(query.trim()), 300);
    return () => clearTimeout(id);
  }, [query]);

  const filters = useMemo(() => {
    // Status is personal: signed out, it is dropped rather than sent and refused.
    const out: Record<string, string> = Object.fromEntries(
      KEYS.filter(k => picked[k].length && (k !== 'status' || user)).map(k => [k, picked[k].join(',')])
    );
    if (q) out.q = q;
    return out;
  }, [picked, q, user]);

  // The address keeps the filters, so coming back from a task restores the list.
  useEffect(() => {
    const url = new URLSearchParams({ ...(domain && { domain }), ...(track && { track }), ...filters });
    window.history.replaceState(null, '', `?${url}`);
  }, [domain, track, filters]);

  useEffect(() => {
    if (!ready) return;
    let alive = true;
    setBusy(true);
    setFailed(null);
    fetchProblems({ lang, domain, track, age: ageGroup, limit: PAGE, ...filters })
      .then(d => alive && setData(d))
      .catch(e => alive && setFailed((e as ApiError).status === 404 ? 'missing' : 'error'))
      .finally(() => alive && setBusy(false));
    return () => {
      alive = false;
    };
  }, [lang, domain, track, ageGroup, ready, user?.id, filters, reload]);

  async function loadMore() {
    if (!data) return;
    setBusy(true);
    try {
      const d = await fetchProblems({ lang, domain, track, age: ageGroup, limit: PAGE, offset: data.problems.length, ...filters });
      setData({ ...d, problems: [...data.problems, ...d.problems] });
    } catch {
      setFailed('error');
    } finally {
      setBusy(false);
    }
  }

  const groups = useMemo(() => {
    const out: TaskGroup[] = [];
    for (const p of data?.problems ?? []) {
      if (out.at(-1)?.slug !== p.module_slug) {
        const l = data?.facets.lessons.find(x => x.slug === p.module_slug);
        out.push({ slug: p.module_slug, title: p.module_title, lesson: p.module_slug, solved: l?.solved, total: l?.count, tasks: [] });
      }
      out.at(-1)!.tasks.push({
        id: `${p.module_slug}::${p.exercise_id}`,
        href: solveHref(p),
        title: p.question,
        level: p.difficulty,
        levelLabel: tr(DIFF_KEY[p.difficulty]),
        points: p.points,
        kind: tr(TYPE_KEY[p.type]),
        type: p.type,
        rate: p.success_rate,
        status: p.status,
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, lang]);

  const f = data?.facets;
  return (
    <TaskBrowser
      title={data?.topic?.title ?? tr('prAllTasks')}
      description={data?.topic?.description}
      art={domain || undefined}
      totals={data?.totals ?? null}
      groups={groups}
      filters={[
        { key: 'status', label: tr('filterStatus'), options: (f?.statuses ?? []).map(s => ({ value: s.key, label: tr(STATUS_KEY[s.key]), count: s.count })) },
        { key: 'difficulty', label: tr('filterDifficulty'), options: (f?.difficulties ?? []).map(d => ({ value: d.key, label: tr(DIFF_KEY[d.key]), count: d.count })) },
        { key: 'lesson', label: tr('prSubtopic'), options: (f?.lessons ?? []).map(l => ({ value: l.slug, label: l.title, count: l.count })) },
        { key: 'type', label: tr('filterType'), options: (f?.types ?? []).map(t => ({ value: t.key, label: tr(TYPE_KEY[t.key]), count: t.count })) },
      ]}
      picked={picked}
      onPick={(key, value) => setPicked(p => ({ ...p, [key]: toggleValue(p[key], value) }))}
      onClear={() => {
        setPicked(Object.fromEntries(KEYS.map(k => [k, []])));
        setQuery('');
      }}
      query={query}
      onQuery={setQuery}
      found={data?.total ?? 0}
      state={failed ?? (data ? 'ready' : 'loading')}
      stale={busy}
      onRetry={() => setReload(n => n + 1)}
      more={data?.has_more && <Button variant="secondary" onClick={loadMore} disabled={busy}>{busy ? tr('loading') : tr('loadMore')}</Button>}
    />
  );
}
