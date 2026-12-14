import { pageMeta } from '@/lib/site/seo';
import Link from 'next/link';
import { Suspense } from 'react';
import Pathway from '@/components/guide/Pathway';
import Fold from '@/components/guide/Fold';
import { Disclaimer, GuideCta } from '@/components/guide/Bits';
import { ENTRY_HELP, ENTRY_LABEL, SCHOOLS, allPrograms } from '@/lib/guide/schools';
import { ALEVEL_TABLE, CSP_MEDICINE_2027, CSP_SOURCE, EQUIV_SOURCES, GEMSAS_DATES, IB_TABLE, NCEA_NOTE, PORTALS, TESTS } from '@/lib/guide/shared';
import { MONTHS } from '@/lib/guide/planner';
import type { EntryType } from '@/lib/guide/types';
import { COUNTRY_PAGES, DENTAL_COUNTRY_PAGES } from '@/lib/site/countries';

export const metadata = pageMeta({
  title: 'Pathway Planner: getting into medicine and dentistry in Australia, New Zealand and the UK | PracXAM',
  description:
    "Free Pathway Planner for medicine and dentistry in Australia, NZ and the UK: compare every medical and dental school's requirements, tests and deadlines, then build a saved plan with calendar reminders.",
  path: '/pathway',
});

const ENTRY_ORDER: EntryType[] = ['undergrad', 'provisional', 'graduate'];
const link = 'underline decoration-line-strong underline-offset-2 hover:decoration-navy';

export default function GuidePage() {
  const programs = allPrograms();
  const ucat = TESTS.ucat;
  const gamsat = TESTS.gamsat;
  const steps = [
    { n: '1', t: 'Compare schools', b: 'Choose a country (and a state or region in Australia and the UK). Each school shows the four things that matter first.' },
    { n: '2', t: 'Add them to your plan', b: 'Tap Add to my plan. You get your own deadlines, a checklist and where to apply. Save it free for calendar reminders.' },
    { n: '3', t: 'Prepare', b: 'Most schools rank you on a test and an interview. Practise both on PracXAM.', href: '/sign-up' },
  ];
  return (
    <>
      <section className="pt-12 md:pt-16 pb-8">
        <div className="container-px">
          <p className="section-eyebrow">Pathway Planner · Free · No sign-in</p>
          <h1 className="hero-title max-w-3xl !mb-4">Getting into <span className="hl">medicine</span> or <span className="hl">dentistry</span> in Australia, New Zealand and the UK.</h1>
          <p className="hero-sub !max-w-2xl !mb-8">Like having your own coach and navigator. Compare schools, see every requirement and deadline, then build a plan to get there. Save it free and add it to your calendar for reminders before each deadline. Every figure links to the university&apos;s own page.</p>
          <ol className="grid grid-cols-3 gap-3 md:gap-4">
            {steps.map((s) => (
              <li key={s.n} className="border-t-2 border-navy pt-3">
                <span className="num text-[12.5px] text-ink-muted">Step {s.n}</span>
                <h2 className="text-[1.05rem] font-semibold text-navy mt-0.5">
                  {s.href ? <Link href={s.href} className={link}>{s.t}</Link> : s.t}
                </h2>
                <p className="hidden md:block text-[14.5px] text-ink-soft leading-relaxed mt-1">{s.b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pb-14">
        <div className="container-px">
          <Suspense fallback={<div className="panel p-6 text-ink-muted">Loading…</div>}>
            <Pathway />
          </Suspense>
          <div className="mt-8"><Disclaimer compact /></div>
          <p className="text-[14px] text-ink-muted mt-4">
            {SCHOOLS.length} universities, {programs.length} programs. Spotted an out-of-date figure?{' '}
            <a href="mailto:hello@pracxam.com?subject=Pathway%20Planner" className={link}>Tell us</a>.
          </p>
        </div>
      </section>

      <section className="py-14 md:py-16 bg-surface border-y border-line">
        <div className="container-px max-w-4xl">
          <p className="section-eyebrow">The basics</p>
          <h2 className="section-title !text-[clamp(1.7rem,3vw,2.3rem)]">New to this? Start here.</h2>
          <div className="mt-4 border-t border-line">
            <Fold id="entry-types" title="Undergraduate, provisional or graduate?" hint="The three ways into medicine">
              <div className="grid md:grid-cols-3 gap-5">
                {ENTRY_ORDER.map((e) => (
                  <div key={e}>
                    <h3 className="font-semibold text-navy mb-1">{ENTRY_LABEL[e]}</h3>
                    <p className="text-[14.5px] text-ink-soft leading-relaxed">{ENTRY_HELP[e]}</p>
                    <p className="text-[14px] text-ink-muted mt-1">
                      {e === 'undergrad' && 'Usually UCAT + high ATAR + interview. In NZ you apply after a first year at Auckland or Otago.'}
                      {e === 'provisional' && 'You keep your place if you hit a set GPA in your bachelor\'s. UQ, Griffith, UWA, Flinders, Sydney.'}
                      {e === 'graduate' && 'Usually GAMSAT + GPA + interview, mostly through GEMSAS. Any degree can work.'}
                    </p>
                  </div>
                ))}
              </div>
            </Fold>

            <Fold id="tests" title="UCAT, GAMSAT and Casper" hint="What they are, when, and what they cost">
              <div className="grid md:grid-cols-3 gap-5">
                {[ucat, gamsat, TESTS.casper, TESTS['ucat-uk'], TESTS['gamsat-uk']].map((t) => (
                  <div key={t.id}>
                    <h3 className="font-semibold text-navy mb-1">{t.name}</h3>
                    <p className="text-[14px] text-ink-soft leading-relaxed mb-2">{t.what}</p>
                    {t.keyDates.length > 0 && (
                      <ul className="text-[13.5px] space-y-0.5 mb-2">
                        {[...t.keyDates].sort((a, b) => a.yearOffset - b.yearOffset || a.month - b.month).map((d) => (
                          <li key={d.id}><span className="num text-navy">{d.approx || !d.day ? '' : d.day + ' '}{MONTHS[d.month - 1]} {t.cycle + d.yearOffset}</span> · {d.label}</li>
                        ))}
                      </ul>
                    )}
                    <p className="text-[13.5px] text-ink">{t.fees[0]}</p>
                    <p className="text-[13px] text-ink-muted mt-1">{t.validity}</p>
                    <p className="text-[13px] mt-2">
                      <a href={t.url} target="_blank" rel="noopener noreferrer" className={link}>Official site ↗</a>
                      <span className="text-ink-muted"> · checked {t.lastChecked}</span>
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-[14px] text-ink-soft mt-4">
                UCAT ANZ {ucat.cycle + 1}: testing 1 July to 5 August {ucat.cycle + 1}, for {ucat.cycle + 2} entry. GAMSAT March {gamsat.cycle}: registrations close 25 January {gamsat.cycle}.
              </p>
            </Fold>

            <Fold id="apply" title="Where applications go" hint="UAC, VTAC, QTAC, SATAC, TISC, GEMSAS, NZ universities and UCAS">
              <p className="text-[14.5px] text-ink-soft mb-3">
                Australian school leavers apply through their state&apos;s admissions centre, and some schools add their own form. Most graduate
                programs use GEMSAS ({GEMSAS_DATES.fee}, closes late May). In New Zealand you apply to the university. In the UK everyone applies through UCAS by 15 October, with up to 4 medicine choices.
              </p>
              <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
                {(['uac', 'vtac', 'qtac', 'satac', 'tisc', 'gemsas', 'otago', 'auckland', 'ucas'] as const).map((id) => (
                  <li key={id} className="text-[14px]">
                    <a href={PORTALS[id].url} target="_blank" rel="noopener noreferrer" className={`font-semibold text-navy ${link}`}>{PORTALS[id].name} ↗</a>
                    <span className="block text-ink-muted">{PORTALS[id].what}</span>
                  </li>
                ))}
              </ul>
            </Fold>

            <Fold id="equivalents" title="ATAR, IB, A-levels and NCEA" hint="Rough conversions between qualifications">
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h3 className="font-semibold text-navy mb-2">IB Diploma → ATAR</h3>
                  <table className="w-full text-[13.5px] num">
                    <tbody>{IB_TABLE.map((r) => <tr key={r.ib} className="border-t border-line"><td className="py-0.5">IB {r.ib}</td><td>{r.rank.toFixed(2)}</td></tr>)}</tbody>
                  </table>
                  <p className="text-[12.5px] text-ink-muted mt-1">UAC table, IB sat outside Australia.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-navy mb-2">A-levels → ATAR</h3>
                  <table className="w-full text-[13.5px] num">
                    <tbody>{ALEVEL_TABLE.map((r) => <tr key={r.grades} className="border-t border-line"><td className="py-0.5">{r.grades}</td><td>{r.atar}</td></tr>)}</tbody>
                  </table>
                  <p className="text-[12.5px] text-ink-muted mt-1">UWA table. Above 98 usually needs A* grades.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-navy mb-2">NCEA</h3>
                  <p className="text-[14px] text-ink-soft leading-relaxed">{NCEA_NOTE}</p>
                  <p className="text-[14px] text-ink-soft leading-relaxed mt-2">For Auckland and Otago, NCEA gets you into first year; medicine selection then uses first-year grades plus Casper or UCAT.</p>
                </div>
              </div>
              <p className="text-[13px] mt-3">
                {EQUIV_SOURCES.map((s, i) => <span key={s.url}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>{s.label} ↗</a></span>)}
              </p>
            </Fold>

            <Fold id="jargon" title="Jargon buster" hint="ATAR, CSP, GEMSAS, MMI, rural MM ratings and more">
              <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-[14.5px]">
                {[
                  ['ATAR', 'Australian Tertiary Admission Rank: your Year 12 rank from 0 to 99.95. A selection rank is your ATAR plus any adjustment points.'],
                  ['UCAT ANZ', 'A 2-hour aptitude test most AU undergraduate medicine programs use. You sit it in July or August of the year you apply.'],
                  ['GAMSAT', 'The test for graduate-entry medicine, sat in March or September.'],
                  ['Casper', 'An online test where you respond to everyday scenarios by video and typing. Tests judgement, not knowledge.'],
                  ['MMI', 'Multiple mini interview: several short stations, each with a different scenario or question and interviewer.'],
                  ['Provisional entry', 'You start a bachelor\'s from school with a reserved place in the MD if you keep a set GPA.'],
                  ['GPA', 'Grade point average at university, usually out of 7 in Australia and 9 in New Zealand.'],
                  ['GEMSAS', 'One application form for most Australian graduate-entry medical schools.'],
                  ['UAC, VTAC, QTAC, SATAC, TISC', 'State admissions centres you apply through as a school leaver (NSW/ACT, VIC, QLD, SA/NT, WA).'],
                  ['CSP', 'Commonwealth supported place: the government pays most of the cost and you pay a student contribution, which you can defer with a HECS-HELP loan.'],
                  ['Bonded place', 'A CSP that asks you to work in regional, rural or remote areas for a period after you graduate.'],
                  ['MM 2–7 / RA2–5', 'Ratings for how rural a place is. Most rural pathways need 5 years in a row, or 10 in total, in an MM 2–7 area.'],
                  ['HSFY', 'Health Sciences First Year at Otago: the first year you complete before applying for medicine.'],
                  ['MAPAS / RRAS', 'Auckland\'s admission schemes for Māori and Pacific applicants, and for applicants from regional and rural areas.'],
                ].map(([t, d]) => (
                  <div key={t}>
                    <dt className="font-semibold text-navy">{t}</dt>
                    <dd className="text-ink-soft leading-relaxed">{d}</dd>
                  </div>
                ))}
              </dl>
            </Fold>

            <Fold id="costs" title="What medicine costs" hint="CSP, full fee, NZ fees, tests">
              <ul className="space-y-2 text-[14.5px] text-ink leading-relaxed">
                <li><strong>Australia, government-supported place (CSP):</strong> {CSP_MEDICINE_2027}. You can defer it with a HECS-HELP loan. <a href={CSP_SOURCE.url} target="_blank" rel="noopener noreferrer" className={link}>Source ↗</a></li>
                <li><strong>Bonded places:</strong> some CSP places ask you to work in regional, rural or remote areas after you graduate.</li>
                <li><strong>Full fee:</strong> Bond is full fee (A$35,130 a semester in 2027). International places are full fee.</li>
                <li><strong>New Zealand:</strong> about NZ$20,700 a year for medicine at Auckland and Otago (2027, domestic).</li>
                <li><strong>Tests and applications:</strong> UCAT ANZ A$335 (A$240 concession), GAMSAT A$582, GEMSAS A$275, Casper per school.</li>
              </ul>
            </Fold>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/pathway?view=plan" className="btn btn-navy">Open my plan</Link>
            <Link href="/pathway/templates" className="btn btn-outline">Statement and email templates</Link>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-16">
        <div className="container-px">
          <p className="section-eyebrow">A to Z</p>
          <h2 className="section-title !text-[clamp(1.7rem,3vw,2.3rem)] !mb-6">Every medical and dental school we cover</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {COUNTRY_PAGES.map((c) => (
              <div key={c.slug}>
                <h3 className="font-semibold text-navy mb-2">
                  <Link href={`/medical-schools/${c.slug}`} className={link}>Medical schools in {c.code === 'UK' ? 'the UK' : c.name}</Link>
                </h3>
                {DENTAL_COUNTRY_PAGES.some((d) => d.slug === c.slug) && (
                  <p className="text-[14px] mb-2"><Link href={`/dental-schools/${c.slug}`} className={link}>Dental schools in {c.code === 'UK' ? 'the UK' : c.name}</Link></p>
                )}
                <ul className="space-y-1 text-[14.5px]">
                  {SCHOOLS.filter((sc) => sc.country === c.code)
                    .slice()
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((sc) => (
                      <li key={sc.id}><Link href={`/pathway/${sc.id}`} className="text-ink-soft hover:text-navy">{sc.name}</Link></li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <GuideCta />
    </>
  );
}
