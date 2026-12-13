import type { Metadata } from 'next';
import { Suspense } from 'react';
import Planner from '@/components/guide/Planner';
import { Crumbs, GuideCta } from '@/components/guide/Bits';

export const metadata: Metadata = {
  title: 'Medicine application planner: dates, checklist and portals | PracXAM',
  description:
    'Free planner for medicine applications in Australia and New Zealand. Pick your schools and final year of school to get UCAT, GAMSAT and Casper dates, application deadlines, interviews, a checklist and portal links.',
};

export default function PlannerPage() {
  return (
    <>
      <section className="py-10 md:py-14">
        <div className="container-px">
          <div className="print:hidden"><Crumbs items={[{ href: '/guide', label: 'Entry guide' }, { label: 'Application planner' }]} /></div>
          <h1 className="font-display text-[clamp(2rem,4vw,2.8rem)] font-semibold text-navy leading-tight mb-2">Application planner</h1>
          <p className="section-sub mb-8 print:hidden">
            Pick your final year of school and the programs you&apos;re considering. You get every date in order, what to prepare for each school, and where to apply.
          </p>
          <Suspense fallback={<div className="panel p-6 text-ink-muted">Loading the planner…</div>}>
            <Planner />
          </Suspense>
        </div>
      </section>
      <div className="print:hidden"><GuideCta /></div>
    </>
  );
}
