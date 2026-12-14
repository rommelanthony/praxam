import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProgramDetail from '@/components/guide/ProgramDetail';
import { Crumbs, Disclaimer, GuideCta } from '@/components/guide/Bits';
import { SCHOOLS, findSchool } from '@/lib/guide/schools';
import { REGIONS } from '@/lib/guide/shared';
import { scoreLine, testsLine } from '@/lib/guide/format';
import JsonLd from '@/components/JsonLd';
import { breadcrumbLd, pageMeta } from '@/lib/site/seo';
import { courseOf, courseWords } from '@/lib/site/courses';

export const dynamicParams = false;

export function generateStaticParams() {
  return SCHOOLS.map((s) => ({ school: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ school: string }> }): Promise<Metadata> {
  const { school: id } = await params;
  const s = findSchool(id);
  if (!s) return {};
  const grades = s.country === 'UK' ? 'A-level offer' : s.country === 'NZ' ? 'grades' : 'ATAR';
  return pageMeta({
    title: `${s.name.length <= 38 ? s.name : s.short} ${courseWords(s.programs)} entry requirements: ${grades}, test, interview | PracXAM`,
    description: `How to get into ${courseWords(s.programs)} at ${s.name}: ${s.programs.length > 1 ? `${s.programs.length} programs, ` : ''}${s.programs.map((p) => `${scoreLine(p)}, ${testsLine(p)}`).filter((t, i, a) => a.indexOf(t) === i).join('; ')}. Prerequisites, admissions test, interview, key dates, how to apply and costs. Free, sourced and dated.`,
    path: `/pathway/${s.id}`,
  });
}

export default async function SchoolPage({ params }: { params: Promise<{ school: string }> }) {
  const { school: id } = await params;
  const school = findSchool(id);
  if (!school) notFound();
  const region = REGIONS.find((r) => r.code === school.region);
  const countryPage = school.country === 'AU' ? 'australia' : school.country === 'NZ' ? 'new-zealand' : 'uk';
  const hasMed = school.programs.some((p) => courseOf(p) === 'medicine');
  const hasDent = school.programs.some((p) => courseOf(p) !== 'medicine');
  const where = school.country === 'UK' ? 'the UK' : school.country === 'NZ' ? 'New Zealand' : 'Australia';
  const whereShort = school.country === 'UK' ? 'the UK' : school.country === 'NZ' ? 'NZ' : 'Australia';
  const listBase = hasMed ? '/medical-schools' : '/dental-schools';
  const listNoun = hasMed ? 'Medical schools' : 'Dental schools';
  return (
    <>
      <JsonLd data={breadcrumbLd([['Pathway Planner', '/pathway'], [`${listNoun} in ${where}`, `${listBase}/${countryPage}`], [school.name, `/pathway/${school.id}`]])} />
      <section className="py-10 md:py-14">
        <div className="container-px max-w-4xl">
          <Crumbs items={[
            { href: '/pathway', label: 'Pathway Planner' },
            { href: school.country === 'NZ' ? '/pathway?country=NZ' : `/pathway?country=${school.country}&state=${school.region}`, label: school.country === 'NZ' ? 'New Zealand' : region?.name ?? school.region },
            { label: school.short },
          ]} />
          <h1 className="font-display text-[clamp(2rem,4vw,2.8rem)] font-semibold text-navy leading-tight mb-2">{school.name}</h1>
          <p className="text-ink-soft mb-6">{school.city} · {school.programs.length} {courseWords(school.programs)} program{school.programs.length > 1 ? 's' : ''}</p>
          <div className="mb-6"><Disclaimer compact /></div>
          <div className="space-y-5">
            {school.programs.map((p) => <ProgramDetail key={p.id} school={school} program={p} defaultOpen={school.programs.length === 1} />)}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/pathway?view=plan" className="btn btn-navy">Open my plan</Link>
            <Link href="/pathway" className="btn btn-outline">Compare other schools</Link>
            {hasMed && <Link href={`/medical-schools/${countryPage}`} className="btn btn-outline">All medical schools in {whereShort}</Link>}
            {hasDent && <Link href={`/dental-schools/${countryPage}`} className="btn btn-outline">All dental schools in {whereShort}</Link>}
          </div>
        </div>
      </section>
      <GuideCta />
    </>
  );
}
