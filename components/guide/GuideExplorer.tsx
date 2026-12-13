'use client';
// Country → state → university picker for the free Medicine Entry Guide.
// Selection is kept in the URL (?country=&state=&uni=&entry=) so links can be shared.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { SCHOOLS, ENTRY_HELP, ENTRY_LABEL } from '@/lib/guide/schools';
import { COUNTRIES, REGIONS } from '@/lib/guide/shared';
import type { EntryType } from '@/lib/guide/types';
import ProgramDetail, { EntryBadge } from './ProgramDetail';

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

export default function GuideExplorer() {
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

  useEffect(() => {
    const q = new URLSearchParams();
    q.set('country', country);
    if (state) q.set('state', state);
    if (uni) q.set('uni', uni);
    if (entries.length !== ENTRIES.length) q.set('entry', entries.join(','));
    router.replace(`${pathname}?${q.toString()}`, { scroll: false });
  }, [country, state, uni, entries, pathname, router]);

  const regions = REGIONS.filter((r) => r.country === country);
  const schools = SCHOOLS.filter((s) => s.country === country && (!state || s.region === state));
  const chosen = uni ? SCHOOLS.find((s) => s.id === uni) : undefined;

  const list = useMemo(
    () =>
      (chosen ? [chosen] : schools).flatMap((school) =>
        school.programs.filter((p) => entries.includes(p.entry)).map((program) => ({ school, program })),
      ),
    [chosen, schools, entries],
  );

  function toggle(e: EntryType) {
    setEntries((cur) => (cur.includes(e) ? (cur.length > 1 ? cur.filter((x) => x !== e) : cur) : [...cur, e]));
  }

  return (
    <div>
      <div className="panel p-5 md:p-6 grid gap-4 md:grid-cols-3">
        <Select id="g-country" label="1 · Country" value={country} onChange={(v) => { setCountry(v); setState(''); setUni(''); }}>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </Select>
        <Select id="g-state" label={country === 'NZ' ? '2 · Region' : '2 · State or territory'} value={state} onChange={(v) => { setState(v); setUni(''); }}>
          <option value="">All</option>
          {regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
        </Select>
        <Select id="g-uni" label="3 · University" value={uni} onChange={setUni}>
          <option value="">All universities ({schools.length})</option>
          {schools.map((s) => (
            <option key={s.id} value={s.id}>
              {s.short} · {[...new Set(s.programs.map((p) => ENTRY_LABEL[p.entry]))].join(' / ')}
            </option>
          ))}
        </Select>
        <div className="md:col-span-3 flex flex-wrap items-center gap-2 pt-1">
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

      <p className="text-[14px] text-ink-muted mt-4 mb-6" aria-live="polite">
        {list.length} program{list.length === 1 ? '' : 's'}
        {chosen ? ` at ${chosen.short}` : ''}.{' '}
        <Link href={`/guide/planner${list.length ? `?add=${list.map((x) => x.program.id).join(',')}` : ''}`} className="underline decoration-line-strong underline-offset-2 hover:decoration-navy">
          Plan {list.length === 1 ? 'this' : list.length > 6 ? 'some of these' : 'these'} in the application planner →
        </Link>
      </p>

      {chosen ? (
        <div className="space-y-5">
          {list.map(({ school, program }) => <ProgramDetail key={program.id} school={school} program={program} />)}
          <Link href={`/guide/${chosen.id}`} className="inline-block text-[14.5px] text-ink-soft underline decoration-line-strong underline-offset-4">Shareable page for {chosen.short} →</Link>
        </div>
      ) : (
        <ul className="grid md:grid-cols-2 gap-4">
          {list.map(({ school, program }) => (
            <li key={program.id}>
              <button
                type="button"
                onClick={() => { setState(school.region); setUni(school.id); }}
                className="panel w-full text-left p-5 hover:border-navy transition-colors h-full"
              >
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <EntryBadge entry={program.entry} />
                  <span className="font-mono text-[12px] text-ink-muted">{school.region}</span>
                </div>
                <div className="font-semibold text-navy text-[16px]">{school.short}</div>
                <div className="text-[14.5px] text-ink-soft leading-snug mt-0.5">{program.name}</div>
                <div className="num text-[12.5px] text-ink-muted mt-3">
                  {program.tests.filter((t) => t !== 'none').map((t) => t.toUpperCase()).join(' + ') || 'No test'}
                  {program.atar?.min !== undefined ? ` · ATAR ${program.atar.min}` : ''}
                  {' · '}{program.length}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
