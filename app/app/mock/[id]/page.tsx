'use client';
// Runs a full mock: instruction screen → timed section → next section … → results.
// The server owns each section's deadline. Answers are saved to localStorage
// as the student works, so a refresh resumes the section with time still
// running; if the deadline passed while away, the saved answers are submitted.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ExamRunner, { type ExamItem, type ExamProgress } from '@/components/exam/ExamRunner';
import type { MockExam, Question } from '@/db/schema';
import { OFFICIAL_FORMAT, formatClock, paceSeconds } from '@/lib/exam/pace';
import { SUBTEST_NAMES } from '@/lib/questions/labels';

type MockQ = Question & { format: 'yesno' | 'single' };
type State = { mock: MockExam; questions: MockQ[]; offsetMs: number };

const INSTRUCTIONS: Record<string, string[]> = {
  verbal_reasoning: [
    'Each passage has several questions. Answer from the passage only, not from what you already know.',
    'Some questions ask True / False / Can\'t Tell; others ask you to choose the best of four answers.',
  ],
  decision_making: [
    'Questions test logic, interpreting information, and judging arguments, probability and Venn diagrams.',
    'Some questions have five statements, each answered Yes or No: 2 marks if all are right, 1 mark if one is wrong.',
    'An on-screen calculator is available.',
  ],
  quantitative_reasoning: [
    'Questions come in sets that share a table, chart or text.',
    'An on-screen calculator is available.',
  ],
  situational_judgement: [
    'Rate each response or consideration for the scenario. Partial marks are given for answers close to the key.',
    'Judge what a medical student or doctor should do, not what you would do.',
  ],
};

const storeKey = (mockId: string, sessionId: string) => `pracxam:mock:${mockId}:${sessionId}`;

function loadProgress(mockId: string, sessionId: string): ExamProgress | undefined {
  try {
    const raw = localStorage.getItem(storeKey(mockId, sessionId));
    return raw ? (JSON.parse(raw) as ExamProgress) : undefined;
  } catch { return undefined; }
}

export default function MockRunnerPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const autoSubmitted = useRef<string | null>(null);

  const apply = useCallback((data: { mock: MockExam; questions?: MockQ[]; serverNow?: string }) => {
    const offsetMs = data.serverNow ? Date.parse(data.serverNow) - Date.now() : 0;
    if (data.mock.status === 'completed') { router.replace(`/app/mock/${id}/results`); return; }
    if (data.mock.status === 'abandoned') { router.replace('/app/mock'); return; }
    setState({ mock: data.mock, questions: data.questions ?? [], offsetMs });
  }, [id, router]);

  const load = useCallback(async () => {
    const res = await fetch(`/api/mock/${id}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error === 'not_found' ? 'Mock not found.' : 'Could not load the mock.'); return; }
    apply(data);
  }, [apply, id]);

  useEffect(() => { load(); }, [load]);

  const sec = state?.mock.sections[state.mock.currentSection];
  const started = !!sec?.startedAt && !sec.submittedAt;
  const deadlineMs = sec?.deadline && state ? Date.parse(sec.deadline) - state.offsetMs : undefined;

  const submit = useCallback(async (items: ExamItem[]) => {
    if (!state || !sec) return;
    const res = await fetch(`/api/mock/${id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section: state.mock.currentSection, items }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? 'submit failed');
    try { localStorage.removeItem(storeKey(id, sec.sessionId)); } catch {}
    apply({ mock: data.mock, questions: [] });
  }, [apply, id, sec, state]);

  // Deadline passed while the student was away: submit what was saved.
  useEffect(() => {
    if (!state || !sec || !started || deadlineMs == null) return;
    if (Date.now() < deadlineMs || autoSubmitted.current === sec.sessionId) return;
    autoSubmitted.current = sec.sessionId;
    const saved = loadProgress(id, sec.sessionId);
    const items: ExamItem[] = state.questions.map((q) => ({
      questionId: q.id,
      pickedLetter: saved?.picked[q.id] ?? null,
      timeTakenMs: Math.round(saved?.spent[q.id] ?? 0),
      flagged: saved?.flagged.includes(q.id) ?? false,
    }));
    submit(items).catch(() => setError('Could not submit the section. Refresh to try again.'));
  }, [deadlineMs, id, sec, started, state, submit]);

  const startSection = useCallback(async () => {
    if (!state || busy) return;
    setBusy(true);
    const res = await fetch(`/api/mock/${id}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section: state.mock.currentSection }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError('Could not start the section. Refresh to try again.'); return; }
    apply(data);
  }, [apply, busy, id, state]);

  const saveProgress = useCallback((p: ExamProgress) => {
    if (!sec) return;
    try { localStorage.setItem(storeKey(id, sec.sessionId), JSON.stringify(p)); } catch {}
  }, [id, sec]);

  const initial = useMemo(() => (sec ? loadProgress(id, sec.sessionId) : undefined), [id, sec]);

  if (error) return (
    <div className="container-px py-16 text-center">
      <p className="text-red-600 mb-4">{error}</p>
      <button onClick={() => { setError(''); load(); }} className="text-teal-deep underline text-sm">Try again</button>
    </div>
  );

  if (!state || !sec) return (
    <div className="container-px py-16 flex justify-center"><p className="text-ink-soft text-sm animate-pulse">Loading mock…</p></div>
  );

  const name = SUBTEST_NAMES[sec.subtest] ?? sec.subtest;
  const n = state.mock.currentSection + 1;

  if (started && deadlineMs != null && Date.now() < deadlineMs && state.questions.length > 0) {
    return (
      <ExamRunner
        key={sec.sessionId}
        title={`Mock · ${n}/4 ${name}`}
        subtest={sec.subtest}
        questions={state.questions}
        timeLimitS={sec.timeLimitS}
        deadlineMs={deadlineMs}
        initial={initial}
        onProgress={saveProgress}
        onSubmit={submit}
        reportSource="mock"
        submitLabel={n === 4 ? 'Submit and finish the mock' : 'Submit section and continue'}
      />
    );
  }

  if (started) return (
    <div className="container-px py-16 flex justify-center"><p className="text-ink-soft text-sm animate-pulse">Time is up. Saving your answers…</p></div>
  );

  return (
    <InstructionScreen
      key={sec.sessionId}
      sectionNo={n}
      name={name}
      subtest={sec.subtest}
      count={sec.count}
      minutes={Math.round(sec.timeLimitS / 60)}
      busy={busy}
      onStart={startSection}
      onAbandon={async () => {
        await fetch(`/api/mock/${id}/abandon`, { method: 'POST' });
        router.push('/app/mock');
      }}
    />
  );
}

function InstructionScreen({
  sectionNo, name, subtest, count, minutes, busy, onStart, onAbandon,
}: {
  sectionNo: number; name: string; subtest: keyof typeof OFFICIAL_FORMAT; count: number; minutes: number;
  busy: boolean; onStart: () => void; onAbandon: () => void;
}) {
  const total = OFFICIAL_FORMAT[subtest].instructionSeconds;
  const [left, setLeft] = useState(total);
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    const end = Date.now() + total * 1000;
    const t = setInterval(() => setLeft(Math.round((end - Date.now()) / 1000)), 500);
    return () => clearInterval(t);
  }, [total]);

  useEffect(() => {
    if (left <= 0 && !started.current) { started.current = true; onStart(); }
  }, [left, onStart]);

  return (
    <div className="container-px py-12 max-w-2xl">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep">Mock · section {sectionNo} of 4</p>
        <span className="font-mono text-[14px] text-ink-muted" role="timer">Instructions {formatClock(left)}</span>
      </div>
      <h1 className="text-[clamp(1.6rem,3vw,2.2rem)] font-bold text-navy mb-4">{name}</h1>
      <p className="text-ink-soft mb-4">
        {count} questions in {minutes} minutes (about {Math.round(paceSeconds(subtest))} seconds each). The section starts
        automatically when the instruction time runs out.
      </p>
      <ul className="list-disc pl-5 text-ink-soft mb-6 flex flex-col gap-1.5">
        {(INSTRUCTIONS[subtest] ?? []).map((t) => <li key={t}>{t}</li>)}
        <li>You can flag questions and come back to them before you submit. You can&apos;t return to a section after submitting it.</li>
        <li>There is no negative marking, so answer every question.</li>
      </ul>
      <button type="button" onClick={() => { started.current = true; onStart(); }} disabled={busy} className="w-full py-3 rounded-lg bg-navy text-white font-semibold text-[15px] hover:bg-navy/90 disabled:opacity-60">
        {busy ? 'Starting…' : 'Start section →'}
      </button>
      <div className="mt-8 text-center">
        {confirmAbandon ? (
          <span className="text-[13px] text-ink-soft">
            Abandon this mock?{sectionNo > 1 ? ' Submitted sections are kept, and it counts as your free mock.' : ''}{' '}
            <button type="button" onClick={onAbandon} className="text-red-600 underline">Yes, abandon</button>{' · '}
            <button type="button" onClick={() => setConfirmAbandon(false)} className="underline">Keep going</button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirmAbandon(true)} className="text-[13px] text-ink-muted underline">Abandon mock</button>
        )}
      </div>
    </div>
  );
}
