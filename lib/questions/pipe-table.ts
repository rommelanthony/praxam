// Plain-text passages may contain pipe tables ("Col | Col" lines). Each run of 2+ consecutive
// lines with the same number of " | "-separated cells is rendered as a table; everything else
// stays as text. A passage can hold more than one table.
export type TableBlock = { before: string; header: string[]; rows: string[][]; after: string };
export type Segment = { kind: 'text'; text: string } | { kind: 'table'; header: string[]; rows: string[][] };

const cells = (l: string) => l.split(' | ').map((c) => c.trim());

export function parsePipeTables(text: string): Segment[] {
  const lines = text.split('\n');
  const out: Segment[] = [];
  let buf: string[] = [];
  const flush = () => {
    const t = buf.join('\n').trim();
    if (t) out.push({ kind: 'text', text: t });
    buf = [];
  };
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(' | ')) {
      const n = cells(lines[i]).length;
      let j = i + 1;
      while (j < lines.length && lines[j].includes(' | ') && cells(lines[j]).length === n) j++;
      if (j - i >= 2) {
        flush();
        out.push({ kind: 'table', header: cells(lines[i]), rows: lines.slice(i + 1, j).map(cells) });
        i = j - 1;
        continue;
      }
    }
    buf.push(lines[i]);
  }
  flush();
  return out;
}

/** First table only, kept for callers/tests that expect the old single-table shape. */
export function parsePipeTable(text: string): TableBlock | null {
  const segs = parsePipeTables(text);
  const k = segs.findIndex((s) => s.kind === 'table');
  if (k < 0) return null;
  const t = segs[k] as Extract<Segment, { kind: 'table' }>;
  const join = (xs: Segment[]) => xs.map((x) => (x.kind === 'text' ? x.text : [x.header, ...x.rows].map((r) => r.join(' | ')).join('\n'))).join('\n');
  return { before: join(segs.slice(0, k)).trim(), header: t.header, rows: t.rows, after: join(segs.slice(k + 1)).trim() };
}
