'use client';
// Runs one drill round: answer → instant feedback → next, then a summary that
// is saved to /api/mmi/drills (the server re-grades it).
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Edition } from '@/lib/mmi/content';
import type { DrillItem, LineItem, OpeningItem, PairItem, SpotItem, UnpackItem } from '@/lib/mmi/train/items';
import { OPENING_CHECKS, OPENING_READ_S, OPENING_WRITE_S, UNPACK_S, type DrillInfo } from '@/lib/mmi/train/types';
import { deliveryStats } from '@/lib/mmi/delivery';
import { openPaywall } from '@/components/PaywallModal';
import StationTable from '@/components/mmi/StationTable';
import { AiCheck } from '@/components/mmi/TrainAiResult';
import { useCountdown } from './useCountdown';

type Answer = { itemId: string; choice: string | number | string[] | null; correct: boolean; text?: string };
type Props = { drill: DrillInfo; edition: Edition; items: DrillItem[]; roundsLeft: number | null; pro: boolean };

export default function DrillRunner({ drill, edition, items, roundsLeft, pro }: Props) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [saved, setSaved] = useState<'idle' | 'saving' | 'saved' | 'error' | 'limit'>('idle');
  const [left, setLeft] = useState(roundsLeft);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const done = answers.length === items.length && !revealed;
  const item = items[idx];
  const current = answers[idx];

  const answer = useCallback(
    (a: Answer) => {
      setAnswers((prev) => (prev.length > idx ? prev : [...prev, a]));
      setRevealed(true);
    },
    [idx],
  );

  const next = () => {
    setRevealed(false);
    if (idx < items.length - 1) setIdx(idx + 1);
  };

  // Save once, when the round is finished.
  const savedRef = useRef(false);
  useEffect(() => {
    if (!done || savedRef.current) return;
    savedRef.current = true;
    setSaved('saving');
    fetch('/api/mmi/drills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drill: drill.key, edition, answers: answers.map(({ itemId, choice, text }) => ({ itemId, choice, text })) }),
    })
      .then(async (r) => {
        if (r.status === 402) return setSaved('limit');
        if (!r.ok) return setSaved('error');
        const j = (await r.json()) as { roundsLeft: number | null; id?: string };
        setLeft(j.roundsLeft);
        setAttemptId(j.id ?? null);
        setSaved('saved');
      })
      .catch(() => setSaved('error'));
  }, [done, drill.key, edition, answers]);

  if (done) {
    const correct = answers.filter((a) => a.correct).length;
    return (
      <Shell drill={drill} edition={edition}>
        <div className="rounded-lg border border-line bg-surface p-6 mb-6" aria-live="polite">
          <div className="text-[13px] font-semibold uppercase tracking-wider text-ink-muted mb-1">Round complete</div>
          <div className="text-[2rem] font-extrabold text-navy mb-1">
            {correct} / {answers.length}
            {drill.key === 'opening' && <span className="text-[1rem] font-semibold text-ink-soft"> openings with at least 2 of 3 checks</span>}
            {drill.key === 'unpack' && <span className="text-[1rem] font-semibold text-ink-soft"> plans covering at least half the steps</span>}
          </div>
          <p className="text-ink-soft">{summaryLine(drill.key, correct, answers.length)}</p>
          {(drill.key === 'opening' || drill.key === 'unpack') && (
            <p className="mt-1 text-[14px] text-ink-soft">Want a second opinion? Use <strong>AI check</strong> on any answer below.</p>
          )}
          <p className="mt-2 text-[13.5px] text-ink-muted">
            {saved === 'saving' && 'Saving…'}
            {saved === 'saved' && (left === null ? 'Saved to your progress.' : `Saved. ${left} free round${left === 1 ? '' : 's'} left today.`)}
            {saved === 'error' && 'Couldn’t save this round. Your answers are still shown below.'}
            {saved === 'limit' && 'Not saved: today’s free rounds are used up.'}
          </p>
        </div>
        <ol className="space-y-3 mb-8">
          {items.map((it, i) => (
            <li key={it.id} className="rounded-md border border-line bg-surface p-4">
              <div className="flex items-start gap-3">
                <span aria-hidden className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-pill text-[13px] font-bold ${answers[i]?.correct ? 'bg-teal-soft text-teal-deep' : 'bg-amber-soft text-amber'}`}>
                  {answers[i]?.correct ? '✓' : '!'}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[14.5px] text-ink-soft">{reviewLine(it)}</div>
                  {it.kind === 'opening' && answers[i] && (
                    <AiCheck pro={pro} kind="opening" edition={edition} itemId={it.id} attemptId={attemptId} payload={{ text: answers[i].text ?? '' }} />
                  )}
                  {it.kind === 'unpack' && answers[i] && (
                    <AiCheck
                      pro={pro}
                      kind="unpack"
                      edition={edition}
                      itemId={it.id}
                      attemptId={attemptId}
                      payload={{ notes: parseNotes(answers[i].text ?? '') }}
                      stepLabels={Object.fromEntries(it.steps.map((x) => [x.key, x.label]))}
                    />
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-3">
          {left === 0 ? (
            <button type="button" className="btn btn-teal" onClick={() => openPaywall({ title: 'You’ve used today’s free rounds' })}>More rounds with the Interview Pass</button>
          ) : (
            <a href={`/app/interview/train/${drill.key}?edition=${edition}`} className="btn btn-teal">Another round</a>
          )}
          <Link href={`/app/interview/train?edition=${edition}`} className="btn btn-navy">Back to Train</Link>
          <Link href={`/app/interview?edition=${edition}`} className="btn btn-ghost">Try a real station</Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell drill={drill} edition={edition}>
      <div className="mb-4 flex items-center gap-3" aria-label={`Item ${idx + 1} of ${items.length}`}>
        <div className="h-2 flex-1 rounded-pill bg-surface-cool overflow-hidden">
          <div className="h-full bg-teal transition-all" style={{ width: `${((idx + (revealed ? 1 : 0)) / items.length) * 100}%` }} />
        </div>
        <span className="text-[13px] text-ink-muted">{idx + 1} / {items.length}</span>
      </div>
      {item.kind === 'spot' && <Spot key={item.id} item={item} answer={revealed ? current : undefined} onAnswer={answer} />}
      {item.kind === 'unpack' && <Unpack key={item.id} item={item} answer={revealed ? current : undefined} onAnswer={answer} />}
      {item.kind === 'pairs' && <Pair key={item.id} item={item} answer={revealed ? current : undefined} onAnswer={answer} />}
      {item.kind === 'lines' && <Line key={item.id} item={item} answer={revealed ? current : undefined} onAnswer={answer} />}
      {item.kind === 'opening' && <Opening key={item.id} item={item} answer={revealed ? current : undefined} onAnswer={answer} />}
      {revealed && (
        <div className="mt-6 flex justify-end">
          <button type="button" className="btn btn-teal" onClick={next} autoFocus>
            {idx < items.length - 1 ? 'Next' : 'See results'}
          </button>
        </div>
      )}
    </Shell>
  );
}

function Shell({ drill, edition, children }: { drill: DrillInfo; edition: Edition; children: React.ReactNode }) {
  return (
    <div className="container-px py-10 max-w-[760px]">
      <Link href={`/app/interview/train?edition=${edition}`} className="text-[14px] text-teal-deep hover:underline">← Train</Link>
      <h1 className="mt-2 text-[1.7rem] font-bold text-navy">{drill.title}</h1>
      <p className="text-ink-soft mb-6">{drill.blurb}</p>
      {children}
    </div>
  );
}

function Feedback({ ok, title, children }: { ok: boolean; title: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite" className={`mt-5 rounded-md p-4 ${ok ? 'bg-teal-soft' : 'bg-amber-soft'}`}>
      <div className={`font-bold mb-1 ${ok ? 'text-teal-deep' : 'text-amber'}`}>{title}</div>
      <div className="text-[15px] text-ink">{children}</div>
    </div>
  );
}

function Option({ children, onClick, state, disabled }: { children: React.ReactNode; onClick: () => void; state: 'idle' | 'right' | 'wrong' | 'dim'; disabled: boolean }) {
  const cls =
    state === 'right' ? 'border-teal bg-teal-soft' : state === 'wrong' ? 'border-amber bg-amber-soft' : state === 'dim' ? 'border-line bg-surface opacity-70' : 'border-line bg-surface hover:border-navy';
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`w-full min-h-[44px] rounded-md border-2 p-4 text-left text-[15px] text-ink transition-colors ${cls}`}>
      {children}
    </button>
  );
}

function Prompt({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-surface-cool p-5 mb-5">
      <div className="text-[12.5px] font-semibold uppercase tracking-wider text-ink-muted mb-1">{label}</div>
      {children}
    </div>
  );
}

type ItemProps<T> = { item: T; answer?: Answer; onAnswer: (a: Answer) => void };

function Spot({ item, answer, onAnswer }: ItemProps<SpotItem>) {
  return (
    <div>
      <Prompt label={item.title}>
        <p className="text-ink mb-2">{item.scenario}</p>
        {item.table && <StationTable table={item.table} />}
        <p className="font-semibold text-navy">{item.question}</p>
      </Prompt>
      <p className="font-semibold text-navy mb-3">What type of station is this?</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {item.options.map((o) => (
          <Option
            key={o.key}
            disabled={!!answer}
            onClick={() => onAnswer({ itemId: item.id, choice: o.key, correct: o.key === item.answer })}
            state={!answer ? 'idle' : o.key === item.answer ? 'right' : answer.choice === o.key ? 'wrong' : 'dim'}
          >
            {o.label}
          </Option>
        ))}
      </div>
      {answer && (
        <Feedback ok={answer.correct} title={answer.correct ? 'Right.' : `It’s ${item.options.find((o) => o.key === item.answer)?.label}.`}>
          <p className="mb-2">{item.cue}</p>
          <p><strong>Route:</strong> {item.steps}</p>
        </Feedback>
      )}
    </div>
  );
}

function Pair({ item, answer, onAnswer }: ItemProps<PairItem>) {
  return (
    <div>
      <Prompt label="Prompt">
        <p className="font-semibold text-navy">{item.prompt}</p>
      </Prompt>
      <p className="font-semibold text-navy mb-3">Which answer would an assessor mark higher?</p>
      <div className="grid md:grid-cols-2 gap-3">
        {item.sides.map((s) => (
          <Option
            key={s.key}
            disabled={!!answer}
            onClick={() => onAnswer({ itemId: item.id, choice: s.key, correct: s.key === item.better })}
            state={!answer ? 'idle' : s.key === item.better ? 'right' : answer.choice === s.key ? 'wrong' : 'dim'}
          >
            <span className="block text-[12.5px] font-semibold uppercase tracking-wider text-ink-muted mb-1">Answer {s.key.toUpperCase()}</span>
            {s.text}
          </Option>
        ))}
      </div>
      {answer && (
        <Feedback ok={answer.correct} title={answer.correct ? 'Right.' : 'Not this time.'}>
          <p className="mb-1"><strong>What made the difference:</strong> {item.tagLabel}.</p>
          <p>{item.why}</p>
        </Feedback>
      )}
    </div>
  );
}

function Line({ item, answer, onAnswer }: ItemProps<LineItem>) {
  return (
    <div>
      <Prompt label={item.context}>
        <p className="text-ink italic">“{item.weak}”</p>
      </Prompt>
      <p className="font-semibold text-navy mb-3">Pick the best rewrite.</p>
      <div className="space-y-3">
        {item.options.map((o) => (
          <Option
            key={o.idx}
            disabled={!!answer}
            onClick={() => onAnswer({ itemId: item.id, choice: o.idx, correct: o.idx === 0 })}
            state={!answer ? 'idle' : o.idx === 0 ? 'right' : answer.choice === o.idx ? 'wrong' : 'dim'}
          >
            {o.text}
          </Option>
        ))}
      </div>
      {answer && (
        <Feedback ok={answer.correct} title={answer.correct ? 'Right.' : 'Not quite.'}>
          <p className="mb-1"><strong>The problem with the original:</strong> {item.flawLabel}.</p>
          <p>{item.why}</p>
        </Feedback>
      )}
    </div>
  );
}

function Opening({ item, answer, onAnswer }: ItemProps<OpeningItem>) {
  const [phase, setPhase] = useState<'ready' | 'read' | 'write' | 'check'>('ready');
  const [text, setText] = useState('');
  const [ticks, setTicks] = useState<string[]>([]);
  const [usedS, setUsedS] = useState(OPENING_WRITE_S);
  const writeStart = useRef(0);
  const readLeft = useCountdown(OPENING_READ_S, phase === 'read', () => startWrite());
  const writeLeft = useCountdown(OPENING_WRITE_S, phase === 'write', () => endWrite());
  const area = useRef<HTMLTextAreaElement>(null);

  function startWrite() {
    writeStart.current = Date.now();
    setPhase('write');
    setTimeout(() => area.current?.focus(), 0);
  }
  function endWrite() {
    setUsedS(Math.max(1, Math.round((Date.now() - writeStart.current) / 1000)));
    setPhase('check');
  }

  const stats = phase === 'check' || answer ? deliveryStats(text, usedS, OPENING_WRITE_S, false) : null;

  if (phase === 'ready') {
    return (
      <div className="rounded-lg border border-line bg-surface p-6 text-center">
        <p className="text-ink-soft mb-4">You’ll get {OPENING_READ_S} seconds to read the prompt, then {OPENING_WRITE_S} seconds to type the first two sentences you’d say.</p>
        <button type="button" className="btn btn-teal btn-large" onClick={() => setPhase('read')} autoFocus>Show the prompt</button>
      </div>
    );
  }

  return (
    <div>
      <Prompt label={item.title}>
        <p className="text-ink mb-2">{item.scenario}</p>
        <p className="font-semibold text-navy">{item.question}</p>
      </Prompt>
      {phase === 'read' && (
        <div className="flex items-center justify-between rounded-md bg-navy p-4 text-white" aria-live="polite">
          <span>Reading… {readLeft}s</span>
          <button type="button" className="btn" style={{ background: 'rgba(255,255,255,.12)', color: 'white' }} onClick={startWrite}>Start writing now</button>
        </div>
      )}
      {phase !== 'read' && (
        <div>
          <label htmlFor="opening" className="block font-semibold text-navy mb-2">
            Your first two sentences {phase === 'write' && <span className="font-normal text-ink-muted" aria-live="polite">· {writeLeft}s left</span>}
          </label>
          <textarea
            id="opening"
            ref={area}
            value={text}
            onChange={(e) => setText(e.target.value)}
            readOnly={phase !== 'write'}
            rows={4}
            className="w-full rounded-md border-2 border-line bg-surface p-3 text-[15px] text-ink focus:border-navy focus:outline-none"
          />
          {phase === 'write' && (
            <div className="mt-2 flex justify-end">
              <button type="button" className="btn btn-navy" onClick={endWrite}>Done</button>
            </div>
          )}
        </div>
      )}
      {phase === 'check' && !answer && (
        <fieldset className="mt-5 rounded-md border border-line bg-surface p-4">
          <legend className="px-1 font-semibold text-navy">Mark yourself honestly</legend>
          {OPENING_CHECKS.map((c) => (
            <label key={c.key} className="flex min-h-[44px] items-center gap-3 text-[15px] text-ink">
              <input
                type="checkbox"
                className="h-5 w-5"
                checked={ticks.includes(c.key)}
                onChange={(e) => setTicks((t) => (e.target.checked ? [...t, c.key] : t.filter((x) => x !== c.key)))}
              />
              {c.label}
            </label>
          ))}
          {stats && stats.fillerTotal > 0 && (
            <p className="mt-2 text-[14px] text-amber">We spotted {stats.fillerTotal} filler word{stats.fillerTotal === 1 ? '' : 's'}: {stats.fillers.map((f) => `“${f.word}”`).join(', ')}.</p>
          )}
          <div className="mt-3 flex justify-end">
            <button type="button" className="btn btn-teal" onClick={() => onAnswer({ itemId: item.id, choice: ticks, correct: ticks.length >= 2, text })}>
              Check
            </button>
          </div>
        </fieldset>
      )}
      {answer && (
        <Feedback ok={answer.correct} title={answer.correct ? 'Good opening.' : 'Room to sharpen this one.'}>
          <p className="mb-2">This is a <strong>{item.typeLabel}</strong> station. A strong answer follows this route: {item.steps}.</p>
          <p>A useful opening pattern: say the tension in one line, then signpost, for example “There are two things pulling against each other here… I’ll look at each and then say what I’d do.”</p>
        </Feedback>
      )}
    </div>
  );
}

function Unpack({ item, answer, onAnswer }: ItemProps<UnpackItem>) {
  const [phase, setPhase] = useState<'ready' | 'prep' | 'check'>('ready');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [ticks, setTicks] = useState<string[]>([]);
  const left = useCountdown(UNPACK_S, phase === 'prep', () => setPhase('check'));
  const firstInput = useRef<HTMLInputElement>(null);
  const planFor = (k: string) => item.plan?.find((p) => p.key === k)?.say;

  if (phase === 'ready') {
    return (
      <div className="rounded-lg border border-line bg-surface p-6 text-center">
        <p className="text-ink-soft mb-4">You’ll see a station and its framework. You have {UNPACK_S} seconds to jot a few words for each step, just like real prep time. Then compare with a strong plan.</p>
        <button type="button" className="btn btn-teal btn-large" autoFocus onClick={() => { setPhase('prep'); setTimeout(() => firstInput.current?.focus(), 0); }}>Show the station</button>
      </div>
    );
  }

  return (
    <div>
      <Prompt label={item.title}>
        <p className="text-ink mb-2">{item.scenario}</p>
        <p className="font-semibold text-navy">{item.question}</p>
      </Prompt>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-semibold text-navy">{item.typeLabel}: plan it step by step</p>
        {phase === 'prep' && <span className="rounded-pill bg-navy px-3 py-1 text-[14px] font-semibold text-white" aria-live="polite">{left}s</span>}
      </div>
      <ol className="space-y-3">
        {item.steps.map((st, i) => {
          const plan = planFor(st.key);
          return (
            <li key={st.key} className="rounded-md border border-line bg-surface p-3">
              <label htmlFor={`n-${st.key}`} className="block text-[14px] font-semibold text-navy">
                {i + 1}. {st.label} <span className="font-normal text-ink-muted">· {st.ask}</span>
              </label>
              <input
                id={`n-${st.key}`}
                ref={i === 0 ? firstInput : undefined}
                value={notes[st.key] ?? ''}
                onChange={(e) => setNotes((n) => ({ ...n, [st.key]: e.target.value }))}
                readOnly={phase !== 'prep'}
                maxLength={160}
                className="mt-1 w-full min-h-[44px] rounded-md border-2 border-line bg-surface px-3 text-[15px] text-ink focus:border-navy focus:outline-none"
              />
              {phase === 'check' && (
                <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
                  {plan && <p className="text-[14px] text-ink-soft"><strong className="text-teal-deep">Strong plan:</strong> {plan}</p>}
                  {!answer && (
                    <label className="flex min-h-[44px] items-center gap-2 text-[14px] text-ink">
                      <input type="checkbox" className="h-5 w-5" checked={ticks.includes(st.key)} onChange={(e) => setTicks((t) => (e.target.checked ? [...t, st.key] : t.filter((x) => x !== st.key)))} />
                      I covered this
                    </label>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {phase === 'prep' && (
        <div className="mt-3 flex justify-end">
          <button type="button" className="btn btn-navy" onClick={() => setPhase('check')}>Done</button>
        </div>
      )}
      {phase === 'check' && !item.plan && (
        <div className="mt-4 rounded-md bg-surface-cool p-4">
          <p className="font-semibold text-navy mb-1">Points a strong answer might cover</p>
          <ul className="list-disc pl-5 space-y-1 text-[14.5px] text-ink-soft">{item.keyPoints.map((k) => <li key={k}>{k}</li>)}</ul>
        </div>
      )}
      {phase === 'check' && !answer && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            className="btn btn-teal"
            onClick={() => onAnswer({ itemId: item.id, choice: ticks, correct: ticks.length >= Math.ceil(item.steps.length / 2), text: item.steps.map((s) => `${s.key}: ${notes[s.key] ?? ''}`).join('\n') })}
          >
            Check
          </button>
        </div>
      )}
      {answer && (
        <Feedback ok={answer.correct} title={answer.correct ? 'Good plan.' : 'Your plan missed some steps.'}>
          <p className="mb-1">
            You covered {(answer.choice as string[]).length} of {item.steps.length} steps.{' '}
            {answer.correct ? 'In real prep, a few words per step is plenty.' : 'Aim for at least half in 30 seconds; you can pick up the rest as you speak.'}
          </p>
          <p><strong>Timing for 3 minutes:</strong> {item.timePlan}</p>
        </Feedback>
      )}
    </div>
  );
}

/** Unpack answers are saved as "stepKey: note" lines. */
function parseNotes(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of text.split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

function summaryLine(drill: DrillInfo['key'], correct: number, total: number): string {
  const r = total ? correct / total : 0;
  if (drill === 'unpack') return r >= 0.8 ? 'Your 30-second plans are solid. Now use one in a full station.' : 'Keep it to a few words per step. A rough plan you can follow beats a perfect one you can’t finish.';
  if (drill === 'opening') return r >= 0.8 ? 'You’re starting strongly. Try the same habit in a full station.' : 'Openings get easier with reps. Name the tension, then signpost.';
  if (r === 1) return 'All correct. Try a full station and use it for real.';
  if (r >= 0.6) return 'Solid. Read the explanations on the ones you missed, then say the better version out loud.';
  return 'Worth another round. The explanations below are the useful part.';
}

function reviewLine(it: DrillItem): string {
  switch (it.kind) {
    case 'spot':
      return `${it.title}: ${it.options.find((o) => o.key === it.answer)?.label}`;
    case 'pairs':
      return `${it.prompt} · ${it.tagLabel}`;
    case 'lines':
      return `“${it.weak}” · ${it.flawLabel}`;
    case 'unpack':
    case 'opening':
    case 'ladder':
      return `${it.title} (${it.typeLabel})`;
  }
}
