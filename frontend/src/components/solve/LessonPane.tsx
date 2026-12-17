'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { splitLesson, type LessonSection } from '@/lib/lesson';
import { fetchModule } from '@/lib/api';
import Markdown from '@/components/Markdown';
import { ErrorNote, Skeleton } from '@/components/ui';
import { ArrowRightIcon } from '@/components/icons';

/** The lesson behind a task, readable without leaving it. Labs need the full
 *  width, so here they are left to the lesson page. */
export default function LessonPane({ slug }: { slug: string }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const [lesson, setLesson] = useState<{ title: string; sections: LessonSection[] } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setLesson(null);
    setFailed(false);
    fetchModule(slug, lang)
      .then(d => alive && setLesson({ title: d.module.title, sections: splitLesson(d.module.content, d.module.title) }))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [slug, lang]);

  if (failed) return <ErrorNote>{tr('networkError')}</ErrorNote>;
  if (!lesson) return <Skeleton className="h-80 w-full" />;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <h2 className="text-xl font-bold tracking-tight text-text-primary">{lesson.title}</h2>
        <Link href={`/modules/${slug}`} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:underline">{tr('svOpenLesson')} <ArrowRightIcon size={15} /></Link>
      </div>
      {lesson.sections.map((s, i) => (
        <section key={i} className="mt-6">
          {s.title !== lesson.title && <h3 className="mb-3 text-lg font-bold tracking-tight text-text-primary">{s.title}</h3>}
          <div className="lesson text-base leading-relaxed"><Markdown>{s.body.replace(/```lab\n[\s\S]*?```/g, '')}</Markdown></div>
        </section>
      ))}
    </div>
  );
}
