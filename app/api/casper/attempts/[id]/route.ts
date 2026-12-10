// GET /api/casper/attempts/:id — feedback status for the results page (polling).
// PATCH /api/casper/attempts/:id — mark the attempt complete.
import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { currentUser, getCasperResponses, getOwnedCasperAttempt } from '@/lib/casper/server';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!(await getOwnedCasperAttempt(id, user.id))) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const rows = await getCasperResponses(id);
  return NextResponse.json({ responses: rows.map((r) => ({ id: r.id, aiStatus: r.aiStatus, aiFeedback: r.aiFeedback, answers: r.answers.map((a) => ({ text: a.text, words: a.words })) })) });
}

export async function PATCH(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!(await getOwnedCasperAttempt(id, user.id))) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  await db.update(schema.casperAttempts).set({ completedAt: new Date() }).where(eq(schema.casperAttempts.id, id));
  return NextResponse.json({ ok: true });
}
