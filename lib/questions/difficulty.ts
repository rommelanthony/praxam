// Real question difficulty from answer data.
//
// Until enough people have answered a question, its `difficulty` is a
// heuristic seed and the row carries the `difficulty_estimated` flag
// (p4d_difficulty_seed, 2026-12-10). The daily cron
// /api/cron/question-difficulty calls recalcDifficulty(), which replaces the
// seed with a band from first-attempt scores once a question has at least
// MIN_ANSWERS first attempts from MIN_USERS different people, and drops the flag.

export type Band = 'easy' | 'medium' | 'hard';

export const DIFFICULTY_RULES = {
  minAnswers: Number(process.env.DIFFICULTY_MIN_ANSWERS) || 30,
  minUsers: Number(process.env.DIFFICULTY_MIN_USERS) || 15,
  /** Share of available marks scored on a first attempt. */
  easyAt: 0.75,
  hardBelow: 0.45,
};

export type Stat = { answers: number; users: number; score: number };

/** The band for a question's first-attempt stats, or null while there is too little data. */
export function bandFor(s: Stat, rules = DIFFICULTY_RULES): Band | null {
  if (s.answers < rules.minAnswers || s.users < rules.minUsers) return null;
  if (s.score >= rules.easyAt) return 'easy';
  if (s.score < rules.hardBelow) return 'hard';
  return 'medium';
}
