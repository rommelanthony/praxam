// Pure helpers for the mock exam: section order, trimming whole passage sets
// to the official question count, and the scaled-score estimate.
import { OFFICIAL_FORMAT, type ActiveSubtest } from '@/lib/exam/pace';

/** Official UCAT ANZ order. */
export const MOCK_ORDER: ActiveSubtest[] = [
  'verbal_reasoning',
  'decision_making',
  'quantitative_reasoning',
  'situational_judgement',
];

/** Free plan: this many full mocks (Rommel, 9 Dec 2026). Pro: unlimited. */
export const FREE_MOCKS = 1;

type Row = { id: string; passageId: string | null };

/**
 * Trim an ordered list of whole sets to exactly `target` questions.
 * Whole sets are kept while they fit; the first set that would overflow is
 * cut short (its first questions are kept, in order), so the student sees
 * the official count. Rows must already be grouped by set, in set order.
 */
export function trimToCount<T extends Row>(rows: T[], target: number): T[] {
  return rows.slice(0, Math.max(0, target));
}

/**
 * Scaled-score ESTIMATE, 300–900. UCAT publishes no raw-to-scaled table, so
 * this is a straight line from 0% = 300 to 100% = 900, rounded to 10 like
 * official scores. Always label it as an estimate in the UI.
 */
export function estimateScaled(marks: number, maxMarks: number): number {
  if (maxMarks <= 0) return 300;
  const frac = Math.min(1, Math.max(0, marks / maxMarks));
  return Math.round((300 + 600 * frac) / 10) * 10;
}

/**
 * UCAT (UK) reports Situational Judgement as Band 1 (highest) to Band 4, not
 * 300–900 (ucat.ac.uk/about-ucat/ucat-scoring). UCAT publishes no cut-offs, so
 * this ESTIMATE uses the share of SJ marks implied by the 300–900 estimate:
 * 80%+ Band 1, 65%+ Band 2, 50%+ Band 3, else Band 4. Label it as an estimate.
 */
export function sjBandFromScaled(scaled: number): 1 | 2 | 3 | 4 {
  const frac = (scaled - 300) / 600;
  if (frac >= 0.8) return 1;
  if (frac >= 0.65) return 2;
  if (frac >= 0.5) return 3;
  return 4;
}

export const SJ_BAND_LABEL: Record<1 | 2 | 3 | 4, string> = {
  1: 'Excellent: judgement close to the expert panel in most cases',
  2: 'Good, solid: appropriate judgement often shown',
  3: 'Modest: appropriate for some questions, far off ideal for others',
  4: 'Low: judgement often very different from the ideal',
};

export function sectionTimeLimitS(subtest: ActiveSubtest): number {
  return OFFICIAL_FORMAT[subtest].minutes * 60;
}

export function sectionCount(subtest: ActiveSubtest): number {
  return OFFICIAL_FORMAT[subtest].questions;
}

/** Grace period after a section deadline for late network submits. */
export const SUBMIT_GRACE_S = 30;
