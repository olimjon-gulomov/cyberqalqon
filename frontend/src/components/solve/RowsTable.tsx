import type { ReactNode } from 'react';

/** Query rows or a source table. Scrolls inside itself when it is wide. */
export default function RowsTable({ columns, rows, caption, empty }: { columns?: string[]; rows: unknown[][]; caption?: ReactNode; empty: string }) {
  return (
    <figure className="overflow-hidden rounded-lg border border-border">
      {caption && <figcaption className="border-b border-border bg-surface-800 px-3.5 py-2 text-sm font-semibold text-text-secondary">{caption}</figcaption>}
      <div className="max-h-80 overflow-auto" tabIndex={0}>
        <table className="w-full border-collapse font-mono text-sm">
          {columns && (
            <thead>
              <tr>{columns.map((c, i) => <th key={i} scope="col" className="sticky top-0 whitespace-nowrap bg-surface-900 px-3.5 py-2 text-left font-semibold text-cyan-300">{c}</th>)}</tr>
            </thead>
          )}
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-border/60">
                {r.map((v, j) => <td key={j} className="whitespace-nowrap px-3.5 py-1.5 text-text-primary">{v === null ? 'NULL' : String(v)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="px-3.5 py-2.5 text-sm text-text-muted">{empty}</p>}
      </div>
    </figure>
  );
}
