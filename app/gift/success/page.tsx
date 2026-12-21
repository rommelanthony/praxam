// Stripe returns gift buyers here. We fulfil from the session too (idempotent
// with the webhook) so the code shows straight away. Anyone holding the session
// id can see the code, which is the same as Stripe's own success-URL model.
import Link from 'next/link';
import Nav from '@/components/Nav';
import { Footer } from '@/components/Sections';
import CopyButton from '@/components/guide/CopyButton';
import { getStripe } from '@/lib/billing/stripe';
import { fulfilGiftSession } from '@/lib/billing/gifts';
import { PASSES, lastsFor } from '@/lib/site/pricing';
import { NOINDEX, SITE_URL } from '@/lib/site/seo';

export const metadata = { title: { absolute: 'Your gift code — PracXAM' }, ...NOINDEX };
export const dynamic = 'force-dynamic';

export default async function GiftSuccess({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  let gift = null;
  if (session_id?.startsWith('cs_')) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(session_id);
      const r = await fulfilGiftSession(session);
      if (r.ok) gift = r.gift;
    } catch (e) {
      console.error('[billing] gift success page', e);
    }
  }
  const pass = gift ? PASSES.find((p) => p.id === gift.pass) : null;
  const link = gift ? `${SITE_URL}/redeem?code=${gift.code}` : '';
  const message = gift && pass
    ? `${gift.recipientName ? `Hi ${gift.recipientName}, ` : ''}I've bought you a PracXAM ${pass.name}. Sign up or sign in at ${link} and it's yours. Code: ${gift.code}`
    : '';

  return (
    <>
      <Nav />
      <main className="container-px py-14 md:py-20 max-w-2xl">
        {gift && pass ? (
          <>
            <p className="section-eyebrow">Payment received</p>
            <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-3">
              Here&apos;s the {pass.name}{gift.recipientName ? ` for ${gift.recipientName}` : ''}.
            </h1>
            <p className="text-ink-soft text-lg mb-6">
              Send this code to them. They sign up or sign in on their own account and enter it, and the pass starts that day.
              {gift.status === 'redeemed' && ' This code has already been used.'}
            </p>
            <div className="panel p-6 mb-6">
              <p className="font-mono text-[12px] uppercase tracking-wider text-ink-muted mb-2">Gift code</p>
              <p className="num text-[2rem] font-semibold text-navy tracking-wider mb-4">{gift.code}</p>
              <div className="flex flex-wrap gap-3">
                <CopyButton text={message} label="Copy message with link" />
                <CopyButton text={gift.code} label="Copy code" />
              </div>
            </div>
            <div className="panel p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-navy">Giving it in person?</p>
                <p className="text-ink-soft">Print a gift card with the code and how to use it. Add your own note.</p>
              </div>
              <Link href={`/gift/card?session_id=${encodeURIComponent(session_id!)}`} className="btn btn-navy">Print a gift card</Link>
            </div>
            <ul className="text-ink-soft space-y-2 mb-8 list-disc pl-5">
              <li>{lastsFor(pass, gift.currency)}.</li>
              <li>A receipt is on its way to {gift.buyerEmail ?? 'your email'}. Keep it: the code is on this page only, so copy it or print the card now.</li>
              <li>One-off payment. Nothing renews. Full refund within 14 days of buying: email <a href="mailto:hello@pracxam.com" className="underline underline-offset-4">hello@pracxam.com</a>.</li>
            </ul>
            <Link href="/parents" className="text-navy font-semibold underline underline-offset-4">Read the parent guide →</Link>
          </>
        ) : (
          <>
            <p className="section-eyebrow">Almost there</p>
            <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-3">We&apos;re confirming your payment.</h1>
            <p className="text-ink-soft text-lg">
              This usually takes a few seconds. Refresh this page. If no code shows within an hour, email{' '}
              <a href="mailto:hello@pracxam.com" className="underline underline-offset-4">hello@pracxam.com</a> with your receipt and we&apos;ll send it.
            </p>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
