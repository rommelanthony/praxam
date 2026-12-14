import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { GuideCta, Crumbs } from '@/components/guide/Bits';
import { Faqs, RelatedLinks } from '@/components/seo/Bits';
import { HowWeMakeIt } from '@/components/Sections';
import { TESTS, CSP_MEDICINE_2027, LAST_REVIEWED } from '@/lib/guide/shared';
import { breadcrumbLd, faqLd, pageMeta } from '@/lib/site/seo';

export const metadata = pageMeta({
  title: 'Getting into medicine or dentistry: a guide for parents (Australia, NZ and UK)',
  description:
    'How medical and dental school entry works in Australia, New Zealand and the UK, what the tests cost, a year-by-year timeline, and practical ways to help your child prepare for the UCAT, interviews and Casper without adding pressure.',
  path: '/parents',
});

const PATHS = [
  {
    t: 'Australia',
    b: 'Most school leavers apply to undergraduate or provisional-entry medicine in their final school year, with a high ATAR, the UCAT ANZ (sat in July or early August) and an interview, usually an MMI. Others study a degree first and apply to graduate-entry medicine with the GAMSAT.',
    href: '/medical-schools/australia',
  },
  {
    t: 'New Zealand',
    b: 'At Auckland and Otago most students start a first year of health or biomedical science, then apply to medicine on first-year grades, an admissions test (UCAT, or Casper at Auckland from 2028 entry) and an interview. Waikato is graduate entry.',
    href: '/medical-schools/new-zealand',
  },
  {
    t: 'United Kingdom',
    b: 'Students apply through UCAS by mid October, a year before they would start, with predicted A-levels (or equivalent), the UCAT sat over the summer before, a personal statement and then an interview, usually an MMI or panel.',
    href: '/medical-schools/uk',
  },
];

const HELP = [
  { t: 'Help them start early, not hard', b: 'Short, regular practice works better than cramming. 30 to 45 minutes of timed questions on most days, over 8 to 12 weeks, is a common pattern for the UCAT.' },
  { t: 'Protect the routine', b: 'A quiet spot and a fixed time each day matter more than extra hours. Full mocks need about two uninterrupted hours.' },
  { t: 'Be the interviewer', b: 'Read out an MMI or Casper prompt, time them and listen. You don’t need to know the “right” answer: ask “why?” and “what else could you do?”.' },
  { t: 'Help them get real experience', b: 'Volunteering, work in care or health settings and part-time jobs all give them stories to reflect on in interviews. Our experience planner helps them track it.' },
  { t: 'Keep the dates', b: 'Test bookings, concession deadlines and applications come early. The free Pathway Planner compares schools, builds a dated plan with calendar reminders before each deadline, and makes a summary page you can keep.' },
  { t: 'Watch for burnout', b: 'Entry is competitive and many strong students apply more than once. Keep perspective, and keep sleep, sport and friends in the week.' },
];

const PARENT_FAQS = [
  { q: 'How much does it cost to apply to medicine?', a: `The UCAT ANZ costs ${TESTS.ucat.fees[0]}. UCAT (UK) is ${TESTS['ucat-uk'].fees[0]}, with a bursary for eligible students. Casper has a base fee plus a fee per program. Add application centre fees in Australia and any interview travel. Prep is optional: PracXAM has a free plan, and passes are one-off payments.` },
  { q: 'Does my child need paid prep to get in?', a: 'No. Plenty of students get in with free official practice material and good habits. Good prep builds the skills each test measures (reading speed, mental maths, judgement), gives realistic practice under test conditions, and teaches interview answers your child can adapt to any question. Start with the free plan and see whether it helps before paying.' },
  { q: 'Can I buy a pass for my child?', a: 'Yes. On the pricing page choose “My child or someone else”. You pay with your own email, no account needed, and get a code. Your child redeems it on their own account and the pass starts that day.' },
  { q: 'Will PracXAM tell us their chances?', a: 'No. Score estimates are estimates, and no prep provider can promise an offer. What you can see is whether practice scores are trending up and which areas need work.' },
  { q: 'Is my child’s data safe?', a: 'We collect only what the site needs, never sell it and show no ads. Your child can delete their account, practice history and interview recordings at any time. Under 16s should ask a parent before signing up.' },
];

export default function ParentsPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['For parents', '/parents']]), faqLd(PARENT_FAQS)]} />
      <section className="pt-12 md:pt-16 pb-10">
        <div className="container-px max-w-5xl">
          <Crumbs items={[{ href: '/', label: 'Home' }, { label: 'For parents' }]} />
          <p className="section-eyebrow">For parents · Australia, New Zealand, UK</p>
          <h1 className="hero-title max-w-3xl !mb-4">Getting into medicine or dentistry: <span className="hl">a guide for parents</span>.</h1>
          <p className="hero-sub !max-w-2xl !mb-6">
            The rules differ in every country and at every school, and the key dates come earlier than most families expect.
            Here is how it works, what it costs and how you can help, in plain English.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/pathway" className="btn btn-navy">Open the free Pathway Planner</Link>
            <Link href="/pricing" className="btn btn-outline">See prices</Link>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-surface border-y border-line">
        <div className="container-px max-w-5xl">
          <h2 className="section-title !mb-6">How entry works</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {PATHS.map((p) => (
              <Link key={p.t} href={p.href} className="panel p-6 flex flex-col hover:border-navy transition-colors">
                <h3 className="font-display text-[1.4rem] font-semibold text-navy mb-2">{p.t}</h3>
                <p className="text-[15px] text-ink-soft leading-relaxed flex-grow">{p.b}</p>
                <span className="mt-4 text-[14.5px] font-semibold text-navy underline decoration-line-strong underline-offset-4">Every school, side by side →</span>
              </Link>
            ))}
          </div>
          <p className="text-ink-soft mt-6 max-w-3xl">
            Most applicants face three hurdles: academic results, an aptitude test (UCAT, GAMSAT or Casper) and an interview. Each
            school weights them differently, which is why the{' '}
            <Link href="/pathway" className="underline decoration-line-strong underline-offset-2">Pathway Planner</Link> lists the rules school by school.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container-px max-w-5xl">
          <h2 className="section-title !mb-6">What the tests cost</h2>
          <dl className="divide-y divide-line border-y border-line">
            {(['ucat', 'ucat-uk', 'casper', 'gamsat'] as const).map((id) => (
              <div key={id} className="grid sm:grid-cols-[170px_1fr] gap-1 sm:gap-6 py-4">
                <dt className="font-semibold text-navy">{TESTS[id].name}</dt>
                <dd className="text-ink-soft leading-relaxed">{TESTS[id].fees.join('. ')}.</dd>
              </div>
            ))}
            <div className="grid sm:grid-cols-[170px_1fr] gap-1 sm:gap-6 py-4">
              <dt className="font-semibold text-navy">The degree</dt>
              <dd className="text-ink-soft leading-relaxed">In Australia, {CSP_MEDICINE_2027}. NZ and UK fees vary by school and residency: see each school in the planner.</dd>
            </div>
          </dl>
          <p className="text-[13.5px] text-ink-muted mt-4">From official test and university pages, last reviewed {LAST_REVIEWED}. Fees change each year, so check before booking.</p>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-surface border-y border-line">
        <div className="container-px max-w-5xl">
          <h2 className="section-title !mb-6">How you can help</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
            {HELP.map((h) => (
              <div key={h.t} className="border-t-2 border-navy pt-4">
                <h3 className="text-[1.1rem] font-semibold text-navy mb-2">{h.t}</h3>
                <p className="text-[15px] text-ink-soft leading-relaxed">{h.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HowWeMakeIt />

      <Faqs items={PARENT_FAQS} title="Questions parents ask" />
      <RelatedLinks
        items={[
          { href: '/pathway', label: 'Pathway Planner', sub: 'Every school, every date' },
          { href: '/ucat', label: 'UCAT guide', sub: 'The four subtests explained' },
          { href: '/mmi', label: 'MMI practice', sub: 'What interviews look like' },
          { href: '/pricing', label: 'Pricing', sub: 'Free plan and one-off passes' },
        ]}
      />
      <GuideCta />
    </>
  );
}
