// Subscribable calendar feed of a signed-in student's Pathway Planner dates.
// URL: /api/pathway-calendar/<token>.ics (token from GET /api/pathway-plan).
// Calendar apps poll it, so changes to the plan show up without re-downloading.
import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { pathwayPlans } from '@/db/schema';
import { buildPlan, toIcs } from '@/lib/guide/planner';
import { verifyCalendarToken } from '@/lib/guide/calendarToken';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const userId = verifyCalendarToken(file.replace(/\.ics$/, ''));
  if (!userId) return new NextResponse('Not found', { status: 404 });
  const [row] = await db.select().from(pathwayPlans).where(eq(pathwayPlans.userId, userId));
  const plan = buildPlan(row?.programIds ?? [], row?.finalSchoolYear ?? new Date().getFullYear());
  return new NextResponse(toIcs(plan.timeline, { name: 'Med school dates (PracXAM)' }), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="pracxam-pathway.ics"',
      'Cache-Control': 'private, max-age=0, must-revalidate',
    },
  });
}
