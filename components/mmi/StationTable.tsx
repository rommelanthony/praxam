// Renders a data station's table (fictional data). Plain, accessible HTML table.
import type { StationTable as Table } from '@/lib/mmi/content';

export default function StationTable({ table }: { table: Table }) {
  return (
    <figure className="my-1 overflow-x-auto">
      <table className="w-full border-collapse text-[15px]">
        <caption className="caption-top pb-2 text-left text-[14px] font-semibold text-navy">{table.caption}</caption>
        <thead>
          <tr>
            {table.columns.map((c) => (
              <th key={c} scope="col" className="border border-line bg-surface-cool px-3 py-2 text-left font-semibold text-navy">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="border border-line px-3 py-2 text-left font-medium text-ink">{v}</th>
                ) : (
                  <td key={j} className="border border-line px-3 py-2 text-ink font-mono">{v}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {table.note && <figcaption className="mt-1 text-[13px] text-ink-muted">{table.note}</figcaption>}
    </figure>
  );
}

