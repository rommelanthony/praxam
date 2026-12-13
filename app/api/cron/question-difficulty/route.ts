// GET /api/cron/question-difficulty: replaces heuristic difficulty with a band
// from real first-attempt scores once a question has enough answers
// (lib/questions/difficulty.ts). Run daily by Vercel Cron (vercel.json).
import { NextRequest, NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@/db';
import { DIFFICULTY_RULES, bandFor } from '@/lib/questions/difficulty';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

type Row = { question_id: string; answers: number; users: number; score: number; difficulty: string | null; estimated: boolean };

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { minAnswers, minUsers } = DIFFICULTY_RULES;
  // First attempt per person per question; partial-credit marks where recorded.
  const rows = (await db.execute(sql`
    with firsts as (
      select distinct on (a.user_id, a.question_id) a.question_id, a.user_id,
        coalesce(a.marks / nullif(a.max_marks, 0), case when a.is_correct then 1.0 else 0.0 end) as s
      from answers a
      where a.is_correct is not null or a.marks is not null
      order by a.user_id, a.question_id, a.created_at
    ), stats as (
      select question_id, count(*)::int as answers, count(distinct user_id)::int as users, avg(s)::float as score
      from firsts group by question_id
      having count(*) >= ${minAnswers} and count(distinct user_id) >= ${minUsers}
    )
    select st.*, q.difficulty, coalesce(q.flags, '[]'::jsonb) ? 'difficulty_estimated' as estimated
    from stats st join questions q on q.id = st.question_id
  `)) as unknown as Row[];

  let updated = 0;
  for (const r of rows) {
    const band = bandFor(r);
    if (!band || (band === r.difficulty && !r.estimated)) continue;
    await db.execute(sql`
      update questions
      set difficulty = ${band}, flags = coalesce(flags, '[]'::jsonb) - 'difficulty_estimated'
      where id = ${r.question_id}
    `);
    updated++;
  }
  return NextResponse.json({ eligible: rows.length, updated, minAnswers, minUsers });
}
