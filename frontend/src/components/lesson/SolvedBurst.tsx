import Octagon from '@/components/lesson/Octagon';

const SHARDS = 14;
const COLORS = ['rgb(var(--cyan-400))', 'rgb(var(--success))', 'rgb(var(--warning))', 'rgb(var(--cyan-300))'];

/**
 * The moment a task is solved: the guard ring draws itself around a tick, a
 * ring of shards bursts out of it, and the XP earned floats up and away. It
 * plays once and leaves nothing behind but the ring; reduced motion shows the
 * final ring only.
 */
export default function SolvedBurst({ xp }: { xp: number }) {
  return (
    <span aria-hidden="true" className="pointer-events-none relative grid h-9 w-9 place-items-center">
      {Array.from({ length: SHARDS }, (_, i) => (
        <span
          key={i}
          className="burst-shard"
          style={
            {
              ['--a' as string]: `${(360 / SHARDS) * i + (i % 2 ? 8 : 0)}deg`,
              ['--r' as string]: `${i % 2 ? 30 : 44}px`,
              background: COLORS[i % COLORS.length],
              animationDelay: '0.25s',
            } as React.CSSProperties
          }
        />
      ))}
      <Octagon size={36} draw width={1.6} stroke="rgb(var(--success))" fill="rgb(var(--success) / 0.15)" className="text-success">
        <svg viewBox="0 0 24 24" width={18} height={18} fill="none">
          <path d="M5 12.5 10 17.5 19 7" pathLength={1} stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" className="draw" style={{ animationDelay: '0.3s', animationDuration: '0.4s' }} />
        </svg>
      </Octagon>
      {xp > 0 && (
        <span className="float-up num absolute -top-5 right-0 whitespace-nowrap text-sm font-extrabold text-warning" style={{ animationDelay: '0.35s' }}>
          +{xp} XP
        </span>
      )}
    </span>
  );
}
