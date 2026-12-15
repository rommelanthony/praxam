// POST /api/reports — a student reports a question for review.
// Signed-in users and anonymous diagnostic takers can report. Rate limited per
// reporter (rolling hour), de-duplicated (same reporter + item + reason within
// a day counts once), and anonymous reports are capped site-wide per day.
import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'node:crypto';
import { and, count, eq, gt, isNull } from 'drizzle-orm';
import { db } from '@/db';
import { questionReports, questions } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { COMMENT_MAX, LIMITS, REPORT_SOURCES, isReason, type ReportItemType, type ReportSource } from '@/lib/reports/reasons';

const ITEM_TYPES: ReportItemType[] = ['ucat', 'mmi', 'casper'];
const ID_RE = /^[A-Za-z0-9_.:-]{1,120}$/;

function ipHash(req: NextRequest): string {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
  const key = process.env.DIAGNOSTIC_SECRET ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? 'pracxam-reports';
  return `ip:${createHmac('sha256', key).update(`report:${ip}`).digest('base64url').slice(0, 32)}`;
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }

  const itemType = (body.itemType ?? 'ucat') as ReportItemType;
  const itemId = String(body.itemId ?? '');
  const source = body.source as ReportSource;
  const reason = body.reason;
  const rawComment = typeof body.comment === 'string' ? body.comment.trim() : '';
  const comment = rawComment ? rawComment.slice(0, COMMENT_MAX) : null;

  if (!ITEM_TYPES.includes(itemType) || !ID_RE.test(itemId) || !REPORT_SOURCES.includes(source) || !isReason(reason)) {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Anonymous reports only come from the free UCAT diagnostic.
  if (!user && (itemType !== 'ucat' || source !== 'diagnostic')) {
    return NextResponse.json({ error: 'Sign in to report this.' }, { status: 401 });
  }

  // UCAT reports must name a real question (read-only check).
  if (itemType === 'ucat') {
    const [q] = await db.select({ id: questions.id }).from(questions).where(eq(questions.id, itemId)).limit(1);
    if (!q) return NextResponse.json({ error: 'Unknown question' }, { status: 404 });
  }

  const reporterHash = user ? `u:${user.id}` : ipHash(req);
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [recent] = await db.select({ n: count() }).from(questionReports)
    .where(and(eq(questionReports.reporterHash, reporterHash), gt(questionReports.createdAt, hourAgo)));
  if (Number(recent?.n ?? 0) >= (user ? LIMITS.userPerHour : LIMITS.anonPerHour)) {
    return NextResponse.json({ error: 'Thanks! You have sent a lot of reports this hour. Please try again later.' }, { status: 429 });
  }

  if (!user) {
    const [anon] = await db.select({ n: count() }).from(questionReports)
      .where(and(isNull(questionReports.userId), gt(questionReports.createdAt, dayAgo)));
    if (Number(anon?.n ?? 0) >= LIMITS.anonPerDaySiteWide) {
      return NextResponse.json({ error: 'Reporting is busy right now. Please try again later.' }, { status: 429 });
    }
  }

  // Same person, same item, same reason within a day: keep the first one.
  const [dupe] = await db.select({ id: questionReports.id }).from(questionReports)
    .where(and(
      eq(questionReports.reporterHash, reporterHash),
      eq(questionReports.itemType, itemType),
      eq(questionReports.itemId, itemId),
      eq(questionReports.reason, reason),
      gt(questionReports.createdAt, dayAgo),
    )).limit(1);
  if (dupe) return NextResponse.json({ ok: true, duplicate: true });

  await db.insert(questionReports).values({
    itemType, itemId, reason, comment, source, userId: user?.id ?? null, reporterHash,
  });
  return NextResponse.json({ ok: true });
}
