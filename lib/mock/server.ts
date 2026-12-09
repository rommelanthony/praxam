// Server side of the full mock exam. The server owns the clock: each section
// has a deadline stored in mock_exams.sections, so refreshing or closing the
// tab doesn't pause or reset time (the real UCAT can't be paused).
import 'server-only';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { answers, mockExams, questions, sessions, type MockExam, type MockResults, type MockSection, type Question } from '@/db/schema';
import { pickQuestionSets } from '@/lib/questions/sets';
import { hydratePassages } from '@/lib/questions/passages';
import { gradeAnswer } from '@/lib/questions/grading';
import { isYesNo } from '@/lib/questions/yesno';
import { processAnswer } from '@/lib/gamification';
import { FREE_MOCKS, MOCK_ORDER, SUBMIT_GRACE_S, estimateScaled, sectionCount, sectionTimeLimitS, trimToCount } from './plan';

/** Question as sent to the browser during a mock: no key, no explanation. */
export type MockQuestion = Omit<Question, 'correctAnswer' | 'explanation' | 'groupExplanation'> & {
  correctAnswer: null;
  explanation: null;
  groupExplanation: null;
  format: 'yesno' | 'single';
};

export type SubmitItem = { questionId: string; pickedLetter: string | null; timeTakenMs: number; flagged?: boolean };

export async function getInProgressMock(userId: string): Promise<MockExam | null> {
  const [row] = await db
    .select()
    .from(mockExams)
    .where(and(eq(mockExams.userId, userId), eq(mockExams.status, 'in_progress')))
    .orderBy(desc(mockExams.startedAt))
    .limit(1);
  return row ?? null;
}

export async function listMocks(userId: string): Promise<MockExam[]> {
  return db.select().from(mockExams).where(eq(mockExams.userId, userId)).orderBy(desc(mockExams.startedAt)).limit(50);
}

/**
 * Mocks that count towards the free allowance: every mock except one that was
 * abandoned before its first section started. (Abandoning mid-mock still uses
 * it up, so the free mock can't be restarted for fresh questions.)
 */
export async function countUsedMocks(userId: string): Promise<number> {
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(mockExams)
    .where(and(
      eq(mockExams.userId, userId),
      sql`(${mockExams.status} <> 'abandoned' OR ${mockExams.sections}->0->>'startedAt' IS NOT NULL)`,
    ));
  return n;
}

export async function canStartMock(userId: string, plan: 'free' | 'pro'): Promise<boolean> {
  if (plan === 'pro') return true;
  return (await countUsedMocks(userId)) < FREE_MOCKS;
}

/**
 * Build a new mock: for each section pick whole passage sets the student
 * hasn't seen (in earlier mocks or practice, falling back to seen items when
 * the pool runs out), trimmed to the official count. Creates one `sessions`
 * row per section up front.
 */
export async function createMock(userId: string): Promise<MockExam> {
  const previous = await db
    .select({ questionIds: sessions.questionIds })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), eq(sessions.mode, 'mock')));
  const usedInMocks = new Set(previous.flatMap((p) => p.questionIds));

  const picked: Array<{ subtest: MockSection['subtest']; ids: string[] }> = [];
  for (const subtest of MOCK_ORDER) {
    const target = sectionCount(subtest);
    // Ask for a little more than needed so trimming can hit the exact count.
    let rows = await pickQuestionSets({
      subtest, limit: target, pool: 'all', userId, excludeAnswered: true, excludeIds: usedInMocks, recycleWhenExhausted: false,
    });
    if (rows.length < target) {
      // Not enough unseen items: top up from the whole pool, still avoiding
      // this student's earlier mocks where possible.
      const have = new Set(rows.map((r) => r.id));
      const more = await pickQuestionSets({
        subtest, limit: target - rows.length, pool: 'all', excludeIds: new Set([...usedInMocks, ...have]),
      });
      rows = [...rows, ...more];
      if (rows.length < target) {
        const have2 = new Set(rows.map((r) => r.id));
        rows = [...rows, ...(await pickQuestionSets({ subtest, limit: target - rows.length, pool: 'all', excludeIds: have2 }))];
      }
    }
    picked.push({ subtest, ids: trimToCount(rows, target).map((r) => r.id) });
  }

  return db.transaction(async (tx) => {
    const [mock] = await tx
      .insert(mockExams)
      .values({ userId, sections: [], status: 'in_progress', currentSection: 0 })
      .returning();
    const sectionRows: MockSection[] = [];
    for (const p of picked) {
      const limit = sectionTimeLimitS(p.subtest);
      const [s] = await tx
        .insert(sessions)
        .values({ userId, subtest: p.subtest, questionIds: p.ids, currentIndex: 0, mode: 'mock', timeLimitS: limit, mockId: mock.id })
        .returning({ id: sessions.id });
      sectionRows.push({ subtest: p.subtest, sessionId: s.id, count: p.ids.length, timeLimitS: limit, startedAt: null, deadline: null, submittedAt: null });
    }
    const [done] = await tx.update(mockExams).set({ sections: sectionRows }).where(eq(mockExams.id, mock.id)).returning();
    return done;
  });
}

export async function getMock(userId: string, mockId: string): Promise<MockExam | null> {
  const [row] = await db
    .select()
    .from(mockExams)
    .where(and(eq(mockExams.id, mockId), eq(mockExams.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** Questions of one section, in order, with the key and explanations removed. */
export async function getSectionQuestions(userId: string, section: MockSection): Promise<MockQuestion[]> {
  const [s] = await db
    .select({ questionIds: sessions.questionIds })
    .from(sessions)
    .where(and(eq(sessions.id, section.sessionId), eq(sessions.userId, userId)))
    .limit(1);
  if (!s) return [];
  const rows = await hydratePassages(await db.select().from(questions).where(inArray(questions.id, s.questionIds)));
  const byId = new Map(rows.map((r) => [r.id, r]));
  return s.questionIds
    .map((id) => byId.get(id))
    .filter((q): q is Question => !!q)
    .map((q) => ({
      ...q,
      format: isYesNo(q) ? 'yesno' : 'single',
      // Yes/No needs the statement count only; never send the key.
      correctAnswer: null,
      explanation: null,
      groupExplanation: null,
    }));
}

/** Start (or re-read) the clock for the current section. Idempotent. */
export async function startSection(userId: string, mockId: string, index: number): Promise<MockExam | { error: string }> {
  const mock = await getMock(userId, mockId);
  if (!mock) return { error: 'not_found' };
  if (mock.status !== 'in_progress') return { error: 'not_in_progress' };
  if (index !== mock.currentSection) return { error: 'wrong_section' };
  const sec = mock.sections[index];
  if (sec.startedAt) return mock;
  const now = new Date();
  const sections = mock.sections.map((s, i) =>
    i === index ? { ...s, startedAt: now.toISOString(), deadline: new Date(now.getTime() + s.timeLimitS * 1000).toISOString() } : s,
  );
  const [row] = await db
    .update(mockExams)
    .set({ sections })
    .where(and(eq(mockExams.id, mockId), eq(mockExams.userId, userId)))
    .returning();
  return row;
}

/**
 * Save a section's answers, advance to the next section, and finish the mock
 * after the last one. Idempotent per section (a repeat submit is ignored).
 * Submits more than SUBMIT_GRACE_S after the deadline are still saved (they
 * are the student's answers), but the time used is capped at the limit.
 */
export async function submitSection(
  userId: string,
  mockId: string,
  index: number,
  items: SubmitItem[],
): Promise<MockExam | { error: string }> {
  const mock = await getMock(userId, mockId);
  if (!mock) return { error: 'not_found' };
  const sec = mock.sections[index];
  if (!sec) return { error: 'wrong_section' };
  if (sec.submittedAt || index < mock.currentSection) return mock; // already done
  if (index !== mock.currentSection || mock.status !== 'in_progress') return { error: 'wrong_section' };
  if (!sec.startedAt) return { error: 'not_started' };

  const [s] = await db.select().from(sessions).where(and(eq(sessions.id, sec.sessionId), eq(sessions.userId, userId))).limit(1);
  if (!s) return { error: 'not_found' };

  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(answers).where(eq(answers.sessionId, s.id));
  if (n === 0) {
    const qs = await db
      .select({ id: questions.id, subtest: questions.subtest, correctAnswer: questions.correctAnswer, choices: questions.choices })
      .from(questions)
      .where(inArray(questions.id, s.questionIds));
    const qMap = new Map(qs.map((q) => [q.id, q]));
    const given = new Map(items.filter((i) => typeof i?.questionId === 'string').map((i) => [i.questionId, i]));
    // One row per section question, answered or not, in section order.
    const rows = s.questionIds.map((qid) => {
      const it = given.get(qid);
      const picked = typeof it?.pickedLetter === 'string' && it.pickedLetter !== '' ? it.pickedLetter : null;
      const q = qMap.get(qid);
      const g = q ? gradeAnswer(q, picked) : { marks: 0, maxMarks: 1, allCorrect: false };
      return {
        questionId: qid,
        userId,
        sessionId: s.id,
        pickedLetter: picked,
        isCorrect: g.allCorrect,
        timeTakenMs: Math.max(0, Math.round(Number(it?.timeTakenMs) || 0)),
        marks: g.marks,
        maxMarks: g.maxMarks,
        flagged: !!it?.flagged,
      };
    });
    await db.insert(answers).values(rows);

    // XP/streaks for answered questions (best effort, never blocks the mock).
    try {
      const answered = rows.filter((r) => r.pickedLetter != null);
      const correct = rows.filter((r) => r.isCorrect).length;
      for (let k = 0; k < answered.length; k++) {
        await processAnswer({
          userId, isCorrect: answered[k].isCorrect, timeTakenMs: answered[k].timeTakenMs, subtest: s.subtest,
          isSessionEnd: k === answered.length - 1, sessionCorrect: correct, sessionTotal: rows.length,
        });
      }
    } catch (err) {
      console.error('[mock] gamification failed (answers saved):', err);
    }
  }

  const now = new Date();
  await db.update(sessions).set({ endedAt: now, currentIndex: s.questionIds.length }).where(eq(sessions.id, s.id));

  const sections = mock.sections.map((x, i) => (i === index ? { ...x, submittedAt: now.toISOString() } : x));
  const last = index === mock.sections.length - 1;
  const results = last ? await computeResults(userId, sections) : null;
  const [row] = await db
    .update(mockExams)
    .set({
      sections,
      currentSection: last ? index : index + 1,
      ...(last ? { status: 'completed' as const, completedAt: now, results } : {}),
    })
    .where(and(eq(mockExams.id, mockId), eq(mockExams.userId, userId)))
    .returning();
  return row;
}

async function computeResults(userId: string, sections: MockSection[]): Promise<MockResults> {
  const ids = sections.map((s) => s.sessionId);
  const rows = await db
    .select({
      sessionId: answers.sessionId,
      marks: sql<number>`coalesce(sum(coalesce(${answers.marks}, case when ${answers.isCorrect} then 1 else 0 end)), 0)::float`,
      maxMarks: sql<number>`coalesce(sum(coalesce(${answers.maxMarks}, 1)), 0)::float`,
      correct: sql<number>`count(*) filter (where ${answers.isCorrect})::int`,
      total: sql<number>`count(*)::int`,
      unanswered: sql<number>`count(*) filter (where ${answers.pickedLetter} is null)::int`,
    })
    .from(answers)
    .where(and(eq(answers.userId, userId), inArray(answers.sessionId, ids)))
    .groupBy(answers.sessionId);
  const by = new Map(rows.map((r) => [r.sessionId, r]));

  const out = sections.map((s) => {
    const r = by.get(s.sessionId) ?? { marks: 0, maxMarks: s.count, correct: 0, total: s.count, unanswered: s.count };
    const used = s.startedAt && s.submittedAt
      ? Math.min(s.timeLimitS, Math.round((Date.parse(s.submittedAt) - Date.parse(s.startedAt)) / 1000))
      : s.timeLimitS;
    return {
      subtest: s.subtest,
      sessionId: s.sessionId,
      marks: Number(r.marks),
      maxMarks: Number(r.maxMarks),
      correct: Number(r.correct),
      total: Number(r.total),
      unanswered: Number(r.unanswered),
      scaled: estimateScaled(Number(r.marks), Number(r.maxMarks)),
      timeUsedS: used,
    };
  });
  const cognitiveTotal = out.filter((x) => x.subtest !== 'situational_judgement').reduce((a, x) => a + x.scaled, 0);
  return { sections: out, cognitiveTotal };
}

/** Is a section past its deadline (plus grace)? Used to auto-close stale sections. */
export function isExpired(sec: MockSection, now = Date.now()): boolean {
  return !!sec.deadline && !sec.submittedAt && now > Date.parse(sec.deadline) + SUBMIT_GRACE_S * 1000;
}

export async function abandonMock(userId: string, mockId: string): Promise<void> {
  await db
    .update(mockExams)
    .set({ status: 'abandoned', completedAt: new Date() })
    .where(and(eq(mockExams.id, mockId), eq(mockExams.userId, userId), eq(mockExams.status, 'in_progress')));
}
