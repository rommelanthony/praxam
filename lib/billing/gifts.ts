// Gift passes. Anyone can pay without an account (usually a parent); Stripe
// collects their email and sends the receipt. The paid session becomes a gift
// row with a code. The student redeems the code on their own account, which
// writes an ordinary purchases row (same stripe_session_id), so refunds and the
// founding count work the same way as a normal purchase.
import 'server-only';
import type Stripe from 'stripe';
import { and, count, eq, ne } from 'drizzle-orm';
import { db, schema } from '@/db';
import { grantFor, isCurrency, isPassId, later } from './passes';
import { newGiftCode } from './giftcode';

export { normaliseGiftCode } from './giftcode';

export type GiftResult =
  | { ok: true; gift: schema.Gift }
  | { ok: false; reason: 'unpaid' | 'bad_metadata' };

/** Paid gift Checkout Session → gift row with a code. Idempotent on stripe_session_id. */
export async function fulfilGiftSession(session: Stripe.Checkout.Session): Promise<GiftResult> {
  if (session.payment_status !== 'paid') return { ok: false, reason: 'unpaid' };
  const md = session.metadata ?? {};
  if (md.kind !== 'gift' || !isPassId(md.pass) || !isCurrency(md.currency)) return { ok: false, reason: 'bad_metadata' };
  const pi = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? null;

  const [existing] = await db.select().from(schema.gifts).where(eq(schema.gifts.stripeSessionId, session.id)).limit(1);
  if (existing) return { ok: true, gift: existing };

  // A clash on code is astronomically unlikely; retry a few times anyway.
  for (let i = 0; i < 5; i++) {
    const inserted = await db
      .insert(schema.gifts)
      .values({
        code: newGiftCode(),
        pass: md.pass,
        currency: md.currency,
        founding: md.founding === '1',
        amount: session.amount_total ?? 0,
        stripeSessionId: session.id,
        stripePaymentIntent: pi,
        buyerEmail: session.customer_details?.email ?? session.customer_email ?? null,
        recipientName: md.recipient_name || null,
      })
      .onConflictDoNothing()
      .returning();
    if (inserted.length) return { ok: true, gift: inserted[0] };
    const [again] = await db.select().from(schema.gifts).where(eq(schema.gifts.stripeSessionId, session.id)).limit(1);
    if (again) return { ok: true, gift: again };
  }
  throw new Error('could not allocate a gift code');
}

export type RedeemResult =
  | { ok: true; purchase: schema.Purchase; pass: schema.Gift['pass'] }
  | { ok: false; reason: 'not_found' | 'used' | 'refunded' | 'no_profile' };

/** Give the gift's pass to this user. Access dates are worked out on the day it is redeemed. */
export async function redeemGift(code: string, userId: string, now = new Date()): Promise<RedeemResult> {
  return db.transaction(async (tx) => {
    const [gift] = await tx.select().from(schema.gifts).where(eq(schema.gifts.code, code)).limit(1).for('update');
    if (!gift) return { ok: false as const, reason: 'not_found' as const };
    if (gift.status === 'refunded') return { ok: false as const, reason: 'refunded' as const };
    if (gift.status === 'redeemed') return { ok: false as const, reason: 'used' as const };

    const [profile] = await tx.select().from(schema.profiles).where(eq(schema.profiles.id, userId)).limit(1);
    if (!profile) return { ok: false as const, reason: 'no_profile' as const };

    const grant = grantFor(gift.pass, gift.currency, now);
    const [purchase] = await tx
      .insert(schema.purchases)
      .values({
        userId,
        pass: gift.pass,
        currency: gift.currency,
        founding: gift.founding,
        amount: gift.amount,
        stripeSessionId: gift.stripeSessionId,
        stripePaymentIntent: gift.stripePaymentIntent,
        ucatUntil: grant.ucatUntil,
        interviewUntil: grant.interviewUntil,
      })
      .returning();

    await tx
      .update(schema.profiles)
      .set({
        ucatAccessUntil: later(profile.ucatAccessUntil, grant.ucatUntil),
        interviewAccessUntil: later(profile.interviewAccessUntil, grant.interviewUntil),
      })
      .where(eq(schema.profiles.id, userId));

    await tx
      .update(schema.gifts)
      .set({ status: 'redeemed', redeemedBy: userId, redeemedAt: now })
      .where(eq(schema.gifts.id, gift.id));

    return { ok: true as const, purchase, pass: gift.pass };
  });
}

/** Full refund: mark the gift refunded so its code stops working. Access from a redeemed gift is revoked via purchases. */
export async function refundGift(paymentIntent: string): Promise<number> {
  const rows = await db
    .update(schema.gifts)
    .set({ status: 'refunded' })
    .where(and(eq(schema.gifts.stripePaymentIntent, paymentIntent), ne(schema.gifts.status, 'refunded')))
    .returning({ id: schema.gifts.id });
  return rows.length;
}

/** Founding gifts bought but not yet redeemed (redeemed ones are counted as purchases). */
export async function foundingGiftsOutstanding(): Promise<number> {
  const [r] = await db
    .select({ n: count() })
    .from(schema.gifts)
    .where(and(eq(schema.gifts.founding, true), eq(schema.gifts.status, 'paid')));
  return Number(r?.n ?? 0);
}
