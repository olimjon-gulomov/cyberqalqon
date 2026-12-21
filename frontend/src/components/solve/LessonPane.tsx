'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { splitLesson, type LessonSection } from '@/lib/lesson';
import { fetchModule } from '@/lib/api';
import Markdown from '@/components/Markdown';
import { ErrorNote, Skeleton } from '@/components/ui';
import { ArrowRightIcon, BookIcon } from '@/components/icons';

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
  const words = lesson.sections.reduce((n, s) => n + s.body.split(/\s+/).length, 0);
  const minutes = Math.max(1, Math.round(words / 160));
  const t = (uz: string, ru: string, en: string) => (lang === 'en' ? en : lang === 'ru' ? ru : uz);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-surface-900 p-3.5">
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-cyan-400/15 text-cyan-300"><BookIcon size={20} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold tracking-tight text-text-primary">{lesson.title}</h2>
          <p className="num text-xs text-text-muted">{t(`${lesson.sections.length} boʻlim · ~${minutes} daqiqa`, `Разделов: ${lesson.sections.length} · ~${minutes} мин`, `${lesson.sections.length} sections · ~${minutes} min`)}</p>
        </div>
        <Link href={`/modules/${slug}`} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:underline">{tr('svOpenLesson')} <ArrowRightIcon size={15} /></Link>
      </div>
      {lesson.sections.map((s, i) => (
        <section key={i} className="mt-6">
          {s.title !== lesson.title && (
            <h3 className="mb-3 flex items-center gap-2.5 text-lg font-bold tracking-tight text-text-primary">
              <span aria-hidden="true" className="num grid h-6 w-6 shrink-0 place-items-center rounded-md bg-surface-800 text-xs font-bold text-cyan-300">{i + 1}</span>
              {s.title}
            </h3>
          )}
          <div className="lesson text-base leading-relaxed"><Markdown>{s.body.replace(/```lab\n[\s\S]*?```/g, '')}</Markdown></div>
        </section>
      ))}
    </div>
  );
}
