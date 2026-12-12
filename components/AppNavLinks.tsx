'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/app', label: 'Home', exact: true },
  { href: '/app/practice', label: 'UCAT' },
  { href: '/app/mock', label: 'Mocks' },
  { href: '/app/review', label: 'Review' },
  { href: '/app/interview', label: 'MMI' },
  { href: '/app/casper', label: 'Casper' },
  { href: '/app/training', label: 'Skills' },
  { href: '/app/progress', label: 'Progress' },
];

export default function AppNavLinks() {
  const path = usePathname() ?? '';
  const isActive = (href: string, exact?: boolean) => (exact ? path === href : path === href || path.startsWith(href + '/'));
  return (
    <div className="flex gap-1 items-center overflow-x-auto no-scrollbar -mx-1 px-1">
      {links.map((l) => {
        const active = isActive(l.href, l.exact);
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
