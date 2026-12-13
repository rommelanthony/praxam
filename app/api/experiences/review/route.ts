// POST /api/experiences/review — AI review of the saved experience plan.
// Paid (Interview Pass; "pro" until passes ship), shares the MMI Train daily AI cap.
import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { currentUser } from '@/lib/mmi/server';
import { completeJson } from '@/lib/mmi/feedback';
import { aiCallsToday, aiDailyCap, getPlan } from '@/lib/mmi/train/server';
import { cleanPlan } from '@/lib/experiences/types';
import { cleanReview, reviewPrompt } from '@/lib/experiences/review';

export const maxDuration = 60;

export async function POST() {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if ((await getPlan(user.id, 'any')) !== 'pro') return NextResponse.json({ error: 'pro_only' }, { status: 402 });
  const cap = aiDailyCap();
  const used = await aiCallsToday(user.id);
  if (used >= cap) return NextResponse.json({ error: 'ai_daily_cap', cap }, { status: 429 });

  const [row] = await db.select().from(schema.experiencePlans).where(eq(schema.experiencePlans.userId, user.id)).limit(1);
  const plan = cleanPlan(row?.data);
  if (!plan.activities.length) return NextResponse.json({ error: 'empty' }, { status: 400 });

  const stories = await db.select().from(schema.mmiStories).where(eq(schema.mmiStories.userId, user.id));
  const titleOf = new Map(plan.activities.map((a) => [a.id, a.title]));
  const journal = stories.map((st) => ({
    title: st.title,
    activity: st.experienceId ? titleOf.get(st.experienceId) ?? null : null,
    filled: [st.situation, st.action, st.result, st.reflection].filter((x) => x.trim()).length,
  }));

  try {
    const review = await completeJson(reviewPrompt(plan, journal), cleanReview);
    await db.insert(schema.mmiAiCalls).values({ userId: user.id, kind: 'experiences' });
    return NextResponse.json({ ok: true, review, aiLeft: Math.max(0, cap - used - 1) });
  } catch (e) {
    if (e instanceof Error && e.message === 'not_configured') return NextResponse.json({ error: 'not_configured' }, { status: 503 });
    await db.insert(schema.mmiAiCalls).values({ userId: user.id, kind: 'experiences' });
    return NextResponse.json({ error: 'ai_failed' }, { status: 502 });
  }
}
