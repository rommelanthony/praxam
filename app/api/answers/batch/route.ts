// Timed mode: submit every answer of a session at once (answers are hidden
// until the end, like the real test). Grades on the server, stores marks with
// partial credit, closes the session, then awards XP per answered question.
//
// Idempotent: a session that already has answers returns ok without writing,
// so a double-submit (timer expiry racing the Submit button) is harmless.
import { NextRequest, NextResponse } from 'next/server';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { answers, questions, sessions } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { processAnswer } from '@/lib/gamification';
import { gradeAnswer } from '@/lib/questions/grading';

type Item = { questionId: string; pickedLetter: string | null; timeTakenMs: number; flagged?: boolean };

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const sessionId: string | undefined = body?.sessionId;
  const items: Item[] = Array.isArray(body?.items) ? body.items : [];
  if (!sessionId || items.length === 0) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const [session] = await db
    .select()
    .from(sessions)
    .where(and(eq(sessions.id, sessionId), eq(sessions.userId, user.id)))
    .limit(1);
  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

  // Only questions that belong to this session are accepted, once each.
  const allowed = new Set(session.questionIds);
  const seen = new Set<string>();
  const clean = items.filter((i) => {
    if (typeof i?.questionId !== 'string' || !allowed.has(i.questionId) || seen.has(i.questionId)) return false;
    seen.add(i.questionId);
    return true;
  });
  if (clean.length === 0) return NextResponse.json({ error: 'No valid answers' }, { status: 400 });

  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(answers)
    .where(eq(answers.sessionId, sessionId));
  if (n > 0) return NextResponse.json({ ok: true, alreadySubmitted: true });

  const qs = await db
    .select({ id: questions.id, subtest: questions.subtest, correctAnswer: questions.correctAnswer, choices: questions.choices })
    .from(questions)
    .where(inArray(questions.id, clean.map((i) => i.questionId)));
  const qMap = new Map(qs.map((q) => [q.id, q]));

  const rows = clean.map((i) => {
    const q = qMap.get(i.questionId);
    const picked = typeof i.pickedLetter === 'string' && i.pickedLetter !== '' ? i.pickedLetter : null;
    const g = q ? gradeAnswer(q, picked) : { marks: 0, maxMarks: 1, allCorrect: false };
    return {
      questionId: i.questionId,
      userId: user.id,
      sessionId,
      pickedLetter: picked,
      isCorrect: g.allCorrect,
      timeTakenMs: Math.max(0, Math.round(Number(i.timeTakenMs) || 0)),
      marks: g.marks,
      maxMarks: g.maxMarks,
      flagged: !!i.flagged,
    };
  });

  await db.insert(answers).values(rows);
  await db.update(sessions).set({ endedAt: new Date(), currentIndex: rows.length }).where(eq(sessions.id, sessionId));

  // XP/streaks: only for questions the student actually answered.
  const answered = rows.filter((r) => r.pickedLetter != null);
  const sessionCorrect = rows.filter((r) => r.isCorrect).length;
  let xpAwarded = 0;
  const newAchievements: string[] = [];
  try {
    for (let k = 0; k < answered.length; k++) {
      const r = answered[k];
      const res = await processAnswer({
        userId: user.id,
        isCorrect: r.isCorrect,
        timeTakenMs: r.timeTakenMs,
        subtest: session.subtest,
        isSessionEnd: k === answered.length - 1,
        sessionCorrect,
        sessionTotal: rows.length,
      });
      xpAwarded += res.xpAwarded;
      newAchievements.push(...res.newAchievements);
    }
  } catch (err) {
    console.error('[api/answers/batch] gamification failed (answers saved):', err);
  }

  return NextResponse.json({ ok: true, xpAwarded, newAchievements });
}
