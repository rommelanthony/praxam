'use client';
// Side-by-side comparison of 2–3 programs, shown as an overlay.
import { useEffect } from 'react';
import Link from 'next/link';
import { findProgram } from '@/lib/guide/schools';
import { PORTALS } from '@/lib/guide/shared';
import { EntryBadge, hasInterview, scoreLine, testsLine } from './ProgramDetail';
import { nextDeadline } from '@/lib/guide/planner';
import { usePlan } from '@/lib/guide/usePlan';
import type { Program } from '@/lib/guide/types';

const ROWS: { label: string; get: (p: Program) => React.ReactNode }[] = [
  { label: 'Entry', get: (p) => <EntryBadge entry={p.entry} /> },
  { label: 'Length', get: (p) => p.length },
  { label: 'Score needed', get: (p) => scoreLine(p) },
  { label: 'Tests', get: (p) => testsLine(p) },
  { label: 'Interview', get: (p) => (hasInterview(p) ? p.interview.split('.')[0] : 'No interview') },
  { label: 'Subjects', get: (p) => p.prerequisites[0] },
  { label: 'Next deadline', get: (p) => nextDeadline(p)?.label ?? 'See the school' },
  { label: 'Apply through', get: (p) => p.applyVia.map((x) => PORTALS[x].name).join(', ') },
  { label: 'Cost', get: (p) => p.costs[0] },
  { label: 'Rural / Indigenous', get: (p) => (p.pathways.length ? p.pathways.map((x) => x.name).join('; ') : 'None listed') },
];

export default function CompareTable({ ids, onClose, onPlan }: { ids: string[]; onClose: () => void; onPlan?: () => void }) {
  const plan = usePlan();
  const items = ids.map(findProgram).filter((x): x is NonNullable<typeof x> => !!x);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Compare programs" className="fixed inset-0 z-[60] bg-navy/40 flex items-start md:items-center justify-center p-3 md:p-6 overflow-y-auto" onClick={onClose}>
      <div className="panel shadow-lg w-full max-w-5xl max-h-[92vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-line bg-paper sticky top-0 z-10">
          <h2 className="font-display text-[1.3rem] font-semibold text-navy">Compare</h2>
          <button type="button" onClick={onClose} className="btn btn-ghost !py-1">Close ✕</button>
        </div>
        <table className="w-full text-[14px] border-collapse">
          <thead>
            <tr>
              <th className="w-[130px]" />
              {items.map(({ school, program }) => (
                <th key={program.id} className="text-left align-top p-3 border-b border-line">
                  <span className="block font-semibold text-navy text-[15.5px]">{school.short}</span>
                  <span className="block font-normal text-ink-soft text-[13px] leading-snug">{program.name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label} className="border-b border-line align-top">
                <th scope="row" className="text-left font-mono text-[11px] uppercase tracking-wider text-ink-muted font-normal p-3">{r.label}</th>
                {items.map(({ program }) => <td key={program.id} className="p-3 text-ink leading-snug">{r.get(program)}</td>)}
              </tr>
            ))}
            <tr>
              <td />
              {items.map(({ school, program }) => (
                <td key={program.id} className="p-3">
                  <Link href={`/pathway/${school.id}#${program.id}`} className="text-[13.5px] underline decoration-line-strong underline-offset-2">Full details →</Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        <div className="px-5 py-4 border-t border-line flex flex-wrap gap-3 items-center">
          <button type="button" className="btn btn-navy" onClick={() => { plan.add(ids); onClose(); onPlan?.(); }}>Add these {items.length} to my plan</button>
          <span className="text-[13px] text-ink-muted">Check every figure on the university&apos;s own page.</span>
        </div>
      </div>
    </div>
  );
}
