'use client';
import { useState } from 'react';

type Region = 'ANZ' | 'UK';

const content: Record<Region, { title: string; rows: { k: string; v: string }[] }> = {
  ANZ: {
    title: 'Applying in Australia or New Zealand',
    rows: [
      { k: 'UCAT ANZ', v: 'All four subtests with official timings: VR 44 Qs in 22 min, DM 35 in 37, QR 36 in 26, SJ 69 in 26. Full mocks under simulated test conditions.' },
      { k: 'MMI', v: 'Separate NZ and AU station banks, including Auckland-style 7-station circuits and short-answer formats.' },
      { k: 'Casper', v: 'Casper-style video and typed scenarios. Auckland weights Casper at 50% for 2028 entry, with no UCAT.' },
    ],
  },
  UK: {
    title: 'Applying in the UK',
    rows: [
      { k: 'UCAT', v: 'All four subtests with official timings, passage sets, full mocks and topic analytics. Mocks show SJ as an estimated Band 1–4, the way UCAT (UK) reports it.' },
      { k: 'Pathway', v: 'All UK medical and dental schools in the free Pathway Planner, with UCAS deadlines, UCAT and GAMSAT timing, and personal statement feedback.' },
      { k: 'Interviews', v: 'UK MMI stations and a panel-interview format: motivation, ethics and UK law, the NHS, health inequalities, role-plays, NHS values and Good medical practice, each with an answer guide.' },
      { k: 'Casper', v: 'Few UK schools use Casper. The practice is here if one of yours does.' },
    ],
  },
};

export default function RegionSwitch() {
  const [region, setRegion] = useState<Region>('ANZ');
  const c = content[region];
  return (
    <div className="panel p-6 md:p-8">
      <div role="tablist" aria-label="Region" className="inline-flex p-1 rounded-md bg-surface-cool border border-line mb-6">
        {(['ANZ', 'UK'] as Region[]).map((r) => (
          <button
            key={r}
            role="tab"
            aria-selected={region === r}
            onClick={() => setRegion(r)}
            className={`px-4 py-1.5 rounded-sm text-[14px] font-semibold transition-colors ${region === r ? 'bg-surface text-navy shadow-md' : 'text-ink-soft hover:text-navy'}`}
          >
            {r === 'ANZ' ? 'Australia / NZ' : 'United Kingdom'}
          </button>
        ))}
      </div>
      <h3 className="font-display text-[1.5rem] font-semibold text-navy mb-4">{c.title}</h3>
      <dl className="divide-y divide-line">
        {c.rows.map((r) => (
          <div key={r.k} className="grid sm:grid-cols-[140px_1fr] gap-1 sm:gap-6 py-3.5">
            <dt className="font-mono text-[12.5px] font-semibold uppercase tracking-wider text-ink-muted pt-0.5">{r.k}</dt>
            <dd className="text-[15.5px] text-ink leading-relaxed">{r.v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
