'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { stagger } from 'animejs';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { play } from '@/lib/anime';
import { fetchSkills, type Skill } from '@/lib/api';
import { Button } from '@/components/ui';
import { ChevronRightIcon, RefreshIcon, TerminalIcon } from '@/components/icons';
import { ArenaHero, DailyMission } from '@/components/practice/Arena';
import { CodeCard, TopicCard } from '@/components/practice/SkillCards';
import { StatePanel, pick } from '@/components/practice/parts';

/** Practice: the arena hero with the task to do next, today's five, and the skill map. */
export default function PracticePage() {
  const { lang, user, ready, ageGroup } = useApp();
  const tr = makeT(lang);
  const t = pick(lang);
  const router = useRouter();
  const [skills, setSkills] = useState<Skill[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  const map = useRef<HTMLDivElement>(null);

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

  // The skill map arrives card by card, and every progress bar sweeps in.
  const loaded = skills !== null;
  useLayoutEffect(() => {
    const el = map.current;
    if (!el) return;
    play(el.querySelectorAll('[data-anim="card"]'), { opacity: [0, 1], translate: ['0px 22px', '0px 0px'], duration: 700, delay: stagger(55, { start: 80 }), ease: 'outExpo' }, 2600);
    play(el.querySelectorAll('[data-anim="meter"]'), { scaleX: [0, 1], duration: 1000, delay: stagger(55, { start: 380 }), ease: 'outExpo' }, 2800);
  }, [loaded]);

  // Carry on where the most has been solved; a newcomer starts with the first topic.
  const open = (skills ?? []).filter(s => s.next);
  const current = [...open].sort((a, b) => b.solved - a.solved)[0];
  const featured = current?.solved ? current : open.find(s => s.kind === 'topic') ?? open[0];
  const code = (skills ?? []).filter(s => s.kind === 'code');
  const topics = (skills ?? []).filter(s => s.kind === 'topic');

  if (failed) {
    return (
      <StatePanel
        kind="offline"
        role="alert"
        title={tr('networkError')}
        body={t('Masalalar roʻyxati yuklanmadi. Internetni tekshirib, qayta urinib koʻring.', 'Список задач не загрузился. Проверьте интернет и попробуйте ещё раз.', 'The task list did not load. Check your internet and try again.')}
        action={<Button variant="secondary" onClick={() => setReload(n => n + 1)}><RefreshIcon size={16} /> {tr('retry')}</Button>}
      />
    );
  }

  if (!skills) {
    return (
      <div aria-busy="true" aria-label={tr('loading')}>
        <div className="rounded-2xl border border-border bg-surface-900 p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex-1 space-y-3">
              <div className="skeleton h-6 w-36 rounded-full" />
              <div className="skeleton h-11 w-56 rounded-lg" />
              <div className="skeleton h-5 w-full max-w-md rounded-lg" />
              <div className="skeleton h-12 w-full max-w-md rounded-lg" />
            </div>
            <div className="skeleton h-32 w-32 rounded-full" />
          </div>
          <div className="skeleton mt-7 h-56 w-full rounded-xl" />
        </div>
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map(i => (
            <li key={i} className="overflow-hidden rounded-xl border border-border bg-surface-900">
              <div className="skeleton h-32 rounded-none" />
              <div className="space-y-2.5 p-5">
                <div className="skeleton h-5 w-2/3 rounded" />
                <div className="skeleton h-4 w-full rounded" />
                <div className="skeleton h-1.5 w-full rounded-full" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <ArenaHero skills={skills} featured={featured} />
      <DailyMission skills={skills} />

      <div ref={map}>
        {code.length > 0 && (
          <section aria-labelledby="code-h" className="mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id="code-h" className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">{tr('prCode')}</h2>
              <p className="text-sm text-text-muted">{t('Kod yozing, testlar darhol tekshiradi.', 'Пишите код: тесты проверят сразу.', 'Write code and the tests check it right away.')}</p>
            </div>
            <ul className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {code.map(s => <CodeCard key={s.slug} skill={s} />)}
            </ul>
          </section>
        )}

        <section aria-labelledby="topics-h" className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="topics-h" className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">{tr('prTopics')}</h2>
            <p className="text-sm text-text-muted">{t('Koʻnikmalar xaritasi: har bir mavzu, yulduz va natija.', 'Карта навыков: каждая тема, звёзды и прогресс.', 'Skill map: every topic, stars and progress.')}</p>
          </div>
          {topics.length ? (
            <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {topics.map(s => <TopicCard key={s.slug} skill={s} />)}
            </ul>
          ) : (
            <div className="mt-4">
              <StatePanel kind="empty" title={t('Hozircha mavzu yoʻq', 'Пока нет тем', 'No topics yet')} body={t('Bu yosh guruhi uchun masalalar tez orada qoʻshiladi.', 'Задачи для этой возрастной группы скоро появятся.', 'Tasks for this age group are coming soon.')} />
            </div>
          )}
        </section>
      </div>

      <nav aria-label={tr('prMore')} className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          { href: '/labs', label: tr('labsTitle'), body: t('Interaktiv laboratoriyalar: fishing, parollar, tarmoq, shifrlash.', 'Интерактивные лаборатории: фишинг, пароли, сеть, шифрование.', 'Interactive labs: phishing, passwords, networks, encryption.'), Icon: TerminalIcon },
          { href: '/review', label: tr('reviewSession'), body: t('Xato qilingan masalalarni qayta yechib, mustahkamlang.', 'Решите заново задачи с ошибками и закрепите их.', 'Solve the tasks you got wrong again to lock them in.'), Icon: RefreshIcon },
        ].map(({ href, label, body, Icon }) => (
          <Link key={href} href={href} className="group flex items-center gap-4 rounded-xl border border-border bg-surface-900 p-4 transition-[border-color,background-color] duration-200 hover:border-cyan-500/50 hover:bg-surface-800">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-cyan-400/10 text-cyan-300" aria-hidden="true"><Icon size={22} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold text-text-primary">{label}</span>
              <span className="block text-sm text-text-secondary">{body}</span>
            </span>
            <ChevronRightIcon size={18} className="shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300" />
          </Link>
        ))}
      </nav>
    </div>
  );
}
