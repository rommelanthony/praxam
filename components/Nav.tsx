import Link from 'next/link';
import Logo from './Logo';

const links = [
  { href: '#ucat', label: 'UCAT' },
  { href: '#interviews', label: 'MMI' },
  { href: '#casper', label: 'Casper' },
  { href: '#skills', label: 'Skills' },
  { href: '#faq', label: 'FAQ' },
];

export default function Nav() {
  return (
    <nav className="app-nav">
      <div className="container-px flex items-center justify-between h-16">
        <Logo />
        <div className="hidden md:flex gap-7 items-center">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-[14.5px] font-medium text-ink-soft hover:text-navy transition-colors">
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex gap-1.5 items-center">
          <Link href="/sign-in" className="btn btn-ghost">Sign in</Link>
          <Link href="/sign-up" className="btn btn-navy">Start free</Link>
        </div>
      </div>
    </nav>
  );
}
