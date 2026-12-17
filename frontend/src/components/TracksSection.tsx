'use client';
import { ContentIcon } from '@/components/icons';
import { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { Track, TracksPayload, fetchTracks } from '@/lib/api';
import { Badge, ButtonLink, Progress, SectionHeading, Skeleton } from '@/components/ui';

/**
 * Learning tracks with two separate measures per track: completion (lessons
 * finished - activity) and mastery (demonstrated correctness - see
 * backend/lib/mastery.js). They are shown side by side so one is never
 * mistaken for the other.
 */
function TrackRow({ track, tr }: { track: Track; tr: (k: string) => string }) {
  const { completion, mastery } = track;
  const state = mastery?.state ?? 'not_started';
  const stateLabel =
    state === 'mastered' ? tr('masteryMastered') : state === 'practising' ? tr('masteryPractising') : tr('masteryNotStarted');

  return (
    <li className="grid gap-x-8 gap-y-3.5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_10rem_11rem_auto] lg:items-center">
      <div className="flex items-start gap-4">
        <ContentIcon name={track.icon} size={24} className="mt-0.5 shrink-0 text-cyan-300" />
        {/* needs_review is an editorial status for the content team, not
            something a learner can act on, so it is not shown here. */}
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-snug text-text-primary">{track.title}</h3>
          <p className="mt-0.5 max-w-[60ch] text-sm leading-relaxed text-text-secondary max-sm:hidden">{track.description}</p>
        </div>
      </div>
      <div>
        <p className="mb-1.5 flex justify-between text-sm text-text-secondary">
          {tr('trackLessons')} <span className="num font-semibold text-text-primary">{completion.completed}/{completion.total}</span>
        </p>
        <Progress value={completion.completed} max={completion.total} label={`${tr('trackLessons')}: ${track.title}`} />
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-text-secondary max-sm:hidden lg:block">
        <span className="lg:mb-1 lg:block">{tr('trackMastery')}</span>
        <span className={`font-semibold ${state === 'mastered' ? 'text-success' : state === 'practising' ? 'text-cyan-300' : 'text-text-muted'}`}>{stateLabel}</span>
        {mastery && mastery.distinct > 0 && <span className="num text-text-muted lg:ml-2">{mastery.accuracy ?? 0}%</span>}
      </div>
      <div className="flex items-center gap-2 max-lg:flex-row-reverse max-lg:justify-end lg:w-52 lg:justify-end">
        <ButtonLink href={`/problems/topic?track=${track.slug}`} size="sm" variant="ghost" aria-label={`${tr('trackPractice')}: ${track.title}`}>{tr('trackPractice')}</ButtonLink>
        {track.next ? (
          <ButtonLink href={`/modules/${track.next.slug}`} size="sm" variant="secondary" aria-label={`${tr(completion.completed > 0 ? 'trackContinue' : 'trackStart')}: ${track.title}`}>
            {completion.completed > 0 ? tr('trackContinue') : tr('trackStart')}
          </ButtonLink>
        ) : (
          <Badge tone="success">{tr('trackCompleted')}</Badge>
        )}
      </div>
    </li>
  );
}

export default function TracksSection() {
  const { lang, user } = useApp();
  const tr = makeT(lang);
  const [data, setData] = useState<TracksPayload | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    fetchTracks(lang)
      .then(d => alive && setData(d))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [lang, user?.id]);

  if (failed) return null; // the rest of the dashboard stands on its own

  return (
    <section aria-labelledby="tracks-h" className="mt-8">
      <SectionHeading>
        <span id="tracks-h">{tr('tracksTitle')}</span>
      </SectionHeading>
      <p className="-mt-1 mb-5 max-w-[70ch] text-base text-text-secondary">{tr('masteryRule')}</p>
      {!data ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface-900">
          {data.tracks.map(t => <TrackRow key={t.slug} track={t} tr={tr} />)}
        </ul>
      )}
    </section>
  );
}
