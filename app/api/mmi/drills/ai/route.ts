// POST /api/mmi/drills/ai — AI checks for MMI Train (Pro only, daily cap).
//   kind 'unpack'  { itemId, notes: {stepKey: text}, attemptId? } → per-step verdicts
//   kind 'opening' { itemId, text, attemptId? }                   → opening checks + a better opening
//   kind 'ladder'  { itemId, answers: [{ text, usedS }] }         → scores + per-rung feedback; saves the round
// Questions, timings and station details are always taken from the server's bank.
import { NextRequest, NextResponse } from 'next/server';
import { and, eq, sql } from 'drizzle-orm';
import { db, schema } from '@/db';
import { currentUser } from '@/lib/mmi/server';
import { getBank, includeStaging, isEdition } from '@/lib/mmi/content';
import { FRAMEWORKS } from '@/lib/mmi/frameworks';
import { completeJson } from '@/lib/mmi/feedback';
import { LADDER_MAIN_S, LADDER_PROBE_S, stationType } from '@/lib/mmi/train/types';
import { ladderItem } from '@/lib/mmi/train/items';
import { cleanLadder, cleanOpening, cleanUnpack, ladderPrompt, openingPrompt, unpackPrompt, type AiKind, type TrainAi } from '@/lib/mmi/train/prompts';
import { aiCallsToday, aiDailyCap, getPlan } from '@/lib/mmi/train/server';

export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const s = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '');

type Body = { kind?: string; edition?: string; itemId?: string; attemptId?: string; notes?: Record<string, unknown>; text?: unknown; answers?: Array<{ text?: unknown; usedS?: unknown }> };

export async function POST(req: NextRequest) {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Body;
  const kind = b.kind as AiKind;
  if (!['unpack', 'opening', 'ladder'].includes(kind) || !isEdition(b.edition)) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  if ((await getPlan(user.id)) !== 'pro') return NextResponse.json({ error: 'pro_only' }, { status: 402 });
  const cap = aiDailyCap();
  const used = await aiCallsToday(user.id);
  if (used >= cap) return NextResponse.json({ error: 'ai_daily_cap', cap }, { status: 429 });

  const bank = getBank(b.edition, { staging: includeStaging() });
  const st = bank.stations.find((x) => x.id === b.itemId);
  const t = st ? stationType(st) : null;
  if (!st || !t) return NextResponse.json({ error: 'bad_item' }, { status: 400 });

  let prompt: string;
  let clean: (raw: unknown) => TrainAi;
  let rungs: Array<{ q: string; a: string; usedS: number; allowedS: number }> = [];
  if (kind === 'unpack') {
    const fw = FRAMEWORKS[t];
    const notes = Object.fromEntries(fw.steps.map((x) => [x.key, s(b.notes?.[x.key], 200).trim()]));
    if (!Object.values(notes).some(Boolean)) return NextResponse.json({ error: 'empty' }, { status: 400 });
    prompt = unpackPrompt(bank, st, fw, notes);
    clean = (raw) => ({ kind: 'unpack', ...cleanUnpack(raw, fw) });
  } else if (kind === 'opening') {
    const text = s(b.text, 800).trim();
    if (!text) return NextResponse.json({ error: 'empty' }, { status: 400 });
    prompt = openingPrompt(bank, st, text);
    clean = (raw) => ({ kind: 'opening', ...cleanOpening(raw) });
  } else {
    const item = ladderItem(st, t, bank.edition);
    const qs = [st.question, ...item.probes];
    const answers = Array.isArray(b.answers) ? b.answers.slice(0, qs.length) : [];
    if (answers.length !== qs.length || !answers.some((a) => s(a?.text, 3000).trim())) return NextResponse.json({ error: 'empty' }, { status: 400 });
    rungs = qs.map((q, i) => {
      const allowedS = i === 0 ? LADDER_MAIN_S : LADDER_PROBE_S;
      const n = Math.round(Number(answers[i]?.usedS));
      return { q, a: s(answers[i]?.text, 3000).trim(), usedS: Number.isFinite(n) ? Math.min(Math.max(n, 0), allowedS) : allowedS, allowedS };
    });
    prompt = ladderPrompt(bank, st, rungs);
    clean = (raw) => ({ kind: 'ladder', ...cleanLadder(raw, rungs.length) });
  }

  let fb: TrainAi & { model: string };
  try {
    fb = await completeJson(prompt, clean);
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (msg === 'not_configured') return NextResponse.json({ error: 'not_configured' }, { status: 503 });
    await db.insert(schema.mmiAiCalls).values({ userId: user.id, kind });
    return NextResponse.json({ error: 'ai_failed' }, { status: 502 });
  }
  await db.insert(schema.mmiAiCalls).values({ userId: user.id, kind });
  const left = Math.max(0, cap - used - 1);

  if (kind === 'ladder' && fb.kind === 'ladder') {
    const total = fb.scores.depth + fb.scores.consistency + fb.scores.flexibility;
    const [row] = await db
      .insert(schema.mmiDrillAttempts)
      .values({
        userId: user.id,
        drill: 'ladder',
        edition: b.edition,
        itemIds: [st.id],
        answers: rungs.map((r, i) => ({ itemId: `${st.id}#${i}`, choice: r.usedS, correct: null, text: r.a })),
        correct: total,
        total: 15,
        aiFeedback: fb,
      })
      .returning({ id: schema.mmiDrillAttempts.id });
    return NextResponse.json({ ok: true, feedback: fb, id: row.id, aiLeft: left });
  }

  // Unpack/opening: attach the check to the saved round, when we know it.
  if (b.attemptId && UUID.test(b.attemptId)) {
    const patch = JSON.stringify({ [st.id]: fb });
    await db
      .update(schema.mmiDrillAttempts)
      .set({ aiFeedback: sql`coalesce(${schema.mmiDrillAttempts.aiFeedback}, '{}'::jsonb) || ${patch}::jsonb` })
      .where(and(eq(schema.mmiDrillAttempts.id, b.attemptId), eq(schema.mmiDrillAttempts.userId, user.id), eq(schema.mmiDrillAttempts.drill, kind)));
  }
  return NextResponse.json({ ok: true, feedback: fb, aiLeft: left });
}
