import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import SampleQuestion from '@/components/SampleQuestion';
import { GuideCta, Crumbs } from '@/components/guide/Bits';
import { Facts, Faqs, RelatedLinks, Sources } from '@/components/seo/Bits';
import { LAST_CHECKED, SUBTESTS, UCAT_FAQS, UCAT_SOURCES } from '@/lib/site/exams';
import { breadcrumbLd, faqLd, pageMeta } from '@/lib/site/seo';

const TITLE = 'UCAT guide and free practice: format, subtests, scoring (ANZ and UK)';
const DESC =
  'The UCAT for medicine in Australia, New Zealand and the UK: the four subtests, timings, scoring and how to prepare, plus realistic practice questions and full mocks with explanations that teach.';

export const metadata = pageMeta({ title: TITLE, description: DESC, path: '/ucat' });

export default function UcatPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['UCAT', '/ucat']]), faqLd(UCAT_FAQS)]} />
      <section className="pt-12 md:pt-16 pb-10">
        <div className="container-px max-w-5xl">
          <Crumbs items={[{ href: '/', label: 'Home' }, { label: 'UCAT' }]} />
          <p className="section-eyebrow">UCAT ANZ · UCAT (UK)</p>
          <h1 className="hero-title max-w-3xl !mb-4">The UCAT, <span className="hl">explained</span>.</h1>
          <p className="hero-sub !max-w-2xl !mb-8">
            The University Clinical Aptitude Test is a 2-hour computer-based test used by most undergraduate medicine courses in
            Australia, New Zealand and the UK. Four subtests, each strictly timed. Here is what each one tests and how to get faster.
          </p>
          <Facts items={[
            { k: 'Subtests', v: '4' },
            { k: 'Questions', v: String(SUBTESTS.reduce((n, s) => n + s.questions, 0)) },
            { k: 'Test time', v: `${SUBTESTS.reduce((n, s) => n + s.minutes, 0)} min` },
            { k: 'Cognitive total', v: '900–2700' },
          ]} />
        </div>
      </section>

      <section className="py-10">
        <div className="container-px max-w-5xl">
          <h2 className="section-title !mb-6">The four subtests</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[15px]">
              <thead>
                <tr className="font-mono text-[12px] uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-4 font-normal">Subtest</th><th className="py-2 pr-4 font-normal">Questions</th><th className="py-2 pr-4 font-normal">Time</th><th className="py-2 pr-4 font-normal">Per question</th><th className="py-2 font-normal">What it tests</th>
                </tr>
              </thead>
              <tbody>
                {SUBTESTS.map((s) => (
                  <tr key={s.slug} className="border-t border-line align-top">
                    <td className="py-3 pr-4 font-semibold"><Link href={`/ucat/${s.slug}`} className="text-navy underline decoration-line-strong underline-offset-2 hover:decoration-navy">{s.name}</Link></td>
                    <td className="py-3 pr-4 num">{s.questions}</td>
                    <td className="py-3 pr-4 num">{s.minutes} min</td>
                    <td className="py-3 pr-4">{s.perQuestion}</td>
                    <td className="py-3 text-ink-soft">{s.tests.charAt(0).toUpperCase() + s.tests.slice(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-ink-soft mt-5 max-w-3xl">
            Verbal Reasoning, Decision Making and Quantitative Reasoning are each scaled from 300 to 900. Situational Judgement is
            scored separately: a scaled score in UCAT ANZ and Band 1 (best) to 4 in the UK. Abstract Reasoning was removed from 2025.
          </p>
          <Sources items={UCAT_SOURCES} checked={LAST_CHECKED} />
        </div>
      </section>

      <section className="py-12 bg-surface border-y border-line">
        <div className="container-px max-w-5xl grid md:grid-cols-2 gap-10 items-start">
          <div>
            <h2 className="section-title">Try a question.</h2>
            <p className="section-sub">This is a Verbal Reasoning item from our bank, with the kind of explanation you get on every question: the method, and why each wrong option is wrong.</p>
            <ul className="mt-6 space-y-2 text-ink-soft list-disc pl-5">
              <li>Skills trainers for reading speed, comprehension and mental maths</li>
              <li>Frameworks and tips for every question type</li>
              <li>Realistic UCAT questions sourced from past papers, in timed sets, and full mocks under simulated test conditions</li>
              <li>Answers that teach, and review that brings back your mistakes until you fix them</li>
            </ul>
            <Link href="/sign-up" className="btn btn-navy mt-6">Practise free</Link>
          </div>
          <SampleQuestion />
        </div>
      </section>

      <section className="py-12">
        <div className="container-px max-w-4xl">
          <h2 className="section-title !mb-4">How to prepare</h2>
          <ol className="space-y-3 text-ink-soft list-decimal pl-5">
            <li><strong className="text-ink">Get a baseline.</strong> Do one timed set of each subtest before you study anything, so you know where the time goes.</li>
            <li><strong className="text-ink">Learn each question type.</strong> Use the subtest guides below. Most marks are lost on technique, not knowledge.</li>
            <li><strong className="text-ink">Practise little and often.</strong> 30 to 45 minutes a day of timed sets beats long weekend sessions. Aim for 8 to 12 weeks.</li>
            <li><strong className="text-ink">Review every mistake.</strong> Work out why the right answer is right before you move on.</li>
            <li><strong className="text-ink">Sit full mocks.</strong> In the last three to four weeks, do full mocks on the real timings to build stamina.</li>
          </ol>
          <p className="text-ink-soft mt-5">
            Need the dates, fees and which universities use the UCAT? See the{' '}
            <Link href="/pathway" className="underline decoration-line-strong underline-offset-2 hover:decoration-navy">Pathway Planner</Link>.
          </p>
        </div>
      </section>

      <Faqs items={UCAT_FAQS} title="UCAT questions" />
      <RelatedLinks items={SUBTESTS.map((s) => ({ href: `/ucat/${s.slug}`, label: `UCAT ${s.name}`, sub: `${s.questions} questions · ${s.minutes} min` }))} />
      <GuideCta />
    </>
  );
}
