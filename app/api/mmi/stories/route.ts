// /api/mmi/stories — the student's own story bank (private to them).
//   GET                                                                    → { stories } (for the experience planner)
//   POST   { id?, title, situation, action, result, reflection, attributes, experienceId? } → create or update
//   DELETE { id }                                                         → delete
import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { currentUser } from '@/lib/mmi/server';
import { ATTRIBUTE_KEYS, cleanStory, STORY_LIMIT } from '@/lib/mmi/train/stories';
import { countStories, listStories } from '@/lib/mmi/train/server';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID = new Set<string>(ATTRIBUTE_KEYS);

export async function GET() {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const rows = await listStories(user.id);
  return NextResponse.json({
    stories: rows.map((s) => ({
      id: s.id,
      title: s.title,
      experienceId: s.experienceId,
      attributes: s.attributes,
      filled: [s.situation, s.action, s.result, s.reflection].filter((x) => x.trim()).length,
      tightened: !!s.tightened,
    })),
  });
}

export async function POST(req: NextRequest) {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const story = cleanStory(b, VALID);
  if (!story) return NextResponse.json({ error: 'title_required' }, { status: 400 });

  if (typeof b.id === 'string' && UUID.test(b.id)) {
    // Editing the text makes any AI "tightened" version stale, so clear it.
    const [row] = await db
      .update(schema.mmiStories)
      .set({ ...story, tightened: null, updatedAt: new Date() })
      .where(and(eq(schema.mmiStories.id, b.id), eq(schema.mmiStories.userId, user.id)))
      .returning();
    if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json({ ok: true, story: row });
  }

  if ((await countStories(user.id)) >= STORY_LIMIT) return NextResponse.json({ error: 'limit', limit: STORY_LIMIT }, { status: 409 });
  const [row] = await db.insert(schema.mmiStories).values({ ...story, userId: user.id }).returning();
  return NextResponse.json({ ok: true, story: row });
}

export async function DELETE(req: NextRequest) {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as { id?: unknown };
  if (typeof b.id !== 'string' || !UUID.test(b.id)) return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  const rows = await db
    .delete(schema.mmiStories)
    .where(and(eq(schema.mmiStories.id, b.id), eq(schema.mmiStories.userId, user.id)))
    .returning({ id: schema.mmiStories.id });
  return rows.length ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'not_found' }, { status: 404 });
}
