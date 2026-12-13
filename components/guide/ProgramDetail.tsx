// One medicine program, fully expanded. Works in server and client components.
import Link from 'next/link';
import type { Program, School } from '@/lib/guide/types';
import { ENTRY_HELP, ENTRY_LABEL } from '@/lib/guide/schools';
import { NCEA_NOTE, PORTALS, TESTS, alevelFor, ibFor } from '@/lib/guide/shared';
import { MONTHS } from '@/lib/guide/planner';
import { findTemplate } from '@/lib/guide/templates';

const TEST_LABEL: Record<string, string> = { ucat: 'UCAT ANZ', gamsat: 'GAMSAT', casper: 'Casper', psychometric: 'Own psychometric test', none: 'No admissions test' };

export function EntryBadge({ entry }: { entry: Program['entry'] }) {
  const tone = entry === 'undergrad' ? 'bg-teal-soft text-teal-deep' : entry === 'provisional' ? 'bg-mark text-navy' : 'bg-violet-soft text-violet';
  return (
    <span title={ENTRY_HELP[entry]} className={`inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-sm ${tone}`}>
      {ENTRY_LABEL[entry]}
    </span>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid sm:grid-cols-[170px_1fr] gap-1 sm:gap-6 py-3.5 border-t border-line">
      <dt className="font-mono text-[12px] uppercase tracking-wider text-ink-muted pt-0.5">{label}</dt>
      <dd className="text-[15px] text-ink leading-relaxed">{children}</dd>
    </div>
  );
}

function fmtDate(month: number, day: number | undefined, year: number, approx?: boolean) {
  return `${approx || !day ? '' : day + ' '}${MONTHS[month - 1]} ${year}${approx ? ' (approx.)' : ''}`;
}

export default function ProgramDetail({ school, program }: { school: School; program: Program }) {
  const realTests = program.tests.filter((t) => t === 'ucat' || t === 'gamsat' || t === 'casper');
  const templates = program.steps.map((s) => s.templateId).filter((x): x is string => !!x);
  return (
    <article id={program.id} className="panel p-5 md:p-7 scroll-mt-24">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <EntryBadge entry={program.entry} />
        <span className="font-mono text-[12px] text-ink-muted">{school.short} · {school.city}</span>
      </div>
      <h3 className="font-display text-[1.45rem] md:text-[1.6rem] leading-tight font-semibold text-navy mb-4">{program.name}</h3>

      <dl>
        <Row label="Length">{program.length}{program.campus ? ` · ${program.campus}` : ''}</Row>
        <Row label="Admissions test">
          {program.tests.map((t) => TEST_LABEL[t]).join(' + ')}
          {program.testNote && <span className="block text-ink-soft text-[14px] mt-1">{program.testNote}</span>}
        </Row>
        <Row label="Interview">{program.interview}</Row>
        {program.atar && (
          <Row label="ATAR">
            {program.atar.min !== undefined && <span className="num font-semibold text-navy mr-2">{program.atar.min.toFixed(2)}</span>}
            {program.atar.note}
            {program.atar.min !== undefined && (
              <span className="block text-[14px] text-ink-soft mt-1.5">
                Rough equivalents: <strong className="font-semibold">{ibFor(program.atar.min)}</strong> (IB Diploma) · <strong className="font-semibold">{alevelFor(program.atar.min)}</strong> (A-levels) · NCEA: converted by NZQA, no fixed table.{' '}
                <Link href="/guide#equivalents" className="underline decoration-line-strong underline-offset-2">How equivalents work</Link>
              </span>
            )}
          </Row>
        )}
        {program.grades && <Row label="Grades">{program.grades}</Row>}
        <Row label="Prerequisites">
          <ul className="list-disc pl-5 space-y-0.5">{program.prerequisites.map((p) => <li key={p}>{p}</li>)}</ul>
        </Row>
        {program.selection && <Row label="Selection">{program.selection}</Row>}
        <Row label="How to apply">
          <span className="flex flex-wrap gap-2 mb-1">
            {program.applyVia.map((p) => (
              <a key={p} href={PORTALS[p].url} target="_blank" rel="noopener noreferrer" className="btn btn-outline !py-1 !px-2.5 text-[13.5px]">{PORTALS[p].name} ↗</a>
            ))}
          </span>
          {program.applyNote && <span className="block text-[14px] text-ink-soft">{program.applyNote}</span>}
        </Row>
        {program.keyDates.length > 0 && (
          <Row label={`Key dates (${program.cycle} cycle)`}>
            <ul className="space-y-1">
              {program.keyDates.map((d) => (
                <li key={d.id} className="flex gap-3">
                  <span className="num text-[13.5px] text-navy whitespace-nowrap min-w-[112px]">{fmtDate(d.month, d.day, program.cycle + d.yearOffset, d.approx)}</span>
                  <span>{d.label}</span>
                </li>
              ))}
            </ul>
            {realTests.length > 0 && (
              <span className="block text-[14px] text-ink-soft mt-2">
                Plus {realTests.map((t) => TESTS[t].name).join(' and ')} dates: see <Link href="/guide#tests" className="underline decoration-line-strong underline-offset-2">admissions tests</Link>.
                Your own dates: <Link href={`/guide/planner?add=${program.id}`} className="underline decoration-line-strong underline-offset-2">add to the planner</Link>.
              </span>
            )}
          </Row>
        )}
        <Row label="Costs">
          <ul className="list-disc pl-5 space-y-0.5">{program.costs.map((c) => <li key={c}>{c}</li>)}</ul>
        </Row>
        {program.places && <Row label="Places">{program.places}</Row>}
        {program.pathways.length > 0 && (
          <Row label="Pathways">
            <ul className="space-y-2">
              {program.pathways.map((p) => (
                <li key={p.name}>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-teal-deep mr-2">{p.kind}</span>
                  <strong className="font-semibold">{p.name}.</strong> {p.detail}
                </li>
              ))}
            </ul>
          </Row>
        )}
        {templates.length > 0 && (
          <Row label="Templates">
            {templates.map((id) => {
              const t = findTemplate(id);
              return t ? <Link key={id} href={`/guide/templates/${id}`} className="underline decoration-line-strong underline-offset-2 mr-4">{t.title}</Link> : null;
            })}
          </Row>
        )}
        {program.notes?.map((n) => <Row key={n} label="Note">{n}</Row>)}
        <Row label="Sources">
          <ul className="space-y-0.5">
            {program.sources.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2 hover:decoration-navy">{s.label} ↗</a></li>
            ))}
          </ul>
          <span className="block text-[13px] text-ink-muted mt-1.5">Last checked {program.lastChecked}. Always confirm on the university&apos;s own page.</span>
        </Row>
      </dl>

      <PrepNudge program={program} />
    </article>
  );
}

function PrepNudge({ program }: { program: Program }) {
  const items: { href: string; text: string }[] = [];
  if (program.tests.includes('ucat')) items.push({ href: '/sign-up', text: 'Practise UCAT with full mocks' });
  if (/MMI|mini|interview/i.test(program.interview) && !/^No interview/i.test(program.interview)) items.push({ href: '/sign-up', text: 'Train for the MMI' });
  if (program.tests.includes('casper')) items.push({ href: '/sign-up', text: 'Try Casper-style scenarios' });
  if (!items.length) return null;
  return (
    <div className="mt-5 pt-4 border-t border-line flex flex-wrap gap-x-5 gap-y-2 items-center">
      <span className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted">Prepare with PracXAM</span>
      {items.map((i) => (
        <Link key={i.text} href={i.href} className="text-[14.5px] font-semibold text-teal-deep underline decoration-teal/40 underline-offset-4 hover:decoration-teal">{i.text} →</Link>
      ))}
    </div>
  );
}
