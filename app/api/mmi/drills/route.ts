// POST /api/mmi/drills — save a finished drill round. Correctness is re-derived
// on the server from the item ids; free users are limited per day.
import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { currentUser } from '@/lib/mmi/server';
import { getBank, includeStaging, isEdition } from '@/lib/mmi/content';
import { getDrill } from '@/lib/mmi/train/types';
import { gradeRound, type RawAnswer } from '@/lib/mmi/train/items';
import { drillAccess } from '@/lib/mmi/train/server';

export async function POST(req: NextRequest) {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as { drill?: string; edition?: string; answers?: RawAnswer[] };
  const info = getDrill(b.drill ?? '');
  if (!info || !isEdition(b.edition)) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  const access = await drillAccess(user.id, info.key);
  if (!access.allowed) return NextResponse.json({ error: access.reason }, { status: 402 });

  const bank = getBank(b.edition, { staging: includeStaging() });
  const result = gradeRound(info.key, bank, b.answers ?? []);
  if (!result) return NextResponse.json({ error: 'bad_answers' }, { status: 400 });

  const [row] = await db
    .insert(schema.mmiDrillAttempts)
    .values({
      userId: user.id,
      drill: info.key,
      edition: b.edition,
      itemIds: result.graded.map((g) => g.itemId),
      answers: result.graded,
      correct: result.correct,
      total: result.total,
    })
    .returning({ id: schema.mmiDrillAttempts.id });

  return NextResponse.json({ ok: true, id: row.id, correct: result.correct, total: result.total, roundsLeft: access.roundsLeft === null ? null : Math.max(0, access.roundsLeft - 1) });
}
