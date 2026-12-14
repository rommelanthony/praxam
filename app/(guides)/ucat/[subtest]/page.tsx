import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import MiniQuestion from '@/components/MiniQuestion';
import SampleQuestion from '@/components/SampleQuestion';
import { GuideCta, Crumbs } from '@/components/guide/Bits';
import { Facts, Faqs, RelatedLinks, Sources } from '@/components/seo/Bits';
import { LAST_CHECKED, SUBTESTS, UCAT_SOURCES, findSubtest } from '@/lib/site/exams';
import { breadcrumbLd, faqLd, pageMeta } from '@/lib/site/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return SUBTESTS.map((s) => ({ subtest: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ subtest: string }> }): Promise<Metadata> {
  const s = findSubtest((await params).subtest);
  if (!s) return {};
  return pageMeta({ title: s.title, description: s.description, path: `/ucat/${s.slug}` });
}

export default async function SubtestPage({ params }: { params: Promise<{ subtest: string }> }) {
  const s = findSubtest((await params).subtest);
  if (!s) notFound();
  const others = SUBTESTS.filter((o) => o.slug !== s.slug);
  return (
    <>
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['UCAT', '/ucat'], [s.name, `/ucat/${s.slug}`]]), faqLd(s.faqs)]} />
      <section className="pt-12 md:pt-16 pb-10">
        <div className="container-px max-w-5xl">
          <Crumbs items={[{ href: '/', label: 'Home' }, { href: '/ucat', label: 'UCAT' }, { label: s.name }]} />
          <p className="section-eyebrow">UCAT subtest · {s.short}</p>
          <h1 className="hero-title max-w-3xl !mb-4">UCAT <span className="hl">{s.name}</span></h1>
          <p className="hero-sub !max-w-2xl !mb-8">{s.intro}</p>
          <Facts items={[
            { k: 'Questions', v: String(s.questions) },
            { k: 'Time', v: `${s.minutes} min` },
            { k: 'Per question', v: s.perQuestion.replace('about ', '~') },
            { k: 'Tests', v: s.short },
          ]} />
          <p className="text-ink-soft mt-6 max-w-3xl"><strong className="text-ink">Scoring:</strong> {s.scoring} It tests {s.tests}</p>
        </div>
      </section>

      <section className="py-12 bg-surface border-y border-line">
        <div className="container-px max-w-5xl grid md:grid-cols-2 gap-10 items-start">
          <div>
            <h2 className="section-title !mb-5">Question types</h2>
            <dl className="space-y-4">
              {s.types.map((t) => (
                <div key={t.t}>
                  <dt className="font-semibold text-navy">{t.t}</dt>
                  <dd className="text-ink-soft">{t.d}</dd>
                </div>
              ))}
            </dl>
          </div>
          {s.sample ? <MiniQuestion q={s.sample} /> : <SampleQuestion />}
        </div>
      </section>

      <section className="py-12">
        <div className="container-px max-w-5xl grid md:grid-cols-2 gap-10">
          <div>
            <h2 className="section-title !mb-4">How to score higher</h2>
            <ul className="space-y-3 text-ink-soft list-disc pl-5">{s.tips.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div>
            <h2 className="section-title !mb-4">Common mistakes</h2>
            <ul className="space-y-3 text-ink-soft list-disc pl-5">{s.mistakes.map((t) => <li key={t}>{t}</li>)}</ul>
            <Link href="/sign-up" className="btn btn-navy mt-8">Practise {s.name} free</Link>
          </div>
        </div>
        <div className="container-px max-w-5xl"><Sources items={UCAT_SOURCES} checked={LAST_CHECKED} /></div>
      </section>

      <Faqs items={s.faqs} title={`${s.name} questions`} />
      <RelatedLinks items={[
        { href: '/ucat', label: 'UCAT overview', sub: 'Format, scoring, how to prepare' },
        ...others.map((o) => ({ href: `/ucat/${o.slug}`, label: `UCAT ${o.name}`, sub: `${o.questions} questions · ${o.minutes} min` })),
      ]} />
      <GuideCta />
    </>
  );
}
