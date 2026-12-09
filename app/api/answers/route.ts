import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { answers, sessions, profiles, questions } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { createClient } from '@/lib/supabase/server';
import { processAnswer } from '@/lib/gamification';
import { gradeAnswer } from '@/lib/questions/grading';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const today = new Date().toISOString().slice(0, 10);

    if (body.isQotd) {
      const [prof] = await db
        .select({ qotdLastCompleted: profiles.qotdLastCompleted })
        .from(profiles)
        .where(eq(profiles.id, user.id))
        .limit(1);
      if (String(prof?.qotdLastCompleted) === today) {
        return NextResponse.json({ ok: true, xpAwarded: 0, newAchievements: [], alreadyCompleted: true });
      }
    }

    let sessionId: string = body.sessionId;
    if (body.isQotd || !sessionId) {
      const [row] = await db
        .insert(sessions)
        .values({
          userId: user.id,
          subtest: body.subtest ?? 'qotd',
          questionIds: [body.questionId],
          currentIndex: 0,
        })
        .returning({ id: sessions.id });
      sessionId = row.id;
    }

    // Grade on the server (partial credit for SJ and DM Yes/No). Falls back
    // to the client's verdict only if the question row can't be found.
    const [q] = await db
      .select({ subtest: questions.subtest, correctAnswer: questions.correctAnswer, choices: questions.choices })
      .from(questions)
      .where(eq(questions.id, body.questionId))
      .limit(1);
    const grade = q ? gradeAnswer(q, body.pickedLetter) : null;

    await db.insert(answers).values({
      questionId: body.questionId,
      userId: user.id,
      sessionId,
      pickedLetter: body.pickedLetter,
      isCorrect: grade ? grade.allCorrect : body.isCorrect,
      timeTakenMs: body.timeTakenMs,
      marks: grade?.marks ?? null,
      maxMarks: grade?.maxMarks ?? null,
    });

    const subtest: string = body.subtest ?? q?.subtest ?? 'unknown';

    try {
      const { xpAwarded, newAchievements } = await processAnswer({
        userId: user.id,
        isCorrect: grade ? grade.allCorrect : !!body.isCorrect,
        timeTakenMs: Number(body.timeTakenMs ?? 0),
        subtest,
        isSessionEnd: !!body.isSessionEnd,
        sessionCorrect: body.sessionCorrect,
        sessionTotal: body.sessionTotal,
        isQotd: !!body.isQotd,
      });
      return NextResponse.json({ ok: true, xpAwarded, newAchievements });
    } catch (gamErr) {
      console.error('[api/answers] gamification failed (answer row preserved):', gamErr);
      return NextResponse.json({ ok: true, xpAwarded: 0, newAchievements: [] });
    }
  } catch (err) {
    console.error('[api/answers] error:', err);
    return NextResponse.json(
      { error: 'Internal error', xpAwarded: 0, newAchievements: [] },
      { status: 500 },
    );
  }
}
