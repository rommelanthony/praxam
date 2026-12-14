// Stripe Checkout returns here. We fulfil from the session too (idempotent with
// the webhook), so access is there the moment the student lands, even if the
// webhook is a few seconds behind.
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getStripe } from '@/lib/billing/stripe';
import { fulfilSession } from '@/lib/billing/fulfil';
import { PASSES } from '@/lib/site/pricing';

export const metadata = { title: 'Payment received — PracXAM' };
export const dynamic = 'force-dynamic';

const fmt = (d: Date | null) =>
  d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Pacific/Auckland' }) : null;

export default async function BillingSuccess({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  if (!session_id || !session_id.startsWith('cs_')) redirect('/app/account');

  let result: Awaited<ReturnType<typeof fulfilSession>> | null = null;
  try {
    const session = await getStripe().checkout.sessions.retrieve(session_id);
    if (session.client_reference_id !== user.id) redirect('/app/account');
    result = await fulfilSession(session);
  } catch (e) {
    if ((e as { digest?: string })?.digest?.startsWith('NEXT_REDIRECT')) throw e;
    console.error('[billing] success page', e);
  }

  const purchase = result?.ok ? result.purchase : null;
  const pass = purchase ? PASSES.find((p) => p.id === purchase.pass) : null;

  return (
    <div className="container-px py-14 max-w-2xl">
      {purchase && pass ? (
        <>
          <p className="section-eyebrow">Payment received</p>
          <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-3">You&apos;re in. {pass.name} is active.</h1>
          <ul className="text-ink-soft text-lg mb-8 space-y-1">
            {purchase.ucatUntil && <li>UCAT: full access until {fmt(purchase.ucatUntil)}.</li>}
            {purchase.interviewUntil && <li>Interviews (MMI and Casper): full access until {fmt(purchase.interviewUntil)}.</li>}
          </ul>
          <p className="text-ink-soft mb-8">A receipt is on its way to your email. It&apos;s a one-off payment: nothing renews.</p>
          <div className="flex flex-wrap gap-3">
            {purchase.ucatUntil && <Link href="/app/practice" className="btn btn-navy">Start UCAT practice</Link>}
            {purchase.interviewUntil && <Link href="/app/interviews" className="btn btn-outline">Go to interview prep</Link>}
          </div>
        </>
      ) : (
        <>
          <p className="section-eyebrow">Almost there</p>
          <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-3">We&apos;re confirming your payment.</h1>
          <p className="text-ink-soft text-lg mb-8">
            This usually takes a few seconds. Refresh this page, or check your <Link href="/app/account" className="underline underline-offset-4">account</Link>.
            If your pass isn&apos;t showing within an hour, email <a href="mailto:hello@pracxam.com" className="underline underline-offset-4">hello@pracxam.com</a>.
          </p>
        </>
      )}
    </div>
  );
}
