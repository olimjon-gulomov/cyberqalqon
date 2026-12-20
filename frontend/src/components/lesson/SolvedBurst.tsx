'use client';
import { useLayoutEffect, useRef } from 'react';
import { solveBurst } from '@/lib/anime';
import { OCTAGON } from '@/components/lesson/Octagon';

const SHARDS = 16;
const COLORS = ['rgb(var(--cyan-400))', 'rgb(var(--success))', 'rgb(var(--warning))', 'rgb(var(--cyan-300))'];

/**
 * The moment a task is solved, choreographed with anime.js (lib/anime): the
 * guard ring and tick draw themselves, a shock ring expands, shards scatter,
 * and the XP counts up as it floats away. It plays once and leaves the ring.
 */
export default function SolvedBurst({ xp }: { xp: number }) {
  const root = useRef<HTMLSpanElement>(null);

  // Before paint, so the ring never flashes fully drawn first.
  useLayoutEffect(() => {
    solveBurst(root.current, xp);
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span ref={root} aria-hidden="true" className="pointer-events-none relative grid h-9 w-9 place-items-center">
      <span data-anim="shock" className="absolute inset-0 rounded-full border-2 border-success opacity-0" />
      {Array.from({ length: SHARDS }, (_, i) => (
        <span
          key={i}
          data-anim="shard"
          className={`absolute left-1/2 top-1/2 -ml-[2px] -mt-[2px] opacity-0 ${i % 3 === 0 ? 'h-1.5 w-1.5 rounded-full' : 'h-2.5 w-1 rounded-sm'}`}
          style={{ background: COLORS[i % COLORS.length] }}
        />
      ))}
      <svg viewBox="0 0 24 24" width={36} height={36} fill="none" className="relative text-success">
        <path d={OCTAGON} fill="rgb(var(--success) / 0.15)" />
        <path data-anim="draw" d={OCTAGON} stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
        <path data-anim="draw" d="M7.5 12.5 10.5 15.5 16.5 9" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {xp > 0 && (
        <span data-anim="xp" className="num absolute -top-6 right-0 whitespace-nowrap text-sm font-extrabold text-warning opacity-0">
          +{xp} XP
        </span>
      )}
    </span>
  );
}
