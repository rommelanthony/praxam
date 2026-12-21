// Which look the printable gift card uses. Christmas from 1 December up to and
// including New Year's Day (NZ time, our earliest time zone), plain the rest of
// the year. Pure, so it can be unit-tested.
export type CardTheme = 'christmas' | 'plain';

export function cardThemeFor(now = new Date()): CardTheme {
  const parts = new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const month = Number(parts.find((p) => p.type === 'month')?.value);
  const day = Number(parts.find((p) => p.type === 'day')?.value);
  if (month === 12) return 'christmas';
  if (month === 1 && day === 1) return 'christmas';
  return 'plain';
}
