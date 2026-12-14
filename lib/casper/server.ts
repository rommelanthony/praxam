// Server helpers for Casper-style practice routes and pages.
import 'server-only';
import { and, desc, eq, gte, inArray, isNotNull } from 'drizzle-orm';
import { FREE_CASPER_SETS } from '@/lib/billing/limits';
import { db, schema } from '@/db';

export { currentUser } from '@/lib/mmi/server';

export async function getOwnedCasperAttempt(attemptId: string, userId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(attemptId)) return null;
  const [a] = await db
    .select()
    .from(schema.casperAttempts)
    .where(and(eq(schema.casperAttempts.id, attemptId), eq(schema.casperAttempts.userId, userId)))
    .limit(1);
  return a ?? null;
}

export async function getCasperResponses(attemptId: string) {
  return db.select().from(schema.casperResponses).where(eq(schema.casperResponses.attemptId, attemptId)).orderBy(schema.casperResponses.position);
}

export async function getSeenScenarioIds(userId: string): Promise<Set<string>> {
  const rows = await db.select({ id: schema.casperResponses.scenarioId }).from(schema.casperResponses).where(eq(schema.casperResponses.userId, userId));
  return new Set(rows.map((r) => r.id));
}

export async function getRecentCasperAttempts(userId: string, limit = 8) {
  return db.select().from(schema.casperAttempts).where(eq(schema.casperAttempts.userId, userId)).orderBy(desc(schema.casperAttempts.startedAt)).limit(limit);
}

/** Per-user cap on AI-marked scenarios in a rolling 24 hours (CASPER_AI_DAILY, default 40). */
export function casperAiDailyCap(): number {
  const n = Number(process.env.CASPER_AI_DAILY);
  return Number.isInteger(n) && n >= 0 ? n : 40;
}

export async function casperAiUsedToday(userId: string): Promise<number> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const rows = await db
    .select({ id: schema.casperResponses.id })
    .from(schema.casperResponses)
    .where(and(eq(schema.casperResponses.userId, userId), eq(schema.casperResponses.aiStatus, 'done'), gte(schema.casperResponses.createdAt, since)));
  return rows.length;
}

/** Free plan: how many full/half tests are left (FREE_CASPER_SETS completed tests, lifetime). */
export async function casperFreeSetsLeft(userId: string): Promise<number> {
  const rows = await db
    .select({ id: schema.casperAttempts.id })
    .from(schema.casperAttempts)
    .where(and(eq(schema.casperAttempts.userId, userId), inArray(schema.casperAttempts.kind, ['full', 'half']), isNotNull(schema.casperAttempts.completedAt)));
  return Math.max(0, FREE_CASPER_SETS - rows.length);
}
