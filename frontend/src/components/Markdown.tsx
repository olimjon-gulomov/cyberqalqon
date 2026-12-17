import { isValidElement, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CheckBlock, FlowBlock, StackBlock } from '@/components/LessonBlocks';
import LabPanel from '@/components/labs/LabPanel';
import { isLabId } from '@/lib/blocks';

/** A fenced block's language and text, from the <code> inside <pre>. */
function fence(children: ReactNode): { kind: string; text: string } | null {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(children)) return null;
  const kind = /language-(\w+)/.exec(children.props.className ?? '')?.[1];
  return kind ? { kind, text: String(children.props.children ?? '') } : null;
}

// GFM gives lessons their tables. It also auto-links bare URLs, and the
// phishing lessons are full of deliberately fake ones, so links are rendered as
// plain text: nothing in the curriculum should be clickable from inside a lesson.
const components: Components = {
  a: ({ children }) => <span className="font-mono text-[0.9em] text-text-primary">{children}</span>,
  table: ({ children }) => (
    <div className="lesson-table">
      <table>{children}</table>
    </div>
  ),
  pre: ({ children }) => {
    const f = fence(children);
    const wrap = (node: ReactNode) => <div className="lesson-block">{node}</div>;
    if (f?.kind === 'flow') return wrap(<FlowBlock source={f.text} />);
    if (f?.kind === 'stack') return wrap(<StackBlock source={f.text} />);
    if (f?.kind === 'check') return wrap(<CheckBlock source={f.text} />);
    if (f?.kind === 'lab' && isLabId(f.text.trim())) return <div className="lesson-block lesson-wide"><LabPanel id={f.text.trim() as never} /></div>;
    return <pre tabIndex={0}>{children}</pre>;
  },
};

export default function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}
