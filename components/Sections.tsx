// Landing page sections below the hero.
// Numbers here are rounded down from the live bank (Dec 2026). Update them when
// the bank changes: UCAT = UCAT_BANK_SIZE in lib/site/stats.ts, MMI = NZ + AU
// + UK stations with status 'live' in lib/mmi/data (209 in Dec 2026; staging not counted), Casper = scenarios in lib/casper, schools = AU/NZ + UK in lib/guide.
import Link from 'next/link';
import Logo from './Logo';
import SampleQuestion from './SampleQuestion';
import RegionSwitch from './RegionSwitch';
import { TRACKS } from '@/lib/site/tracks';
import { UCAT_BANK_SIZE } from '@/lib/site/stats';

export function Stats() {
  const stats = [
    { num: UCAT_BANK_SIZE, label: 'realistic UCAT questions, every one explained' },
    { num: '200+', label: 'MMI stations with answer guides: AU, NZ and UK' },
    { num: '66', label: 'Casper-style scenarios' },
    { num: '75+', label: 'medical and dental schools in the free planner' },
  ];
  return (
    <div className="border-y border-line bg-surface">
      <dl className="container-px grid grid-cols-2 md:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`py-7 ${i % 2 ? 'pl-5' : 'pr-5'} md:px-6 md:first:pl-0 ${i > 0 ? 'md:border-l' : ''} ${i % 2 ? 'border-l md:border-l' : ''} ${i > 1 ? 'border-t md:border-t-0' : ''} border-line`}>
            <dd className="num text-[clamp(1.6rem,3vw,2.2rem)] font-semibold text-navy leading-none">{s.num}</dd>
            <dt className="text-[13.5px] text-ink-soft mt-2">{s.label}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Tracks() {
  const live = TRACKS.filter((t) => t.status === 'live');
  const planned = TRACKS.filter((t) => t.status === 'planned');
  return (
    <section className="py-20 md:py-28">
      <div className="container-px">
        <div className="mb-12 md:mb-16 grid md:grid-cols-[1fr_1fr] gap-6 items-end">
          <div>
            <p className="section-eyebrow">What&apos;s inside</p>
            <h2 className="section-title">Every test between you and an offer.</h2>
          </div>
          <p className="section-sub md:pb-2">
            Getting into medicine or dentistry means an aptitude test, an interview and, more and more, Casper. PracXAM trains the
            skills behind each one, gives you realistic practice, and teaches you something from every answer.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {live.map((t) => (
            <article key={t.id} id={t.id} className="panel p-6 md:p-7 flex flex-col scroll-mt-24">
              <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-teal-deep mb-4">{t.tag}</p>
              <h3 className="font-display text-[1.6rem] leading-tight font-semibold text-navy mb-3">{t.title}</h3>
              <p className="text-[15px] text-ink-soft leading-relaxed mb-5">{t.blurb}</p>
              <ul className="flex-grow mb-6 border-t border-line">
                {t.points.map((p) => (
                  <li key={p} className="py-2.5 border-b border-line text-[14.5px] text-ink flex gap-3">
                    <span className="text-teal font-mono" aria-hidden="true">—</span>
                    {p}
                  </li>
                ))}
                {t.sections?.map((sec) => (
                  <li key={sec.label} className="border-b border-line pb-1">
                    <p className="font-mono text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted pt-3 pb-1">{sec.label}</p>
                    <ul>
                      {sec.points.map((p) => (
                        <li key={p} className="py-1.5 text-[14.5px] text-ink flex gap-3">
                          <span className="text-teal font-mono" aria-hidden="true">—</span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
                {t.soon?.map((p) => (
                  <li key={p} className="py-2.5 border-b border-line text-[14.5px] text-ink-muted flex gap-3 items-baseline">
                    <span className="font-mono" aria-hidden="true">—</span>
                    <span className="flex-1">{p}</span>
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider bg-mark text-navy px-1.5 py-0.5 rounded-sm">Coming</span>
                  </li>
                ))}
              </ul>
              <Link href="/sign-up" className="text-[15px] font-semibold text-navy underline decoration-line-strong underline-offset-4 hover:decoration-navy self-start">
                {t.cta} →
              </Link>
            </article>
          ))}
        </div>
        {planned.length > 0 && (
          <div className="mt-5 rounded-lg border border-dashed border-line-strong px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
            <span className="font-mono text-[12px] font-semibold uppercase tracking-wider text-ink-muted">On the roadmap</span>
            {planned.map((t) => (
              <p key={t.id} className="text-[15px] text-ink-soft">
                <span className="font-semibold text-navy">{t.title}.</span> {t.blurb}
              </p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function Method() {
  const steps = [
    { n: '1', t: 'Build the skills', b: 'Train reading speed, comprehension and mental maths, and learn a framework for every question type.' },
    { n: '2', t: 'Practise for real', b: 'Realistic UCAT questions sourced from past papers in timed sets, then full mocks under simulated test conditions, with an estimated score per subtest.' },
    { n: '3', t: 'Learn from every mistake', b: 'Answers show the method and why each wrong option is wrong, so you can solve the next question like it.' },
    { n: '4', t: 'Fix your weak spots', b: 'Misses come back until you get them right, and topic analytics show what is still costing you marks.' },
  ];
  return (
    <section className="py-20 md:py-24 bg-surface border-y border-line">
      <div className="container-px">
        <p className="section-eyebrow">How it works</p>
        <h2 className="section-title max-w-2xl">Skills, practice, feedback. Then again.</h2>
        <ol className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
          {steps.map((s) => (
            <li key={s.n} className="border-t-2 border-navy pt-5">
              <span className="num text-[13px] text-ink-muted">Step {s.n}</span>
              <h3 className="text-[1.15rem] font-semibold text-navy mt-1.5 mb-2">{s.t}</h3>
              <p className="text-[15px] text-ink-soft leading-relaxed">{s.b}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SampleSection() {
  return (
    <section id="sample" className="py-20 md:py-28 scroll-mt-16">
      <div className="container-px grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-28">
          <p className="section-eyebrow">Try one</p>
          <h2 className="section-title">A Verbal Reasoning question.</h2>
          <p className="section-sub">
            True, False or Can&apos;t Tell. Pick one and you&apos;ll see the reasoning, including why the other two
            are wrong. Every question on PracXAM is explained this way.
          </p>
        </div>
        <SampleQuestion />
      </div>
    </section>
  );
}

export function Regions() {
  return (
    <section className="py-20 md:py-24 bg-surface border-y border-line">
      <div className="container-px grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-start">
        <div>
          <p className="section-eyebrow">UK or ANZ</p>
          <h2 className="section-title">Set up for where you&apos;re applying.</h2>
          <p className="section-sub">
            The UCAT runs on the same timings in both regions. Interviews and Casper differ more. Here is what
            PracXAM covers for each.
          </p>
        </div>
        <RegionSwitch />
      </div>
    </section>
  );
}

export function Parents() {
  const points = [
    { t: 'Start free, pay once', b: 'The free account is a real study plan. If your child wants more, a pass is one payment that lasts until their test or last interview. It never renews, and you can buy it as a gift code without an account.' },
    { t: '14-day refund', b: 'Change your mind within 14 days of buying and you get your money back in full.' },
    { t: 'See their plan', b: 'The free Pathway Planner compares schools, builds a dated plan with calendar reminders before each deadline, and makes a one-page summary your child can share with you.' },
    { t: 'Facts you can check', b: 'Every entry requirement links to the university\'s own page, with the date we last checked it. Score estimates are labelled as estimates.' },
    { t: 'No ads, no data selling', b: 'We collect only what the site needs, never sell it, and your child can delete their account and recordings at any time.' },
  ];
  return (
    <section id="parents" className="py-20 md:py-24 scroll-mt-16">
      <div className="container-px grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-start">
        <div>
          <p className="section-eyebrow">For parents</p>
          <h2 className="section-title">Helping your child get into medicine or dentistry?</h2>
          <p className="section-sub">
            Entry is competitive and the rules differ at every school. PracXAM gives your child structured practice for each step,
            and gives you a clear view of the plan, without a subscription.
          </p>
          <div className="flex gap-3 flex-wrap mt-6">
            <Link href="/pricing" className="btn btn-navy">See prices</Link>
            <Link href="/parents" className="btn btn-outline">Read the parent guide</Link>
          </div>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          {points.map((p) => (
            <div key={p.t} className="grid sm:grid-cols-[190px_1fr] gap-1 sm:gap-6 py-4">
              <dt className="font-semibold text-navy">{p.t}</dt>
              <dd className="text-ink-soft leading-relaxed">{p.b}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// Process facts only. Keep each line true: update it if the review process changes.
export function HowWeMakeIt() {
  const items = [
    { t: 'Every question checked', b: 'In December 2026 we solved every live UCAT question again, fixed or retired the ones that failed, and wrote explanations that say why each wrong option is wrong.' },
    { t: 'Interview guides reviewed', b: 'MMI answer guides are fact-checked against a written rubric (law, ethics and local health context) before a station goes live.' },
    { t: 'Sources you can open', b: 'Every entry requirement, date and fee in the Pathway Planner links to the official page, with the date we last checked it.' },
    { t: 'Independent', b: 'PracXAM Ltd is not affiliated with the UCAT Consortium, Acuity Insights or any university. Score estimates are always labelled as estimates.' },
  ];
  return (
    <section id="how-we-make-it" className="py-16 md:py-20 scroll-mt-16">
      <div className="container-px">
        <p className="section-eyebrow">How PracXAM is made</p>
        <h2 className="section-title max-w-2xl">Built to be checked, not just trusted.</h2>
        <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
          {items.map((i) => (
            <div key={i.t} className="border-t-2 border-navy pt-4">
              <h3 className="text-[1.1rem] font-semibold text-navy mb-2">{i.t}</h3>
              <p className="text-[15px] text-ink-soft leading-relaxed">{i.b}</p>
            </div>
          ))}
        </div>
        <p className="text-ink-soft mt-8">
          Spot a mistake or have a question? Email <a href="mailto:hello@pracxam.com" className="underline underline-offset-4">hello@pracxam.com</a>.
        </p>
      </div>
    </section>
  );
}

export const HOME_FAQS = [
  { q: 'What does PracXAM cover?', a: 'Medicine and dentistry entry, start to finish: the UCAT (Verbal Reasoning, Decision Making, Quantitative Reasoning, Situational Judgement), multiple mini interviews (MMI), Casper-style scenarios, and skills trainers such as speed reading. GAMSAT for graduate entry is on the roadmap. Abstract Reasoning was dropped from the UCAT from 2025, so we dropped it too.' },
  { q: 'When should I start UCAT prep?', a: 'Most people do best with 8 to 12 weeks of steady practice. Short daily sessions beat weekend cramming. Start with a timed set to get a baseline, then let the weak-spot drills tell you where to spend time.' },
  { q: 'Is this the official Casper test?', a: 'No. Casper is run by Acuity Insights. Our scenarios are original and follow the published format: video and typed responses on the same timings. They are practice, not a prediction of your Casper result.' },
  { q: 'How is this different from Medify or MedEntry?', a: 'We cover UCAT, MMI and Casper in one place, with Australian, New Zealand and UK interview editions and a free planner for every medical and dental school. You pay once per season instead of a subscription. Explanations show the method and why each wrong option is wrong, and practice is built for short sessions on your phone.' },
  { q: 'I am a parent. What am I paying for?', a: 'Nothing, to start. The free account includes daily UCAT questions, a full mock, MMI stations and the full Pathway Planner. If your child wants more, a pass is a single payment that lasts until their test or last interview. It never renews, you can buy it as a gift code without an account, and you can get a full refund within 14 days.' },
  { q: 'Is there a subscription?', a: 'No. Every pass is a one-off payment with an end date. Nothing renews and there is no card on file.' },
  { q: 'Are the score estimates accurate?', a: 'They are estimates. There is no official table for turning raw marks into scaled UCAT scores, so treat them as a trend line, not a promise.' },
  { q: 'Can I use it on my phone?', a: 'Yes. Everything works on a phone, including timed sets, mocks and MMI practice.' },
];

export function Faq() {
  return (
    <section id="faq" className="py-20 md:py-28 scroll-mt-16">
      <div className="container-px grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
        <div>
          <p className="section-eyebrow">FAQ</p>
          <h2 className="section-title">Before you sign up.</h2>
          <p className="section-sub">
            Something else? Email <a href="mailto:hello@pracxam.com" className="underline underline-offset-4">hello@pracxam.com</a>.
          </p>
        </div>
        <div className="border-t border-line">
          {HOME_FAQS.map((f) => (
            <details key={f.q} className="faq-item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Diagnostics({ asPage = false }: { asPage?: boolean }) {
  const H = asPage ? 'h1' : 'h2';
  const cards = [
    {
      href: '/diagnostic/ucat',
      tag: 'UCAT · about 20 min',
      title: 'Free UCAT diagnostic',
      body: 'Timed questions across Verbal Reasoning, Decision Making, Quantitative Reasoning and Situational Judgement. See your result for each subtest and the topics costing you the most marks.',
    },
    {
      href: '/diagnostic/interview',
      tag: 'MMI + Casper-style · about 20 min',
      title: 'Free interview diagnostic',
      body: 'Two timed MMI stations and two Casper-style scenarios. Check each answer against what strong looks like and get a breakdown of your interview skills.',
    },
  ];
  return (
    <section id="diagnostic" className="py-16 md:py-20 bg-surface border-b border-line scroll-mt-16">
      <div className="container-px">
        <div className="max-w-2xl mb-8">
          <p className="section-eyebrow">Not sure where to start?</p>
          <H className="section-title">Find your weak spots first. Free, no account.</H>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {cards.map((c) => (
            <Link key={c.href} href={c.href} className="panel p-6 md:p-7 flex flex-col hover:border-navy transition-colors">
              <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-teal-deep mb-3">{c.tag}</p>
              <h3 className="font-display text-[1.5rem] leading-tight font-semibold text-navy mb-2">{c.title}</h3>
              <p className="text-[15px] text-ink-soft leading-relaxed mb-5 flex-grow">{c.body}</p>
              <span className="font-semibold text-navy">Start the diagnostic →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="bg-navy text-white">
      <div className="container-px py-16 md:py-20 grid md:grid-cols-[1.4fr_1fr] gap-8 items-end">
        <h2 className="text-white leading-[1.05]" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)' }}>
          Build the skills. Practise for real. Get the offer.
        </h2>
        <div className="md:justify-self-end">
          <Link href="/sign-up" className="btn btn-large bg-white text-navy hover:bg-mark">Start practising free</Link>
          <p className="text-white/60 text-[13.5px] mt-3">Free account. No card.</p>
        </div>
      </div>
    </section>
  );
}

// Crawlable links to every public guide, on every public page.
const FOOTER_GUIDES = [
  { href: '/diagnostic/ucat', label: 'Free UCAT diagnostic' },
  { href: '/diagnostic/interview', label: 'Free interview diagnostic' },
  { href: '/ucat', label: 'UCAT guide' },
  { href: '/ucat/verbal-reasoning', label: 'Verbal Reasoning' },
  { href: '/ucat/decision-making', label: 'Decision Making' },
  { href: '/ucat/quantitative-reasoning', label: 'Quantitative Reasoning' },
  { href: '/ucat/situational-judgement', label: 'Situational Judgement' },
  { href: '/mmi', label: 'MMI practice' },
  { href: '/casper', label: 'Casper test' },
  { href: '/medical-schools/australia', label: 'Medical schools in Australia' },
  { href: '/medical-schools/new-zealand', label: 'Medical schools in NZ' },
  { href: '/medical-schools/uk', label: 'UK medical schools' },
  { href: '/dental-schools/australia', label: 'Dental schools in Australia' },
  { href: '/dental-schools/new-zealand', label: 'Dentistry in NZ' },
  { href: '/dental-schools/uk', label: 'UK dental schools' },
];

export function Footer() {
  return (
    <footer className="py-10 border-t border-line">
      <div className="container-px flex flex-col md:flex-row md:justify-between md:items-start gap-6">
        <div>
          <Logo />
          <p className="text-[13px] text-ink-muted mt-3 max-w-md leading-relaxed">
            UCAT is a trademark of the UCAT Consortium. Casper is a trademark of Acuity Insights. PracXAM is
            independent and not affiliated with either.
          </p>
        </div>
        <nav aria-label="Guides" className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-1.5 text-[14px] text-ink-soft">
          {FOOTER_GUIDES.map((g) => <Link key={g.href} href={g.href} className="hover:text-navy">{g.label}</Link>)}
        </nav>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-ink-soft">
          <Link href="/pathway" className="hover:text-navy">Pathway Planner</Link>
          <Link href="/parents" className="hover:text-navy">For parents</Link>
          <Link href="/pricing" className="hover:text-navy">Pricing</Link>
          <Link href="/#faq" className="hover:text-navy">FAQ</Link>
          <a href="mailto:hello@pracxam.com" className="hover:text-navy">Contact</a>
          <Link href="/privacy" className="hover:text-navy">Privacy</Link>
          <Link href="/terms" className="hover:text-navy">Terms</Link>
        </div>
        <div className="text-[13px] text-ink-muted">© 2026 PracXAM Ltd. Medicine and dentistry entry prep.</div>
      </div>
    </footer>
  );
}

export function EntryGuide() {
  const items = [
    { t: '1. Compare schools', b: 'Every medical and dental school in Australia, New Zealand and the UK, side by side: prerequisites, ATAR or A-level offers with IB and NCEA equivalents, tests, interviews, deadlines and costs.', href: '/pathway', cta: 'Compare schools' },
    { t: '2. Build your plan', b: 'Add your schools and get a dated plan for your year, a checklist per school and links to every portal. Save it free and pick it up on any device.', href: '/pathway?view=plan', cta: 'Build my plan' },
    { t: '3. Stay on track', b: 'Add your plan to your phone calendar for reminders a week and a day before each deadline. Plan your experiences and get help with your personal statement.', href: '/pathway/experiences', cta: 'Plan my experiences' },
  ];
  return (
    <section id="guide" className="py-20 md:py-24 scroll-mt-16">
      <div className="container-px">
        <div className="mb-10 grid md:grid-cols-[1fr_1fr] gap-6 items-end">
          <div>
            <p className="section-eyebrow">Pathway Planner · Free</p>
            <h2 className="section-title">Your own coach and navigator for getting in.</h2>
          </div>
          <p className="section-sub md:pb-2">
            Entry rules differ at every medical and dental school. The Pathway Planner helps you compare them, shows every requirement
            and deadline, then builds a plan to get there and reminds you as dates come up. Every figure links to its source.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {items.map((i) => (
            <Link key={i.href} href={i.href} className="panel p-6 flex flex-col hover:border-navy transition-colors">
              <h3 className="font-display text-[1.4rem] font-semibold text-navy mb-2">{i.t}</h3>
              <p className="text-[15px] text-ink-soft leading-relaxed mb-5 flex-grow">{i.b}</p>
              <span className="text-[15px] font-semibold text-navy underline decoration-line-strong underline-offset-4">{i.cta} →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
