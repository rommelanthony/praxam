import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import { Disclaimer, GuideCta, Crumbs } from '@/components/guide/Bits';
import { Faqs, RelatedLinks } from '@/components/seo/Bits';
import { ENTRY_LABEL, SCHOOLS } from '@/lib/guide/schools';
import { REGIONS } from '@/lib/guide/shared';
import { hasInterview, scoreLine, testsLine } from '@/lib/guide/format';
import { COUNTRY_PAGES, findCountryPage } from '@/lib/site/countries';
import { abs, breadcrumbLd, faqLd, pageMeta } from '@/lib/site/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return COUNTRY_PAGES.map((c) => ({ country: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const c = findCountryPage((await params).country);
  if (!c) return {};
  return pageMeta({ title: c.title, description: c.description, path: `/medical-schools/${c.slug}` });
}

const th = 'text-left font-mono text-[11px] uppercase tracking-wider text-ink-muted font-normal py-2 pr-4 align-bottom';
const td = 'py-2.5 pr-4 align-top text-[14.5px] border-t border-line';

export default async function CountryPage({ params }: { params: Promise<{ country: string }> }) {
  const c = findCountryPage((await params).country);
  if (!c) notFound();
  const schools = SCHOOLS.filter((s) => s.country === c.code);
  const regions = REGIONS.filter((r) => r.country === c.code && schools.some((s) => s.region === r.code));
  const programCount = schools.reduce((n, s) => n + s.programs.length, 0);
  const path = `/medical-schools/${c.slug}`;
  const label = c.code === 'UK' ? 'UK' : c.name;
  return (
    <>
      <JsonLd data={[
        breadcrumbLd([['Home', '/'], ['Pathway Planner', '/pathway'], [`Medical schools in ${c.name}`, path]]),
        faqLd(c.faqs),
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: `Medical schools in ${c.name}`,
          itemListElement: schools.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: abs(`/pathway/${s.id}`) })),
        },
      ]} />
      <section className="pt-12 md:pt-16 pb-8">
        <div className="container-px max-w-6xl">
          <Crumbs items={[{ href: '/pathway', label: 'Pathway Planner' }, { label: `Medical schools in ${label}` }]} />
          <p className="section-eyebrow">{schools.length} universities · {programCount} programs · Free</p>
          <h1 className="hero-title max-w-3xl !mb-4">Medical schools in <span className="hl">{c.name}</span></h1>
          <p className="hero-sub !max-w-3xl !mb-6">{c.intro}</p>
          <div className="flex flex-wrap gap-3 mb-6">
            <Link href={c.code === 'NZ' ? '/pathway?country=NZ' : `/pathway?country=${c.code}`} className="btn btn-navy">Build my plan</Link>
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

      <Faqs items={c.faqs} title={`Getting into medicine in ${c.name}`} />
      <RelatedLinks items={[
        ...COUNTRY_PAGES.filter((o) => o.slug !== c.slug).map((o) => ({ href: `/medical-schools/${o.slug}`, label: `Medical schools in ${o.code === 'UK' ? 'the UK' : o.name}` })),
        { href: '/ucat', label: 'UCAT guide', sub: 'Format and free practice' },
        { href: '/mmi', label: 'MMI practice', sub: 'Station types and sample' },
      ]} />
      <GuideCta />
    </>
  );
}
