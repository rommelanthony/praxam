// POST { section }: start the clock for the current section (idempotent).
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSectionQuestions, startSection } from '@/lib/mock/server';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'not_authenticated' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const res = await startSection(user.id, id, Number(body?.section));
  if ('error' in res) return NextResponse.json(res, { status: res.error === 'not_found' ? 404 : 409 });

  const questions = await getSectionQuestions(user.id, res.sections[res.currentSection]);
  return NextResponse.json({ mock: res, questions, serverNow: new Date().toISOString() });
}
