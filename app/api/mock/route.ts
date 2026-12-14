// POST: start a new full mock, or return the one already in progress.
// Free plan: FREE_MOCKS full mocks; Pro: unlimited.
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import { canStartMock, createMock, getInProgressMock } from '@/lib/mock/server';
import { FREE_MOCKS } from '@/lib/mock/plan';
import { planFor } from '@/lib/billing/access';

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'not_authenticated' }, { status: 401 });

  const existing = await getInProgressMock(user.id);
  if (existing) return NextResponse.json({ id: existing.id, resumed: true });

  const profile = await getOrCreateProfile(user.id, user.email!);
  const plan = planFor(profile, 'ucat');
  if (!(await canStartMock(user.id, plan))) {
    return NextResponse.json({ paywall: { reason: 'free_mock_used', freeMocks: FREE_MOCKS } }, { status: 402 });
  }

  try {
    const mock = await createMock(user.id);
    return NextResponse.json({ id: mock.id, resumed: false });
  } catch (err) {
    console.error('[api/mock] create failed:', err);
    return NextResponse.json({ error: 'Could not build a mock exam' }, { status: 500 });
  }
}
