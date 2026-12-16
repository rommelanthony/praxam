import Link from 'next/link';
import { pageMeta } from '@/lib/site/seo';
import { UCAT_BANK_SIZE } from '@/lib/site/stats';
import Nav from '@/components/Nav';
import { Footer } from '@/components/Sections';
import PricingTable from '@/components/PricingTable';
import { billingLive } from '@/lib/billing/stripe';
import { foundingSold } from '@/lib/billing/fulfil';
import { foundingOpen } from '@/lib/billing/passes';

// Re-check the founding-offer count every few minutes.
export const revalidate = 300;

async function foundingAvailable(): Promise<boolean> {
  try {
    return foundingOpen(new Date(), await foundingSold());
  } catch {
    // DB not reachable (e.g. at build): fall back to the date alone.
    return foundingOpen(new Date(), 0);
  }
}

export const metadata = pageMeta({
  title: 'Pricing: free UCAT, MMI and Casper practice, one-off passes | PracXAM',
  description:
    'Start free. One-off passes for realistic UCAT practice and full mocks, and MMI and Casper-style interview prep with feedback. Lasts until your test. No subscription. A$, NZ$ and £.',
  path: '/pricing',
});

const terms = [
  { k: 'No auto-renew', v: 'Every pass is a single payment. It ends on its date and never charges you again.' },
  { k: '14-day refund', v: 'Change your mind within 14 days of buying and you get your money back in full.' },
  { k: '50% equity price', v: 'Half price on any pass for UCAT bursary and concession holders, rural students, Aboriginal and Torres Strait Islander, Māori and Pasifika students. Email hello@pracxam.com for your code.' },
  { k: 'Paying for your child?', v: 'Choose "My child or someone else" above. You pay with your own email, no account needed, and get a code to send them. They redeem it on their own account. The 14-day refund applies as usual.' },
  { k: 'Schools', v: 'Seats for a whole cohort. Email hello@pracxam.com for school pricing.' },
];

export default async function PricingPage() {
  const live = billingLive();
  const founding = await foundingAvailable();
  return (
    <>
      <Nav />
      <main>
        <section className="py-14 md:py-20">
          <div className="container-px">
            <div className="max-w-2xl mb-10">
              <p className="section-eyebrow">Pricing</p>
              <h1 className="section-title">Start free. Pay once, if you need more.</h1>
              <p className="section-sub">
                The free plan is a real study plan, and the Pathway Planner is free in full. Passes add the full bank of
                {UCAT_BANK_SIZE} realistic UCAT questions sourced from past papers, every mock, and every interview station and scenario with feedback. One payment,
                and it lasts until your test. Nothing renews.
              </p>
            </div>

            <PricingTable live={live} founding={founding} />

            <p className="mt-6 text-[13.5px] text-ink-muted max-w-3xl">
              {live
                ? 'Secure checkout by Stripe. You get a receipt by email, and your pass starts straight away.'
                : 'Passes open soon. Until then, sign up free and start practising. The free-plan limits above apply once passes launch.'}
            </p>
          </div>
        </section>

        <section className="py-14 md:py-20 bg-surface border-y border-line">
          <div className="container-px grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
            <div>
              <p className="section-eyebrow">The fine print</p>
              <h2 className="section-title">Simple terms.</h2>
            </div>
            <dl className="divide-y divide-line border-y border-line">
              {terms.map((t) => (
                <div key={t.k} className="grid sm:grid-cols-[170px_1fr] gap-1 sm:gap-6 py-4">
                  <dt className="font-semibold text-navy">{t.k}</dt>
                  <dd className="text-ink-soft leading-relaxed">{t.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="py-14 md:py-16">
          <div className="container-px flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] text-navy leading-tight max-w-xl">Not sure yet? Start free and see where you stand.</h2>
            <Link href="/sign-up" className="btn btn-navy btn-large">Start practising free</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
