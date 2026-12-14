import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { GuideCta, Crumbs } from '@/components/guide/Bits';
import { Facts, Faqs, RelatedLinks, Sources } from '@/components/seo/Bits';
import { CASPER_FAQS, LAST_CHECKED } from '@/lib/site/exams';
import { allPrograms } from '@/lib/guide/schools';
import { breadcrumbLd, faqLd, pageMeta } from '@/lib/site/seo';

export const metadata = pageMeta({
  title: 'Casper test practice: format, scoring, sample scenario and tips',
  description:
    'Casper explained for medicine applicants in Australia, New Zealand and the UK: the video and typed format, timings, what raters look for, which programs use it, and original Casper-style practice scenarios with feedback.',
  path: '/casper',
});

export default function CasperPage() {
  const programs = allPrograms().filter(({ program }) => program.tests.includes('casper'));
  return (
    <>
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Casper', '/casper']]), faqLd(CASPER_FAQS)]} />
      <section className="pt-12 md:pt-16 pb-10">
        <div className="container-px max-w-5xl">
          <Crumbs items={[{ href: '/', label: 'Home' }, { label: 'Casper' }]} />
          <p className="section-eyebrow">Situational judgement · Acuity Insights</p>
          <h1 className="hero-title max-w-3xl !mb-4">The <span className="hl">Casper</span> test, explained.</h1>
          <p className="hero-sub !max-w-2xl !mb-8">
            Casper is an online situational judgement test. You respond to everyday and workplace scenarios on camera and in
            writing, and trained human raters score how you reason. It is short on time, so practice makes a real difference.
          </p>
          <Facts items={[
            { k: 'Scenarios', v: '11' },
            { k: 'Video', v: '4 × 2 Qs' },
            { k: 'Typed', v: '7 × 2 Qs' },
            { k: 'Duration', v: '65–85 min' },
          ]} />
        </div>
      </section>

      <section className="py-12 bg-surface border-y border-line">
        <div className="container-px max-w-4xl">
          <h2 className="section-title !mb-4">Format</h2>
          <ul className="space-y-3 text-ink-soft list-disc pl-5">
            <li><strong className="text-ink">Video-response section:</strong> 4 scenarios. Each has 2 questions shown one at a time, with 1 minute to record each answer.</li>
            <li><strong className="text-ink">Typed-response section:</strong> 7 scenarios. Each has 2 questions shown together, with 3.5 minutes to type both answers.</li>
            <li>Optional breaks between sections. Speech-to-text is not allowed, so typing speed matters.</li>
            <li>Raters look at qualities such as empathy, ethics, communication, collaboration, equity, motivation, problem solving, resilience and self-awareness.</li>
          </ul>
          <p className="text-[13.5px] text-ink-muted mt-4">PracXAM is not affiliated with Acuity Insights. Our scenarios are original practice in the published format.</p>
          <Sources items={[{ label: 'Acuity Insights: Casper test format', url: 'https://acuityinsights.app' }]} checked={LAST_CHECKED} />
        </div>
      </section>

      <section className="py-12">
        <div className="container-px max-w-4xl">
          <h2 className="section-title !mb-4">Sample scenario</h2>
          <div className="panel p-6 mb-6">
            <p className="font-mono text-[12px] uppercase tracking-wider text-ink-muted mb-2">Typed response · 3.5 minutes for both</p>
            <p className="text-ink mb-3">
              You and a friend are both volunteering at a weekend food bank. You notice your friend quietly putting some of the
              donated groceries in their own bag at the end of the shift.
            </p>
            <ol className="list-decimal pl-5 text-navy font-semibold space-y-1">
              <li>What would you do, and why?</li>
              <li>Tell us about a time you had to hold a friend or peer to account. What did you learn?</li>
            </ol>
          </div>
          <h3 className="font-semibold text-navy mb-2">What a strong answer does</h3>
          <ul className="space-y-2 text-ink-soft list-disc pl-5">
            <li>Does not assume the worst: your friend may have permission or be struggling themselves.</li>
            <li>Talks to the friend privately first, with empathy, and gathers information.</li>
            <li>Weighs the food bank&apos;s purpose and fairness to the people it serves against loyalty to a friend.</li>
            <li>Says what they would do next if it was theft (encourage the friend to speak to the coordinator, or raise it themselves), and offers to help the friend find support.</li>
          </ul>
          <Link href="/sign-up" className="btn btn-navy mt-6">Try Casper-style scenarios free</Link>
        </div>
      </section>

      {programs.length > 0 && (
        <section className="py-12 bg-surface border-y border-line">
          <div className="container-px max-w-4xl">
            <h2 className="section-title !mb-4">Medicine programs that use Casper</h2>
            <ul className="space-y-2">
              {programs.map(({ school, program }) => (
                <li key={program.id}>
                  <Link href={`/pathway/${school.id}`} className="font-semibold text-navy underline decoration-line-strong underline-offset-2 hover:decoration-navy">{school.name}</Link>
                  <span className="text-ink-soft"> · {program.name}</span>
                </li>
              ))}
            </ul>
            <p className="text-[13.5px] text-ink-muted mt-4">From our Pathway Planner data. Always check the university&apos;s own page.</p>
          </div>
        </section>
      )}

      <Faqs items={CASPER_FAQS} title="Casper questions" />
      <RelatedLinks items={[
        { href: '/mmi', label: 'MMI practice', sub: 'Station types and sample' },
        { href: '/ucat', label: 'UCAT guide', sub: 'Four subtests explained' },
        { href: '/ucat/situational-judgement', label: 'UCAT Situational Judgement', sub: 'Similar principles' },
        { href: '/pathway', label: 'Pathway Planner', sub: 'Every school\'s requirements' },
      ]} />
      <GuideCta />
    </>
  );
}
