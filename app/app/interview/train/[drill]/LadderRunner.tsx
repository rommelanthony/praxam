'use client';
// Drill F: Follow-up ladder. Read the station, answer it (typed, 90 s), then
// answer each follow-up as it appears (45 s each). AI marks the whole ladder.
import Link from 'next/link';
import { useRef, useState } from 'react';
import type { Edition } from '@/lib/mmi/content';
import type { LadderItem } from '@/lib/mmi/train/items';
import { LADDER_LABELS, type LadderAi, type LadderScores } from '@/lib/mmi/train/prompts';
import { LADDER_MAIN_S, LADDER_PREP_S, LADDER_PROBE_S, type DrillInfo } from '@/lib/mmi/train/types';
import StationTable from '@/components/mmi/StationTable';
import { postAi } from '@/components/mmi/TrainAiResult';
import { useCountdown } from './useCountdown';

type Rung = { text: string; usedS: number };
type Phase = 'ready' | 'prep' | 'answer' | 'next' | 'marking' | 'done' | 'error';

export default function LadderRunner({ drill, edition, item }: { drill: DrillInfo; edition: Edition; item: LadderItem }) {
  const questions = [item.question, ...item.probes];
  const [phase, setPhase] = useState<Phase>('ready');
  const [rung, setRung] = useState(0);
  const [text, setText] = useState('');
  const [rungs, setRungs] = useState<Rung[]>([]);
  const [fb, setFb] = useState<LadderAi | null>(null);
  const [error, setError] = useState('');
  const started = useRef(0);
  const area = useRef<HTMLTextAreaElement>(null);
  const allowed = rung === 0 ? LADDER_MAIN_S : LADDER_PROBE_S;

  const prepLeft = useCountdown(LADDER_PREP_S, phase === 'prep', () => startAnswer(0));
  const answerLeft = useCountdown(allowed, phase === 'answer', () => finishRung());

  function startAnswer(i: number) {
    setRung(i);
    setText('');
    started.current = Date.now();
    setPhase('answer');
    setTimeout(() => area.current?.focus(), 0);
  }

  function finishRung() {
    const usedS = Math.min(allowed, Math.max(1, Math.round((Date.now() - started.current) / 1000)));
    const next = [...rungs, { text, usedS }];
    setRungs(next);
    if (next.length < questions.length) {
      setPhase('next'); // brief reset so the next countdown restarts cleanly
      setTimeout(() => startAnswer(next.length), 0);
    } else {
      void mark(next);
    }
  }

  async function mark(all: Rung[]) {
    setPhase('marking');
    const r = await postAi({ kind: 'ladder', edition, itemId: item.id, answers: all });
    if (r.ok && r.feedback.kind === 'ladder') {
      setFb(r.feedback);
      setPhase('done');
    } else {
      setError(r.ok ? 'The AI check didn’t work this time.' : r.message);
      setPhase('error');
    }
  }

  const shell = (children: React.ReactNode) => (
    <div className="container-px py-10 max-w-[760px]">
      <Link href={`/app/interview/train?edition=${edition}`} className="text-[14px] text-teal-deep hover:underline">← Train</Link>
      <h1 className="mt-2 text-[1.7rem] font-bold text-navy">{drill.title}</h1>
      <p className="text-ink-soft mb-6">{drill.blurb}</p>
      {children}
    </div>
  );

  const station = (
    <div className="rounded-lg border border-line bg-surface-cool p-5 mb-5">
      <div className="text-[12.5px] font-semibold uppercase tracking-wider text-ink-muted mb-1">{item.title} · {item.typeLabel}</div>
      <p className="text-ink mb-2">{item.scenario}</p>
      {item.table && <StationTable table={item.table} />}
      <p className="font-semibold text-navy">{item.question}</p>
    </div>
  );

  if (phase === 'ready') {
    return shell(
      <div className="rounded-lg border border-line bg-surface p-6 text-center">
        <p className="text-ink-soft mb-2">You’ll get {LADDER_PREP_S} seconds to read a station, then {LADDER_MAIN_S} seconds to type your answer.</p>
        <p className="text-ink-soft mb-4">
          Then the interviewer asks {item.probes.length} follow-up questions, one at a time, {LADDER_PROBE_S} seconds each. You won’t see them in advance. Keep your view consistent, or explain why it changed.
        </p>
        <button type="button" className="btn btn-teal btn-large" autoFocus onClick={() => setPhase('prep')}>Show the station</button>
      </div>,
    );
  }

  if (phase === 'prep') {
    return shell(
      <>
        {station}
        <div className="flex items-center justify-between rounded-md bg-navy p-4 text-white" aria-live="polite">
          <span>Prep time… {prepLeft}s · Route: {item.steps}</span>
          <button type="button" className="btn" style={{ background: 'rgba(255,255,255,.12)', color: 'white' }} onClick={() => startAnswer(0)}>Start answering</button>
        </div>
      </>,
    );
  }

  if (phase === 'answer' || phase === 'next') {
    return shell(
      <>
        {station}
        <ol className="mb-4 space-y-2">
          {rungs.map((r, i) => (
            <li key={i} className="rounded-md border border-line bg-surface p-3 text-[14px] text-ink-soft">
              <strong className="text-navy">{i === 0 ? 'Main question' : `Follow-up ${i}`}:</strong> {questions[i]}
              <p className="mt-1 whitespace-pre-wrap text-ink">{r.text || <em className="text-ink-muted">No answer</em>}</p>
            </li>
          ))}
        </ol>
        <div className="rounded-lg border-2 border-navy bg-surface p-4">
          <div className="mb-2 flex items-start justify-between gap-3">
            <label htmlFor="ladder-answer" className="font-semibold text-navy">
              {rung === 0 ? 'Your answer' : `Follow-up ${rung} of ${item.probes.length}: ${questions[rung]}`}
            </label>
            <span className="shrink-0 rounded-pill bg-navy px-3 py-1 text-[14px] font-semibold text-white" aria-live="polite" aria-label={`${answerLeft} seconds left`}>
              {phase === 'answer' ? answerLeft : allowed}s
            </span>
          </div>
          <textarea
            id="ladder-answer"
            ref={area}
            value={text}
            onChange={(e) => setText(e.target.value)}
            readOnly={phase !== 'answer'}
            rows={rung === 0 ? 7 : 5}
            maxLength={3000}
            className="w-full rounded-md border-2 border-line bg-surface p-3 text-[15px] text-ink focus:border-navy focus:outline-none"
          />
          <div className="mt-2 flex justify-end">
            <button type="button" className="btn btn-navy" onClick={finishRung} disabled={phase !== 'answer'}>
              {rung < questions.length - 1 ? 'Done, next question' : 'Done, get feedback'}
            </button>
          </div>
        </div>
      </>,
    );
  }

  if (phase === 'marking') {
    return shell(
      <div className="rounded-lg border border-line bg-surface p-6 text-center" aria-live="polite">
        <p className="font-semibold text-navy">Reading your ladder…</p>
        <p className="text-ink-soft">This takes about 10–20 seconds.</p>
      </div>,
    );
  }

  if (phase === 'error') {
    return shell(
      <>
        <div role="alert" className="rounded-md bg-amber-soft p-4 mb-4 text-ink">
          <p className="font-semibold text-amber mb-1">No feedback this time</p>
          <p>{error}</p>
          <button type="button" className="btn btn-teal mt-3" onClick={() => mark(rungs)}>Try again</button>
        </div>
        <Review questions={questions} rungs={rungs} fb={null} />
        <Actions edition={edition} item={item} />
      </>,
    );
  }

  // done
  const total = fb ? fb.scores.depth + fb.scores.consistency + fb.scores.flexibility : 0;
  return shell(
    <>
      <div className="rounded-lg border border-line bg-surface p-6 mb-6" aria-live="polite">
        <div className="text-[13px] font-semibold uppercase tracking-wider text-ink-muted mb-1">Ladder complete</div>
        <div className="text-[2rem] font-extrabold text-navy mb-3">{total} / 15</div>
        <div className="grid gap-3 sm:grid-cols-3 mb-3">
          {fb &&
            (Object.keys(LADDER_LABELS) as Array<keyof LadderScores>).map((k) => (
              <div key={k}>
                <div className="flex justify-between text-[14px] font-semibold text-navy">
                  <span>{LADDER_LABELS[k].label}</span>
                  <span>{fb.scores[k]} / 5</span>
                </div>
                <div className="mt-1 h-2 rounded-pill bg-surface-cool overflow-hidden" aria-hidden>
                  <div className="h-full bg-teal" style={{ width: `${(fb.scores[k] / 5) * 100}%` }} />
                </div>
                <p className="mt-1 text-[12.5px] text-ink-muted">{LADDER_LABELS[k].what}</p>
              </div>
            ))}
        </div>
        {fb?.summary && <p className="text-ink">{fb.summary}</p>}
        {fb?.nextStep && <p className="mt-2 text-ink"><strong className="text-navy">Next:</strong> {fb.nextStep}</p>}
        <p className="mt-2 text-[12.5px] text-ink-muted">AI practice feedback, not a predicted score. Saved to your progress.</p>
      </div>
      <Review questions={questions} rungs={rungs} fb={fb} />
      <Actions edition={edition} item={item} />
    </>,
  );
}

function Review({ questions, rungs, fb }: { questions: string[]; rungs: Rung[]; fb: LadderAi | null }) {
  return (
    <ol className="space-y-3 mb-8">
      {questions.map((q, i) => (
        <li key={i} className="rounded-md border border-line bg-surface p-4 text-[14.5px]">
          <div className="font-semibold text-navy">{i === 0 ? 'Main question' : `Follow-up ${i}`}: {q}</div>
          <p className="mt-1 whitespace-pre-wrap text-ink-soft">{rungs[i]?.text || <em>No answer</em>}</p>
          {fb?.rungs[i]?.wentWell && <p className="mt-2 text-ink"><strong className="text-teal-deep">Went well:</strong> {fb.rungs[i].wentWell}</p>}
          {fb?.rungs[i]?.tryInstead && <p className="mt-1 text-ink"><strong className="text-navy">Try:</strong> {fb.rungs[i].tryInstead}</p>}
        </li>
      ))}
    </ol>
  );
}

function Actions({ edition, item }: { edition: Edition; item: LadderItem }) {
  return (
    <div className="flex flex-wrap gap-3">
      <a href={`/app/interview/train/ladder?edition=${edition}`} className="btn btn-teal">Another ladder</a>
      <Link href={`/app/interview/train/station/${encodeURIComponent(item.id)}?edition=${edition}`} className="btn btn-navy">Study this station</Link>
      <Link href={`/app/interview/train?edition=${edition}`} className="btn btn-ghost">Back to Train</Link>
    </div>
  );
}
