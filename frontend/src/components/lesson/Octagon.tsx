/**
 * The guard ring from the logo, closed, as a reusable frame. With `draw` the
 * ring traces itself in (same motion as the header logo); children sit centred
 * inside it. Geometry matches public/logo.svg.
 */
export const OCTAGON = 'M8.71 4.05 L15.29 4.05 L19.95 8.71 L19.95 15.29 L15.29 19.95 L8.71 19.95 L4.05 15.29 L4.05 8.71 Z';

export default function Octagon({
  size = 40,
  draw = false,
  delay = 0,
  stroke = 'rgb(var(--cyan-400))',
  fill = 'rgb(var(--cyan-400) / 0.1)',
  width = 1.6,
  className = '',
  children,
}: {
  size?: number;
  draw?: boolean;
  delay?: number;
  stroke?: string;
  fill?: string;
  width?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <span className={`relative inline-grid shrink-0 place-items-center ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="3 3 18 18" width={size} height={size} aria-hidden="true" className="absolute inset-0">
        <path d={OCTAGON} fill={fill} className={draw ? 'cq-fade-fill' : undefined} style={draw ? { animationDelay: `${delay + 0.35}s` } : undefined} />
        <path
          d={OCTAGON}
          pathLength={1}
          fill="none"
          stroke={stroke}
          strokeWidth={width}
          strokeLinejoin="round"
          className={draw ? 'draw' : undefined}
          style={draw ? { animationDelay: `${delay}s` } : undefined}
        />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}
