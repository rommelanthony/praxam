// Parent view: a read-only, printable summary of a student's Pathway Planner plan.
// Built from the URL (?year=&add=) so it can be shared without an account.
import type { Metadata } from 'next';
import Link from 'next/link';
import { buildPlan, MONTHS } from '@/lib/guide/planner';
import { ENTRY_LABEL } from '@/lib/guide/schools';
import { PORTALS } from '@/lib/guide/shared';
import { hasInterview, scoreLine, testsLine } from '@/lib/guide/format';
import { Disclaimer } from '@/components/guide/Bits';
import PrintButton from '@/components/guide/PrintButton';

export const metadata: Metadata = {
  title: { absolute: 'Medicine application plan: summary | PracXAM Pathway Planner' },
  robots: { index: false },
};

const th = 'text-left font-mono text-[11px] uppercase tracking-wider text-ink-muted font-normal py-2 pr-4 align-bottom';
const td = 'py-2.5 pr-4 align-top text-[14.5px] border-t border-line';

export default async function PlanSummaryPage({ searchParams }: { searchParams: Promise<{ year?: string; add?: string }> }) {
  const sp = await searchParams;
  const y = Number(sp.year);
  const year = y >= 2015 && y <= 2045 ? y : new Date().getFullYear();
  const ids = (sp.add ?? '').split(',').filter(Boolean).slice(0, 40);
  const plan = buildPlan(ids, year);
  const upcoming = plan.timeline.filter((t) => !t.past);
  const editHref = `/pathway?view=plan&year=${year}&add=${ids.join(',')}`;

  if (!plan.programs.length) {
    return (
      <section className="py-16">
        <div className="container-px max-w-2xl">
          <h1 className="font-display text-[2rem] font-semibold text-navy mb-2">No schools in this plan</h1>
          <p className="text-ink-soft mb-6">This link doesn&apos;t include any medical schools. Ask for a new link from the Pathway Planner.</p>
          <Link href="/pathway" className="btn btn-navy">Open the Pathway Planner</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="py-10 md:py-14">
      <div className="container-px max-w-5xl">
        <p className="section-eyebrow">Medicine application plan · summary</p>
        <h1 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] font-semibold text-navy leading-tight">Finishing school in {year}</h1>
        <p className="text-ink-soft mt-2 max-w-2xl">
          A read-only summary for parents, carers and careers advisers: the schools, what each one needs, the dates in order and the costs.
        </p>
        <div className="flex flex-wrap gap-2 mt-5 print:hidden">
          <PrintButton />
          <Link href={editHref} className="btn btn-outline">Open the full planner</Link>
        </div>

        <h2 className="font-semibold text-navy text-[1.15rem] mt-10 mb-2">Schools in the plan</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr>
                <th className={th}>School</th><th className={th}>Route</th><th className={th}>Apply · start</th>
                <th className={th}>Score</th><th className={th}>Tests</th><th className={th}>Apply through</th><th className={th}>Cost</th>
              </tr>
            </thead>
            <tbody>
              {plan.programs.map(({ school, program, applyYear, startYear }) => (
                <tr key={program.id} className="break-inside-avoid">
                  <td className={td}><strong className="text-navy">{school.short}</strong><span className="block text-[13px] text-ink-muted">{program.name}</span></td>
                  <td className={td}>{ENTRY_LABEL[program.entry]}<span className="block text-[13px] text-ink-muted">{program.length.replace(/\s*\([^()]*\)$/, '')}</span></td>
                  <td className={`${td} num whitespace-nowrap`}>{applyYear} · {startYear}</td>
                  <td className={td}>{scoreLine(program)}</td>
                  <td className={td}>{testsLine(program)}<span className="block text-[13px] text-ink-muted">{hasInterview(program) ? '+ interview' : 'No interview'}</span></td>
                  <td className={td}>{program.applyVia.map((v) => PORTALS[v].name).join(', ')}</td>
                  <td className={`${td} text-[13.5px]`}>{program.costs[0]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="font-semibold text-navy text-[1.15rem] mt-10 mb-1">Key dates</h2>
        <p className="text-[13px] text-ink-muted mb-3"><span className="num">~</span> = estimate from last year&apos;s dates. Check each school&apos;s page when new dates come out.</p>
        <ol className="space-y-1.5">
          {upcoming.map((t) => (
            <li key={t.key} className="grid grid-cols-[110px_1fr] gap-3 items-baseline break-inside-avoid">
              <span className="num text-[13.5px] text-navy">{t.when.estimated ? '~ ' : ''}{t.when.day && !t.when.estimated ? `${t.when.day} ` : ''}{MONTHS[t.when.month - 1]} {t.when.year}</span>
              <span className="text-[14.5px] leading-snug">{t.label}<span className="text-ink-muted"> · {t.for.join(', ')}</span></span>
            </li>
          ))}
        </ol>

        <h2 className="font-semibold text-navy text-[1.15rem] mt-10 mb-3">What each school asks for</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {plan.programs.map(({ school, program, checklist }) => (
            <div key={program.id} className="panel p-4 break-inside-avoid">
              <h3 className="font-semibold text-navy">{school.short}</h3>
              <ul className="mt-2 space-y-1 text-[14px] text-ink-soft list-disc pl-5">
                {checklist.map((c) => <li key={c.key}>{c.when ? <span className="num text-navy">{c.when.label} · </span> : null}{c.label}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <h2 className="font-semibold text-navy text-[1.15rem] mt-10 mb-2">How you can help</h2>
        <ul className="list-disc pl-5 space-y-1 text-[14.5px] text-ink-soft max-w-3xl">
          <li>Put the test registration and application deadlines in the family calendar. Late fees and missed deadlines are the most common avoidable problem.</li>
          <li>Budget for test fees and application fees early (for example UCAT ANZ A$335, GAMSAT A$582, UCAT UK £70, UCAS £34.50).</li>
          <li>Help collect documents ahead of time: ID, proof of citizenship and, for rural pathways, proof of every address lived at.</li>
          <li>Practise interview questions together. Ask &quot;why medicine?&quot; and follow up with &quot;tell me about a time…&quot;.</li>
        </ul>

        <div className="mt-10"><Disclaimer compact /></div>
      </div>
    </section>
  );
}
