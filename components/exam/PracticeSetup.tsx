'use client';
// Practice start screen: choose Tutor or Timed mode and how many questions.
import { useState } from 'react';
import { OFFICIAL_FORMAT, isTimedSubtest, paceSeconds, timeBudgetSeconds, formatClock } from '@/lib/exam/pace';

export type PracticeConfig = { mode: 'tutor' | 'timed'; count: number };

export default function PracticeSetup({
  label,
  subtest,
  onStart,
}: {
  label: string;
  subtest: string;
  onStart: (c: PracticeConfig) => void;
}) {
  const [mode, setMode] = useState<'tutor' | 'timed'>('tutor');
  const full = isTimedSubtest(subtest) ? OFFICIAL_FORMAT[subtest].questions : 40;
  const lengths = [10, 20, full];
  const [count, setCount] = useState(20);
  const pace = isTimedSubtest(subtest) ? paceSeconds(subtest) : null;

  return (
    <div className="container-px py-12 max-w-2xl">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">{label}</p>
      <h1 className="text-[clamp(1.6rem,3vw,2.2rem)] font-bold tracking-tight text-navy mb-8">Set up your practice</h1>

      <fieldset className="mb-8">
        <legend className="text-[14px] font-semibold text-navy mb-3">Mode</legend>
        <div className="grid sm:grid-cols-2 gap-3">
          {([
            { v: 'tutor', name: 'Tutor', desc: 'See the answer and explanation after each question. No clock.' },
            { v: 'timed', name: 'Timed', desc: pace
                ? `Real test pace (${Math.round(pace)} s a question). Change answers, flag, review, then see results at the end.`
                : 'Real test pace. Results at the end.' },
          ] as const).map((m) => (
            <label
              key={m.v}
              className={`cursor-pointer rounded-lg border p-4 transition-all ${mode === m.v ? 'border-navy ring-1 ring-navy bg-navy/5' : 'border-line bg-surface hover:border-teal-soft'}`}
            >
              <input type="radio" name="mode" value={m.v} checked={mode === m.v} onChange={() => setMode(m.v)} className="sr-only" />
              <span className="block font-bold text-navy mb-1">{m.name}</span>
              <span className="block text-[14px] text-ink-soft">{m.desc}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mb-8">
        <legend className="text-[14px] font-semibold text-navy mb-3">Questions</legend>
        <div className="flex flex-wrap gap-2">
          {lengths.map((n) => (
            <label
              key={n}
              className={`cursor-pointer px-4 py-2 rounded-full border text-[14px] font-semibold ${count === n ? 'border-navy bg-navy text-white' : 'border-line text-ink hover:border-teal-soft'}`}
            >
              <input type="radio" name="count" value={n} checked={count === n} onChange={() => setCount(n)} className="sr-only" />
              {n === full ? `Full section (${n})` : n}
            </label>
          ))}
        </div>
        {mode === 'timed' && isTimedSubtest(subtest) && (
          <p className="mt-3 text-[13px] text-ink-muted">
            Time allowed: about {formatClock(timeBudgetSeconds(subtest, count))}. Questions come in whole passage sets, so the count can run slightly over.
          </p>
        )}
      </fieldset>

      <button
        type="button"
        onClick={() => onStart({ mode, count })}
        className="w-full py-3 rounded-lg bg-navy text-white font-semibold text-[15px] hover:bg-navy/90"
      >
        Start {mode === 'timed' ? 'timed set' : 'practice'} →
      </button>
    </div>
  );
}
