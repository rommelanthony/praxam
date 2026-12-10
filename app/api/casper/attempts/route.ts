// POST /api/casper/attempts — start a Casper-style attempt (after the device check).
import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { currentUser } from '@/lib/casper/server';
import { getScenarios, isMockKind } from '@/lib/casper/content';

export async function POST(req: NextRequest) {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { kind, scenarioIds, recordMode } = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (!isMockKind(kind)) return NextResponse.json({ error: 'bad_kind' }, { status: 400 });
  const valid = new Set(getScenarios().map((s) => s.id));
  if (!Array.isArray(scenarioIds) || !scenarioIds.length || scenarioIds.length > 12 || !scenarioIds.every((id) => typeof id === 'string' && valid.has(id))) {
    return NextResponse.json({ error: 'bad_scenarios' }, { status: 400 });
  }
  const mode = recordMode === 'audio' || recordMode === 'none' ? recordMode : 'video';
  const [row] = await db
    .insert(schema.casperAttempts)
    .values({ userId: user.id, kind, scenarioIds: scenarioIds as string[], recordMode: mode })
    .returning({ id: schema.casperAttempts.id });
  return NextResponse.json({ id: row.id });
}
