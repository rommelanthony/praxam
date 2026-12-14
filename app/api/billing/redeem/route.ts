// POST /api/billing/redeem { code } → gives the signed-in student the gift's pass.
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import { normaliseGiftCode, redeemGift } from '@/lib/billing/gifts';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'sign_in' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const code = normaliseGiftCode((body as { code?: unknown }).code);
  if (!code) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  await getOrCreateProfile(user.id, user.email!);
  try {
    const r = await redeemGift(code, user.id);
    if (!r.ok) return NextResponse.json({ error: r.reason }, { status: r.reason === 'not_found' ? 404 : 409 });
    return NextResponse.json({
      pass: r.pass,
      ucatUntil: r.purchase.ucatUntil,
      interviewUntil: r.purchase.interviewUntil,
    });
  } catch (e) {
    console.error('[billing] redeem failed', e);
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}
