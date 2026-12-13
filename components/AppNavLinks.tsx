'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links: { href: string; label: string; exact?: boolean; also?: string[] }[] = [
  { href: '/app', label: 'Home', exact: true },
  { href: '/app/practice', label: 'UCAT' },
  { href: '/app/mock', label: 'Mocks' },
  { href: '/app/review', label: 'Review' },
  { href: '/app/interviews', label: 'Interviews', also: ['/app/interview', '/app/casper'] },
  { href: '/app/training', label: 'Skills' },
  { href: '/app/progress', label: 'Progress' },
];

export default function AppNavLinks() {
  const path = usePathname() ?? '';
  const under = (href: string) => path === href || path.startsWith(href + '/');
  const isActive = (href: string, exact?: boolean, also?: string[]) =>
    exact ? path === href : under(href) || (also ?? []).some(under);
  return (
    <div className="flex gap-1 items-center overflow-x-auto no-scrollbar -mx-1 px-1">
      {links.map((l) => {
        const active = isActive(l.href, l.exact, l.also);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? 'page' : undefined}
            className={`px-3 py-1.5 rounded-md text-[14.5px] font-medium whitespace-nowrap transition-colors ${
              active ? 'bg-navy text-white' : 'text-ink-soft hover:text-navy hover:bg-surface-cool'
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </div>
  );
}
