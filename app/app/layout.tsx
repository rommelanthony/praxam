// Layout for all authenticated /app/* routes. The middleware has already
// guaranteed there's a logged-in user by the time this renders.
import type { Metadata } from 'next';
import Link from 'next/link';
import Logo from '@/components/Logo';
import AppNavLinks from '@/components/AppNavLinks';
import { signOut } from '@/app/auth/actions';
import { ToastManager } from '@/components/Toast';
import { XpToastManager } from '@/components/XpToast';
import { PaywallModal } from '@/components/PaywallModal';

// Signed-in app: never indexed.
export const metadata: Metadata = { title: { default: 'PracXAM', template: '%s' }, robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="app-nav">
        <div className="container-px flex items-center justify-between gap-4 h-16">
          <Logo href="/app" />
          <div className="hidden lg:block">
            <AppNavLinks />
          </div>
          <div className="flex gap-1 items-center">
            <Link href="/app/account" className="btn btn-ghost">Account</Link>
            <form action={signOut}>
              <button type="submit" className="btn btn-ghost text-ink-soft">Sign out</button>
            </form>
          </div>
        </div>
        <div className="lg:hidden container-px pb-2.5">
          <AppNavLinks />
        </div>
      </nav>
      <main>{children}</main>
      <ToastManager />
      <XpToastManager />
      <PaywallModal />
    </>
  );
}
