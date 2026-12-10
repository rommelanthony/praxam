// Plain-text version of a data station's table, for AI prompts.
import type { StationTable } from './content';

export function tableAsText(table: StationTable): string {
  const lines = [table.caption, table.columns.join(' | '), ...table.rows.map((r) => r.join(' | '))];
  if (table.note) lines.push(`Note: ${table.note}`);
  return lines.join('\n');
}
