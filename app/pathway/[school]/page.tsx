import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProgramDetail from '@/components/guide/ProgramDetail';
import { Crumbs, Disclaimer, GuideCta } from '@/components/guide/Bits';
import { SCHOOLS, findSchool } from '@/lib/guide/schools';
import { REGIONS } from '@/lib/guide/shared';

export function generateStaticParams() {
  return SCHOOLS.map((s) => ({ school: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ school: string }> }): Promise<Metadata> {
  const { school: id } = await params;
  const s = findSchool(id);
  if (!s) return {};
  return {
    title: `${s.short} medicine entry requirements | PracXAM Pathway Planner`,
    description: `How to get into medicine at ${s.name}: prerequisites, ATAR, admissions test, interview, key dates, how to apply and costs. Free, sourced and dated.`,
  };
}

export default async function SchoolPage({ params }: { params: Promise<{ school: string }> }) {
  const { school: id } = await params;
  const school = findSchool(id);
  if (!school) notFound();
  const region = REGIONS.find((r) => r.code === school.region);
  return (
    <>
      <section className="py-10 md:py-14">
        <div className="container-px max-w-4xl">
          <Crumbs items={[
            { href: '/pathway', label: 'Pathway Planner' },
            { href: school.country === 'NZ' ? '/pathway?country=NZ' : `/pathway?country=${school.country}&state=${school.region}`, label: school.country === 'NZ' ? 'New Zealand' : region?.name ?? school.region },
            { label: school.short },
          ]} />
          <h1 className="font-display text-[clamp(2rem,4vw,2.8rem)] font-semibold text-navy leading-tight mb-2">{school.name}</h1>
          <p className="text-ink-soft mb-6">{school.city} · {school.programs.length} medicine program{school.programs.length > 1 ? 's' : ''}</p>
          <div className="mb-6"><Disclaimer compact /></div>
          <div className="space-y-5">
            {school.programs.map((p) => <ProgramDetail key={p.id} school={school} program={p} defaultOpen={school.programs.length === 1} />)}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/pathway?view=plan" className="btn btn-navy">Open my plan</Link>
            <Link href="/pathway" className="btn btn-outline">Compare other schools</Link>
          </div>
        </div>
      </section>
      <GuideCta />
    </>
  );
}
