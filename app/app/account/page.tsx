import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import UcatDetailsForm from './UcatDetailsForm';
import DeleteAccount from './DeleteAccount';
import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { hasAccess } from '@/lib/billing/access';
import { PASSES, SYMBOL } from '@/lib/site/pricing';

const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Pacific/Auckland' });

export const metadata = { title: 'Account — PracXAM' };
export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const profile = await getOrCreateProfile(user.id, user.email!);
  const isPro = profile.plan === 'pro';
  const now = new Date();
  const ucatOn = hasAccess({ ...profile, plan: 'free' }, 'ucat', now);
  const interviewOn = hasAccess({ ...profile, plan: 'free' }, 'interview', now);
  const purchases = await db
    .select()
    .from(schema.purchases)
    .where(eq(schema.purchases.userId, user.id))
    .orderBy(desc(schema.purchases.createdAt));

  return (
    <div className="container-px py-12 max-w-4xl">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">Account</p>
      <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-2">
        Your account.
      </h1>
      <p className="text-ink-soft text-lg mb-10">Manage your profile, UCAT details, and passes.</p>

      <section className="bg-surface border border-line rounded-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-navy mb-4">Account</h2>
        <dl className="grid sm:grid-cols-2 gap-4">
          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-wider text-ink-muted mb-1">Email</dt>
            <dd className="text-navy">{profile.email}</dd>
          </div>
          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-wider text-ink-muted mb-1">Plan</dt>
            <dd>
              {isPro || ucatOn || interviewOn ? (
                <span
                  className="inline-block text-[13px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md"
                  style={{ color: 'var(--teal-deep)', background: 'var(--teal-soft)' }}
                >
                  {isPro ? 'Pro' : ucatOn && interviewOn ? 'All-access' : ucatOn ? 'UCAT Pass' : 'Interview Pass'}
                </span>
              ) : (
                <span className="inline-block text-[13px] font-semibold uppercase tracking-wider text-ink-soft">
                  Free
                </span>
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className="bg-surface border border-line rounded-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-navy mb-1">UCAT Details</h2>
        <p className="text-[14px] text-ink-soft mb-5">Where are you sitting, and when?</p>
        <UcatDetailsForm
          initialRegion={profile.ucatRegion ?? null}
          initialTestDate={profile.ucatTestDate ?? null}
        />
      </section>

      <section className="bg-surface border border-line rounded-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-navy mb-4">Passes</h2>
        {isPro && <p className="text-ink-soft mb-3">Your account has full Pro access.</p>}
        {(ucatOn || interviewOn) && (
          <ul className="text-ink-soft mb-4 space-y-1">
            {ucatOn && profile.ucatAccessUntil && <li>UCAT: full access until <strong className="text-navy">{fmtDate(profile.ucatAccessUntil)}</strong></li>}
            {interviewOn && profile.interviewAccessUntil && <li>Interviews: full access until <strong className="text-navy">{fmtDate(profile.interviewAccessUntil)}</strong></li>}
          </ul>
        )}
        {!isPro && !ucatOn && !interviewOn && (
          <p className="text-ink-soft mb-4">You&apos;re on the free plan. <Link href="/pricing" className="underline underline-offset-4 hover:text-navy">See passes</Link>.</p>
        )}
        {purchases.length > 0 && (
          <table className="w-full text-[14px]">
            <thead>
              <tr className="text-left text-ink-muted text-[12.5px] uppercase tracking-wider">
                <th className="py-2 font-semibold">Date</th>
                <th className="py-2 font-semibold">Pass</th>
                <th className="py-2 font-semibold text-right">Paid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {purchases.map((p) => (
                <tr key={p.id}>
                  <td className="py-2">{fmtDate(p.createdAt)}</td>
                  <td className="py-2">
                    {PASSES.find((x) => x.id === p.pass)?.name ?? p.pass}
                    {p.founding ? ' (founding)' : ''}
                    {p.status === 'refunded' ? ' · refunded' : ''}
                  </td>
                  <td className="py-2 text-right num">{SYMBOL[p.currency]}{(p.amount / 100).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="text-[13.5px] text-ink-muted mt-4">
          Passes are one-off payments and never renew. Receipts are emailed by Stripe. For a refund within 14 days, email{' '}
          <a href="mailto:hello@pracxam.com" className="underline underline-offset-4">hello@pracxam.com</a>.
        </p>
      </section>

      <section className="bg-surface border border-line rounded-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-navy mb-2">Refer a Friend</h2>
        <p className="text-ink-soft">
          Coming soon — 1 month free for both of you when your friend signs up for 4 months.
        </p>
      </section>

      <section className="bg-surface border border-line rounded-lg p-6">
        <h2 className="text-xl font-bold text-navy mb-2">Your data</h2>
        <p className="text-[14.5px] text-ink-soft mb-4">
          To get a copy of your data, email <a href="mailto:hello@pracxam.com" className="underline underline-offset-4">hello@pracxam.com</a>.
          See our <Link href="/privacy" className="underline underline-offset-4">privacy policy</Link>.
        </p>
        <DeleteAccount />
      </section>
    </div>
  );
}
