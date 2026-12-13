'use client';
// Application Planner: student picks schools + final year of school and gets a
// dated timeline, per-school checklists, portal links, templates and a calendar
// file. Everything is saved in localStorage; no account needed.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SCHOOLS } from '@/lib/guide/schools';
import { COUNTRIES, REGIONS } from '@/lib/guide/shared';
import { MONTHS, buildPlan, toIcs, type TimelineItem } from '@/lib/guide/planner';
import { findTemplate } from '@/lib/guide/templates';
import type { DateKind } from '@/lib/guide/types';
import { EntryBadge } from './ProgramDetail';
import { Disclaimer } from './Bits';

const STORE = 'pracxam.planner.v1';

type Saved = { year: number; ids: string[]; done: string[] };

const KIND_STYLE: Record<DateKind, { label: string; cls: string }> = {
  test: { label: 'Test', cls: 'bg-violet-soft text-violet' },
  apply: { label: 'Apply', cls: 'bg-teal-soft text-teal-deep' },
  docs: { label: 'Documents', cls: 'bg-amber-soft text-amber' },
  interview: { label: 'Interview', cls: 'bg-mark text-navy' },
  offer: { label: 'Offers', cls: 'bg-navy-soft text-navy' },
  start: { label: 'Start', cls: 'bg-navy-soft text-navy' },
};

const GENERAL_CHECKLIST = [
  { key: 'g:list', label: 'Shortlist your schools and check each one\'s entry type, test and prerequisites' },
  { key: 'g:subjects', label: 'Check your senior subjects meet every prerequisite (e.g. Chemistry, English, Maths Methods)' },
  { key: 'g:concession', label: 'UCAT concession (AU): gather Centrelink or other eligibility evidence before mid May' },
  { key: 'g:access', label: 'UCAT access arrangements: apply by mid May if you need extra time or other adjustments', url: 'https://www.ucat.edu.au/ucat-anz/access-arrangements' },
  { key: 'g:cv', label: 'Start a CV and experience log (helps every statement and interview)', templateId: 'cv' },
  { key: 'g:id', label: 'Have ID and proof of citizenship or residency ready (passport or birth certificate)' },
  { key: 'g:rural', label: 'If you might be rural: list every address since birth and check its MM/RA rating', templateId: 'rural-statement' },
  { key: 'g:referees', label: 'Line up referees early if any school asks for them', templateId: 'referee-request' },
  { key: 'g:backup', label: 'Add back-up preferences (e.g. biomedical science) in case medicine doesn\'t work out this year' },
];

function defaultYear() {
  const now = new Date();
  return now.getMonth() >= 10 ? now.getFullYear() + 1 : now.getFullYear();
}

function download(name: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Planner() {
  const params = useSearchParams();
  const [year, setYear] = useState(defaultYear);
  const [ids, setIds] = useState<string[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [country, setCountry] = useState<'AU' | 'NZ' | 'ALL'>('ALL');
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load saved plan, then merge ?add= and ?year= from links on the guide pages.
  useEffect(() => {
    let saved: Saved | null = null;
    try { saved = JSON.parse(localStorage.getItem(STORE) ?? 'null'); } catch { saved = null; }
    const add = (params.get('add') ?? '').split(',').filter(Boolean);
    const valid = new Set(SCHOOLS.flatMap((s) => s.programs.map((p) => p.id)));
    const y = Number(params.get('year'));
    setYear(y >= 2020 && y <= 2040 ? y : saved?.year ?? defaultYear());
    setIds([...new Set([...(saved?.ids ?? []), ...add])].filter((id) => valid.has(id)));
    setDone(saved?.done ?? []);
    setLoaded(true);
  }, [params]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORE, JSON.stringify({ year, ids, done } satisfies Saved));
  }, [year, ids, done, loaded]);

  const plan = useMemo(() => buildPlan(ids, year), [ids, year]);
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => thisYear - 1 + i);

  const toggleId = (id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const toggleDone = (k: string) => setDone((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]));

  const upcoming = plan.timeline.filter((t) => !t.past).slice(0, 4);
  const byYear = plan.timeline.reduce<Record<number, TimelineItem[]>>((acc, t) => {
    (acc[t.when.year] ??= []).push(t);
    return acc;
  }, {});
  const anyEstimated = plan.timeline.some((t) => t.when.estimated);
  const allTemplateIds = [...new Set(['cv', 'referee-request', ...plan.templateIds])];

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/guide/planner?year=${year}&add=${ids.join(',')}` : '';

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-8 items-start">
      {/* ── Setup ── */}
      <aside className="panel p-5 lg:sticky lg:top-24 print:hidden">
        <label className="block mb-5">
          <span className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted">1 · My final year of high school</span>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="mt-1.5 w-full rounded-md border border-line-strong bg-surface px-3 py-2.5 text-[15px] focus:outline-none focus:shadow-glow focus:border-teal"
          >
            {years.map((y) => <option key={y} value={y}>{y} (Year 12 / Year 13)</option>)}
          </select>
        </label>

        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted">2 · My schools ({ids.length})</span>
          <div className="flex gap-1">
            {(['ALL', ...COUNTRIES.map((c) => c.code)] as const).map((c) => (
              <button key={c} type="button" onClick={() => setCountry(c as typeof country)} className={`text-[12px] px-2 py-0.5 rounded-sm ${country === c ? 'bg-navy text-white' : 'text-ink-soft hover:bg-surface-cool'}`}>{c === 'ALL' ? 'All' : c}</button>
            ))}
          </div>
        </div>
        <div className="max-h-[52vh] overflow-y-auto pr-1 -mr-1 border-t border-line">
          {REGIONS.filter((r) => country === 'ALL' || r.country === country).map((r) => {
            const schools = SCHOOLS.filter((s) => s.region === r.code);
            if (!schools.length) return null;
            return (
              <fieldset key={r.code} className="py-2 border-b border-line">
                <legend className="font-mono text-[11px] uppercase tracking-wider text-ink-muted pt-2">{r.name}</legend>
                {schools.flatMap((s) => s.programs.map((p) => (
                  <label key={p.id} className="flex items-start gap-2.5 py-1.5 cursor-pointer">
                    <input type="checkbox" checked={ids.includes(p.id)} onChange={() => toggleId(p.id)} className="mt-1 accent-[#0F7B57]" />
                    <span className="text-[14px] leading-snug">
                      <span className="font-semibold text-navy">{s.short}</span> <EntryBadge entry={p.entry} />
                      <span className="block text-ink-soft text-[13px]">{p.name}</span>
                    </span>
                  </label>
                )))}
              </fieldset>
            );
          })}
        </div>
        {ids.length > 0 && (
          <button type="button" onClick={() => setIds([])} className="text-[13px] text-ink-muted underline mt-3">Clear schools</button>
        )}
        <p className="text-[12.5px] text-ink-muted mt-3">Saved on this device only. No account needed.</p>
      </aside>

      {/* ── Plan ── */}
      <div className="min-w-0">
        <div className="mb-6"><Disclaimer compact /></div>

        {ids.length === 0 ? (
          <div className="panel p-8 text-center">
            <h2 className="font-display text-[1.6rem] font-semibold text-navy mb-2">Pick your schools to build a plan.</h2>
            <p className="text-ink-soft max-w-lg mx-auto">Tick the programs you&apos;re considering. You&apos;ll get every test, application and interview date in order, a checklist per school and links to each portal.</p>
            <Link href="/guide" className="btn btn-outline mt-5">Browse the entry guide first</Link>
          </div>
        ) : (
          <>
            {/* Summary */}
            <section className="panel p-5 md:p-6 mb-6">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                  <p className="section-eyebrow !mb-1">Your plan</p>
                  <h2 className="font-display text-[1.7rem] font-semibold text-navy leading-tight">Finishing school in {year}</h2>
                </div>
                <div className="flex flex-wrap gap-2 print:hidden">
                  <button type="button" className="btn btn-navy" onClick={() => download('pracxam-med-applications.ics', toIcs(plan.timeline), 'text/calendar')}>Add to calendar (.ics)</button>
                  <button type="button" className="btn btn-outline" onClick={() => window.print()}>Print / PDF</button>
                  <button type="button" className="btn btn-outline" onClick={async () => { try { await navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ } }}>{copied ? 'Link copied ✓' : 'Copy link'}</button>
                </div>
              </div>
              <ul className="divide-y divide-line border-y border-line">
                {plan.programs.map(({ school, program, applyYear, startYear }) => (
                  <li key={program.id} className="py-2.5 grid sm:grid-cols-[1fr_auto] gap-1 sm:gap-4 text-[14.5px]">
                    <span><span className="font-semibold text-navy">{school.short}</span> · {program.name} <EntryBadge entry={program.entry} /></span>
                    <span className="num text-ink-soft text-[13.5px]">
                      Apply {applyYear} → start {startYear}
                      {program.timing === 'first-year' && ' (after first year)'}
                      {program.timing === 'graduate' && ' (earliest, after a 3-year degree)'}
                    </span>
                  </li>
                ))}
              </ul>
              {upcoming.length > 0 && (
                <div className="mt-4">
                  <p className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-2">Next up</p>
                  <ul className="grid sm:grid-cols-2 gap-2">
                    {upcoming.map((t) => (
                      <li key={t.key} className="rounded-md bg-paper border border-line px-3 py-2">
                        <span className="num text-[13px] text-teal-deep font-semibold">{t.when.label}</span>
                        <span className="block text-[14px] text-ink">{t.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Timeline */}
            <section className="mb-8">
              <h2 className="font-display text-[1.5rem] font-semibold text-navy mb-1">Timeline</h2>
              {anyEstimated && (
                <p className="text-[13.5px] text-ink-muted mb-4">
                  <span className="num">~</span> marks an estimate: either the source only gave a month, or we&apos;ve projected it from the latest published year. Confirm these when the new dates come out.
                </p>
              )}
              {Object.entries(byYear).map(([y, items]) => (
                <div key={y} className="mb-6">
                  <h3 className="num text-[13px] font-semibold text-ink-muted border-b border-line pb-1 mb-2">{y}</h3>
                  <ol className="space-y-1.5">
                    {items.map((t) => (
                      <li key={t.key} className={`grid grid-cols-[92px_1fr] sm:grid-cols-[110px_1fr] gap-3 items-baseline ${t.past ? 'opacity-50' : ''}`}>
                        <span className="num text-[13px] text-navy">{t.when.day && !t.when.estimated ? `${t.when.day} ` : t.when.estimated ? '~ ' : ''}{MONTHS[t.when.month - 1]}</span>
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

            {/* Tests */}
            {plan.tests.length > 0 && (
              <section className="mb-8">
                <h2 className="font-display text-[1.5rem] font-semibold text-navy mb-3">Tests to sit</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {plan.tests.map(({ test, years: ys, for: f }) => (
                    <div key={test.id} className="panel p-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-semibold text-navy text-[17px]">{test.name}</h3>
                        <span className="num text-[13px] text-ink-muted">{ys.join(', ')}</span>
                      </div>
                      <p className="text-[13.5px] text-ink-soft mt-1">For {f.join(', ')}. {test.validity}</p>
                      <ul className="text-[13.5px] list-disc pl-5 mt-2">{test.fees.slice(0, 2).map((x) => <li key={x}>{x}</li>)}</ul>
                      <div className="flex flex-wrap gap-x-4 mt-3 text-[14px]">
                        <a href={test.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2">Register ↗</a>
                        {test.track && <Link href="/sign-up" className="font-semibold text-teal-deep underline decoration-teal/40 underline-offset-2">Practise on PracXAM →</Link>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Checklists */}
            <section className="mb-8">
              <h2 className="font-display text-[1.5rem] font-semibold text-navy mb-3">What to put together</h2>
              <Checklist title="For every application" items={GENERAL_CHECKLIST} done={done} toggle={toggleDone} />
              {plan.programs.map(({ school, program, checklist }) => (
                <Checklist
                  key={program.id}
                  title={`${school.short}: ${program.name}`}
                  href={`/guide/${school.id}#${program.id}`}
                  items={checklist.map((c) => ({ ...c, whenLabel: c.when?.label }))}
                  done={done}
                  toggle={toggleDone}
                />
              ))}
            </section>

            {/* Portals */}
            <section className="mb-8">
              <h2 className="font-display text-[1.5rem] font-semibold text-navy mb-3">Application portals</h2>
              <ul className="grid sm:grid-cols-2 gap-3">
                {plan.portals.map((p) => (
                  <li key={p.id} className="panel p-4">
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline decoration-line-strong underline-offset-2">{p.name} ↗</a>
                    <p className="text-[13.5px] text-ink-soft mt-1">{p.what}</p>
                  </li>
                ))}
              </ul>
            </section>

            {/* Templates */}
            <section className="mb-8">
              <h2 className="font-display text-[1.5rem] font-semibold text-navy mb-3">Templates you may need</h2>
              <ul className="grid sm:grid-cols-2 gap-3">
                {allTemplateIds.map((id) => {
                  const t = findTemplate(id);
                  if (!t) return null;
                  return (
                    <li key={id}>
                      <Link href={`/guide/templates/${id}`} className="panel p-4 block hover:border-navy transition-colors h-full">
                        <span className="font-semibold text-navy">{t.title}</span>
                        <span className="block text-[13.5px] text-ink-soft mt-1">{t.summary}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Prep nudge */}
            <section className="panel p-6 bg-navy text-white border-navy print:hidden">
              <h2 className="text-white font-display text-[1.5rem] font-semibold mb-2">The dates are set. The scores are up to you.</h2>
              <p className="text-white/75 mb-4">Most of the schools in your plan rank you on a test and an interview. Start with a timed UCAT set or an MMI station tonight.</p>
              <Link href="/sign-up" className="btn bg-white text-navy hover:bg-mark">Start practising free</Link>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function Checklist({
  title, href, items, done, toggle,
}: {
  title: string;
  href?: string;
  items: { key: string; label: string; detail?: string; whenLabel?: string; templateId?: string; url?: string }[];
  done: string[];
  toggle: (k: string) => void;
}) {
  const n = items.filter((i) => done.includes(i.key)).length;
  return (
    <div className="panel p-5 mb-4 break-inside-avoid">
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <h3 className="font-semibold text-navy text-[16px]">
          {href ? <Link href={href} className="underline decoration-line-strong underline-offset-2">{title}</Link> : title}
        </h3>
        <span className="num text-[12.5px] text-ink-muted whitespace-nowrap">{n}/{items.length}</span>
      </div>
      <ul>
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
                  {t && <Link href={`/guide/templates/${t.id}`} className="text-teal-deep underline decoration-teal/40 underline-offset-2">Template: {t.title}</Link>}
                  {i.url && <a href={i.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2">Official page ↗</a>}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
