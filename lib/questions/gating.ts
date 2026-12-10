// Plan-gating helper for the question bank. Single source of truth for the
// "free user gets the live is_free set per subtest then hits a paywall" rule.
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
import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { questions, answers, type Question } from '@/db/schema';
import { excludeHiddenFlags } from './filters';
import { pickQuestionSets } from './sets';

// Nominal free-tier size per subtest (about 10 questions, served as whole
// passage sets). The real ceiling is the number of live is_free rows in each
// subtest — see getFreePoolSizes(). Using the live count means a subtest with
// fewer free rows (VR had 9 on 2026-12-09) shows the paywall when they run
// out, not "No questions available".
export const FREE_LIMIT_PER_SUBTEST = 10;

export type PaywallInfo = {
  reason: 'free_limit_reached';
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
    // 1. The user's attempted live free-question IDs in this subtest.
    const attemptedRows = await db
      .select({ qid: answers.questionId })
      .from(answers)
      .innerJoin(questions, eq(questions.id, answers.questionId))
      .where(
        and(
          eq(answers.userId, userId),
          eq(questions.subtest, subtest as 'verbal_reasoning'),
          liveFreeWhere(),
        ),
      );
    const attemptedFreeIds = new Set(attemptedRows.map((r) => r.qid));
    const attemptedCount = attemptedFreeIds.size;
    const poolSize = (await getFreePoolSizes())[subtest] ?? 0;
    const paywall: GatingResult = {
      paywall: {
        reason: 'free_limit_reached',
        subtest,
        attempted: attemptedCount,
        freeLimit: poolSize,
      },
    };

    // 2. Hard-stop: every live free row in this subtest has been answered.
    if (attemptedCount >= poolSize) return paywall;

    // 3. Serve the next unattempted free sets (whole passages).
    const rows = await pickQuestionSets({
      subtest,
      limit,
      pool: 'free',
      excludeIds: attemptedFreeIds,
    });
    // Defensive: never leave a free user on an empty screen.
    if (rows.length === 0) return paywall;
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
