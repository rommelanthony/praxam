// Saved Pathway Planner plan for the signed-in user.
// GET → { plan: {year, ids, done, updatedAt} | null }, 401 when signed out.
// PUT {year, ids, done} → upsert. Unknown program ids are dropped.
import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { pathwayPlans } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { sanitizePlan } from '@/lib/guide/planSync';
import { calendarToken } from '@/lib/guide/calendarToken';

async function currentUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const [row] = await db.select().from(pathwayPlans).where(eq(pathwayPlans.userId, user.id));
  return NextResponse.json({
    userId: user.id,
    calendarPath: `/api/pathway-calendar/${calendarToken(user.id)}.ics`,
    plan: row ? { year: row.finalSchoolYear, ids: row.programIds, done: row.done, updatedAt: row.updatedAt } : null,
  });
}

export async function PUT(req: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const plan = sanitizePlan(body);
  if (!plan) return NextResponse.json({ error: 'Expected {year, ids, done}.' }, { status: 400 });
  const values = { finalSchoolYear: plan.year, programIds: plan.ids, done: plan.done, updatedAt: new Date() };
  await db
    .insert(pathwayPlans)
    .values({ userId: user.id, ...values })
    .onConflictDoUpdate({ target: pathwayPlans.userId, set: values });
  return NextResponse.json({ ok: true });
}
