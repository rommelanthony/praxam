// POST /api/billing/gift-checkout { pass, currency, recipientName? } → { url }.
// Buy a pass for someone else (usually a parent for their child). No account
// needed: Stripe collects the buyer's email and sends the receipt. After payment
// the buyer gets a code that the student redeems at /redeem.
import { NextRequest, NextResponse } from 'next/server';
import { billingLive, getStripe } from '@/lib/billing/stripe';
import { foundingSold } from '@/lib/billing/fulfil';
import { foundingOpen, isCurrency, isPassId, quote, sellable } from '@/lib/billing/passes';
import { PASSES, lastsFor } from '@/lib/site/pricing';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!billingLive()) return NextResponse.json({ error: 'billing_off' }, { status: 503 });

  const body = await req.json().catch(() => ({}));
  const { pass, currency, recipientName } = body as { pass?: unknown; currency?: unknown; recipientName?: unknown };
  if (!isPassId(pass) || !isCurrency(currency)) return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  const name = typeof recipientName === 'string' ? recipientName.trim().slice(0, 60) : '';

  const now = new Date();
  if (!sellable(pass, currency, now)) return NextResponse.json({ error: 'season_over' }, { status: 409 });

  const founding = pass === 'all' && foundingOpen(now, await foundingSold());
  const q = quote(pass, currency, founding);
  const info = PASSES.find((p) => p.id === pass)!;
  const origin = req.nextUrl.origin;

  const metadata = { kind: 'gift', pass, currency, founding: q.founding ? '1' : '0', recipient_name: name };
  try {
    const session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      customer_creation: 'always',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: currency.toLowerCase(),
            unit_amount: q.amount,
            tax_behavior: 'inclusive',
            product_data: {
              name: `PracXAM ${q.name} (gift)`,
              description: `${name ? `For ${name}. ` : ''}${lastsFor(info, currency)}. You get a code to pass on. One-off payment, no auto-renew.`,
            },
          },
        },
      ],
      allow_promotion_codes: !q.founding,
      metadata,
      payment_intent_data: { metadata, description: `PracXAM ${q.name} (gift)` },
      success_url: `${origin}/gift/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing?cancelled=1`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error('[billing] gift checkout create failed', e);
    return NextResponse.json({ error: 'stripe_error' }, { status: 502 });
  }
}
