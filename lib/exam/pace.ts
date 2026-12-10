// Official UCAT ANZ section format (ucat.edu.au/ucat-anz/test-format, checked
// 9 Dec 2026). Used by Timed mode (per-question pace) and the Mock exam.
// The official page says 2027 details are "yet to be confirmed": re-check
// before each test cycle.
export type ActiveSubtest =
  | 'verbal_reasoning'
  | 'decision_making'
  | 'quantitative_reasoning'
  | 'situational_judgement';

export const OFFICIAL_FORMAT: Record<ActiveSubtest, {
  questions: number;
  minutes: number;
  instructionSeconds: number;
  calculator: boolean;
}> = {
  verbal_reasoning:       { questions: 44, minutes: 22, instructionSeconds: 90,  calculator: false },
  decision_making:        { questions: 35, minutes: 37, instructionSeconds: 90,  calculator: true },
  quantitative_reasoning: { questions: 36, minutes: 26, instructionSeconds: 120, calculator: true },
  situational_judgement:  { questions: 69, minutes: 26, instructionSeconds: 90,  calculator: false },
};

export function isTimedSubtest(s: string): s is ActiveSubtest {
  return s in OFFICIAL_FORMAT;
}

/** Official seconds per question (e.g. VR = 30 s). */
export function paceSeconds(subtest: ActiveSubtest): number {
  const f = OFFICIAL_FORMAT[subtest];
  return (f.minutes * 60) / f.questions;
}

/** Time budget for a timed set of `count` questions, at official pace. */
export function timeBudgetSeconds(subtest: ActiveSubtest, count: number): number {
  return Math.round(paceSeconds(subtest) * count);
}

export function hasCalculator(subtest: string): boolean {
  return isTimedSubtest(subtest) && OFFICIAL_FORMAT[subtest].calculator;
}

/** "m:ss" for a countdown. Negative values clamp to 0:00. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
