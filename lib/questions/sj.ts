// Situational Judgement partial credit.
//
// UCAT gives full marks when the response matches the key and partial marks
// when it is close. Our SJ items use a 4-point scale (A–D: very appropriate →
// very inappropriate, or very important → not important at all), so "close"
// means one step away on that scale.
//
// `isCorrect` (scores, streaks, XP) stays exact-match only, as with Yes/No.
// Partial credit is shown to the student as feedback.

type Gradable = { subtest?: string | null; correctAnswer: string | null; choices: unknown };

const SCALE = ['A', 'B', 'C', 'D'] as const;

export function isSjScale(q: Gradable): boolean {
  if (q.subtest !== 'situational_judgement') return false;
  const choices = q.choices as Array<{ label: string }> | null;
  return (
    Array.isArray(choices) &&
    choices.length === 4 &&
    choices.every((c, i) => c.label === SCALE[i]) &&
    SCALE.includes(q.correctAnswer as (typeof SCALE)[number])
  );
}

export type SjGrade = 'full' | 'partial' | 'none';

export function gradeSj(picked: string | null | undefined, key: string): SjGrade {
  const p = SCALE.indexOf(picked as (typeof SCALE)[number]);
  const k = SCALE.indexOf(key as (typeof SCALE)[number]);
  if (p < 0 || k < 0) return 'none';
  const d = Math.abs(p - k);
  return d === 0 ? 'full' : d === 1 ? 'partial' : 'none';
}

/** Partial-credit grade for an SJ scale item, or null for any other item. */
export function sjPartial(q: Gradable, picked: string | null | undefined): SjGrade | null {
  return isSjScale(q) ? gradeSj(picked, q.correctAnswer!) : null;
}
