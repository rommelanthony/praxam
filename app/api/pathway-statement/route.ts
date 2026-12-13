// POST /api/pathway-statement — AI feedback on a medicine personal statement.
// Pro only (Rommel, 13 Dec 2026); shares the daily AI cap with MMI Train and Experiences.
// The statement is sent to the AI provider and not stored.
import { NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { currentUser } from '@/lib/mmi/server';
import { completeJson } from '@/lib/mmi/feedback';
import { aiCallsToday, aiDailyCap, getPlan } from '@/lib/mmi/train/server';
import { cleanInput, cleanReview, statementPrompt, validateStatement } from '@/lib/guide/statement';

export const maxDuration = 60;

export async function POST(req: Request) {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if ((await getPlan(user.id, 'any')) !== 'pro') return NextResponse.json({ error: 'pro_only' }, { status: 402 });

  const input = cleanInput(await req.json().catch(() => null));
  const invalid = validateStatement(input);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  const cap = aiDailyCap();
  const used = await aiCallsToday(user.id);
  if (used >= cap) return NextResponse.json({ error: 'ai_daily_cap', cap }, { status: 429 });

  try {
    const review = await completeJson(statementPrompt(input), cleanReview);
    await db.insert(schema.mmiAiCalls).values({ userId: user.id, kind: 'statement' });
    return NextResponse.json({ ok: true, review, aiLeft: Math.max(0, cap - used - 1) });
  } catch (e) {
    if (e instanceof Error && e.message === 'not_configured') return NextResponse.json({ error: 'not_configured' }, { status: 503 });
    await db.insert(schema.mmiAiCalls).values({ userId: user.id, kind: 'statement' });
    return NextResponse.json({ error: 'ai_failed' }, { status: 502 });
  }
}
