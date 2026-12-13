// Plan-gating helper for the question bank. Single source of truth for the
// free-plan rule: FREE_UCAT_PER_DAY questions a day (lib/billing/limits.ts),
// then a paywall until the oldest answer is 24 hours old.
// Serving is passage-set based (lib/questions/sets.ts).
//
// Two consumers wire into this (in subsequent commits of the plan-gating PR):
//   1. app/api/questions/route.ts — bulk fetch at session start (limit=20)
//   2. lib/practice.ts:pickNextQuestion — single-pick after each answered
//      question, called via app/app/practice/[subtest]/actions.ts server action
//
// Both must use the same gating semantics; otherwise free users could bypass
// the hard-stop by alternating between the two paths. Colocated with
// lib/questions/filters.ts (HIDDEN_FLAGS) and lib/questions/passages.ts
// (hydratePassages) so all question-eligibility logic lives in one folder.
//
// Auth is the caller's responsibility — the helper trusts userId and plan as
// inputs. Callers should pull user via createClient()/auth.getUser() and read
// profile.plan before invoking.

import 'server-only';
import { and, eq, gte, sql } from 'drizzle-orm';
import { FREE_UCAT_PER_DAY } from '@/lib/billing/limits';
import { db } from '@/db';
import { questions, answers, sessions, type Question } from '@/db/schema';
import { excludeHiddenFlags } from './filters';
import { pickQuestionSets } from './sets';

// Nominal free-tier size per subtest (about 10 questions, served as whole
// passage sets). The real ceiling is the number of live is_free rows in each
// subtest — see getFreePoolSizes(). Using the live count means a subtest with
// fewer free rows (VR had 9 on 2026-12-09) shows the paywall when they run
// out, not "No questions available".
export const FREE_LIMIT_PER_SUBTEST = 10;

export type PaywallInfo = {
  reason: 'free_limit_reached' | 'daily_limit';
  subtest: string;
  attempted: number;
  freeLimit: number;
};

export type GatingResult =
  | { questions: Question[] }
  | { paywall: PaywallInfo };

export async function getNextQuestionsForUser(input: {
  userId: string;
  subtest: string;          // Schema subtest enum value, e.g. 'verbal_reasoning'
  plan: 'free' | 'pro';
  limit: number;
  // Extra IDs to exclude (e.g. questions already served in this session).
  alreadyAttempted?: Set<string>;
  // Pro only: restrict to one topic (Progress "Drill this"). Ignored on free.
  topic?: string;
}): Promise<GatingResult> {
  const { userId, subtest, plan, limit, alreadyAttempted, topic } = input;

  if (plan === 'free') {
    // Free plan: FREE_UCAT_PER_DAY questions in any rolling 24 hours, across all
    // subtests, from the whole bank. A passage set that starts under the limit is
    // served whole, so a free user can finish the passage they're on.
    const used = await freeAnsweredToday(userId);
    if (used >= FREE_UCAT_PER_DAY) {
      return { paywall: { reason: 'daily_limit', subtest, attempted: used, freeLimit: FREE_UCAT_PER_DAY } };
    }
    const rows = await pickQuestionSets({
      subtest,
      limit: Math.min(limit, FREE_UCAT_PER_DAY - used),
      pool: 'all',
      userId,
      excludeAnswered: true,
      excludeIds: alreadyAttempted,
    });
    if (rows.length === 0) return { paywall: { reason: 'daily_limit', subtest, attempted: used, freeLimit: FREE_UCAT_PER_DAY } };
    return { questions: rows };
  }

  // Pro path: full live pool, whole passage sets, skipping anything the user
  // has already answered until the pool runs out (then it recycles).
  const rows = await pickQuestionSets({
    subtest,
    limit,
    pool: 'all',
    userId,
    excludeAnswered: true,
    excludeIds: alreadyAttempted,
    topic,
  });
  return { questions: rows };
}

/** UCAT practice questions this user answered in the last 24 hours (all subtests; mocks don't count). */
export async function freeAnsweredToday(userId: string): Promise<number> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [r] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(answers)
    .leftJoin(sessions, eq(sessions.id, answers.sessionId))
    .where(and(eq(answers.userId, userId), gte(answers.createdAt, since), sql`coalesce(${sessions.mode}, 'tutor') <> 'mock'`));
  return r?.n ?? 0;
}

// Live is_free rows per subtest (HIDDEN_FLAGS excluded, gradable only).
export async function getFreePoolSizes(): Promise<Record<string, number>> {
  const rows = await db
    .select({
      subtest: questions.subtest,
      n: sql<number>`count(*)::int`,
    })
    .from(questions)
    .where(liveFreeWhere())
    .groupBy(questions.subtest);
  return Object.fromEntries(rows.map((r) => [r.subtest, r.n]));
}

// Per-subtest attempt counts for a user against the live is_free pool. Used by
// the practice picker to show "x/N free used" and lock tiles. Absent subtests
// imply attempted=0.
export async function getAttemptCountsByFreeSubtest(userId: string): Promise<Record<string, number>> {
  const rows = await db
    .select({
      subtest: questions.subtest,
      attempted: sql<number>`count(distinct ${answers.questionId})::int`,
    })
    .from(answers)
    .innerJoin(questions, eq(questions.id, answers.questionId))
    .where(and(eq(answers.userId, userId), liveFreeWhere()))
    .groupBy(questions.subtest);
  return Object.fromEntries(rows.map((r) => [r.subtest, r.attempted]));
}

function liveFreeWhere() {
  return sql`${questions.isFree} = true
    AND ${questions.correctAnswer} IS NOT NULL
    AND ${excludeHiddenFlags(questions.flags)}`;
}
