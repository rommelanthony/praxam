// GET: mock state + the current section's questions (no answer key).
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getMock, getSectionQuestions } from '@/lib/mock/server';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'not_authenticated' }, { status: 401 });

  const mock = await getMock(user.id, id);
  if (!mock) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const sec = mock.sections[mock.currentSection];
  const questions = mock.status === 'in_progress' && sec?.startedAt && !sec.submittedAt
    ? await getSectionQuestions(user.id, sec)
    : [];

  return NextResponse.json({ mock, questions, serverNow: new Date().toISOString() });
}
