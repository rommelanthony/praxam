// POST /api/casper/responses — save one scenario's two answers. Video media is
// already uploaded to Storage by the browser; we store paths and transcripts.
import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { currentUser, getOwnedCasperAttempt } from '@/lib/casper/server';
import { allowedSeconds, countWords, getScenario } from '@/lib/casper/content';
import type { CasperAnswer } from '@/db/schema';

export async function POST(req: NextRequest) {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const attemptId = String(b.attemptId ?? '');
  const position = Number(b.position);
  const attempt = await getOwnedCasperAttempt(attemptId, user.id);
  if (!attempt) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (!Number.isInteger(position) || position < 0 || position >= attempt.scenarioIds.length) {
    return NextResponse.json({ error: 'bad_position' }, { status: 400 });
  }
  const sc = getScenario(attempt.scenarioIds[position]);
  if (!sc) return NextResponse.json({ error: 'bad_scenario' }, { status: 400 });
  const allowedS = allowedSeconds(sc.format);
  const raw = Array.isArray(b.answers) ? b.answers.slice(0, 2) : [];
  const prefix = `${user.id}/casper-${attemptId}/`;
  const answers: CasperAnswer[] = [0, 1].map((i) => {
    const x = (raw[i] && typeof raw[i] === 'object' ? raw[i] : {}) as Record<string, unknown>;
    const text = typeof x.text === 'string' ? x.text.slice(0, 8000) : '';
    let mediaPath = sc.format === 'video' && typeof x.mediaPath === 'string' ? x.mediaPath : null;
    if (mediaPath && !mediaPath.startsWith(prefix)) mediaPath = null;
    // Typed answers share one 3.5-minute window, so each may use all of it.
    return {
      text,
      words: countWords(text),
      durationS: Math.max(0, Math.min(allowedS, Math.round(Number(x.durationS) || 0))),
      allowedS,
      mediaPath,
      mime: mediaPath && typeof x.mime === 'string' ? x.mime.slice(0, 100) : null,
      bytes: mediaPath && Number.isFinite(Number(x.bytes)) ? Math.round(Number(x.bytes)) : null,
    };
  });

  const [row] = await db
    .insert(schema.casperResponses)
    .values({ attemptId, userId: user.id, scenarioId: sc.id, position, format: sc.format, answers })
    .onConflictDoNothing({ target: [schema.casperResponses.attemptId, schema.casperResponses.position] })
    .returning({ id: schema.casperResponses.id });
  if (!row) return NextResponse.json({ error: 'duplicate' }, { status: 409 });
  return NextResponse.json({ id: row.id });
}
