// POST /api/billing/checkout { pass, currency } → { url } for Stripe Checkout.
// One-off payment (no subscription). Price is decided here from lib/site/pricing.ts,
// never from the browser. The founding price applies automatically to All-access
// while the offer is open.
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import { billingLive, getStripe } from '@/lib/billing/stripe';
import { foundingSold } from '@/lib/billing/fulfil';
import { foundingOpen, grantFor, isCurrency, isPassId, quote, sellable } from '@/lib/billing/passes';
import { hasAccess } from '@/lib/billing/access';
import { PASSES, lastsFor } from '@/lib/site/pricing';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!billingLive()) return NextResponse.json({ error: 'billing_off' }, { status: 503 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'sign_in' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { pass, currency } = body as { pass?: unknown; currency?: unknown };
  if (!isPassId(pass) || !isCurrency(currency)) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  const now = new Date();
  if (!sellable(pass, currency, now)) return NextResponse.json({ error: 'season_over' }, { status: 409 });

  const profile = await getOrCreateProfile(user.id, user.email!);
  // Don't sell a pass that adds nothing: same area already covered past the new end date.
  const g = grantFor(pass, currency, now);
  const covers = (until: Date | null | undefined, want: Date | null) => !want || (!!until && until.getTime() >= want.getTime());
  if (hasAccess(profile, 'any') && covers(profile.ucatAccessUntil, g.ucatUntil) && covers(profile.interviewAccessUntil, g.interviewUntil)) {
    return NextResponse.json({ error: 'already_have' }, { status: 409 });
  }

  const founding = pass === 'all' && foundingOpen(now, await foundingSold());
  const q = quote(pass, currency, founding);
  const info = PASSES.find((p) => p.id === pass)!;
  const origin = req.nextUrl.origin;

  const metadata = { user_id: user.id, pass, currency, founding: q.founding ? '1' : '0' };
  let session;
  try {
    session = await getStripe().checkout.sessions.create({
    mode: 'payment',
    client_reference_id: user.id,
    ...(profile.stripeCustomerId
      ? { customer: profile.stripeCustomerId }
      : { customer_email: user.email!, customer_creation: 'always' as const }),
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: currency.toLowerCase(),
          unit_amount: q.amount,
          tax_behavior: 'inclusive',
          product_data: { name: `PracXAM ${q.name}`, description: `${lastsFor(info, currency)}. One-off payment, no auto-renew.` },
        },
      },
    ],
    // Equity (50% off) and school codes are Stripe promotion codes. Not stackable with the founding price.
    allow_promotion_codes: !q.founding,
    metadata,
    payment_intent_data: { metadata, description: `PracXAM ${q.name}` },
    success_url: `${origin}/app/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing?cancelled=1`,
    });
  } catch (e) {
    console.error('[billing] checkout create failed', e);
    return NextResponse.json({ error: 'stripe_error' }, { status: 502 });
  }

  return NextResponse.json({ url: session.url });
}
