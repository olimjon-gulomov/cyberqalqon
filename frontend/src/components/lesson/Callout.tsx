import { Children, isValidElement, type ReactNode } from 'react';
import { AlertIcon, LightbulbIcon, ShieldIcon } from '@/components/icons';
import Octagon from '@/components/lesson/Octagon';

type Kind = 'case' | 'security' | 'note';

/** Plain text of a React tree (markdown output is shallow, so this stays cheap). */
export function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

/** The bold label a quote opens with ("Haqiqiy voqea.", "Безопасность:"), if any. */
function leadLabel(children: ReactNode): string {
  const first = Children.toArray(children).find(c => isValidElement(c));
  if (!isValidElement<{ children?: ReactNode }>(first)) return '';
  const lead = Children.toArray(first.props.children)[0];
  return isValidElement(lead) && lead.type === 'strong' ? textOf(lead) : '';
}

function kindOf(label: string): Kind {
  if (/haqiqiy voqea|реальн(ый|ая) (случай|история)/i.test(label)) return 'case';
  if (/xavfsiz|himoya|безопасн|защит|форензик|forensik/i.test(label)) return 'security';
  return 'note';
}

// Class strings are written out in full so Tailwind can see them.
const STYLE: Record<Kind, { tone: string; bg: string; Icon: typeof AlertIcon; text: string; label: string }> = {
  case: { tone: 'var(--warning)', bg: 'bg-warning/[0.07]', Icon: AlertIcon, text: 'text-warning', label: '[&>p:first-child>strong:first-child]:text-warning' },
  security: { tone: 'var(--cyan-400)', bg: 'bg-cyan-400/[0.07]', Icon: ShieldIcon, text: 'text-cyan-300', label: '[&>p:first-child>strong:first-child]:text-cyan-300' },
  note: { tone: 'var(--text-muted)', bg: 'bg-surface-800', Icon: LightbulbIcon, text: 'text-text-secondary', label: '[&>p:first-child>strong:first-child]:text-text-primary' },
};

/**
 * A markdown quote, read by what it is: a documented incident becomes a case
 * file (a scan line passes over it once), a security note gets the shield, any
 * other aside a quiet note. The quote's own text is unchanged.
 */
export default function Callout({ children }: { children?: ReactNode }) {
  const kind = kindOf(leadLabel(children));
  const s = STYLE[kind];
  const Icon = s.Icon;
  return (
    <aside className={`callout lesson-block relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 overflow-hidden rounded-xl ${s.bg} px-4 py-4 sm:px-5`}>
      {kind === 'case' && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="scan-line absolute inset-x-0 top-0 h-full bg-gradient-to-b from-transparent via-warning/[0.12] to-transparent" style={{ animationDelay: '0.9s', animationDuration: '1.4s' }} />
        </span>
      )}
      <Octagon size={36} draw delay={0.3} stroke={`rgb(${s.tone})`} fill={`rgb(${s.tone} / 0.12)`} className={s.text}>
        <Icon size={17} />
      </Octagon>
      <div className={`min-w-0 self-center text-base leading-[1.7] text-text-primary [&_strong]:font-bold [&>*+*]:mt-2.5 ${s.label}`}>{children}</div>
    </aside>
  );
}
