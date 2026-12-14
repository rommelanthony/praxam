'use client';
// Country → state → university picker for the free Pathway Planner.
// Selection is kept in the URL (?country=&state=&uni=&entry=&course=) so links can be shared.
// NZ has only three schools, so it skips the region step and lists them all.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { SCHOOLS, ENTRY_HELP, ENTRY_LABEL } from '@/lib/guide/schools';
import { COUNTRIES, REGIONS } from '@/lib/guide/shared';
import type { Course, EntryType } from '@/lib/guide/types';
import { COURSES, courseOf } from '@/lib/site/courses';
import ProgramDetail from './ProgramDetail';
import CompareTable from './CompareTable';
import { usePlan } from '@/lib/guide/usePlan';

const ENTRIES: EntryType[] = ['undergrad', 'provisional', 'graduate'];

function Select({ id, label, value, onChange, children }: { id: string; label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label htmlFor={id} className="block">
      <span className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-md border border-line-strong bg-surface px-3 py-2.5 text-[15px] text-ink focus:outline-none focus:shadow-glow focus:border-teal"
      >
        {children}
      </select>
    </label>
  );
}

export default function GuideExplorer({ onOpenPlan }: { onOpenPlan?: () => void }) {
  const plan = usePlan();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [country, setCountry] = useState(params.get('country') ?? 'AU');
  const [state, setState] = useState(params.get('state') ?? '');
  const [uni, setUni] = useState(params.get('uni') ?? '');
  const [entries, setEntries] = useState<EntryType[]>(() => {
    const e = params.get('entry');
    return e ? (e.split(',').filter((x) => ENTRIES.includes(x as EntryType)) as EntryType[]) : ENTRIES;
  });

  const [course, setCourse] = useState<Course | 'all'>(() => {
    const c = params.get('course');
    return COURSES.some((x) => x.id === c) ? (c as Course) : 'all';
  });

  useEffect(() => {
    const q = new URLSearchParams();
    q.set('country', country);
    if (course !== 'all') q.set('course', course);
    if (state) q.set('state', state);
    if (uni) q.set('uni', uni);
    if (entries.length !== ENTRIES.length) q.set('entry', entries.join(','));
    const view = new URLSearchParams(window.location.search).get('view');
    if (view) q.set('view', view);
    router.replace(`${pathname}?${q.toString()}`, { scroll: false });
  }, [country, state, uni, entries, course, pathname, router]);

  const regions = REGIONS.filter((r) => r.country === country);
  const byRegion = country !== 'NZ';
  const needsRegion = byRegion && !state && !uni;
  const courseOk = (p: { course?: Course }) => course === 'all' || courseOf(p) === course;
  const schools = SCHOOLS.filter((s) => s.country === country && (!state || s.region === state) && s.programs.some(courseOk));
  const courses = COURSES.filter((c) => SCHOOLS.some((s) => s.country === country && s.programs.some((p) => courseOf(p) === c.id)));
  const schoolWord = course === 'all' ? 'schools' : COURSES.find((c) => c.id === course)!.schools;
  const chosen = uni ? SCHOOLS.find((s) => s.id === uni) : undefined;

  const list = useMemo(
    () =>
      (chosen ? [chosen] : schools).flatMap((school) =>
        school.programs.filter((p) => entries.includes(p.entry) && courseOk(p)).map((program) => ({ school, program })),
      ),
    [chosen, schools, entries, course],
  );

  const [compare, setCompare] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  function toggleCompare(id: string) {
    setCompare((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < 3 ? [...cur, id] : cur));
  }

  function toggle(e: EntryType) {
    setEntries((cur) => (cur.includes(e) ? (cur.length > 1 ? cur.filter((x) => x !== e) : cur) : [...cur, e]));
  }

  return (
    <div>
      <div className={`panel p-5 md:p-6 grid gap-4 ${byRegion ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        <Select id="g-country" label="Country" value={country} onChange={(v) => { setCountry(v); setState(''); setUni(''); }}>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </Select>
        {byRegion && (
          <Select id="g-state" label={country === 'UK' ? 'Region' : 'State or territory'} value={state} onChange={(v) => { setState(v); setUni(''); }}>
            <option value="">All</option>
            {regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
          </Select>
        )}
        <Select id="g-uni" label="University" value={uni} onChange={setUni}>
          <option value="">All universities ({schools.length})</option>
          {schools.map((s) => (
            <option key={s.id} value={s.id}>
              {s.short} · {[...new Set(s.programs.map((p) => ENTRY_LABEL[p.entry]))].join(' / ')}
            </option>
          ))}
        </Select>
        {courses.length > 1 && (
          <div className={`${byRegion ? 'md:col-span-3' : 'md:col-span-2'} flex flex-wrap items-center gap-2`} role="group" aria-label="Course">
            <span className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mr-1">Course</span>
            {([{ id: 'all', label: 'All' }, ...courses] as { id: Course | 'all'; label: string }[]).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => { setCourse(c.id); setUni(''); }}
                aria-pressed={course === c.id}
                className={`rounded-pill border px-3 py-1 text-[13.5px] transition-colors ${course === c.id ? 'border-navy bg-navy text-white' : 'border-line-strong text-ink-soft hover:border-navy'}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
        <div className={`${byRegion ? 'md:col-span-3' : 'md:col-span-2'} flex flex-wrap items-center gap-2 pt-1`}>
          <span className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mr-1">Show</span>
          {ENTRIES.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => toggle(e)}
              aria-pressed={entries.includes(e)}
              title={ENTRY_HELP[e]}
              className={`rounded-pill border px-3 py-1 text-[13.5px] transition-colors ${entries.includes(e) ? 'border-navy bg-navy text-white' : 'border-line-strong text-ink-soft hover:border-navy'}`}
            >
              {ENTRY_LABEL[e]}
            </button>
          ))}
        </div>
      </div>

      {!needsRegion && (
        <p className="text-[14px] text-ink-muted mt-4 mb-5" aria-live="polite">
          {list.length} program{list.length === 1 ? '' : 's'}{chosen ? ` at ${chosen.short}` : ''}. Tap <strong className="font-semibold text-ink-soft">Show details</strong> for requirements, dates, costs and how to apply, or <strong className="font-semibold text-ink-soft">Add to my plan</strong> to get your dates and checklist.
        </p>
      )}
      {needsRegion && <div className="mt-6" />}

      {needsRegion ? (
        <div>
          <p className="text-[15px] text-ink-soft mb-3">{country === 'UK' ? `Pick a region to see its ${schoolWord}:` : `Pick a state or territory to see its ${schoolWord}:`}</p>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {regions.map((r) => {
              const n = SCHOOLS.filter((s) => s.region === r.code && s.programs.some(courseOk));
              if (!n.length) return null;
              return (
                <li key={r.code}>
                  <button type="button" onClick={() => setState(r.code)} className="panel w-full text-left p-4 hover:border-navy transition-colors">
                    <span className="block font-semibold text-navy">{r.name}</span>
                    <span className="block text-[13px] text-ink-muted mt-0.5">{n.map((s) => s.short).join(', ')}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
      <div className="space-y-4">
        {list.map(({ school, program }) => (
          <ProgramDetail
            key={program.id}
            school={school}
            program={program}
            defaultOpen={!!chosen && list.length === 1}
            compare={{ checked: compare.includes(program.id), disabled: compare.length >= 3, toggle: () => toggleCompare(program.id) }}
          />
        ))}
      </div>
      )}
      {chosen && (
        <Link href={`/pathway/${chosen.id}`} className="inline-block mt-5 text-[14.5px] text-ink-soft underline decoration-line-strong underline-offset-4">Shareable page for {chosen.short} →</Link>
      )}

      {(compare.length > 0 || plan.ids.length > 0) && (
        <div className="sticky bottom-3 z-40 mt-6">
          <div className="panel shadow-lg px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {plan.ids.length > 0 && (
              <>
                <span className="text-[14px] text-ink-soft">
                  <strong className="text-navy">{plan.ids.length}</strong> in my plan
                </span>
                <button type="button" className="btn btn-navy !py-1.5" onClick={onOpenPlan}>See my plan →</button>
                {plan.sync === 'local' && (
                  <Link href="/sign-up?next=%2Fpathway%3Fview%3Dplan" className="text-[13.5px] text-teal-deep font-semibold underline decoration-teal/40 underline-offset-4">Save it free</Link>
                )}
              </>
            )}
            {compare.length > 0 && (
              <span className="flex flex-wrap items-center gap-3 sm:ml-auto">
                <button type="button" className="btn btn-outline !py-1.5" disabled={compare.length < 2} onClick={() => setShowCompare(true)}>
                  {compare.length < 2 ? 'Tick one more to compare' : `Compare ${compare.length} side by side`}
                </button>
                <button type="button" className="text-[13.5px] text-ink-muted underline" onClick={() => setCompare([])}>Clear</button>
              </span>
            )}
          </div>
        </div>
      )}
      {showCompare && compare.length >= 2 && <CompareTable ids={compare} onClose={() => setShowCompare(false)} onPlan={onOpenPlan} />}
    </div>
  );
}
