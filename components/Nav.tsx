import Link from 'next/link';
import Logo from './Logo';

const links = [
  { href: '/#ucat', label: 'UCAT' },
  { href: '/#interviews', label: 'Interviews' },
  { href: '/#skills', label: 'Skills' },
  { href: '/diagnostic', label: 'Free diagnostic' },
  { href: '/pathway', label: 'Pathway Planner' },
  { href: '/parents', label: 'For parents' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/#faq', label: 'FAQ' },
];

export default function Nav() {
  return (
    <nav className="app-nav print:hidden">
      <div className="container-px flex items-center justify-between h-16">
        <Logo />
        <div className="hidden lg:flex gap-6 items-center">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-[14.5px] font-medium text-ink-soft hover:text-navy transition-colors">
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex gap-1.5 items-center">
          <Link href="/pathway" className="btn btn-ghost lg:hidden hidden sm:inline-flex">Pathway</Link>
          <Link href="/sign-in" className="btn btn-ghost">Sign in</Link>
          <Link href="/sign-up" className="btn btn-navy">Start free</Link>
        </div>
      </div>
    </nav>
  );
}
