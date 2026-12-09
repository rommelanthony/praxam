// Pure helpers for the Progress page.
import { isTimedSubtest, paceSeconds } from '@/lib/exam/pace';

export type Stat = { subtest: string; topic: string; attempts: number; correct: number; avgMs: number | null };

export const MIN_ATTEMPTS_FOR_WEAKEST = 5;

export function accuracy(s: { attempts: number; correct: number }): number | null {
  return s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : null;
}

/** Average time as a ratio of the official pace (1 = on pace, 1.5 = 50% slow). */
export function paceRatio(subtest: string, avgMs: number | null): number | null {
  if (avgMs == null || !isTimedSubtest(subtest)) return null;
  return Math.round((avgMs / 1000 / paceSeconds(subtest)) * 100) / 100;
}

/** Weakest topic with enough attempts: lowest accuracy, ties broken by more attempts. */
export function weakestTopic(stats: Stat[], subtest?: string): Stat | null {
  const pool = stats.filter((s) => (!subtest || s.subtest === subtest) && s.topic !== 'other' && s.attempts >= MIN_ATTEMPTS_FOR_WEAKEST);
  if (pool.length === 0) return null;
  return [...pool].sort((a, b) => a.correct / a.attempts - b.correct / b.attempts || b.attempts - a.attempts)[0];
}

/** Roll topic rows up to one row per subtest. */
export function bySubtest(stats: Stat[]): Stat[] {
  const m = new Map<string, Stat & { msSum: number; msN: number }>();
  for (const s of stats) {
    const e = m.get(s.subtest) ?? { subtest: s.subtest, topic: '', attempts: 0, correct: 0, avgMs: null, msSum: 0, msN: 0 };
    e.attempts += s.attempts;
    e.correct += s.correct;
    if (s.avgMs != null) { e.msSum += s.avgMs * s.attempts; e.msN += s.attempts; }
    m.set(s.subtest, e);
  }
  return [...m.values()].map(({ msSum, msN, ...e }) => ({ ...e, avgMs: msN ? Math.round(msSum / msN) : null }));
}

export function topicLabel(t: string): string {
  if (t === 'other') return 'Untagged';
  const s = t.replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
