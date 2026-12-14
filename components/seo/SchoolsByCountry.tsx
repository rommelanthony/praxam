// Country table of schools for one course (medicine or dentistry), used by
// /medical-schools/[country] and /dental-schools/[country].
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { Disclaimer, GuideCta, Crumbs } from '@/components/guide/Bits';
import { Faqs, RelatedLinks } from '@/components/seo/Bits';
import { ENTRY_LABEL, SCHOOLS } from '@/lib/guide/schools';
import { REGIONS } from '@/lib/guide/shared';
import { hasInterview, scoreLine, testsLine } from '@/lib/guide/format';
import type { Course } from '@/lib/guide/types';
import { courseOf } from '@/lib/site/courses';
import { COUNTRY_PAGES, DENTAL_COUNTRY_PAGES, type CountryPage } from '@/lib/site/countries';
import { abs, breadcrumbLd, faqLd } from '@/lib/site/seo';

const th = 'text-left font-mono text-[11px] uppercase tracking-wider text-ink-muted font-normal py-2 pr-4 align-bottom';
const td = 'py-2.5 pr-4 align-top text-[14.5px] border-t border-line';

const WORDS: Record<'medicine' | 'dentistry', { noun: string; base: string; courses: Course[] }> = {
  medicine: { noun: 'Medical schools', base: '/medical-schools', courses: ['medicine'] },
  dentistry: { noun: 'Dental schools', base: '/dental-schools', courses: ['dentistry', 'oral-health'] },
};

export default function SchoolsByCountry({ c, course }: { c: CountryPage; course: 'medicine' | 'dentistry' }) {
  const w = WORDS[course];
  const schools = SCHOOLS.filter((s) => s.country === c.code)
    .map((s) => ({ ...s, programs: s.programs.filter((p) => w.courses.includes(courseOf(p))) }))
    .filter((s) => s.programs.length > 0);
  const regions = REGIONS.filter((r) => r.country === c.code && schools.some((s) => s.region === r.code));
  const programCount = schools.reduce((n, s) => n + s.programs.length, 0);
  const path = `${w.base}/${c.slug}`;
  const label = c.code === 'UK' ? 'UK' : c.name;
  const plannerHref = `/pathway?country=${c.code}&course=${course}`;
  const others = (course === 'medicine' ? COUNTRY_PAGES : DENTAL_COUNTRY_PAGES).filter((o) => o.slug !== c.slug);
  const sibling = course === 'medicine' ? DENTAL_COUNTRY_PAGES.find((o) => o.slug === c.slug) : COUNTRY_PAGES.find((o) => o.slug === c.slug);
  const where = (o: CountryPage) => (o.code === 'UK' ? 'the UK' : o.name);
  return (
    <>
      <JsonLd data={[
        breadcrumbLd([['Home', '/'], ['Pathway Planner', '/pathway'], [`${w.noun} in ${c.name}`, path]]),
        faqLd(c.faqs),
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: `${w.noun} in ${c.name}`,
          itemListElement: schools.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: abs(`/pathway/${s.id}`) })),
        },
      ]} />
      <section className="pt-12 md:pt-16 pb-8">
        <div className="container-px max-w-6xl">
          <Crumbs items={[{ href: '/pathway', label: 'Pathway Planner' }, { label: `${w.noun} in ${label}` }]} />
          <p className="section-eyebrow">{schools.length} {schools.length === 1 ? 'university' : 'universities'} · {programCount} program{programCount === 1 ? '' : 's'} · Free</p>
          <h1 className="hero-title max-w-3xl !mb-4">{w.noun} in <span className="hl">{c.name}</span></h1>
          <p className="hero-sub !max-w-3xl !mb-6">{c.intro}</p>
          <div className="flex flex-wrap gap-3 mb-6">
            <Link href={plannerHref} className="btn btn-navy">Build my plan</Link>
            <Link href="/ucat" className="btn btn-outline">UCAT guide</Link>
          </div>
          <Disclaimer compact />
        </div>
      </section>

      {regions.map((r) => {
        const list = schools.filter((s) => s.region === r.code);
        return (
          <section key={r.code} className="py-6">
            <div className="container-px max-w-6xl">
              {regions.length > 1 && <h2 className="font-display text-[1.5rem] font-semibold text-navy mb-2">{r.name}</h2>}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px]">
                  <thead>
                    <tr><th className={th}>University</th><th className={th}>Program</th><th className={th}>Entry</th><th className={th}>Grades</th><th className={th}>Test</th><th className={th}>Interview</th></tr>
                  </thead>
                  <tbody>
                    {list.flatMap((s) => s.programs.map((p, i) => (
                      <tr key={p.id}>
                        <td className={td}>{i === 0 && <Link href={`/pathway/${s.id}`} className="font-semibold text-navy underline decoration-line-strong underline-offset-2 hover:decoration-navy">{s.name}</Link>}</td>
                        <td className={td}>{p.name}</td>
                        <td className={td}>{ENTRY_LABEL[p.entry]}</td>
                        <td className={`${td} num whitespace-nowrap`}>{scoreLine(p)}</td>
                        <td className={td}>{testsLine(p)}</td>
                        <td className={td}>{hasInterview(p) ? 'Yes' : 'No'}</td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        );
      })}

      <Faqs items={c.faqs} title={`Getting into ${course} in ${c.name}`} />
      <RelatedLinks items={[
        ...others.map((o) => ({ href: `${w.base}/${o.slug}`, label: `${w.noun} in ${where(o)}` })),
        ...(sibling ? [{ href: `${course === 'medicine' ? '/dental-schools' : '/medical-schools'}/${sibling.slug}`, label: `${course === 'medicine' ? 'Dental' : 'Medical'} schools in ${where(sibling)}` }] : []),
        { href: '/ucat', label: 'UCAT guide', sub: 'Format and free practice' },
        { href: '/mmi', label: 'MMI practice', sub: 'Station types and sample' },
      ]} />
      <GuideCta />
    </>
  );
}
