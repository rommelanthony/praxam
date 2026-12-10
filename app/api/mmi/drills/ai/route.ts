// POST /api/mmi/drills/ai — AI checks for MMI Train (Pro only, daily cap).
//   kind 'unpack'  { itemId, notes: {stepKey: text}, attemptId? } → per-step verdicts
//   kind 'opening' { itemId, text, attemptId? }                   → opening checks + a better opening
//   kind 'ladder'  { itemId, answers: [{ text, usedS }] }         → scores + per-rung feedback; saves the round
//   kind 'tighten' { storyId }                                     → 60-90 s spoken version; saved on the story
//   kind 'personal'{ attribute, promptIdx, text, usedS, storyId? } → fit + STAR check; saves the round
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
import { cleanLadder, cleanOpening, cleanPersonal, cleanTighten, cleanUnpack, ladderPrompt, openingPrompt, personalPrompt, tightenPrompt, unpackPrompt, type AiKind, type TrainAi } from '@/lib/mmi/train/prompts';
import { PERSONAL_ANSWER_S, PERSONAL_PROMPTS } from '@/lib/mmi/train/stories';
import { aiCallsToday, aiDailyCap, getPlan } from '@/lib/mmi/train/server';

export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const s = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '');

type Body = {
  kind?: string;
  edition?: string;
  itemId?: string;
  attemptId?: string;
  notes?: Record<string, unknown>;
  text?: unknown;
  answers?: Array<{ text?: unknown; usedS?: unknown }>;
  storyId?: string;
  attribute?: string;
  promptIdx?: unknown;
  usedS?: unknown;
};

const KINDS: AiKind[] = ['unpack', 'opening', 'ladder', 'tighten', 'personal'];

export async function POST(req: NextRequest) {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Body;
  const kind = b.kind as AiKind;
  if (!KINDS.includes(kind) || !isEdition(b.edition)) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  if ((await getPlan(user.id)) !== 'pro') return NextResponse.json({ error: 'pro_only' }, { status: 402 });
  const cap = aiDailyCap();
  const used = await aiCallsToday(user.id);
  if (used >= cap) return NextResponse.json({ error: 'ai_daily_cap', cap }, { status: 429 });

  const bank = getBank(b.edition, { staging: includeStaging() });
  const edition = b.edition;

  // Story bank kinds need the user's own story, not a station.
  const ownStory = async (id: unknown) => {
    if (typeof id !== 'string' || !UUID.test(id)) return null;
    const [row] = await db.select().from(schema.mmiStories).where(and(eq(schema.mmiStories.id, id), eq(schema.mmiStories.userId, user.id))).limit(1);
    return row ?? null;
  };

  let prompt: string;
  let clean: (raw: unknown) => TrainAi;
  let rungs: Array<{ q: string; a: string; usedS: number; allowedS: number }> = [];
  let storyId: string | null = null;
  let personal: { itemId: string; text: string; usedS: number } | null = null;
  let stationId: string | null = null;

  if (kind === 'tighten') {
    const story = await ownStory(b.storyId);
    if (!story) return NextResponse.json({ error: 'bad_item' }, { status: 400 });
    if (![story.situation, story.action, story.result, story.reflection].some((x) => x.trim())) return NextResponse.json({ error: 'empty' }, { status: 400 });
    storyId = story.id;
    const labels = story.attributes.map((k) => bank.attributes[k as keyof typeof bank.attributes]?.label).filter(Boolean) as string[];
    prompt = tightenPrompt(bank, story, labels);
    clean = (raw) => ({ kind: 'tighten', ...cleanTighten(raw) });
  } else if (kind === 'personal') {
    const attr = bank.attributes[b.attribute as keyof typeof bank.attributes];
    const list = PERSONAL_PROMPTS[b.attribute as keyof typeof PERSONAL_PROMPTS];
    const idx = Number(b.promptIdx);
    if (!attr || !list || !Number.isInteger(idx) || !list[idx]) return NextResponse.json({ error: 'bad_item' }, { status: 400 });
    const text = s(b.text, 2000).trim();
    if (!text) return NextResponse.json({ error: 'empty' }, { status: 400 });
    const story = b.storyId ? await ownStory(b.storyId) : null;
    storyId = story?.id ?? null;
    const n = Math.round(Number(b.usedS));
    const usedS = Number.isFinite(n) ? Math.min(Math.max(n, 0), PERSONAL_ANSWER_S) : PERSONAL_ANSWER_S;
    personal = { itemId: `${b.attribute}:${idx}`, text, usedS };
    prompt = personalPrompt(bank, list[idx], attr, text, usedS, story);
    clean = (raw) => ({ kind: 'personal', ...cleanPersonal(raw) });
  } else {
    const st = bank.stations.find((x) => x.id === b.itemId);
    const t = st ? stationType(st) : null;
    if (!st || !t) return NextResponse.json({ error: 'bad_item' }, { status: 400 });
    stationId = st.id;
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

  if (fb.kind === 'ladder' && stationId) {
    const total = fb.scores.depth + fb.scores.consistency + fb.scores.flexibility;
    const [row] = await db
      .insert(schema.mmiDrillAttempts)
      .values({
        userId: user.id,
        drill: 'ladder',
        edition,
        itemIds: [stationId],
        answers: rungs.map((r, i) => ({ itemId: `${stationId}#${i}`, choice: r.usedS, correct: null, text: r.a })),
        correct: total,
        total: 15,
        aiFeedback: fb,
      })
      .returning({ id: schema.mmiDrillAttempts.id });
    return NextResponse.json({ ok: true, feedback: fb, id: row.id, aiLeft: left });
  }

  if (fb.kind === 'personal' && personal) {
    const parts = Object.values(fb.parts).filter(Boolean).length;
    const [row] = await db
      .insert(schema.mmiDrillAttempts)
      .values({
        userId: user.id,
        drill: 'personal',
        edition,
        itemIds: [personal.itemId],
        answers: [{ itemId: personal.itemId, choice: storyId, correct: fb.fits, text: personal.text }],
        correct: parts + (fb.fits ? 1 : 0),
        total: 5,
        aiFeedback: fb,
      })
      .returning({ id: schema.mmiDrillAttempts.id });
    return NextResponse.json({ ok: true, feedback: fb, id: row.id, aiLeft: left });
  }

  if (fb.kind === 'tighten' && storyId) {
    await db
      .update(schema.mmiStories)
      .set({ tightened: fb.spoken })
      .where(and(eq(schema.mmiStories.id, storyId), eq(schema.mmiStories.userId, user.id)));
    return NextResponse.json({ ok: true, feedback: fb, aiLeft: left });
  }

  // Unpack/opening: attach the check to the saved round, when we know it.
  if ((fb.kind === 'unpack' || fb.kind === 'opening') && stationId && b.attemptId && UUID.test(b.attemptId)) {
    const patch = JSON.stringify({ [stationId]: fb });
    await db
      .update(schema.mmiDrillAttempts)
      .set({ aiFeedback: sql`coalesce(${schema.mmiDrillAttempts.aiFeedback}, '{}'::jsonb) || ${patch}::jsonb` })
      .where(and(eq(schema.mmiDrillAttempts.id, b.attemptId), eq(schema.mmiDrillAttempts.userId, user.id), eq(schema.mmiDrillAttempts.drill, fb.kind)));
  }
  return NextResponse.json({ ok: true, feedback: fb, aiLeft: left });
}
