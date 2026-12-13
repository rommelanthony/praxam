// /api/experiences — a signed-in student's saved experience plan.
//   GET → { plan | null }   (401 when signed out: the page keeps the browser copy)
//   PUT { plan }  → { ok, plan }
// Free for every signed-in user. The plan is private (RLS + user_id filter).
import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { currentUser } from '@/lib/mmi/server';
import { cleanPlan } from '@/lib/experiences/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const [row] = await db.select().from(schema.experiencePlans).where(eq(schema.experiencePlans.userId, user.id)).limit(1);
  return NextResponse.json({ plan: row ? cleanPlan(row.data) : null });
}

export async function PUT(req: NextRequest) {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as { plan?: unknown };
  const plan = cleanPlan(b.plan);
  plan.updatedAt = Date.now();
  await db
    .insert(schema.experiencePlans)
    .values({ userId: user.id, data: plan, updatedAt: new Date() })
    .onConflictDoUpdate({ target: schema.experiencePlans.userId, set: { data: plan, updatedAt: new Date() } });
  return NextResponse.json({ ok: true, plan });
}
