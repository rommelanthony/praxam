// GET /api/cron/mmi-retention: deletes MMI recordings older than
// MMI_RETENTION_DAYS (default 30). Run daily by Vercel Cron (vercel.json).
// Transcripts, feedback and marks are kept; only the media file goes.
import { NextRequest, NextResponse } from 'next/server';
import { and, eq, inArray, isNotNull, lt } from 'drizzle-orm';
import { createClient } from '@supabase/supabase-js';
import { db, schema } from '@/db';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const BATCH = 500;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: 'not_configured' }, { status: 500 });

  const days = Math.max(1, Number(process.env.MMI_RETENTION_DAYS) || 30);
  const cutoff = new Date(Date.now() - days * 86_400_000);
  const rows = await db
    .select({ id: schema.mmiResponses.id, path: schema.mmiResponses.mediaPath })
    .from(schema.mmiResponses)
    .where(and(isNotNull(schema.mmiResponses.mediaPath), lt(schema.mmiResponses.createdAt, cutoff)))
    .limit(BATCH);
  const storage = createClient(url, serviceKey, { auth: { persistSession: false } }).storage.from('mmi-recordings');
  // Don't let a missing casper table (migration 0010 not yet applied) block MMI cleanup.
  const casper = await purgeCasper(storage, cutoff).catch((e) => ({ error: e instanceof Error ? e.message : 'error' }));
  if (!rows.length) return NextResponse.json({ deleted: 0, days, casper });

  const done: string[] = [];
  let failed = 0;
  for (let i = 0; i < rows.length; i += 100) {
    const chunk = rows.slice(i, i + 100);
    const { error } = await storage.remove(chunk.map((r) => r.path!));
    if (error) failed += chunk.length;
    else done.push(...chunk.map((r) => r.id));
  }
  if (done.length) {
    await db.update(schema.mmiResponses).set({ mediaPath: null, mediaBytes: null }).where(inArray(schema.mmiResponses.id, done));
  }
  return NextResponse.json({ deleted: done.length, failed, days, more: rows.length === BATCH, casper });
}

type Bucket = { remove(paths: string[]): Promise<{ error: unknown }> };

/** Casper-style video answers: same bucket and retention; rows keep their transcripts. */
async function purgeCasper(storage: Bucket, cutoff: Date) {
  const rows = await db
    .select({ id: schema.casperResponses.id, answers: schema.casperResponses.answers })
    .from(schema.casperResponses)
    .where(and(eq(schema.casperResponses.mediaPurged, false), eq(schema.casperResponses.format, 'video'), lt(schema.casperResponses.createdAt, cutoff)))
    .limit(BATCH);
  let deleted = 0;
  let failed = 0;
  for (const r of rows) {
    const paths = r.answers.map((a) => a.mediaPath).filter((p): p is string => !!p);
    if (paths.length) {
      const { error } = await storage.remove(paths);
      if (error) {
        failed++;
        continue;
      }
    }
    await db
      .update(schema.casperResponses)
      .set({ mediaPurged: true, answers: r.answers.map((a) => ({ ...a, mediaPath: null, bytes: null })) })
      .where(eq(schema.casperResponses.id, r.id));
    deleted++;
  }
  return { deleted, failed };
}
