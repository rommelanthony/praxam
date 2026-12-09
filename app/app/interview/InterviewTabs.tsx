// Top-level tabs for the interview area: Mock (sit stations) and Train (drills).
import Link from 'next/link';
import type { Edition } from '@/lib/mmi/content';

export default function InterviewTabs({ active, edition }: { active: 'mock' | 'train'; edition: Edition }) {
  const tabs = [
    { key: 'mock', label: 'Mock & stations', href: `/app/interview?edition=${edition}` },
    { key: 'train', label: 'Train', href: `/app/interview/train?edition=${edition}` },
  ] as const;
  return (
    <nav className="mb-8 flex gap-6 border-b border-line" aria-label="Interview sections">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={t.key === active ? 'page' : undefined}
          className={`-mb-px border-b-2 px-1 pb-3 text-[15px] font-semibold ${t.key === active ? 'border-teal-deep text-navy' : 'border-transparent text-ink-soft hover:text-navy'}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
