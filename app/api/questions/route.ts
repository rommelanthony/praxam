// Bulk question fetch for the practice flow. Plan-gates free users via
// lib/questions/gating.ts:getNextQuestionsForUser — see that file for the
// hard-stop rule (10 questions per subtest, paywall on exhaustion).
//
// Auth: requires a signed-in user. Anonymous requests return 401. This
// closes a pre-existing security gap where the route was anonymously
// accessible. The marketing landing's sample question is hardcoded in
// components/SampleQuestion.tsx and doesn't hit this route — verified
// pre-C3 grep showed only authed /app/* pages fetch it (challenge and
// practice/[subtest]).
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import { getNextQuestionsForUser } from '@/lib/questions/gating';
import { isActiveSubtest } from '@/lib/questions/active';
import { planFor } from '@/lib/billing/access';

export async function GET(req: NextRequest) {
  const subtest = req.nextUrl.searchParams.get('subtest');
  const limit = Math.min(80, Math.max(1, parseInt(req.nextUrl.searchParams.get('limit') ?? '20') || 20));
  const topic = req.nextUrl.searchParams.get('topic') || undefined;

  if (!subtest) {
    return NextResponse.json({ error: 'subtest required' }, { status: 400 });
  }
  // Abstract Reasoning left the UCAT in 2025: hidden, not deleted.
  if (!isActiveSubtest(subtest)) {
    return NextResponse.json({ questions: [], retired: true });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 });
  }

  const profile = await getOrCreateProfile(user.id, user.email!);
  const plan = planFor(profile, 'ucat');

  // Serves whole passage sets. Pro skips questions already answered in
  // earlier sessions (recycles once the pool is exhausted).
  const result = await getNextQuestionsForUser({
    userId: user.id,
    subtest,
    plan,
    limit,
    topic,
  });

  if ('paywall' in result) {
    return NextResponse.json({ questions: [], paywall: result.paywall });
  }
  return NextResponse.json({ questions: result.questions });
}
