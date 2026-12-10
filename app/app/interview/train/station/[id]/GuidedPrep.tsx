'use client';
// Guided station, pass 1: write a few words per framework step with no clock,
// compare with a strong plan, then sit the station for real.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Edition } from '@/lib/mmi/content';
import type { StudyData } from '@/lib/mmi/train/study';
import StudyPanel from '@/components/mmi/StudyPanel';
import StationTable from '@/components/mmi/StationTable';
import type { StationTable as StationTableData } from '@/lib/mmi/content';

type Props = { edition: Edition; station: { id: string; title: string; domain: string; scenario: string; question: string; table: StationTableData | null }; data: StudyData };

export default function GuidedPrep({ edition, station, data }: Props) {
  const storeKey = `mmi-guided:${edition}:${station.id}`;
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [compared, setCompared] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storeKey);
      if (saved) setNotes(JSON.parse(saved));
    } catch {}
  }, [storeKey]);
  useEffect(() => {
    try {
      sessionStorage.setItem(storeKey, JSON.stringify(notes));
    } catch {}
  }, [storeKey, notes]);

  const filled = data.steps.filter((s) => (notes[s.key] ?? '').trim()).length;

  return (
    <div className="container-px py-10 max-w-[820px]">
      <Link href={`/app/interview/train?edition=${edition}`} className="text-[14px] text-teal-deep hover:underline">← Train</Link>
      <p className="mt-3 text-[13px] font-semibold uppercase tracking-wider text-teal-deep">Guided station · step 1 of 3: plan it</p>
      <h1 className="text-[1.7rem] font-bold text-navy">{station.title}</h1>
      <ol className="mt-2 mb-6 flex flex-wrap gap-2 text-[13px]" aria-label="Guided steps">
        <li className="rounded-pill bg-navy px-3 py-1 font-semibold text-white">1. Plan with the framework</li>
        <li className="rounded-pill bg-surface-cool px-3 py-1 text-ink-soft">2. Answer for real (30 s prep, 3 min)</li>
        <li className="rounded-pill bg-surface-cool px-3 py-1 text-ink-soft">3. Read feedback, then retry</li>
      </ol>

      <div className="rounded-lg border border-line bg-surface-cool p-5 mb-6">
        <div className="text-[12.5px] font-semibold uppercase tracking-wider text-ink-muted mb-1">{station.domain}</div>
        <p className="text-ink mb-2">{station.scenario}</p>
        {station.table && <StationTable table={station.table} />}
        <p className="font-semibold text-navy">{station.question}</p>
      </div>

      <p className="text-ink-soft mb-3">
        This is a <strong className="text-navy">{data.typeLabel}</strong> station. {data.oneLiner} There’s no clock: write a few words for each step.
      </p>

      <ol className="space-y-3 mb-6">
        {data.steps.map((s, i) => (
          <li key={s.key} className="rounded-md border border-line bg-surface p-3">
            <label htmlFor={`g-${s.key}`} className="block font-semibold text-navy">
              {i + 1}. {s.label} <span className="font-normal text-ink-muted">· {s.ask}</span>
            </label>
            <textarea
              id={`g-${s.key}`}
              rows={2}
              maxLength={400}
              value={notes[s.key] ?? ''}
              onChange={(e) => setNotes((n) => ({ ...n, [s.key]: e.target.value }))}
              className="mt-1 w-full rounded-md border-2 border-line bg-surface p-2 text-[15px] text-ink focus:border-navy focus:outline-none"
            />
            {compared && s.say && <p className="mt-2 text-[14px] text-ink-soft"><strong className="text-teal-deep">Strong plan:</strong> {s.say}</p>}
          </li>
        ))}
      </ol>

      {!compared ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[14px] text-ink-muted">{filled} of {data.steps.length} steps planned</span>
          <button type="button" className="btn btn-teal" onClick={() => setCompared(true)}>Compare with a strong plan</button>
        </div>
      ) : (
        <>
          <section className="rounded-lg border border-line bg-surface p-5 mb-6" aria-live="polite">
            <h2 className="text-[1.15rem] font-bold text-navy mb-3">How a strong answer is built</h2>
            <StudyPanel data={{ ...data, steps: [] }} showModel={false} />
          </section>
          <div className="rounded-lg border border-navy bg-navy p-5 text-white">
            <p className="font-semibold mb-1">Step 2: answer it for real</p>
            <p className="text-white/80 mb-4">Copy your plan onto paper if you like (paper notes are allowed). You’ll get 30 seconds to prepare and 3 minutes to answer, with AI feedback afterwards. The model answer appears on the results page.</p>
            <Link href={`/app/interview/session?edition=${edition}&station=${encodeURIComponent(station.id)}`} className="btn btn-teal">Start the timed attempt</Link>
          </div>
        </>
      )}
    </div>
  );
}
