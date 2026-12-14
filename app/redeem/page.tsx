import Link from 'next/link';
import Nav from '@/components/Nav';
import { Footer } from '@/components/Sections';
import RedeemForm from './RedeemForm';
import { createClient } from '@/lib/supabase/server';
import { NOINDEX } from '@/lib/site/seo';

export const metadata = { title: { absolute: 'Redeem a gift pass — PracXAM' }, ...NOINDEX };
export const dynamic = 'force-dynamic';

export default async function RedeemPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code = '' } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const next = `/redeem${code ? `?code=${encodeURIComponent(code)}` : ''}`;

  return (
    <>
      <Nav />
      <main className="container-px py-14 md:py-20 max-w-xl">
        <p className="section-eyebrow">Gift pass</p>
        <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-3">Someone&apos;s backing you.</h1>
        {user ? (
          <>
            <p className="text-ink-soft text-lg mb-6">Enter your code and the pass goes on this account ({user.email}), starting today.</p>
            <RedeemForm initial={code} />
          </>
        ) : (
          <>
            <p className="text-ink-soft text-lg mb-6">
              Create your free account, or sign in, and the pass goes on it. Use your own email: this is where your practice and progress are saved.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/sign-up?next=${encodeURIComponent(next)}`} className="btn btn-navy btn-large">Create account</Link>
              <Link href={`/sign-in?next=${encodeURIComponent(next)}`} className="btn btn-outline btn-large">Sign in</Link>
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
