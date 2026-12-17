'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { fill } from '@/lib/interview';
import { fetchSkills, type Skill } from '@/lib/api';
import { challengeHref, codeHref, solveHref, topicHref } from '@/lib/practice';
import { Stars, toNextStar } from '@/components/practice/SkillMeter';
import { Button, ButtonLink, ErrorNote, Skeleton } from '@/components/ui';
import { ArrowRightIcon, CodeIcon, DatabaseIcon, DomainIcon, RefreshIcon, SearchIcon, TerminalIcon } from '@/components/icons';

const hrefOf = (s: Skill) => (s.kind === 'code' ? codeHref(s.slug) : topicHref(s.slug));
const nextOf = (s: Skill) => (!s.next ? null : s.kind === 'code' ? challengeHref(s.next) : solveHref(s.next));

function SkillIcon({ skill, size, className }: { skill: Skill; size: number; className: string }) {
  if (skill.kind === 'topic') return <DomainIcon slug={skill.slug} size={size} className={className} />;
  return skill.slug === 'sql' ? <DatabaseIcon size={size} className={className} /> : <CodeIcon size={size} className={className} />;
}

/** Practice: every skill with its stars, and the one task to do next. */
export default function PracticePage() {
  const { lang, user, ready, ageGroup } = useApp();
  const tr = makeT(lang);
  const router = useRouter();
  const [skills, setSkills] = useState<Skill[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  const [query, setQuery] = useState('');

  // Links made before topics had their own page (?domain=, ?module=&exercise=).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('module') && q.get('exercise')) router.replace(`/problems/solve?${q}`);
    else if (q.size) router.replace(`/problems/topic?${q}`);
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    let alive = true;
    setFailed(false);
    fetchSkills(lang, ageGroup)
      .then(d => alive && setSkills(d.skills))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [lang, ageGroup, ready, user?.id, reload]);

  // Carry on where the most has been solved; a newcomer starts with the first topic.
  const open = (skills ?? []).filter(s => s.next);
  const current = [...open].sort((a, b) => b.solved - a.solved)[0];
  const featured = current?.solved ? current : open.find(s => s.kind === 'topic') ?? open[0];
  const code = (skills ?? []).filter(s => s.kind === 'code');
  const topics = (skills ?? []).filter(s => s.kind === 'topic');

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{tr('navPractice')}</h1>
          <p className="mt-2 max-w-[60ch] text-base text-text-secondary">{tr('prSubtitle')}</p>
        </div>
        <form
          role="search"
          className="relative w-full sm:w-80"
          onSubmit={e => {
            e.preventDefault();
            if (query.trim()) router.push(`/problems/topic?q=${encodeURIComponent(query.trim())}`);
          }}
        >
          <SearchIcon size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label={tr('problemSearch')} placeholder={tr('problemSearchPlaceholder')} className="input-base pl-10" />
        </form>
      </header>

      {failed ? (
        <div className="mt-8 rounded-lg border border-border bg-surface-900 p-5">
          <ErrorNote>{tr('networkError')}</ErrorNote>
          <Button variant="secondary" className="mt-4" onClick={() => setReload(n => n + 1)}>{tr('retry')}</Button>
        </div>
      ) : !skills ? (
        <div className="mt-8 flex flex-col gap-4" aria-busy="true" aria-label={tr('loading')}>
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      ) : (
        <>
          {featured && (
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl bg-surface-800 px-6 py-5">
              <SkillIcon skill={featured} size={30} className="shrink-0 text-cyan-300 max-sm:hidden" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-text-secondary">{tr(featured.solved ? 'prContinue' : 'prStartHere')}</p>
                <p className="mt-0.5 text-xl font-bold tracking-tight text-text-primary">{featured.title}</p>
                <p className="mt-1 text-sm text-text-secondary">{toNextStar(featured, lang)}</p>
              </div>
              <ButtonLink href={nextOf(featured)!} size="lg" className="max-sm:w-full">{tr('prSolveNext')} <ArrowRightIcon size={18} /></ButtonLink>
            </div>
          )}

          {code.length > 0 && (
            <section aria-labelledby="code-h" className="mt-12">
              <h2 id="code-h" className="text-xl font-bold tracking-tight text-text-primary">{tr('prCode')}</h2>
              <ul className="mt-4 grid gap-4 md:grid-cols-2">
                {code.map(s => (
                  <li key={s.slug} className="relative rounded-lg border border-border bg-surface-900 p-6 transition-colors hover:border-surface-500">
                    <div className="flex items-center gap-3">
                      <SkillIcon skill={s} size={26} className="shrink-0 text-cyan-300" />
                      <h3 className="text-lg font-bold tracking-tight text-text-primary"><Link href={hrefOf(s)} className="after:absolute after:inset-0 after:rounded-lg">{s.title}</Link></h3>
                      <Stars n={s.stars} size={18} className="ml-auto" />
                    </div>
                    <p className="mt-3 text-base leading-relaxed text-text-secondary">{s.description}</p>
                    <p className="mt-4 text-sm text-text-muted">{fill(tr('prSolvedOf'), { n: s.solved, m: s.total })}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="topics-h" className="mt-12">
            <h2 id="topics-h" className="text-xl font-bold tracking-tight text-text-primary">{tr('prTopics')}</h2>
            <ul className="mt-4 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 xl:grid-cols-3">
              {topics.map((s, i) => (
                <li key={s.slug} className={`relative bg-surface-900 px-5 py-4 transition-colors hover:bg-surface-800 ${i === topics.length - 1 ? lastCell(topics.length) : ''}`}>
                  <div className="flex items-start gap-3.5">
                    <SkillIcon skill={s} size={22} className="mt-0.5 shrink-0 text-cyan-300" />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold leading-snug text-text-primary"><Link href={hrefOf(s)} className="after:absolute after:inset-0">{s.title}</Link></h3>
                      <p className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm text-text-muted">
                        <Stars n={s.stars} size={15} />
                        <span>{fill(tr('prSolvedOf'), { n: s.solved, m: s.total })}</span>
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <nav aria-label={tr('prMore')} className="mt-8 flex flex-wrap gap-x-8 gap-y-1">
            {[
              { href: '/labs', label: tr('labsTitle'), Icon: TerminalIcon },
              { href: '/review', label: tr('reviewSession'), Icon: RefreshIcon },
            ].map(({ href, label, Icon }) => (
              <Link key={href} href={href} className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-cyan-300 hover:underline"><Icon size={19} /> {label}</Link>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

/** Stretch the last cell so a short final row leaves no hole in the grid. */
function lastCell(n: number): string {
  const two = n % 2 === 1 ? 'sm:max-xl:col-span-2' : '';
  const three = n % 3 === 1 ? 'xl:col-span-3' : n % 3 === 2 ? 'xl:col-span-2' : '';
  return `${two} ${three}`;
}
