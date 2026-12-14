import 'server-only';
import Stripe from 'stripe';

let client: Stripe | null = null;

/** Lazy Stripe client. Uses the API version pinned by the installed SDK. */
export function getStripe(): Stripe {
  if (!client) {
    // Trim: a key pasted with a trailing newline or space breaks the Authorization header.
    const key = process.env.STRIPE_SECRET_KEY?.trim();
    if (!key) throw new Error('STRIPE_SECRET_KEY is not set');
    client = new Stripe(key, { typescript: true, appInfo: { name: 'PracXAM' } });
  }
  return client;
}

/**
 * Billing is on only when the flag is set AND a key exists. The flag lets us
 * turn checkout on in Preview first, then Production, without a code change.
 */
export function billingLive(): boolean {
  return process.env.NEXT_PUBLIC_BILLING_LIVE?.trim() === '1' && !!process.env.STRIPE_SECRET_KEY?.trim();
}
