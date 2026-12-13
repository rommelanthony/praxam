import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import GuideExplorer from '@/components/guide/GuideExplorer';
import { Disclaimer, GuideCta } from '@/components/guide/Bits';
import { ENTRY_HELP, ENTRY_LABEL, SCHOOLS, allPrograms } from '@/lib/guide/schools';
import { ALEVEL_TABLE, CSP_MEDICINE_2027, CSP_SOURCE, EQUIV_SOURCES, GEMSAS_DATES, IB_TABLE, NCEA_NOTE, PORTALS, TESTS } from '@/lib/guide/shared';
import { MONTHS } from '@/lib/guide/planner';
import type { EntryType } from '@/lib/guide/types';

export const metadata: Metadata = {
  title: 'Medical school entry guide: Australia and New Zealand | PracXAM',
  description:
    'Free guide to getting into medicine in Australia and New Zealand: ATAR and IB, A-level and NCEA equivalents, prerequisites, UCAT, GAMSAT and Casper, interviews, key dates, how to apply and costs for every medical school.',
};

const ENTRY_ORDER: EntryType[] = ['undergrad', 'provisional', 'graduate'];

export default function GuidePage() {
  const programs = allPrograms();
  const ucat = TESTS.ucat;
  const gamsat = TESTS.gamsat;
  return (
    <>
      <section className="hero !pb-10">
        <div className="container-px">
          <p className="section-eyebrow">Free · No sign-in</p>
          <h1 className="hero-title max-w-3xl">Your guide to getting into <span className="hl">medicine</span> in Australia and New Zealand.</h1>
          <p className="hero-sub !max-w-2xl">
            Pick a country, a state and a university to see what each medical school asks for: subjects, ATAR (with IB, A-level
            and NCEA equivalents), UCAT, GAMSAT or Casper, interviews, key dates, how to apply and what it costs.
          </p>
          <div className="flex flex-wrap gap-3 mb-8">
            <Link href="/guide/planner" className="btn btn-navy btn-large">Build my application plan</Link>
            <Link href="/guide/templates" className="btn btn-outline btn-large">Statement templates</Link>
          </div>
          <p className="num text-[13px] text-ink-muted">{SCHOOLS.length} universities · {programs.length} programs · every entry sourced</p>
        </div>
      </section>

      <section className="pb-16">
        <div className="container-px">
          <div className="mb-6"><Disclaimer /></div>
          <Suspense fallback={<div className="panel p-6 text-ink-muted">Loading the guide…</div>}>
            <GuideExplorer />
          </Suspense>
          <p className="text-[14px] text-ink-muted mt-8">
            UK medical schools are coming next. Missing something or spotted an out-of-date figure?{' '}
            <a href="mailto:hello@pracxam.com?subject=Entry%20guide" className="underline decoration-line-strong underline-offset-2">Tell us</a>.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-surface border-y border-line">
        <div className="container-px">
          <p className="section-eyebrow">Three ways in</p>
          <h2 className="section-title max-w-2xl">Undergraduate, provisional or graduate entry.</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            {ENTRY_ORDER.map((e) => (
              <div key={e} className="border-t-2 border-navy pt-4">
                <h3 className="text-[1.15rem] font-semibold text-navy mb-1.5">{ENTRY_LABEL[e]}</h3>
                <p className="text-[15px] text-ink-soft leading-relaxed mb-2">{ENTRY_HELP[e]}</p>
                <p className="text-[14px] text-ink-muted">
                  {e === 'undergrad' && 'Usually UCAT + high ATAR + interview. In NZ you apply after a first year at Auckland or Otago.'}
                  {e === 'provisional' && 'You keep your place if you hit a set GPA in your bachelor\'s. UQ, Griffith, UWA, Flinders, Sydney.'}
                  {e === 'graduate' && 'Usually GAMSAT + GPA + interview, mostly through GEMSAS. Any degree can work.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="tests" className="py-16 md:py-20 scroll-mt-20">
        <div className="container-px">
          <p className="section-eyebrow">Admissions tests</p>
          <h2 className="section-title">UCAT ANZ, GAMSAT and Casper.</h2>
          <div className="grid lg:grid-cols-3 gap-5 mt-8">
            {[ucat, gamsat, TESTS.casper].map((t) => (
              <article key={t.id} className="panel p-6 flex flex-col">
                <h3 className="font-display text-[1.4rem] font-semibold text-navy mb-2">{t.name}</h3>
                <p className="text-[14.5px] text-ink-soft leading-relaxed mb-4">{t.what}</p>
                {t.keyDates.length > 0 && (
                  <>
                    <p className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-1.5">Dates ({t.cycle} cycle)</p>
                    <ul className="text-[14px] space-y-1 mb-4">
                      {[...t.keyDates].sort((a, b) => a.yearOffset - b.yearOffset || a.month - b.month).map((d) => (
                        <li key={d.id} className="flex gap-3">
                          <span className="num text-navy min-w-[84px]">{d.approx || !d.day ? '' : d.day + ' '}{MONTHS[d.month - 1]} {t.cycle + d.yearOffset}</span>
                          <span>{d.label}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <p className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-1.5">Fees</p>
                <ul className="text-[14px] list-disc pl-5 space-y-0.5 mb-3">{t.fees.map((f) => <li key={f}>{f}</li>)}</ul>
                <p className="text-[13.5px] text-ink-muted mb-4">{t.validity}</p>
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-[13.5px]">
                  <a href={t.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2">Official site ↗</a>
                  {t.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2">{s.label} ↗</a>)}
                </div>
                <p className="text-[12.5px] text-ink-muted mt-2">Last checked {t.lastChecked}</p>
                {t.track && (
                  <Link href="/sign-up" className="mt-4 text-[14.5px] font-semibold text-teal-deep underline decoration-teal/40 underline-offset-4">
                    Practise {t.name === 'UCAT ANZ' ? 'the UCAT' : 'Casper-style scenarios'} on PracXAM →
                  </Link>
                )}
              </article>
            ))}
          </div>
          <p className="text-[14px] text-ink-soft mt-6">
            UCAT ANZ {ucat.cycle + 1}: testing runs 1 July to 5 August {ucat.cycle + 1} for {ucat.cycle + 2} entry (bookings usually open in March).
            GAMSAT March {gamsat.cycle}: registrations close 25 January {gamsat.cycle}.
          </p>
        </div>
      </section>

      <section id="apply" className="py-16 md:py-20 bg-surface border-y border-line scroll-mt-20">
        <div className="container-px grid lg:grid-cols-[0.8fr_1.2fr] gap-10">
          <div>
            <p className="section-eyebrow">How to apply</p>
            <h2 className="section-title">Where applications go.</h2>
            <p className="section-sub">
              In Australia, school leavers apply through their state&apos;s admissions centre, and some schools add their own form.
              Most graduate programs use GEMSAS ({GEMSAS_DATES.fee}, closes late May). In New Zealand you apply to the university.
            </p>
          </div>
          <ul className="grid sm:grid-cols-2 gap-3">
            {(['uac', 'vtac', 'qtac', 'satac', 'tisc', 'gemsas', 'otago', 'auckland'] as const).map((id) => (
              <li key={id} className="panel p-4">
                <a href={PORTALS[id].url} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline decoration-line-strong underline-offset-2">{PORTALS[id].name} ↗</a>
                <p className="text-[14px] text-ink-soft mt-1">{PORTALS[id].what}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="equivalents" className="py-16 md:py-20 scroll-mt-20">
        <div className="container-px">
          <p className="section-eyebrow">Grade equivalents</p>
          <h2 className="section-title max-w-3xl">ATAR, IB, A-levels and NCEA.</h2>
          <p className="section-sub mb-8">Rough guides only. Each university converts qualifications its own way, and tables change every year.</p>
          <div className="grid md:grid-cols-3 gap-5">
            <div className="panel p-5">
              <h3 className="font-semibold text-navy mb-3">IB Diploma → ATAR</h3>
              <table className="w-full text-[14px] num">
                <thead><tr className="text-left text-ink-muted"><th className="font-normal pb-1">IB</th><th className="font-normal pb-1">Rank</th></tr></thead>
                <tbody>{IB_TABLE.map((r) => <tr key={r.ib} className="border-t border-line"><td className="py-1">{r.ib}</td><td>{r.rank.toFixed(2)}</td></tr>)}</tbody>
              </table>
              <p className="text-[12.5px] text-ink-muted mt-2">UAC table for IB sat outside Australia, offers from Aug 2026. IB sat in Australia uses IBAS scores.</p>
            </div>
            <div className="panel p-5">
              <h3 className="font-semibold text-navy mb-3">UK A-levels → ATAR</h3>
              <table className="w-full text-[14px] num">
                <thead><tr className="text-left text-ink-muted"><th className="font-normal pb-1">Grades</th><th className="font-normal pb-1">ATAR</th></tr></thead>
                <tbody>{ALEVEL_TABLE.map((r) => <tr key={r.grades} className="border-t border-line"><td className="py-1">{r.grades}</td><td>{r.atar}</td></tr>)}</tbody>
              </table>
              <p className="text-[12.5px] text-ink-muted mt-2">UWA table. Medicine cut-offs above 98 usually need A* grades; check each school.</p>
            </div>
            <div className="panel p-5">
              <h3 className="font-semibold text-navy mb-3">NCEA → ATAR</h3>
              <p className="text-[14.5px] text-ink-soft leading-relaxed">{NCEA_NOTE}</p>
              <p className="text-[14.5px] text-ink-soft leading-relaxed mt-3">
                For Auckland and Otago you need University Entrance to start first year; selection for medicine is then on your
                first-year grades, MMI and Casper or UCAT, not your NCEA.
              </p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 mt-5 text-[13.5px]">
            {EQUIV_SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2">{s.label} ↗</a></li>)}
          </ul>
        </div>
      </section>

      <section id="costs" className="py-16 md:py-20 bg-surface border-y border-line scroll-mt-20">
        <div className="container-px grid lg:grid-cols-2 gap-10">
          <div>
            <p className="section-eyebrow">Costs</p>
            <h2 className="section-title">What medicine costs.</h2>
          </div>
          <ul className="space-y-4 text-[15.5px] text-ink leading-relaxed">
            <li><strong>Commonwealth supported place (CSP), Australia:</strong> {CSP_MEDICINE_2027}. You can defer it with HECS-HELP. <a href={CSP_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2">Source ↗</a></li>
            <li><strong>Bonded Medical Program:</strong> some CSP places come with a return-of-service obligation in regional, rural or remote areas.</li>
            <li><strong>Full fee:</strong> Bond is full fee (A$35,130 per semester in 2027). Some graduate places and all international places are full fee; check each school.</li>
            <li><strong>New Zealand:</strong> about NZ$20,700 a year for MBChB/MB ChB at Auckland and Otago (2027 domestic).</li>
            <li><strong>Tests and applications:</strong> UCAT ANZ A$335 (concession A$240), GAMSAT A$582, GEMSAS A$275, Casper base fee plus a fee per school.</li>
          </ul>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container-px grid md:grid-cols-2 gap-5">
          <Link href="/guide/planner" className="panel p-6 md:p-7 hover:border-navy transition-colors block">
            <p className="section-eyebrow">Application planner</p>
            <h3 className="font-display text-[1.6rem] font-semibold text-navy mb-2">Your dates, in order.</h3>
            <p className="text-[15px] text-ink-soft">Choose your schools and final year of school. Get a month-by-month timeline, a checklist for each school, portal links and a calendar file.</p>
          </Link>
          <Link href="/guide/templates" className="panel p-6 md:p-7 hover:border-navy transition-colors block">
            <p className="section-eyebrow">Templates</p>
            <h3 className="font-display text-[1.6rem] font-semibold text-navy mb-2">Statements, CV and emails.</h3>
            <p className="text-[15px] text-ink-soft">Scaffolds for personal statements, rural and equity statements, a medicine CV, referee requests and school letters.</p>
          </Link>
        </div>
      </section>

      <GuideCta />
    </>
  );
}
