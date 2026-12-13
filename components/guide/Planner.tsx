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

type Step = 1 | 2 | 3;
type PlanTab = 'next' | 'timeline' | 'checklist' | 'links';

function Stepper({ step, setStep, canPlan }: { step: Step; setStep: (s: Step) => void; canPlan: boolean }) {
  const items: { n: Step; t: string }[] = [{ n: 1, t: 'Your year' }, { n: 2, t: 'Your schools' }, { n: 3, t: 'Your plan' }];
  return (
    <ol className="flex items-center gap-2 mb-6 print:hidden" aria-label="Planner steps">
      {items.map((it, i) => {
        const enabled = it.n < 3 || canPlan;
        return (
          <li key={it.n} className="flex items-center gap-2">
            {i > 0 && <span className="w-6 sm:w-10 h-px bg-line-strong" aria-hidden="true" />}
            <button
              type="button"
              disabled={!enabled}
              onClick={() => setStep(it.n)}
              aria-current={step === it.n ? 'step' : undefined}
              className={`flex items-center gap-2 text-[14px] ${step === it.n ? 'text-navy font-semibold' : enabled ? 'text-ink-soft hover:text-navy' : 'text-ink-muted'}`}
            >
              <span className={`num w-6 h-6 rounded-full grid place-items-center text-[12px] ${step === it.n ? 'bg-navy text-white' : step > it.n ? 'bg-teal text-white' : 'bg-surface-cool text-ink-soft'}`}>
                {step > it.n ? '✓' : it.n}
              </span>
              <span className="hidden sm:inline">{it.t}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default function Planner() {
  const params = useSearchParams();
  const [step, setStep] = useState<Step>(1);
  const [year, setYear] = useState(defaultYear);
  const [ids, setIds] = useState<string[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [country, setCountry] = useState<'AU' | 'NZ'>('AU');
  const [region, setRegion] = useState<string>('');
  const [tab, setTab] = useState<PlanTab>('next');
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load the saved plan, then merge ?add= and ?year= from links on the guide pages.
  useEffect(() => {
    let saved: Saved | null = null;
    try { saved = JSON.parse(localStorage.getItem(STORE) ?? 'null'); } catch { saved = null; }
    const add = (params.get('add') ?? '').split(',').filter(Boolean);
    const valid = new Set(SCHOOLS.flatMap((s) => s.programs.map((p) => p.id)));
    const y = Number(params.get('year'));
    const nextIds = [...new Set([...(saved?.ids ?? []), ...add])].filter((id) => valid.has(id));
    setYear(y >= 2020 && y <= 2040 ? y : saved?.year ?? defaultYear());
    setIds(nextIds);
    setDone(saved?.done ?? []);
    // Returning with a saved plan: go straight to it. Arriving from a school: confirm the year first.
    const sharedLink = y > 0 && add.length > 0;
    setStep(nextIds.length && (sharedLink || saved?.ids?.length) ? 3 : 1);
    setLoaded(true);
  }, [params]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORE, JSON.stringify({ year, ids, done } satisfies Saved));
  }, [year, ids, done, loaded]);

  const plan = useMemo(() => buildPlan(ids, year), [ids, year]);
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => thisYear + i);

  const toggleId = (id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const toggleDone = (k: string) => setDone((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]));
  const go = (s: Step) => { setStep(s); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const future = plan.timeline.filter((t) => !t.past);
  const horizon = future.length ? future[0].when.year * 12 + future[0].when.month + 3 : 0;
  const nextUp = future.filter((t) => t.when.year * 12 + t.when.month <= horizon).slice(0, 6);
  const later = future.length - nextUp.length;
  const byYear = plan.timeline.reduce<Record<number, TimelineItem[]>>((acc, t) => {
    (acc[t.when.year] ??= []).push(t);
    return acc;
  }, {});
  const allTemplateIds = [...new Set(['cv', 'referee-request', ...plan.templateIds])];
  const checklistTotal = GENERAL_CHECKLIST.length + plan.programs.reduce((n, p) => n + p.checklist.length, 0);
  const checklistDone = done.filter((k) => k.startsWith('g:') || plan.programs.some((p) => p.checklist.some((c) => c.key === k))).length;
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/guide/planner?year=${year}&add=${ids.join(',')}` : '';

  if (!loaded) return <div className="panel p-6 text-ink-muted">Loading your plan…</div>;

  return (
    <div>
      <Stepper step={step} setStep={go} canPlan={ids.length > 0} />

      {/* ── Step 1: year ── */}
      {step === 1 && (
        <section className="panel p-6 md:p-8 max-w-3xl">
          <h2 className="font-display text-[1.6rem] font-semibold text-navy mb-1">When do you finish school?</h2>
          <p className="text-ink-soft mb-5">Your last year of high school: Year 12 in Australia, Year 13 in New Zealand.</p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {years.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYear(y)}
                aria-pressed={year === y}
                className={`rounded-lg border px-4 py-4 text-center transition-colors ${year === y ? 'border-navy bg-navy text-white' : 'border-line-strong hover:border-navy'}`}
              >
                <span className="num block text-[1.3rem] font-semibold">{y}</span>
                <span className={`block text-[12px] ${year === y ? 'text-white/70' : 'text-ink-muted'}`}>{y === thisYear ? 'this year' : `in ${y - thisYear} year${y - thisYear > 1 ? 's' : ''}`}</span>
              </button>
            ))}
          </div>
          <p className="text-[13.5px] text-ink-muted mt-4">Already at uni or finished? Pick the year you finished school; graduate programs are planned for after a 3-year degree, which you can adjust when you apply.</p>
          <div className="mt-6 flex gap-3">
            <button type="button" className="btn btn-navy" onClick={() => go(ids.length ? 3 : 2)}>{ids.length ? 'See my plan' : 'Next: choose schools'} →</button>
            {ids.length > 0 && <button type="button" className="btn btn-outline" onClick={() => go(2)}>Change schools</button>}
          </div>
        </section>
      )}

      {/* ── Step 2: schools ── */}
      {step === 2 && (
        <section className="panel p-6 md:p-8 max-w-3xl">
          <h2 className="font-display text-[1.6rem] font-semibold text-navy mb-1">Which schools are you considering?</h2>
          <p className="text-ink-soft mb-5">Tick as many as you like. You can change this any time.</p>
          <div className="flex flex-wrap gap-2 mb-3">
            {COUNTRIES.map((c) => (
              <button key={c.code} type="button" onClick={() => { setCountry(c.code); setRegion(''); }} aria-pressed={country === c.code}
                className={`rounded-pill border px-3.5 py-1.5 text-[14px] ${country === c.code ? 'border-navy bg-navy text-white' : 'border-line-strong text-ink-soft hover:border-navy'}`}>{c.name}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            <button type="button" onClick={() => setRegion('')} className={`text-[13px] px-2.5 py-1 rounded-sm ${region === '' ? 'bg-surface-cool text-navy font-semibold' : 'text-ink-soft hover:bg-surface-cool'}`}>All</button>
            {REGIONS.filter((r) => r.country === country && SCHOOLS.some((s) => s.region === r.code)).map((r) => (
              <button key={r.code} type="button" onClick={() => setRegion(r.code)} className={`text-[13px] px-2.5 py-1 rounded-sm ${region === r.code ? 'bg-surface-cool text-navy font-semibold' : 'text-ink-soft hover:bg-surface-cool'}`}>{r.code}</button>
            ))}
          </div>
          <div className="border-t border-line">
            {SCHOOLS.filter((s) => s.country === country && (!region || s.region === region)).map((s) => (
              <div key={s.id} className="py-3 border-b border-line">
                <p className="font-semibold text-navy text-[15px]">{s.short} <span className="font-normal font-mono text-[12px] text-ink-muted">{s.region}</span></p>
                {s.programs.map((p) => (
                  <label key={p.id} className="flex items-start gap-2.5 py-1 cursor-pointer">
                    <input type="checkbox" checked={ids.includes(p.id)} onChange={() => toggleId(p.id)} className="mt-1 accent-[#0F7B57]" />
                    <span className="text-[14px] leading-snug"><EntryBadge entry={p.entry} /> <span className="text-ink-soft">{p.name}</span></span>
                  </label>
                ))}
              </div>
            ))}
          </div>
          <div className="sticky bottom-3 mt-5">
            <div className="flex flex-wrap items-center gap-3 bg-surface/95 backdrop-blur rounded-lg py-2">
              <button type="button" className="btn btn-navy" disabled={!ids.length} onClick={() => { setTab('next'); go(3); }}>
                {ids.length ? `Build my plan (${ids.length})` : 'Tick at least one'} →
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => go(1)}>← Back</button>
              {ids.length > 0 && <button type="button" onClick={() => setIds([])} className="text-[13px] text-ink-muted underline ml-auto">Clear all</button>}
            </div>
          </div>
        </section>
      )}

      {/* ── Step 3: plan ── */}
      {step === 3 && ids.length > 0 && (
        <div>
          <section className="panel p-5 md:p-6 mb-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="section-eyebrow !mb-1">Your plan · saved on this device</p>
                <h2 className="font-display text-[1.6rem] font-semibold text-navy leading-tight">Finishing school in {year}</h2>
                <p className="text-[14px] text-ink-soft mt-1">
                  {plan.programs.length} program{plan.programs.length > 1 ? 's' : ''} ·{' '}
                  <button type="button" className="underline" onClick={() => go(2)}>edit schools</button> ·{' '}
                  <button type="button" className="underline" onClick={() => go(1)}>change year</button>
                </p>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                <button type="button" className="btn btn-navy" onClick={() => download('pracxam-med-applications.ics', toIcs(plan.timeline), 'text/calendar')}>Add dates to my calendar</button>
                <button type="button" className="btn btn-outline" onClick={() => window.print()}>Print</button>
                <button type="button" className="btn btn-outline" onClick={async () => { try { await navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ } }}>{copied ? 'Copied ✓' : 'Share link'}</button>
              </div>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {plan.programs.map(({ school, program, applyYear, startYear }) => (
                <li key={program.id} className="rounded-md border border-line bg-paper px-3 py-1.5 text-[13.5px]">
                  <span className="font-semibold text-navy">{school.short}</span> <EntryBadge entry={program.entry} />
                  <span className="num text-ink-muted"> · apply {applyYear}, start {startYear}</span>
                </li>
              ))}
            </ul>
          </section>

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
                  {GENERAL_CHECKLIST.filter((g) => !done.includes(g.key)).slice(0, 3).map((g) => (
                    <li key={g.key} className="flex gap-2"><span className="text-teal" aria-hidden="true">—</span>{g.label}</li>
                  ))}
                </ul>
                <button type="button" onClick={() => setTab('checklist')} className="mt-3 text-[14px] underline decoration-line-strong underline-offset-4">Open the full checklist →</button>
              </div>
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
              <Checklist title="For every application" items={GENERAL_CHECKLIST} done={done} toggle={toggleDone} defaultOpen />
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
                        <Link href={`/guide/templates/${id}`} className="panel p-4 block hover:border-navy transition-colors">
                          <span className="font-semibold text-navy">{t.title}</span>
                          <span className="block text-[13.5px] text-ink-soft mt-1">{t.summary}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          )}

          <div className="mt-8 print:hidden"><Disclaimer compact /></div>
        </div>
      )}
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
                  {t && <Link href={`/guide/templates/${t.id}`} className="text-teal-deep underline decoration-teal/40 underline-offset-2">Template: {t.title}</Link>}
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
