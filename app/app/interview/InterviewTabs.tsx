// Tabs for the Interview prep area: overview hub, MMI stations, MMI training and Casper.
// Shared by /app/interviews, /app/interview, /app/interview/train and /app/casper.
import Link from 'next/link';
import type { Edition } from '@/lib/mmi/content';

type Tab = 'overview' | 'mock' | 'train' | 'casper';

export default function InterviewTabs({ active, edition = 'nz' }: { active: Tab; edition?: Edition }) {
  const tabs: { key: Tab; label: string; href: string }[] = [
    { key: 'overview', label: 'Overview', href: '/app/interviews' },
    { key: 'mock', label: 'MMI stations', href: `/app/interview?edition=${edition}` },
    { key: 'train', label: 'MMI training', href: `/app/interview/train?edition=${edition}` },
    { key: 'casper', label: 'Casper', href: '/app/casper' },
  ];
  return (
    <nav className="mb-8 flex gap-6 border-b border-line overflow-x-auto no-scrollbar" aria-label="Interview prep sections">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={t.key === active ? 'page' : undefined}
          className={`-mb-px whitespace-nowrap border-b-2 px-1 pb-3 text-[15px] font-semibold ${t.key === active ? 'border-navy text-navy' : 'border-transparent text-ink-soft hover:text-navy'}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
