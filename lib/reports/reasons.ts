// Shared by the Report button, the API and the admin page.
export const REPORT_REASONS = [
  { value: 'unclear_question', label: 'Question is unclear' },
  { value: 'wrong_answer', label: 'Answer looks wrong' },
  { value: 'unclear_explanation', label: 'Explanation is unclear' },
  { value: 'missing_content', label: 'Passage, chart or image missing' },
  { value: 'typo', label: 'Typo or formatting' },
  { value: 'other', label: 'Something else' },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]['value'];
export type ReportItemType = 'ucat' | 'mmi' | 'casper';
export type ReportSource = 'practice' | 'timed' | 'mock' | 'results' | 'diagnostic' | 'mmi' | 'casper';

export const REPORT_REASON_LABEL: Record<string, string> = Object.fromEntries(REPORT_REASONS.map((r) => [r.value, r.label]));
export const REPORT_SOURCES: ReportSource[] = ['practice', 'timed', 'mock', 'results', 'diagnostic', 'mmi', 'casper'];
export const COMMENT_MAX = 1000;

// Rate limits (per reporter, rolling hour) and a cap on anonymous reports site-wide per day.
export const LIMITS = { userPerHour: 20, anonPerHour: 5, anonPerDaySiteWide: 300 };

export function isReason(v: unknown): v is ReportReason {
  return typeof v === 'string' && REPORT_REASONS.some((r) => r.value === v);
}

/** Comma-separated ADMIN_EMAILS env var, case-insensitive. */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return list.includes(email.toLowerCase());
}
