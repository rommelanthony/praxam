// "Retry my misses" scheduling, derived from answer history (no extra table).
//
// Every question a student has ever got wrong enters the queue. Its box is the
// number of correct answers in a row since the last miss. Boxes are reviewed
// after 0, 1, 3, 7 and 14 days; one more correct answer in box 5 (30-day
// spacing reached) and it leaves the queue. A miss sends it back to box 0.
export const BOX_DAYS = [0, 1, 3, 7, 14] as const;
export const GRADUATE_AT = BOX_DAYS.length; // 5 correct in a row after the last miss

export type Attempt = { isCorrect: boolean | null; at: Date };
export type ReviewState = { box: number; dueAt: Date; lastAt: Date; misses: number } | null;

/** attempts in any order. Returns null if never missed or already graduated. */
export function reviewState(attempts: Attempt[]): ReviewState {
  if (attempts.length === 0) return null;
  const sorted = [...attempts].sort((a, b) => a.at.getTime() - b.at.getTime());
  let box = -1; // -1 = never missed
  let misses = 0;
  for (const a of sorted) {
    if (a.isCorrect) { if (box >= 0) box++; }
    else { box = 0; misses++; }
  }
  if (box < 0 || box >= GRADUATE_AT) return null;
  const lastAt = sorted[sorted.length - 1].at;
  const dueAt = new Date(lastAt.getTime() + BOX_DAYS[box] * 86_400_000);
  return { box, dueAt, lastAt, misses };
}

export function isDue(s: ReviewState, now = new Date()): boolean {
  return !!s && s.dueAt.getTime() <= now.getTime();
}
