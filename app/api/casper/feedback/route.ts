// POST /api/casper/feedback — AI practice feedback for one saved scenario.
// Fired by the runner after each scenario; idempotent.
import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import type { CasperAnswer, CasperFeedback } from '@/db/schema';
import { casperAiDailyCap, casperAiUsedToday, currentUser } from '@/lib/casper/server';
import { countWords, getScenario } from '@/lib/casper/content';
import { generateCasperFeedback } from '@/lib/casper/feedback';
import { needsServerTranscript, transcribe, transcriptionConfigured, transcriptionModel } from '@/lib/mmi/transcribe';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const { supabase, user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { responseId } = (await req.json().catch(() => ({}))) as { responseId?: string };
  if (!responseId || !/^[0-9a-f-]{36}$/i.test(responseId)) return NextResponse.json({ error: 'bad_id' }, { status: 400 });

  const [r] = await db
    .select()
    .from(schema.casperResponses)
    .where(and(eq(schema.casperResponses.id, responseId), eq(schema.casperResponses.userId, user.id)))
    .limit(1);
  if (!r) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (r.aiStatus === 'done') return NextResponse.json({ status: 'done' });

  const sc = getScenario(r.scenarioId);
  const empty: CasperFeedback = { scores: {}, band: 'Limited', summary: '', perQuestion: [], strengths: [], missed: [], outline: [] };
  const set = (aiStatus: 'done' | 'error' | 'skipped', aiFeedback: CasperFeedback | null) =>
    db.update(schema.casperResponses).set({ aiStatus, aiFeedback }).where(eq(schema.casperResponses.id, r.id));
  if (!sc) {
    await set('error', null);
    return NextResponse.json({ status: 'error' }, { status: 500 });
  }

  // Spoken answers: transcribe on the server when the browser couldn't (Safari,
  // Firefox) or its transcript looks incomplete. Saved before feedback so a
  // retry after a timeout doesn't transcribe twice.
  let answers: CasperAnswer[] = r.answers;
  if (sc.format === 'video' && transcriptionConfigured()) {
    let changed = false;
    answers = await Promise.all(
      answers.map(async (a, i) => {
        if (!a.mediaPath || a.transcribedBy || !needsServerTranscript(a.words, a.durationS)) return a;
        try {
          const { data: media, error } = await supabase.storage.from('mmi-recordings').download(a.mediaPath);
          if (error || !media) throw new Error('download_failed');
          const text = await transcribe(media, a.mime ?? media.type, 'nz', { title: sc.title, question: sc.questions[i] }, 'Casper-style situational judgement');
          changed = true;
          const useServer = countWords(text) >= Math.min(12, a.words);
          const t = useServer ? text : a.text;
          return { ...a, text: t, words: countWords(t), transcribedBy: transcriptionModel() };
        } catch (e) {
          console.error('casper transcription failed', r.id, i, e instanceof Error ? e.message : e);
          return a;
        }
      }),
    );
    if (changed) await db.update(schema.casperResponses).set({ answers }).where(eq(schema.casperResponses.id, r.id));
  }

  if (answers.reduce((n, a) => n + a.words, 0) < 15) {
    await set('skipped', null);
    return NextResponse.json({ status: 'skipped' });
  }
  if ((await casperAiUsedToday(user.id)) >= casperAiDailyCap()) {
    await set('error', { ...empty, error: 'daily_limit' });
    return NextResponse.json({ status: 'error', error: 'daily_limit' }, { status: 429 });
  }
  try {
    const fb = await generateCasperFeedback(sc, answers);
    await set('done', fb);
    return NextResponse.json({ status: 'done' });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'error';
    await set('error', { ...empty, error: msg });
    return NextResponse.json({ status: 'error', error: msg }, { status: 502 });
  }
}
