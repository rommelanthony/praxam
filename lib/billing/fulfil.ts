// Turns a paid Checkout Session into access, and a refund back into none.
// Both the webhook and the success page call fulfilSession, so it must be idempotent:
// purchases.stripe_session_id is unique and only the first insert grants access.
import 'server-only';
import type Stripe from 'stripe';
import { and, count, eq, ne } from 'drizzle-orm';
import { db, schema } from '@/db';
import { grantFor, isCurrency, isPassId, later } from './passes';
import { foundingGiftsOutstanding } from './gifts';

export type FulfilResult =
  | { ok: true; created: boolean; purchase: schema.Purchase }
  | { ok: false; reason: 'unpaid' | 'bad_metadata' | 'no_profile' };

export async function fulfilSession(session: Stripe.Checkout.Session): Promise<FulfilResult> {
  if (session.payment_status !== 'paid') return { ok: false, reason: 'unpaid' };
  const md = session.metadata ?? {};
  const userId = session.client_reference_id ?? md.user_id;
  const pass = md.pass;
  const currency = md.currency;
  if (!userId || !isPassId(pass) || !isCurrency(currency)) return { ok: false, reason: 'bad_metadata' };

  const [profile] = await db.select().from(schema.profiles).where(eq(schema.profiles.id, userId)).limit(1);
  if (!profile) return { ok: false, reason: 'no_profile' };

  const paidAt = new Date((session.created ?? Math.floor(Date.now() / 1000)) * 1000);
  const grant = grantFor(pass, currency, paidAt);
  const pi = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? null;
  const customer = typeof session.customer === 'string' ? session.customer : session.customer?.id ?? null;

  return db.transaction(async (tx) => {
    const inserted = await tx
      .insert(schema.purchases)
      .values({
        userId,
        pass,
        currency,
        founding: md.founding === '1',
        amount: session.amount_total ?? 0,
        stripeSessionId: session.id,
        stripePaymentIntent: pi,
        ucatUntil: grant.ucatUntil,
        interviewUntil: grant.interviewUntil,
      })
      .onConflictDoNothing({ target: schema.purchases.stripeSessionId })
      .returning();

    if (inserted.length === 0) {
      const [existing] = await tx.select().from(schema.purchases).where(eq(schema.purchases.stripeSessionId, session.id)).limit(1);
      return { ok: true as const, created: false, purchase: existing };
    }

    await tx
      .update(schema.profiles)
      .set({
        ucatAccessUntil: later(profile.ucatAccessUntil, grant.ucatUntil),
        interviewAccessUntil: later(profile.interviewAccessUntil, grant.interviewUntil),
        ...(customer && !profile.stripeCustomerId ? { stripeCustomerId: customer } : {}),
      })
      .where(eq(schema.profiles.id, userId));

    return { ok: true as const, created: true, purchase: inserted[0] };
  });
}

/** Full refund: mark the purchase refunded and recompute access from what's left. */
export async function revokePaymentIntent(paymentIntent: string): Promise<number> {
  return db.transaction(async (tx) => {
    const rows = await tx
      .update(schema.purchases)
      .set({ status: 'refunded', refundedAt: new Date() })
      .where(and(eq(schema.purchases.stripePaymentIntent, paymentIntent), eq(schema.purchases.status, 'paid')))
      .returning({ userId: schema.purchases.userId });
    for (const userId of new Set(rows.map((r) => r.userId))) {
      const left = await tx
        .select()
        .from(schema.purchases)
        .where(and(eq(schema.purchases.userId, userId), eq(schema.purchases.status, 'paid')));
      let ucat: Date | null = null;
      let interview: Date | null = null;
      for (const p of left) {
        ucat = later(ucat, p.ucatUntil);
        interview = later(interview, p.interviewUntil);
      }
      await tx.update(schema.profiles).set({ ucatAccessUntil: ucat, interviewAccessUntil: interview }).where(eq(schema.profiles.id, userId));
    }
    return rows.length;
  });
}

/** Founding-offer passes sold so far, including unredeemed gifts (refunds don't count). */
export async function foundingSold(): Promise<number> {
  const [r] = await db
    .select({ n: count() })
    .from(schema.purchases)
    .where(and(eq(schema.purchases.founding, true), ne(schema.purchases.status, 'refunded')));
  return Number(r?.n ?? 0) + (await foundingGiftsOutstanding());
}
