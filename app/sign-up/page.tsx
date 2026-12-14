import Link from 'next/link';
import Logo from '@/components/Logo';
import AuthForm from '@/components/AuthForm';

export const metadata = { title: { absolute: 'Sign up — PracXAM' }, robots: { index: false, follow: true } };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const forPlan = !!next?.startsWith('/pathway');
  return (
    <div className="min-h-screen flex flex-col">
      <header className="container-px py-5">
        <Logo />
      </header>
      <main className="flex-1 grid place-items-center px-6">
        <div className="w-full max-w-[400px]">
          <h1 className="text-[2.3rem] leading-tight text-navy mb-1.5">{forPlan ? 'Save your plan.' : 'Start practising.'}</h1>
          <p className="text-ink-soft mb-8">
            {forPlan
              ? 'Free account, no card. Your Pathway Planner plan is saved and opens on any device. You also get free UCAT, MMI and Casper practice.'
              : 'UCAT, MMI and Casper practice, plus a free plan for every medical school you are considering. Free account, no card.'}
          </p>
          <AuthForm mode="sign-up" next={next} />
          <p className="text-[12.5px] text-ink-muted mt-8 text-center">
            By signing up you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.
          </p>
        </div>
      </main>
    </div>
  );
}
