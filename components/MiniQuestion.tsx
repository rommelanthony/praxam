'use client';
import { useState } from 'react';
import type { Mini } from '@/lib/site/exams';

const L = 'ABCDE';

// One original practice question with a reveal, for the public exam guides.
export default function MiniQuestion({ q }: { q: Mini }) {
  const [picked, setPicked] = useState<number | null>(null);
  const cls = (i: number) =>
    picked === null ? 'demo-choice' : i === q.answer ? 'demo-choice locked correct' : i === picked ? 'demo-choice locked incorrect' : 'demo-choice locked';
  return (
    <div className="demo-card shadow-md">
      <div className="flex items-center justify-between gap-2 mb-5">
        <span className="font-mono text-[12px] font-semibold uppercase tracking-wider text-ink-soft">{q.label}</span>
        <span className="font-mono text-[12px] text-ink-muted">Free sample</span>
      </div>
      {q.passage && <div className="demo-passage mb-5">{q.passage}</div>}
      <p className="font-semibold text-[17px] mb-5 leading-snug text-navy">{q.stem}</p>
      <div className="grid gap-2.5">
        {q.options.map((o, i) => (
          <button key={o} type="button" className={cls(i)} onClick={() => picked === null && setPicked(i)} disabled={picked !== null}>
            <span className="letter">{L[i]}</span>
            {o}
          </button>
        ))}
      </div>
      {picked === null ? (
        <p className="mt-4 text-[13.5px] text-ink-muted">Pick an answer to see the explanation.</p>
      ) : (
        <div className="demo-explanation" style={{ animation: 'fadeUp 280ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
          <strong>{picked === q.answer ? 'Correct: ' : 'Answer: '}{L[q.answer]}, {q.options[q.answer]}</strong>
          <p>{q.why}</p>
        </div>
      )}
    </div>
  );
}
