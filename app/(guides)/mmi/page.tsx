import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { GuideCta, Crumbs } from '@/components/guide/Bits';
import { Faqs, RelatedLinks } from '@/components/seo/Bits';
import { MMI_FAQS } from '@/lib/site/exams';
import { breadcrumbLd, faqLd, pageMeta } from '@/lib/site/seo';

export const metadata = pageMeta({
  title: 'MMI practice for medicine: station types, sample questions and how to prepare',
  description:
    'MMI prep for medicine in Australia, New Zealand and the UK: every station type, frameworks to approach any question, build your own answers, and timed practice stations with feedback.',
  path: '/mmi',
});

const STATIONS = [
  { t: 'Ethical scenarios', d: 'A dilemma such as confidentiality, consent or allocating scarce resources. Interviewers want balanced reasoning, not a "right" answer.' },
  { t: 'Motivation and insight', d: 'Why medicine, why this school, what a doctor\'s week is really like. Specific experiences beat general statements.' },
  { t: 'Role-play', d: 'An actor plays a patient, friend or colleague. Often breaking bad news or handling an upset person. Listen first.' },
  { t: 'Teamwork and tasks', d: 'Give or follow instructions, or solve a task with another candidate. They watch how you communicate.' },
  { t: 'Current issues in healthcare', d: 'Health equity, workforce, Indigenous and Māori health, AI in medicine. Show you understand both sides.' },
  { t: 'Personal qualities', d: 'Resilience, a mistake you made, a time you led. Use a short story with a clear reflection.' },
];

export default function MmiPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['MMI', '/mmi']]), faqLd(MMI_FAQS)]} />
      <section className="pt-12 md:pt-16 pb-10">
        <div className="container-px max-w-5xl">
          <Crumbs items={[{ href: '/', label: 'Home' }, { label: 'MMI' }]} />
          <p className="section-eyebrow">Medical school interviews</p>
          <h1 className="hero-title max-w-3xl !mb-4">MMI practice that <span className="hl">talks back</span>.</h1>
          <p className="hero-sub !max-w-2xl !mb-6">
            Most medical schools in Australia, New Zealand and the UK interview with multiple mini interviews: a circuit of short
            stations, each with a new interviewer and a new question. Here is what to expect, and how PracXAM helps you build
            answers you can adapt to any question.
          </p>
          <Link href="/sign-up" className="btn btn-navy">Practise an MMI station free</Link>
        </div>
      </section>

      <section className="py-12 bg-surface border-y border-line">
        <div className="container-px max-w-5xl">
          <h2 className="section-title !mb-6">MMI station types</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {STATIONS.map((s) => (
              <div key={s.t}>
                <h3 className="font-semibold text-navy text-[17px]">{s.t}</h3>
                <p className="text-ink-soft">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container-px max-w-4xl">
          <h2 className="section-title !mb-4">Sample station</h2>
          <div className="panel p-6 mb-6">
            <p className="font-mono text-[12px] uppercase tracking-wider text-ink-muted mb-2">Ethics · 2 min reading · 7 min discussion</p>
            <p className="text-[17px] text-navy font-semibold leading-snug">
              You are a GP. A 15-year-old asks you for the contraceptive pill and asks you not to tell her parents. What would you do?
            </p>
          </div>
          <h3 className="font-semibold text-navy mb-2">A strong approach</h3>
          <ol className="space-y-2 text-ink-soft list-decimal pl-5">
            <li><strong className="text-ink">Name the tension.</strong> Her confidentiality and autonomy against her safety and her parents&apos; role.</li>
            <li><strong className="text-ink">Gather what you need to know.</strong> Does she understand the risks and benefits? Is she safe? Is there any sign of coercion or abuse?</li>
            <li><strong className="text-ink">Use the framework.</strong> A competent young person can consent to their own care (Gillick competence in the UK and similar principles in Australia and New Zealand). Encourage her to involve a parent, but do not insist.</li>
            <li><strong className="text-ink">Know the limit.</strong> Confidentiality can be broken if she is at risk of serious harm, and you would tell her that first.</li>
            <li><strong className="text-ink">Close.</strong> Safe sex advice, STI testing, follow-up, and a clear summary of your reasoning.</li>
          </ol>
          <p className="text-ink-soft mt-5">
            On PracXAM you practise every station type, with questions sourced from past interviews. Each station comes
            with a framework and an answer guide like this, a timer that matches your school&apos;s format, and feedback on your
            recorded or typed answer. Stations come in Australian, New Zealand and UK editions.
          </p>
        </div>
      </section>

      <section className="py-12 bg-surface border-y border-line">
        <div className="container-px max-w-4xl">
          <h2 className="section-title !mb-4">How to prepare for your MMI</h2>
          <ul className="space-y-3 text-ink-soft list-disc pl-5">
            <li>Practise <strong className="text-ink">out loud and on a timer</strong>. Answers that sound fine in your head run long when spoken.</li>
            <li>Learn one simple structure per station type, then stop sounding scripted by practising with new prompts.</li>
            <li>Turn your experiences into five or six short stories (situation, what you did, what you learned) you can adapt to many questions. Our <Link href="/pathway/experiences" className="underline decoration-line-strong underline-offset-2">experience planner</Link> helps.</li>
            <li>Read about your school&apos;s values and local health issues: rural workforce, Indigenous and Māori health, NHS pressures.</li>
            <li>Find each school&apos;s interview format in the <Link href="/pathway" className="underline decoration-line-strong underline-offset-2">Pathway Planner</Link>.</li>
          </ul>
        </div>
      </section>

      <Faqs items={MMI_FAQS} title="MMI questions" />
      <RelatedLinks items={[
        { href: '/casper', label: 'Casper test', sub: 'Format and practice' },
        { href: '/ucat', label: 'UCAT guide', sub: 'Four subtests explained' },
        { href: '/pathway/experiences', label: 'Experience planner', sub: 'Build your interview stories' },
        { href: '/pathway', label: 'Pathway Planner', sub: 'Every school\'s interview format' },
      ]} />
      <GuideCta />
    </>
  );
}
