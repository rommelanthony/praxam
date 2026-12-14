'use client';
// One medicine or dentistry program: four key facts up front, everything else behind tabs so
// students aren't hit with the whole page at once.
import { useState } from 'react';
import Link from 'next/link';
import type { Program, School } from '@/lib/guide/types';
import { ENTRY_HELP, ENTRY_LABEL } from '@/lib/guide/schools';
import { PORTALS, TESTS, alevelFor, ibFor } from '@/lib/guide/shared';
import { MONTHS, nextDeadline } from '@/lib/guide/planner';
import { findTemplate } from '@/lib/guide/templates';
import { usePlan } from '@/lib/guide/usePlan';
import { courseInfo, courseOf } from '@/lib/site/courses';
import { TEST_LABEL, scoreLine, testsLine, hasInterview } from '@/lib/guide/format';

export { TEST_LABEL, scoreLine, testsLine, hasInterview };


export function EntryBadge({ entry }: { entry: Program['entry'] }) {
  const tone = entry === 'undergrad' ? 'bg-teal-soft text-teal-deep' : entry === 'provisional' ? 'bg-mark text-navy' : 'bg-violet-soft text-violet';
  return (
    <span title={ENTRY_HELP[entry]} className={`inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-sm ${tone}`}>
      {ENTRY_LABEL[entry]}
    </span>
  );
}

function scoreSub(p: Program): string | undefined {
  const min = p.atar?.min;
  if (min === undefined) return p.grades ? p.grades.split('.')[0] : undefined;
  const eq = `≈ ${ibFor(min).replace('about ', '')}${min <= 98 ? ` · A-levels ${alevelFor(min).replace('about ', '')}` : ''}`;
  return p.atar?.typical ? `${p.atar.typical} · ${eq}` : eq;
}

function Fact({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">{label}</dt>
      <dd className="text-[15px] font-semibold text-navy leading-snug mt-0.5">{value}</dd>
      {sub && <dd className="text-[12.5px] text-ink-muted leading-snug mt-0.5">{sub}</dd>}
    </div>
  );
}

const TABS = ['Requirements', 'Tests & interview', 'Dates', 'How to apply', 'Costs', 'Pathways'] as const;
type Tab = (typeof TABS)[number];

function fmtDate(month: number, day: number | undefined, year: number, approx?: boolean) {
  return `${approx || !day ? '' : day + ' '}${MONTHS[month - 1]} ${year}${approx ? ' (approx.)' : ''}`;
}

const linkCls = 'underline decoration-line-strong underline-offset-2 hover:decoration-navy';

export default function ProgramDetail({
  school, program, defaultOpen = false, compare,
}: {
  school: School;
  program: Program;
  defaultOpen?: boolean;
  compare?: { checked: boolean; disabled: boolean; toggle: () => void };
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [tab, setTab] = useState<Tab>('Requirements');
  const tabs = TABS.filter((t) => t !== 'Pathways' || program.pathways.length > 0);
  const deadline = nextDeadline(program);
  const plan = usePlan();
  const inPlan = plan.has(program.id);

  return (
    <article id={program.id} className="panel scroll-mt-24 overflow-hidden">
      <div className="p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <EntryBadge entry={program.entry} />
          {courseOf(program) !== 'medicine' && (
            <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-navy text-white">
              {courseInfo(courseOf(program)).label}
            </span>
          )}
          {program.who && (
            <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-amber-500/50 bg-amber-50 text-amber-900">
              {program.who === 'uk' ? 'UK applicants only' : 'International students only'}
            </span>
          )}
          <span className="font-mono text-[12px] text-ink-muted">{school.city}</span>
        </div>
        <h3 className="font-display text-[1.45rem] md:text-[1.6rem] leading-tight font-semibold text-navy">{school.short}</h3>
        <p className="text-[14.5px] text-ink-soft leading-snug mb-4">{program.name}</p>

        <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-4">
          <Fact label="Length" value={program.length.replace(/\s*\([^()]*\)$/, '')} sub={ENTRY_HELP[program.entry]} />
          <Fact label={program.atar ? 'Minimum ATAR' : program.offer ? 'Typical offer' : 'Grades'} value={scoreLine(program)} sub={scoreSub(program)} />
          <Fact label="Tests" value={testsLine(program)} sub={hasInterview(program) ? 'Plus an interview' : 'No interview'} />
          <Fact
            label="Next deadline"
            value={deadline ? deadline.label.replace('~ ', '') : 'See the school'}
            sub={program.timing === 'graduate' ? 'For people who already have a degree' : deadline?.estimated ? 'Estimated from last year' : deadline ? 'Confirmed date' : undefined}
          />
        </dl>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mt-5">
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="btn btn-outline !py-1.5 text-[14px]">
            {open ? 'Hide details' : 'Show details'}
          </button>
          <button
            type="button"
            onClick={() => plan.toggle(program.id)}
            aria-pressed={inPlan}
            className={`btn !py-1.5 text-[14px] ${inPlan ? 'btn-outline !border-teal !text-teal-deep' : 'btn-navy'}`}
          >
            {inPlan ? '✓ In my plan' : '+ Add to my plan'}
          </button>
          {compare && (
            <label className={`ml-auto flex items-center gap-2 text-[14px] ${compare.disabled && !compare.checked ? 'text-ink-muted' : 'text-ink-soft'} cursor-pointer`}>
              <input type="checkbox" checked={compare.checked} disabled={compare.disabled && !compare.checked} onChange={compare.toggle} className="accent-[#0F7B57]" />
              Compare
            </label>
          )}
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-paper">
          <div role="tablist" aria-label={`${school.short} details`} className="flex overflow-x-auto no-scrollbar px-3 md:px-4 border-b border-line">
            {tabs.map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`whitespace-nowrap px-3 py-3 text-[14px] border-b-2 -mb-px transition-colors ${tab === t ? 'border-navy text-navy font-semibold' : 'border-transparent text-ink-soft hover:text-navy'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div role="tabpanel" className="p-5 md:p-6 text-[15px] text-ink leading-relaxed">
            <TabBody tab={tab} school={school} program={program} />
          </div>
          <div className="px-5 md:px-6 pb-5 text-[13px] text-ink-muted">
            Sources:{' '}
            {program.sources.map((s, i) => (
              <span key={s.url}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noopener noreferrer" className={linkCls}>{s.label} ↗</a></span>
            ))}
            . Last checked {program.lastChecked}.
          </div>
          <PrepNudge program={program} />
        </div>
      )}
    </article>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-1 mt-4 first:mt-0">{children}</p>;
}

function TabBody({ tab, school, program }: { tab: Tab; school: School; program: Program }) {
  const plan = usePlan();
  const inPlan = plan.has(program.id);
  switch (tab) {
    case 'Requirements':
      return (
        <div>
          {program.atar && (
            <>
              <Label>ATAR</Label>
              <p>{program.atar.note}</p>
              {program.atar.min !== undefined && (
                <p className="text-[14px] text-ink-soft mt-1">
                  Rough equivalents: {ibFor(program.atar.min)} (IB Diploma), {alevelFor(program.atar.min)} (A-levels). NCEA is converted by NZQA with no fixed table.{' '}
                  <Link href="/pathway#equivalents" className={linkCls}>How this works</Link>
                </p>
              )}
            </>
          )}
          {program.offer && (<><Label>Typical A-level offer</Label><p>{program.offer}</p></>)}
          {program.grades && (<><Label>{program.offer ? 'Other qualifications' : 'Grades'}</Label><p>{program.grades}</p></>)}
          <Label>Subjects and eligibility</Label>
          <ul className="list-disc pl-5 space-y-0.5">{program.prerequisites.map((p) => <li key={p}>{p}</li>)}</ul>
          {program.selection && (<><Label>How they choose</Label><p>{program.selection}</p></>)}
          {program.notes && program.notes.length > 0 && (
            <><Label>Good to know</Label><ul className="list-disc pl-5 space-y-0.5">{program.notes.map((n) => <li key={n}>{n}</li>)}</ul></>
          )}
        </div>
      );
    case 'Tests & interview':
      return (
        <div>
          <Label>Admissions test</Label>
          <p>{testsLine(program)}</p>
          {program.testNote && <p className="text-[14px] text-ink-soft mt-1">{program.testNote}</p>}
          {program.tests.some((t) => t !== 'none') && (
            <p className="text-[14px] mt-1">Test dates and fees: <Link href="/pathway#tests" className={linkCls}>admissions tests</Link>.</p>
          )}
          <Label>Interview</Label>
          <p>{program.interview}</p>
        </div>
      );
    case 'Dates':
      return program.keyDates.length ? (
        <div>
          <Label>Last published cycle ({program.cycle})</Label>
          <ul className="space-y-1">
            {program.keyDates.map((d) => (
              <li key={d.id} className="grid grid-cols-[120px_1fr] gap-3">
                <span className="num text-[13.5px] text-navy">{fmtDate(d.month, d.day, program.cycle + d.yearOffset, d.approx)}</span>
                <span>{d.label}</span>
              </li>
            ))}
          </ul>
          <p className="text-[14px] text-ink-soft mt-3">
            Want these for your year, with test dates included? {inPlan ? <Link href="/pathway?view=plan" className={linkCls}>Open my plan</Link> : <button type="button" onClick={() => plan.toggle(program.id)} className={linkCls}>Add {school.short} to my plan</button>}.
          </p>
        </div>
      ) : (
        <p>{school.short} doesn&apos;t publish dates on the pages we checked. See the source links below.</p>
      );
    case 'How to apply':
      return (
        <div>
          <Label>Where</Label>
          <div className="flex flex-wrap gap-2">
            {program.applyVia.map((p) => (
              <a key={p} href={PORTALS[p].url} target="_blank" rel="noopener noreferrer" className="btn btn-outline !py-1 !px-2.5 text-[13.5px] bg-surface">{PORTALS[p].name} ↗</a>
            ))}
          </div>
          {program.applyNote && <p className="text-[14px] text-ink-soft mt-2">{program.applyNote}</p>}
          <Label>Steps</Label>
          <ol className="list-decimal pl-5 space-y-1">
            {program.steps.map((s) => {
              const t = s.templateId ? findTemplate(s.templateId) : undefined;
              return (
                <li key={s.label}>
                  {s.label}
                  {t && <> · <Link href={`/pathway/templates/${t.id}`} className="text-teal-deep underline decoration-teal/40 underline-offset-2">template</Link></>}
                </li>
              );
            })}
          </ol>
        </div>
      );
    case 'Costs':
      return (
        <div>
          <ul className="list-disc pl-5 space-y-0.5">{program.costs.map((c) => <li key={c}>{c}</li>)}</ul>
          {program.places && (<><Label>Places</Label><p>{program.places}</p></>)}
          {program.tests.filter((t) => t !== 'none' && t !== 'casper' && TESTS[t as keyof typeof TESTS]).map((t) => (
            <p key={t} className="text-[14px] text-ink-soft mt-2">{TESTS[t as keyof typeof TESTS].name}: {TESTS[t as keyof typeof TESTS].fees[0]}.</p>
          ))}
        </div>
      );
    case 'Pathways':
      return (
        <ul className="space-y-2.5">
          {program.pathways.map((p) => (
            <li key={p.name}>
              <span className="font-mono text-[11px] uppercase tracking-wider text-teal-deep mr-2">{p.kind}</span>
              <strong className="font-semibold">{p.name}.</strong> {p.detail}
            </li>
          ))}
        </ul>
      );
  }
}

function PrepNudge({ program }: { program: Program }) {
  const items: string[] = [];
  if (program.tests.includes('ucat') || program.tests.includes('ucat-uk')) items.push('Practise UCAT with full mocks');
  if (/MMI|mini/i.test(program.interview)) items.push('Train for the MMI');
  if (program.tests.includes('casper')) items.push('Try Casper-style scenarios');
  if (!items.length) return null;
  return (
    <div className="px-5 md:px-6 py-4 border-t border-line bg-surface flex flex-wrap gap-x-5 gap-y-2 items-center">
      <span className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted">Prepare with PracXAM</span>
      {items.map((t) => (
        <Link key={t} href="/sign-up" className="text-[14.5px] font-semibold text-teal-deep underline decoration-teal/40 underline-offset-4 hover:decoration-teal">{t} →</Link>
      ))}
    </div>
  );
}
