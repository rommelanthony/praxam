import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { answers, questions, sessions } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { eq, and, inArray } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const sessionId = req.nextUrl.searchParams.get('sessionId');
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 });

  // All answers for this session by this user
  const sessionAnswers = await db
    .select()
    .from(answers)
    .where(and(eq(answers.sessionId, sessionId), eq(answers.userId, user.id)))
    .orderBy(answers.createdAt);

  if (!sessionAnswers.length) {
    return NextResponse.json({ error: 'No answers found' }, { status: 404 });
  }

  // Fetch question data
  const questionIds = sessionAnswers.map((a) => a.questionId);
  const questionData = await db
    .select()
    .from(questions)
    .where(inArray(questions.id, questionIds));

  const questionMap = Object.fromEntries(questionData.map((q) => [q.id, q]));

  const [session] = await db
    .select({ mode: sessions.mode, timeLimitS: sessions.timeLimitS, subtest: sessions.subtest, questionIds: sessions.questionIds })
    .from(sessions)
    .where(and(eq(sessions.id, sessionId), eq(sessions.userId, user.id)))
    .limit(1);

  // Timed answers are inserted in one batch (same created_at), so order by
  // the session's question order.
  if (session?.questionIds) {
    const pos = new Map(session.questionIds.map((id, i) => [id, i]));
    sessionAnswers.sort((x, y) => (pos.get(x.questionId) ?? 1e9) - (pos.get(y.questionId) ?? 1e9));
  }

  const results = sessionAnswers.map((a) => ({
    answer: a,
    question: questionMap[a.questionId] ?? null,
  }));


  const correct = sessionAnswers.filter((a) => a.isCorrect).length;
  // Marks with partial credit; old rows (marks null) count 1/0 from is_correct.
  const marks = sessionAnswers.reduce((s, a) => s + (a.marks ?? (a.isCorrect ? 1 : 0)), 0);
  const maxMarks = sessionAnswers.reduce((s, a) => s + (a.maxMarks ?? 1), 0);
  const unanswered = sessionAnswers.filter((a) => a.pickedLetter == null).length;
  const totalMs = sessionAnswers.reduce((sum, a) => sum + (a.timeTakenMs ?? 0), 0);

  return NextResponse.json({
    sessionId,
    results,
    summary: {
      correct,
      total: sessionAnswers.length,
      totalMs,
      subtest: session?.subtest ?? questionData[0]?.subtest ?? '',
      marks,
      maxMarks,
      unanswered,
      mode: session?.mode ?? 'tutor',
      timeLimitS: session?.timeLimitS ?? null,
    },
  });
}
