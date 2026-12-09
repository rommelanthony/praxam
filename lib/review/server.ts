// Mistakes review queue and progress analytics, computed from `answers`.
import 'server-only';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { answers, questions, type Question } from '@/db/schema';
import { excludeHiddenFlags } from '@/lib/questions/filters';
import { hydratePassages } from '@/lib/questions/passages';
import { ACTIVE_SUBTESTS } from '@/lib/questions/active';
import { isDue, reviewState, type ReviewState } from './leitner';

type QueueItem = { questionId: string; subtest: string; state: NonNullable<ReviewState> };

/** Every live question this user has missed and not yet re-learnt. */
export async function getReviewQueue(userId: string): Promise<QueueItem[]> {
  const rows = await db
    .select({
      questionId: answers.questionId,
      isCorrect: answers.isCorrect,
      at: answers.createdAt,
      subtest: questions.subtest,
    })
    .from(answers)
    .innerJoin(questions, eq(questions.id, answers.questionId))
    .where(and(
      eq(answers.userId, userId),
      excludeHiddenFlags(questions.flags),
      sql`${answers.questionId} IN (
        SELECT a2.question_id FROM answers a2
        WHERE a2.user_id = ${userId} AND a2.is_correct IS NOT TRUE
      )`,
    ));

  const byQ = new Map<string, { subtest: string; attempts: { isCorrect: boolean | null; at: Date }[] }>();
  for (const r of rows) {
    const e = byQ.get(r.questionId) ?? { subtest: r.subtest, attempts: [] };
    e.attempts.push({ isCorrect: r.isCorrect, at: r.at });
    byQ.set(r.questionId, e);
  }
  const out: QueueItem[] = [];
  for (const [questionId, e] of byQ) {
    if (!(ACTIVE_SUBTESTS as readonly string[]).includes(e.subtest)) continue;
    const state = reviewState(e.attempts);
    if (state) out.push({ questionId, subtest: e.subtest, state });
  }
  return out.sort((a, b) => a.state.dueAt.getTime() - b.state.dueAt.getTime());
}

export function summariseQueue(queue: QueueItem[], now = new Date()) {
  const by: Record<string, { due: number; total: number }> = {};
  for (const s of ACTIVE_SUBTESTS) by[s] = { due: 0, total: 0 };
  for (const q of queue) {
    by[q.subtest].total++;
    if (isDue(q.state, now)) by[q.subtest].due++;
  }
  const due = Object.values(by).reduce((a, x) => a + x.due, 0);
  const next = queue.find((q) => !isDue(q.state, now))?.state.dueAt ?? null;
  return { bySubtest: by, due, total: queue.length, nextDueAt: next };
}

/**
 * Due questions for one subtest, oldest-due first, as whole questions ready
 * for the practice runner. Passage siblings are not added: the student
 * retries exactly what they missed.
 */
export async function getDueQuestions(userId: string, subtest: string, limit: number): Promise<Question[]> {
  const now = new Date();
  const due = (await getReviewQueue(userId))
    .filter((q) => q.subtest === subtest && isDue(q.state, now))
    .slice(0, limit);
  if (due.length === 0) return [];
  const rows = await db.select().from(questions).where(inArray(questions.id, due.map((d) => d.questionId)));
  const byId = new Map(rows.map((r) => [r.id, r]));
  // Keep passage-mates together so the student isn't re-reading passages.
  const ordered = due.map((d) => byId.get(d.questionId)).filter((q): q is Question => !!q);
  ordered.sort((a, b) => (a.passageId ?? a.id).localeCompare(b.passageId ?? b.id));
  return hydratePassages(ordered);
}

export type TopicStat = {
  subtest: string;
  topic: string;
  attempts: number;
  correct: number;
  avgMs: number | null;
};

/** Accuracy and average time per subtest + topic over the last `days` days (null = all time). */
export async function getTopicStats(userId: string, days: number | null): Promise<TopicStat[]> {
  const rows = await db
    .select({
      subtest: questions.subtest,
      topic: sql<string>`coalesce(nullif(${questions.topic}, ''), 'other')`,
      attempts: sql<number>`count(*)::int`,
      correct: sql<number>`count(*) filter (where ${answers.isCorrect})::int`,
      avgMs: sql<number | null>`avg(least(nullif(${answers.timeTakenMs}, 0), 300000))::int`,
    })
    .from(answers)
    .innerJoin(questions, eq(questions.id, answers.questionId))
    .where(and(
      eq(answers.userId, userId),
      sql`${answers.pickedLetter} IS NOT NULL`,
      days != null ? sql`${answers.createdAt} >= now() - make_interval(days => ${days}::int)` : sql`true`,
    ))
    .groupBy(questions.subtest, sql`2`);
  return rows
    .filter((r) => (ACTIVE_SUBTESTS as readonly string[]).includes(r.subtest))
    .map((r) => ({ ...r, attempts: Number(r.attempts), correct: Number(r.correct), avgMs: r.avgMs == null ? null : Number(r.avgMs) }));
}

/** Weekly accuracy per subtest for the last `weeks` weeks (oldest first). */
export async function getWeeklyTrend(userId: string, weeks = 6) {
  const rows = await db
    .select({
      subtest: questions.subtest,
      week: sql<string>`to_char(date_trunc('week', ${answers.createdAt}), 'YYYY-MM-DD')`,
      attempts: sql<number>`count(*)::int`,
      correct: sql<number>`count(*) filter (where ${answers.isCorrect})::int`,
    })
    .from(answers)
    .innerJoin(questions, eq(questions.id, answers.questionId))
    .where(and(
      eq(answers.userId, userId),
      sql`${answers.pickedLetter} IS NOT NULL`,
      sql`${answers.createdAt} >= date_trunc('week', now()) - make_interval(weeks => ${weeks - 1}::int)`,
    ))
    .groupBy(questions.subtest, sql`2`)
    .orderBy(sql`2`);
  return rows.map((r) => ({ ...r, attempts: Number(r.attempts), correct: Number(r.correct) }));
}
