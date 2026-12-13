// Server helpers for MMI Train: plan gating, daily free limit, recent items and stats.
import 'server-only';
import { and, desc, eq, gte, inArray } from 'drizzle-orm';
import { db, schema } from '@/db';
import { AI_DAILY_DEFAULT, DRILLS, FREE_ROUNDS_PER_DAY, type DrillKey } from './types';
import { planFor, type Area } from '@/lib/billing/access';

/** 'pro' if the user has interview access (Interview or All-access pass, or manual Pro). */
export async function getPlan(userId: string, area: Area = 'interview'): Promise<'free' | 'pro'> {
  const [p] = await db
    .select({ plan: schema.profiles.plan, ucatAccessUntil: schema.profiles.ucatAccessUntil, interviewAccessUntil: schema.profiles.interviewAccessUntil })
    .from(schema.profiles)
    .where(eq(schema.profiles.id, userId))
    .limit(1);
  return p ? planFor(p, area) : 'free';
}

const FREE_KEYS = DRILLS.filter((d) => d.free).map((d) => d.key);

/** Free-drill rounds finished in the last 24 hours. */
export async function freeRoundsToday(userId: string): Promise<number> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const rows = await db
    .select({ id: schema.mmiDrillAttempts.id })
    .from(schema.mmiDrillAttempts)
    .where(and(eq(schema.mmiDrillAttempts.userId, userId), gte(schema.mmiDrillAttempts.createdAt, since), inArray(schema.mmiDrillAttempts.drill, FREE_KEYS)));
  return rows.length;
}

export type Access = { plan: 'free' | 'pro'; allowed: boolean; reason?: 'pro_only' | 'daily_limit'; roundsLeft: number | null };

export async function drillAccess(userId: string, drill: DrillKey): Promise<Access> {
  const plan = await getPlan(userId);
  if (plan === 'pro') return { plan, allowed: true, roundsLeft: null };
  const info = DRILLS.find((d) => d.key === drill);
  if (!info?.free) return { plan, allowed: false, reason: 'pro_only', roundsLeft: null };
  const left = Math.max(0, FREE_ROUNDS_PER_DAY - (await freeRoundsToday(userId)));
  return left > 0 ? { plan, allowed: true, roundsLeft: left } : { plan, allowed: false, reason: 'daily_limit', roundsLeft: 0 };
}

/** Item ids from the user's last 8 rounds of this drill, to avoid repeats. */
export async function recentItemIds(userId: string, drill: DrillKey): Promise<Set<string>> {
  const rows = await db
    .select({ ids: schema.mmiDrillAttempts.itemIds })
    .from(schema.mmiDrillAttempts)
    .where(and(eq(schema.mmiDrillAttempts.userId, userId), eq(schema.mmiDrillAttempts.drill, drill)))
    .orderBy(desc(schema.mmiDrillAttempts.createdAt))
    .limit(8);
  return new Set(rows.flatMap((r) => r.ids));
}

export type DrillStats = Record<string, { rounds: number; correct: number; total: number; last: { correct: number; total: number } | null }>;

export async function drillStats(userId: string): Promise<DrillStats> {
  const rows = await db
    .select({ drill: schema.mmiDrillAttempts.drill, correct: schema.mmiDrillAttempts.correct, total: schema.mmiDrillAttempts.total })
    .from(schema.mmiDrillAttempts)
    .where(eq(schema.mmiDrillAttempts.userId, userId))
    .orderBy(desc(schema.mmiDrillAttempts.createdAt))
    .limit(200);
  const out: DrillStats = {};
  for (const r of rows) {
    const s = (out[r.drill] ??= { rounds: 0, correct: 0, total: 0, last: { correct: r.correct, total: r.total } });
    s.rounds += 1;
    s.correct += r.correct;
    s.total += r.total;
  }
  return out;
}

/** Per-user cap on AI drill checks in a rolling 24 hours. */
export function aiDailyCap(): number {
  const n = Number(process.env.MMI_TRAIN_AI_DAILY);
  return Number.isInteger(n) && n >= 0 ? n : AI_DAILY_DEFAULT;
}

/** AI drill checks used in the last 24 hours. */
export async function aiCallsToday(userId: string): Promise<number> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const rows = await db
    .select({ id: schema.mmiAiCalls.id })
    .from(schema.mmiAiCalls)
    .where(and(eq(schema.mmiAiCalls.userId, userId), gte(schema.mmiAiCalls.createdAt, since)));
  return rows.length;
}

/** The user's story bank, newest first. */
export async function listStories(userId: string) {
  return db.select().from(schema.mmiStories).where(eq(schema.mmiStories.userId, userId)).orderBy(desc(schema.mmiStories.updatedAt));
}

export async function countStories(userId: string): Promise<number> {
  const rows = await db.select({ id: schema.mmiStories.id }).from(schema.mmiStories).where(eq(schema.mmiStories.userId, userId));
  return rows.length;
}

/** Rows for the progress page: recent station responses (AI and self marks), drill rounds and stories. */
export async function progressRows(userId: string) {
  const responses = await db
    .select({ id: schema.mmiResponses.id, stationId: schema.mmiResponses.stationId, aiFeedback: schema.mmiResponses.aiFeedback, createdAt: schema.mmiResponses.createdAt })
    .from(schema.mmiResponses)
    .where(eq(schema.mmiResponses.userId, userId))
    .orderBy(desc(schema.mmiResponses.createdAt))
    .limit(60);
  const ids = responses.map((r) => r.id);
  const marks = ids.length
    ? await db
        .select({ responseId: schema.mmiMarks.responseId, scores: schema.mmiMarks.scores })
        .from(schema.mmiMarks)
        .where(and(inArray(schema.mmiMarks.responseId, ids), eq(schema.mmiMarks.markerId, userId), eq(schema.mmiMarks.markerType, 'self')))
    : [];
  const selfBy = new Map(marks.map((m) => [m.responseId, m.scores]));
  const drills = await db
    .select({ drill: schema.mmiDrillAttempts.drill, correct: schema.mmiDrillAttempts.correct, total: schema.mmiDrillAttempts.total, createdAt: schema.mmiDrillAttempts.createdAt })
    .from(schema.mmiDrillAttempts)
    .where(eq(schema.mmiDrillAttempts.userId, userId))
    .orderBy(desc(schema.mmiDrillAttempts.createdAt))
    .limit(300);
  const stories = await db.select({ attributes: schema.mmiStories.attributes }).from(schema.mmiStories).where(eq(schema.mmiStories.userId, userId));
  return {
    responses: responses.map((r) => ({
      stationId: r.stationId,
      aiScores: r.aiFeedback && !r.aiFeedback.error ? r.aiFeedback.scores : null,
      selfScores: selfBy.get(r.id) ?? null,
      createdAt: r.createdAt,
    })),
    drills,
    stories,
  };
}
