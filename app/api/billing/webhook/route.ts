// POST /api/billing/webhook: Stripe events. Signature-verified, then:
// - checkout.session.completed / async_payment_succeeded → grant the pass
// - charge.refunded (full refund) → remove it
// Register in Stripe → Developers → Webhooks with exactly these three events.
import { NextRequest, NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/billing/stripe';
import { fulfilSession, revokePaymentIntent } from '@/lib/billing/fulfil';
import { fulfilGiftSession, refundGift } from '@/lib/billing/gifts';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const sig = req.headers.get('stripe-signature');
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) return new NextResponse('Webhook secret not set', { status: 500 });
  if (!sig) return new NextResponse('No signature', { status: 400 });

  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, sig, secret);
  } catch (e) {
    return new NextResponse(`Bad signature: ${(e as Error).message}`, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const session = event.data.object as Stripe.Checkout.Session;
      // Gift passes (bought without an account) become a code, not access.
      const r = session.metadata?.kind === 'gift' ? await fulfilGiftSession(session) : await fulfilSession(session);
      // 'unpaid' is normal for delayed payment methods; the async event follows.
      if (!r.ok && r.reason !== 'unpaid') {
        console.error(`[billing] fulfil failed for ${event.data.object.id}: ${r.reason}`);
        return new NextResponse(r.reason, { status: 500 }); // Stripe retries
      }
      break;
    }
    case 'charge.refunded': {
      const charge = event.data.object as Stripe.Charge;
      const pi = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id;
      // Partial refunds (e.g. a goodwill credit) keep the pass.
      if (pi && charge.refunded) {
        await revokePaymentIntent(pi);
        await refundGift(pi);
      }
      break;
    }
  }
  return NextResponse.json({ received: true });
}
