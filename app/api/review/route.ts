// GET ?subtest=&limit= : due "Retry my misses" questions for one subtest.
// Available on every plan (it only serves questions the student has seen).
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getDueQuestions } from '@/lib/review/server';
import { isActiveSubtest } from '@/lib/questions/active';

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'not_authenticated' }, { status: 401 });

  const subtest = req.nextUrl.searchParams.get('subtest') ?? '';
  if (!isActiveSubtest(subtest)) return NextResponse.json({ error: 'bad subtest' }, { status: 400 });
  const limit = Math.min(40, Math.max(1, parseInt(req.nextUrl.searchParams.get('limit') ?? '20') || 20));
  const questions = await getDueQuestions(user.id, subtest, limit);
  return NextResponse.json({ questions });
}
