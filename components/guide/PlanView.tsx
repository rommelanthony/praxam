'use client';
// "My plan" view of the Pathway Planner: dated timeline, per-school checklists,
// portal links, templates and a calendar file for the programs the student added.
// State lives in usePlan (localStorage); no account needed.
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { MONTHS, buildPlan, toIcs, type TimelineItem } from '@/lib/guide/planner';
import { findTemplate } from '@/lib/guide/templates';
import type { Plan } from '@/lib/guide/usePlan';
import type { DateKind } from '@/lib/guide/types';
import { EntryBadge } from './ProgramDetail';
import { Disclaimer } from './Bits';
import ExperiencesSlot from './ExperiencesSlot';

const KIND_STYLE: Record<DateKind, { label: string; cls: string }> = {
  test: { label: 'Test', cls: 'bg-violet-soft text-violet' },
  apply: { label: 'Apply', cls: 'bg-teal-soft text-teal-deep' },
  docs: { label: 'Documents', cls: 'bg-amber-soft text-amber' },
  interview: { label: 'Interview', cls: 'bg-mark text-navy' },
  offer: { label: 'Offers', cls: 'bg-navy-soft text-navy' },
  start: { label: 'Start', cls: 'bg-navy-soft text-navy' },
};

type GeneralItem = { key: string; label: string; url?: string; templateId?: string; only?: 'ANZ' | 'UK' };
const GENERAL_CHECKLIST: GeneralItem[] = [
  { key: 'g:list', label: 'Shortlist your schools and check each one\'s entry type, test and prerequisites' },
  { key: 'g:subjects', label: 'Check your senior subjects meet every prerequisite (e.g. Chemistry, English, Maths Methods)' },
  { key: 'g:concession', label: 'UCAT concession (AU): gather Centrelink or other eligibility evidence before mid May', only: 'ANZ' },
  { key: 'g:access', label: 'UCAT access arrangements: apply by mid May if you need extra time or other adjustments', url: 'https://www.ucat.edu.au/ucat-anz/access-arrangements', only: 'ANZ' },
  { key: 'g:ucatuk-access', label: 'UCAT (UK) access arrangements or bursary: apply by early to mid September', url: 'https://www.ucat.ac.uk/about-ucat/ucat-test-cycle/', only: 'UK' },
  { key: 'g:ucas-ref', label: 'UCAS: ask your school about its internal deadline for the reference and predicted grades (often September)', only: 'UK' },
  { key: 'g:cv', label: 'Start a CV and experience log (helps every statement and interview)', templateId: 'cv' },
  { key: 'g:id', label: 'Have ID and proof of citizenship or residency ready (passport or birth certificate)' },
  { key: 'g:rural', label: 'If you might be rural: list every address since birth and check its MM/RA rating', templateId: 'rural-statement', only: 'ANZ' },
  { key: 'g:referees', label: 'Line up referees early if any school asks for them', templateId: 'referee-request' },
  { key: 'g:backup', label: 'Add back-up preferences (e.g. biomedical science) in case medicine doesn\'t work out this year' },
];


function download(name: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}


const SYNC_LABEL: Record<Plan['sync'], string> = {
  checking: 'saved on this device',
  local: 'on this device only',
  saving: 'saving to your account…',
  saved: 'saved to your account ✓',
  error: 'not saved, check your connection',
};

export const SAVE_NEXT = encodeURIComponent('/pathway?view=plan');

function SavePlanPrompt() {
  return (
    <section className="panel p-5 md:p-6 mb-5 border-teal bg-teal-soft/40 flex flex-wrap items-center justify-between gap-4 print:hidden">
      <div className="max-w-xl">
        <h3 className="font-semibold text-navy text-[17px]">Save your plan, free</h3>
        <p className="text-[14.5px] text-ink-soft mt-0.5">Right now it lives only in this browser. Make a free account to keep it safe and open it on your phone, laptop or school computer. No card needed.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={`/sign-up?next=${SAVE_NEXT}`} className="btn btn-navy">Save my plan free</Link>
        <Link href={`/sign-in?next=${SAVE_NEXT}`} className="btn btn-outline">I have an account</Link>
      </div>
    </section>
  );
}

function CalendarPanel({ calendarPath, onDownload }: { calendarPath: string | null; onDownload: () => void }) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://pracxam.com';
  const https = calendarPath ? `${origin}${calendarPath}` : '';
  const webcal = https.replace(/^https?:/, 'webcal:');
  return (
    <div className="mt-4 rounded-lg border border-line bg-paper p-4 print:hidden">
      {calendarPath ? (
        <>
          <p className="font-semibold text-navy">Subscribe once, stay up to date</p>
          <p className="text-[14px] text-ink-soft mt-0.5 mb-3">Your calendar updates itself when you change your plan, and reminds you a week and a day before each test, application and document deadline.</p>
          <div className="flex flex-wrap gap-2">
            <a href={webcal} className="btn btn-navy !py-1.5">Apple or Outlook</a>
            <a href={`https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline !py-1.5">Google Calendar</a>
            <button type="button" className="btn btn-ghost !py-1.5" onClick={async () => { try { await navigator.clipboard.writeText(https); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ } }}>{copied ? 'Copied ✓' : 'Copy link'}</button>
          </div>
          <p className="text-[12.5px] text-ink-muted mt-3">Keep this link private: anyone with it can see your dates. Or <button type="button" className="underline" onClick={onDownload}>download a one-off file</button>.</p>
        </>
      ) : (
        <>
          <p className="font-semibold text-navy">Download your dates</p>
          <p className="text-[14px] text-ink-soft mt-0.5 mb-3">A one-off file for Apple, Google or Outlook calendar. It won&apos;t change if you change your plan.</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-navy !py-1.5" onClick={onDownload}>Download .ics file</button>
            <Link href={`/sign-up?next=${SAVE_NEXT}`} className="text-[14px] text-teal-deep font-semibold underline decoration-teal/40 underline-offset-4">Save your plan free for a calendar that updates itself, with reminders</Link>
          </div>
        </>
      )}
    </div>
  );
}

type PlanTab = 'next' | 'timeline' | 'checklist' | 'links';

export default function PlanView({ store, onBrowse }: { store: Plan; onBrowse: () => void }) {
  const { year, ids, done, toggleDone, toggle } = store;
  const [tab, setTab] = useState<PlanTab>('next');
  const [copied, setCopied] = useState(false);
  const [calOpen, setCalOpen] = useState(false);
  const summaryPath = `/pathway/summary?year=${year}&add=${ids.join(',')}`;
  const plan = useMemo(() => buildPlan(ids, year), [ids, year]);

  const future = plan.timeline.filter((t) => !t.past);
  const horizon = future.length ? future[0].when.year * 12 + future[0].when.month + 3 : 0;
  const nextUp = future.filter((t) => t.when.year * 12 + t.when.month <= horizon).slice(0, 6);
  const later = future.length - nextUp.length;
  const byYear = plan.timeline.reduce<Record<number, TimelineItem[]>>((acc, t) => {
    (acc[t.when.year] ??= []).push(t);
    return acc;
  }, {});
  const allTemplateIds = [...new Set(['cv', 'referee-request', ...plan.templateIds])];
  const hasUK = plan.programs.some((p) => p.school.country === 'UK');
  const hasANZ = plan.programs.some((p) => p.school.country !== 'UK');
  const general = GENERAL_CHECKLIST.filter((g) => !g.only || (g.only === 'UK' ? hasUK : hasANZ));
  const checklistTotal = general.length + plan.programs.reduce((n, p) => n + p.checklist.length, 0);
  const checklistDone = done.filter((k) => general.some((g) => g.key === k) || plan.programs.some((p) => p.checklist.some((c) => c.key === k))).length;
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/pathway?view=plan&year=${year}&add=${ids.join(',')}` : '';

  if (!store.loaded) return <div className="panel p-6 text-ink-muted">Loading your plan…</div>;

  if (!ids.length) {
    return (
      <section className="panel p-6 md:p-8 max-w-2xl">
        <h2 className="font-display text-[1.5rem] font-semibold text-navy mb-1">Your plan is empty</h2>
        <p className="text-ink-soft mb-5">Find the schools you&apos;re interested in and tap <strong className="font-semibold">Add to my plan</strong> on each. Your dates, checklist and links appear here.</p>
        <button type="button" className="btn btn-navy" onClick={onBrowse}>Find schools →</button>
      </section>
    );
  }

  return (
        <div>
          <section className="panel p-5 md:p-6 mb-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="section-eyebrow !mb-1">Your plan · {SYNC_LABEL[store.sync]}</p>
                <h2 className="font-display text-[1.6rem] font-semibold text-navy leading-tight">Finishing school in {year}</h2>
                <p className="text-[14px] text-ink-soft mt-1">
                  {plan.programs.length} program{plan.programs.length > 1 ? 's' : ''} ·{' '}
                  <button type="button" className="underline print:hidden" onClick={onBrowse}>add more schools</button>
                </p>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                <button type="button" className="btn btn-navy" aria-expanded={calOpen} onClick={() => setCalOpen((o) => !o)}>Add dates to my calendar</button>
                <Link href={summaryPath} target="_blank" className="btn btn-outline">Parent view</Link>
                <button type="button" className="btn btn-outline" onClick={() => window.print()}>Print</button>
                <button type="button" className="btn btn-outline" onClick={async () => { try { await navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ } }}>{copied ? 'Copied ✓' : 'Share link'}</button>
              </div>
            </div>
            {calOpen && (
              <CalendarPanel
                calendarPath={store.calendarPath}
                onDownload={() => download('pracxam-med-applications.ics', toIcs(plan.timeline), 'text/calendar')}
              />
            )}
            <ul className="mt-4 flex flex-wrap gap-2">
              {plan.programs.map(({ school, program, applyYear, startYear }) => (
                <li key={program.id} className="rounded-md border border-line bg-paper px-3 py-1.5 text-[13.5px]">
                  <span className="font-semibold text-navy">{school.short}</span> <EntryBadge entry={program.entry} />
                  <span className="num text-ink-muted"> · apply {applyYear}, start {startYear}</span>
                  <button type="button" onClick={() => toggle(program.id)} aria-label={`Remove ${school.short} from my plan`} title="Remove" className="ml-2 text-ink-muted hover:text-navy print:hidden">×</button>
                </li>
              ))}
            </ul>
          </section>

          {store.sync === 'local' && <SavePlanPrompt />}

          <div role="tablist" className="flex overflow-x-auto no-scrollbar border-b border-line mb-5 print:hidden">
            {([
              ['next', 'Next up'],
              ['timeline', 'All dates'],
              ['checklist', `Checklist ${checklistDone}/${checklistTotal}`],
              ['links', 'Portals & templates'],
            ] as [PlanTab, string][]).map(([k, label]) => (
              <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}
                className={`whitespace-nowrap px-4 py-3 text-[14.5px] border-b-2 -mb-px ${tab === k ? 'border-navy text-navy font-semibold' : 'border-transparent text-ink-soft hover:text-navy'}`}>{label}</button>
            ))}
          </div>

          {tab === 'next' && (
            <section>
              {nextUp.length ? (
                <>
                  <h3 className="font-semibold text-navy mb-3">Coming up in the next few months</h3>
                  <ol className="grid sm:grid-cols-2 gap-3">
                    {nextUp.map((t) => (
                      <li key={t.key} className="panel p-4">
                        <span className={`inline-block font-mono text-[10.5px] font-semibold uppercase tracking-wider px-1.5 py-px rounded-sm mb-1.5 ${KIND_STYLE[t.kind].cls}`}>{KIND_STYLE[t.kind].label}</span>
                        <span className="num block text-[15px] text-teal-deep font-semibold">{t.when.label.replace('~ ', '')}{t.when.estimated && <span className="text-ink-muted font-normal text-[12.5px]"> · estimate</span>}</span>
                        <span className="block text-[15px] text-ink leading-snug mt-0.5">{t.label}</span>
                        <span className="block text-[13px] text-ink-muted mt-1">{t.for.join(', ')}</span>
                      </li>
                    ))}
                  </ol>
                  {later > 0 && (
                    <button type="button" onClick={() => setTab('timeline')} className="mt-4 text-[14.5px] underline decoration-line-strong underline-offset-4">
                      {later} more date{later > 1 ? 's' : ''} after that →
                    </button>
                  )}
                </>
              ) : (
                <p className="text-ink-soft">No upcoming dates for these schools yet. Check each school&apos;s page.</p>
              )}
              <div className="panel p-5 mt-6">
                <h3 className="font-semibold text-navy mb-1">Do now</h3>
                <p className="text-[14px] text-ink-soft mb-2">Small things that make the rest easier.</p>
                <ul className="text-[14.5px] space-y-1.5">
                  {general.filter((g) => !done.includes(g.key)).slice(0, 3).map((g) => (
                    <li key={g.key} className="flex gap-2"><span className="text-teal" aria-hidden="true">—</span>{g.label}</li>
                  ))}
                </ul>
                <button type="button" onClick={() => setTab('checklist')} className="mt-3 text-[14px] underline decoration-line-strong underline-offset-4">Open the full checklist →</button>
              </div>
              <ExperiencesSlot />
              <div className="panel p-6 mt-6 bg-navy text-white border-navy print:hidden">
                <h3 className="text-white font-display text-[1.35rem] font-semibold mb-1.5">The dates are set. The scores are up to you.</h3>
                <p className="text-white/75 mb-4 text-[15px]">Most schools in your plan rank you on a test and an interview. Start with one timed UCAT set or an MMI station.</p>
                <Link href="/sign-up" className="btn bg-white text-navy hover:bg-mark">Start practising free</Link>
              </div>
            </section>
          )}

          {tab === 'timeline' && (
            <section>
              <p className="text-[13.5px] text-ink-muted mb-4"><span className="num">~</span> means an estimate: the source gave only a month, or we projected it from last year&apos;s dates. Confirm these when new dates come out.</p>
              {Object.entries(byYear).map(([y, items]) => (
                <div key={y} className="mb-6">
                  <h3 className="num text-[13px] font-semibold text-ink-muted border-b border-line pb-1 mb-2">{y}</h3>
                  <ol className="space-y-1.5">
                    {items.map((t) => (
                      <li key={t.key} className={`grid grid-cols-[72px_1fr] sm:grid-cols-[96px_1fr] gap-3 items-baseline ${t.past ? 'opacity-50' : ''}`}>
                        <span className="num text-[13px] text-navy">{t.when.estimated ? '~ ' : ''}{t.when.day && !t.when.estimated ? `${t.when.day} ` : ''}{MONTHS[t.when.month - 1]}</span>
                        <span className="text-[14.5px] leading-snug">
                          <span className={`inline-block font-mono text-[10.5px] font-semibold uppercase tracking-wider px-1.5 py-px rounded-sm mr-2 align-[1px] ${KIND_STYLE[t.kind].cls}`}>{KIND_STYLE[t.kind].label}</span>
                          {t.label}
                          <span className="text-ink-muted"> · {t.for.join(', ')}</span>
                          {t.past && <span className="text-ink-muted"> (passed)</span>}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </section>
          )}

          {tab === 'checklist' && (
            <section>
              <Checklist title="For every application" items={general} done={done} toggle={toggleDone} defaultOpen />
              {plan.programs.map(({ school, program, checklist }) => (
                <Checklist
                  key={program.id}
                  title={`${school.short}: ${program.name}`}
                  href={`/pathway/${school.id}#${program.id}`}
                  items={checklist.map((c) => ({ ...c, whenLabel: c.when?.label }))}
                  done={done}
                  toggle={toggleDone}
                />
              ))}
            </section>
          )}

          {tab === 'links' && (
            <section className="grid lg:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-navy mb-3">Where you apply</h3>
                <ul className="space-y-3">
                  {plan.portals.map((p) => (
                    <li key={p.id} className="panel p-4">
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline decoration-line-strong underline-offset-2">{p.name} ↗</a>
                      <p className="text-[13.5px] text-ink-soft mt-1">{p.what}</p>
                    </li>
                  ))}
                  {plan.tests.map(({ test, years: ys }) => (
                    <li key={test.id} className="panel p-4">
                      <a href={test.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline decoration-line-strong underline-offset-2">{test.name} registration ↗</a>
                      <p className="text-[13.5px] text-ink-soft mt-1">Sit in {ys.join(', ')}. {test.fees[0]}.</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-navy mb-3">Templates you may need</h3>
                <ul className="space-y-3">
                  {allTemplateIds.map((id) => {
                    const t = findTemplate(id);
                    if (!t) return null;
                    return (
                      <li key={id}>
                        <Link href={`/pathway/templates/${id}`} className="panel p-4 block hover:border-navy transition-colors">
                          <span className="font-semibold text-navy">{t.title}</span>
                          <span className="block text-[13.5px] text-ink-soft mt-1">{t.summary}</span>
                        </Link>
                      </li>
                    );
                  })}
                  <li>
                    <Link href="/pathway/statement" className="panel p-4 block hover:border-navy transition-colors">
                      <span className="font-semibold text-navy">Personal statement feedback</span> <span className="font-mono text-[11px] uppercase tracking-wider text-teal-deep ml-1">Pass</span>
                      <span className="block text-[13.5px] text-ink-soft mt-1">Paste your draft and see what to fix first. Free sample inside.</span>
                    </Link>
                  </li>
                </ul>
              </div>
            </section>
          )}

          <div className="mt-8 print:hidden"><Disclaimer compact /></div>
        </div>
  );
}

function Checklist({
  title, href, items, done, toggle, defaultOpen = false,
}: {
  defaultOpen?: boolean;
  title: string;
  href?: string;
  items: { key: string; label: string; detail?: string; whenLabel?: string; templateId?: string; url?: string }[];
  done: string[];
  toggle: (k: string) => void;
}) {
  const n = items.filter((i) => done.includes(i.key)).length;
  return (
    <details open={defaultOpen} className="panel px-5 py-4 mb-3 break-inside-avoid group">
      <summary className="flex items-baseline justify-between gap-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span className="font-semibold text-navy text-[16px]">
          <span className="text-ink-muted mr-2 inline-block transition-transform group-open:rotate-90" aria-hidden="true">›</span>
          {title}
        </span>
        <span className={`num text-[12.5px] whitespace-nowrap ${n === items.length ? 'text-teal-deep font-semibold' : 'text-ink-muted'}`}>{n}/{items.length}{n === items.length ? ' ✓' : ''}</span>
      </summary>
      {href && <Link href={href} className="block text-[13px] text-ink-muted underline decoration-line-strong underline-offset-2 mt-1 ml-5">School details</Link>}
      <ul className="mt-2">
        {items.map((i) => {
          const t = i.templateId ? findTemplate(i.templateId) : undefined;
          return (
            <li key={i.key} className="border-t border-line py-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input type="checkbox" checked={done.includes(i.key)} onChange={() => toggle(i.key)} className="mt-1 accent-[#0F7B57]" />
                <span className={`text-[14.5px] leading-snug ${done.includes(i.key) ? 'line-through text-ink-muted' : ''}`}>
                  {i.whenLabel && <span className="num text-[12.5px] text-teal-deep font-semibold mr-2">{i.whenLabel}</span>}
                  {i.label}
                  {i.detail && <span className="block text-[13px] text-ink-muted">{i.detail}</span>}
                </span>
              </label>
              {(t || i.url) && (
                <span className="flex gap-4 pl-7 mt-0.5 text-[13px]">
                  {t && <Link href={`/pathway/templates/${t.id}`} className="text-teal-deep underline decoration-teal/40 underline-offset-2">Template: {t.title}</Link>}
                  {i.url && <a href={i.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2">Official page ↗</a>}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </details>
  );
}
