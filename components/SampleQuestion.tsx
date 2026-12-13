'use client';
import { useState } from 'react';

// Original PracXAM item, written for the landing page.
const correctLetter = 'C';
const choices = [
  { letter: 'A', text: 'True' },
  { letter: 'B', text: 'False' },
  { letter: 'C', text: "Can't Tell" },
];

export default function SampleQuestion() {
  const [picked, setPicked] = useState<string | null>(null);

  function getClass(letter: string) {
    if (picked === null) return 'demo-choice';
    if (letter === correctLetter) return 'demo-choice locked correct';
    if (letter === picked) return 'demo-choice locked incorrect';
    return 'demo-choice locked';
  }

  return (
    <div className="demo-card shadow-md">
      <div className="flex items-center justify-between gap-2 mb-5">
        <span className="font-mono text-[12px] font-semibold uppercase tracking-wider text-ink-soft">Verbal Reasoning</span>
        <span className="font-mono text-[12px] text-ink-muted">aim ≈ 30 s</span>
      </div>
      <div className="demo-passage mb-5">
        A regional hospital audited hand hygiene on four wards over six months. On three of the wards, compliance
        rose from 61% to 84% after alcohol gel dispensers were moved to the foot of every bed. The fourth, a surgical
        ward that already had bedside dispensers, showed no change. In a survey, most nurses on the three wards said
        they had not realised how far away the old dispensers were.
      </div>
      <div className="font-semibold text-[17px] mb-5 leading-snug text-navy">
        Moving the dispensers caused the rise in hand hygiene compliance.
      </div>
      <div className="grid gap-2.5">
        {choices.map((c) => (
          <button
            key={c.letter}
            type="button"
            className={getClass(c.letter)}
            onClick={() => picked === null && setPicked(c.letter)}
            disabled={picked !== null}
          >
            <span className="letter">{c.letter}</span>
            {c.text}
          </button>
        ))}
      </div>
      {picked === null ? (
        <p className="mt-4 text-[13.5px] text-ink-muted">Pick an answer to see the explanation.</p>
      ) : (
        <div className="demo-explanation" style={{ animation: 'fadeUp 280ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
          <strong>{picked === correctLetter ? 'Correct: ' : 'Answer: '}C, Can&apos;t Tell</strong>
          <p className="mb-2">
            The passage says compliance rose <em>after</em> the move. It never says the move <em>caused</em> it.
            Six months is long enough for other changes, and the audit itself may have made staff more careful.
          </p>
          <p className="mb-1"><span className="font-semibold">Why not True:</span> the unchanged surgical ward and the survey
            point towards the dispensers, but suggestive evidence is not a stated cause.</p>
          <p><span className="font-semibold">Why not False:</span> nothing in the passage rules the dispensers out either.</p>
        </div>
      )}
    </div>
  );
}
