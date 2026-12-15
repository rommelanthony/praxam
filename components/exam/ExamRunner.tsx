'use client';
// Exam-style question runner for Timed mode (and, later, each Mock section).
//
// - Countdown at official pace; warnings at 5 min and 1 min; auto-submit at 0.
// - Answers stay hidden until the end. Students can change answers, flag
//   questions, and jump around with the navigator, like the real UCAT.
// - Passage questions use a split pane on desktop (passage left, question right).
// - Keyboard: A–E answer, N / → next, P / ← previous, F flag.
// - On-screen calculator for QR and DM only.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Question } from '@/db/schema';
import ChartPassage from '@/components/practice/ChartPassage';
import QuestionImages from '@/components/practice/QuestionImages';
import YesNoStatements from '@/components/practice/YesNoStatements';
import Calculator from '@/components/exam/Calculator';
import ReportQuestion from '@/components/practice/ReportQuestion';
import type { ReportSource } from '@/lib/reports/reasons';
import { isYesNo } from '@/lib/questions/yesno';
import { formatClock, hasCalculator } from '@/lib/exam/pace';

export type ExamItem = { questionId: string; pickedLetter: string | null; timeTakenMs: number; flagged: boolean };

type Choice = { label: string; text: string };

// Mock questions arrive without the answer key; `format` says how to render.
type RunnerQuestion = Question & { format?: 'yesno' | 'single' };
const yn = (q: RunnerQuestion) => (q.format ? q.format === 'yesno' : isYesNo(q));

export type ExamProgress = { picked: Record<string, string>; flagged: string[]; spent: Record<string, number>; index: number };

export default function ExamRunner({
  title,
  subtest,
  questions,
  timeLimitS,
  deadlineMs,
  initial,
  onProgress,
  onSubmit,
  submitLabel = 'Submit and see results',
  reportSource,
}: {
  title: string;
  subtest: string;
  questions: RunnerQuestion[];
  timeLimitS: number;
  /** Absolute deadline (server clock, already offset to this browser). Defaults to now + timeLimitS. */
  deadlineMs?: number;
  /** Restore a section after a refresh. */
  initial?: ExamProgress;
  /** Called on every change, so the caller can save progress (e.g. localStorage). */
  onProgress?: (p: ExamProgress) => void;
  /** Called once, with every question (unanswered ones have pickedLetter null). */
  onSubmit: (items: ExamItem[], reason: 'submitted' | 'time_up') => Promise<void> | void;
  submitLabel?: string;
  /** Shows a quiet Report link beside each question, tagged with where it was sent from. */
  reportSource?: ReportSource;
}) {
  const [index, setIndex] = useState(initial?.index ?? 0);
  const [picked, setPicked] = useState<Record<string, string>>(initial?.picked ?? {});
  const [flagged, setFlagged] = useState<Set<string>>(new Set(initial?.flagged ?? []));
  const deadline = useRef(deadlineMs ?? Date.now() + timeLimitS * 1000);
  const [remaining, setRemaining] = useState(Math.round((deadline.current - Date.now()) / 1000));
  const [reviewing, setReviewing] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);

  const spent = useRef<Record<string, number>>({ ...(initial?.spent ?? {}) });
  const shownAt = useRef(Date.now());
  const submittedRef = useRef(false);
  const warned = useRef({ five: remaining <= 300, one: remaining <= 60 });

  useEffect(() => {
    onProgress?.({ picked, flagged: [...flagged], spent: spent.current, index });
  }, [flagged, index, onProgress, picked]);

  const current = questions[index];
  const calc = hasCalculator(subtest);

  // Time on each question = sum of the stretches it was on screen.
  const logTime = useCallback(() => {
    const now = Date.now();
    const id = reviewing ? null : questions[index]?.id;
    if (id) spent.current[id] = (spent.current[id] ?? 0) + (now - shownAt.current);
    shownAt.current = now;
  }, [index, questions, reviewing]);

  const finish = useCallback(async (reason: 'submitted' | 'time_up') => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    logTime();
    setSubmitting(true);
    const items: ExamItem[] = questions.map((q) => ({
      questionId: q.id,
      pickedLetter: picked[q.id] ?? null,
      timeTakenMs: Math.round(spent.current[q.id] ?? 0),
      flagged: flagged.has(q.id),
    }));
    try {
      await onSubmit(items, reason);
    } catch {
      submittedRef.current = false;
      setSubmitting(false);
    }
  }, [flagged, logTime, onSubmit, picked, questions]);

  // Countdown, measured against a fixed deadline so tab throttling can't drift it.
  useEffect(() => {
    const t = setInterval(() => {
      const left = Math.round((deadline.current - Date.now()) / 1000);
      setRemaining(left);
      if (left <= 300 && !warned.current.five) { warned.current.five = true; setWarning('5 minutes left'); }
      if (left <= 60 && !warned.current.one) { warned.current.one = true; setWarning('1 minute left'); }
      if (left <= 0) finish('time_up');
    }, 500);
    return () => clearInterval(t);
  }, [finish]);

  useEffect(() => {
    if (!warning) return;
    const t = setTimeout(() => setWarning(null), 4000);
    return () => clearTimeout(t);
  }, [warning]);

  const go = useCallback((i: number) => {
    if (i < 0 || i >= questions.length) return;
    logTime();
    setReviewing(false);
    setIndex(i);
  }, [logTime, questions.length]);

  const openReview = useCallback(() => { logTime(); setReviewing(true); }, [logTime]);

  const choose = useCallback((qid: string, letter: string) => {
    setPicked((p) => ({ ...p, [qid]: letter }));
  }, []);

  const toggleFlag = useCallback((qid: string) => {
    setFlagged((f) => {
      const n = new Set(f);
      if (n.has(qid)) n.delete(qid); else n.add(qid);
      return n;
    });
  }, []);

  // Keyboard shortcuts. The calculator stops propagation of its own keys.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (submitting || reviewing || !current) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.closest('[role="dialog"]'))) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const choices = current.choices as Choice[];
      if (!yn(current) && /^[a-e]$/.test(k)) {
        const c = choices.find((x) => x.label.toLowerCase() === k);
        if (c) { e.preventDefault(); choose(current.id, c.label); }
      } else if (k === 'n' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (index === questions.length - 1) openReview(); else go(index + 1);
      } else if (k === 'p' || e.key === 'ArrowLeft') {
        e.preventDefault(); go(index - 1);
      } else if (k === 'f') {
        e.preventDefault(); toggleFlag(current.id);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choose, current, go, index, openReview, questions.length, reviewing, submitting, toggleFlag]);

  const answeredCount = useMemo(
    () => questions.filter((q) => isAnswered(q, picked[q.id])).length,
    [picked, questions],
  );

  const low = remaining <= 60;

  return (
    <div className="container-px py-6 max-w-6xl">
      {/* Top bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-line -mx-4 px-4 py-2 mb-4 flex items-center gap-3">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep truncate">{title}</p>
        <span className="text-[13px] text-ink-muted font-mono whitespace-nowrap">
          {reviewing ? 'Review' : `${index + 1} / ${questions.length}`}
        </span>
        <div className="ml-auto flex items-center gap-2">
          {calc && (
            <button
              type="button"
              onClick={() => setCalcOpen((o) => !o)}
              className="px-3 py-1.5 rounded-md border border-line text-[13px] font-semibold text-navy hover:border-teal-soft"
              aria-pressed={calcOpen}
            >
              Calculator
            </button>
          )}
          <span
            className={`font-mono tabular-nums text-[15px] font-bold px-2.5 py-1 rounded-md ${low ? 'bg-red-50 text-red-600' : 'bg-navy/5 text-navy'}`}
            aria-label={`Time left ${formatClock(remaining)}`}
            role="timer"
          >
            {formatClock(remaining)}
          </span>
        </div>
      </div>

      {warning && (
        <div role="status" className="mb-4 rounded-md bg-amber-soft text-amber px-4 py-2 text-[14px] font-semibold">
          {warning}
        </div>
      )}

      {/* Navigator */}
      <nav aria-label="Question navigator" className="flex flex-wrap gap-1.5 mb-5">
        {questions.map((q, i) => {
          const done = isAnswered(q, picked[q.id]);
          const isCur = !reviewing && i === index;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Question ${i + 1}${done ? ', answered' : ''}${flagged.has(q.id) ? ', flagged' : ''}`}
              aria-current={isCur ? 'true' : undefined}
              className={`relative w-8 h-8 rounded text-[12px] font-mono font-semibold border transition-colors ${
                isCur ? 'border-navy bg-navy text-white'
                : done ? 'border-teal-deep/40 bg-teal-soft text-teal-deep'
                : 'border-line bg-white text-ink-muted hover:border-teal-soft'
              }`}
            >
              {i + 1}
              {flagged.has(q.id) && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber" aria-hidden />}
            </button>
          );
        })}
        <button
          type="button"
          onClick={openReview}
          className={`ml-1 px-3 h-8 rounded text-[12px] font-semibold border ${reviewing ? 'border-navy bg-navy text-white' : 'border-line text-navy hover:border-teal-soft'}`}
        >
          Review
        </button>
      </nav>

      {reviewing ? (
        <ReviewScreen
          questions={questions}
          picked={picked}
          flagged={flagged}
          answeredCount={answeredCount}
          submitting={submitting}
          submitLabel={submitLabel}
          onGo={go}
          onSubmit={() => finish('submitted')}
        />
      ) : current ? (
        <QuestionPane
          key={current.id}
          q={current}
          value={picked[current.id] ?? null}
          flagged={flagged.has(current.id)}
          onChoose={(l) => choose(current.id, l)}
          onFlag={() => toggleFlag(current.id)}
          reportSource={reportSource}
        />
      ) : null}

      {!reviewing && (
        <div className="flex items-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            className="px-4 py-2.5 rounded-lg border border-line text-[14px] font-semibold text-navy disabled:opacity-40"
          >
            ← Previous
          </button>
          <button
            type="button"
            onClick={() => (index === questions.length - 1 ? openReview() : go(index + 1))}
            className="flex-1 py-2.5 rounded-lg bg-navy text-white font-semibold text-[14px] hover:bg-navy/90"
          >
            {index === questions.length - 1 ? 'Review and submit →' : 'Next →'}
          </button>
        </div>
      )}

      <p className="hidden sm:block mt-4 text-[12px] text-ink-muted">
        Shortcuts: A–E answer · N or → next · P or ← previous · F flag
      </p>

      {calc && calcOpen && <Calculator onClose={() => setCalcOpen(false)} />}
    </div>
  );
}

function isAnswered(q: RunnerQuestion, v: string | undefined): boolean {
  if (!v) return false;
  return yn(q) ? !v.includes('-') && v.length === (q.choices as Choice[]).length : true;
}

function QuestionPane({
  q, value, flagged, onChoose, onFlag, reportSource,
}: {
  q: RunnerQuestion;
  value: string | null;
  flagged: boolean;
  onChoose: (letter: string) => void;
  onFlag: () => void;
  reportSource?: ReportSource;
}) {
  const choices = q.choices as Choice[];
  const split = !!q.passage;

  const body = (
    <div>
      <QuestionImages imageRoles={q.imageRoles} imageRefs={q.imageRefs} />
      <div className="flex items-start gap-3 mb-5">
        <p className="flex-1 text-[17px] font-semibold text-navy leading-snug">{q.stem}</p>
        <button
          type="button"
          onClick={onFlag}
          aria-pressed={flagged}
          className={`flex-shrink-0 px-2.5 py-1 rounded-md border text-[12px] font-semibold ${flagged ? 'border-amber bg-amber-soft text-amber' : 'border-line text-ink-muted hover:border-amber'}`}
        >
          {flagged ? '⚑ Flagged' : '⚐ Flag'}
        </button>
      </div>
      {yn(q) ? (
        <YesNoStatements choices={choices} answerKey={q.correctAnswer ?? ''} submitted={null} value={value} onChange={onChoose} />
      ) : (
        <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Answer options">
          {choices.map((c) => {
            const on = value === c.label;
            return (
              <button
                key={c.label}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChoose(c.label)}
                className={`flex items-start gap-3 p-3.5 rounded-lg border text-[15px] text-left transition-all ${
                  on ? 'border-navy bg-navy/5 ring-1 ring-navy' : 'border-line bg-surface hover:border-teal-soft'
                }`}
              >
                <span className={`flex-shrink-0 w-6 h-6 rounded border flex items-center justify-center text-[12px] font-bold mt-0.5 ${on ? 'bg-navy text-white border-navy' : 'border-current'}`}>
                  {c.label}
                </span>
                <span>{c.text}</span>
              </button>
            );
          })}
        </div>
      )}
      {reportSource && (
        <div className="flex justify-end mt-2">
          <ReportQuestion itemId={q.id} source={reportSource} />
        </div>
      )}
    </div>
  );

  if (!split) return <div className="max-w-3xl">{body}</div>;

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="bg-surface border border-line rounded-lg p-5 text-[15px] text-ink leading-relaxed lg:max-h-[calc(100vh-200px)] lg:overflow-y-auto lg:sticky lg:top-16">
        {q.passageTitle && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-3">{q.passageTitle}</p>
        )}
        <ChartPassage passage={q.passage!} />
      </div>
      {body}
    </div>
  );
}

function ReviewScreen({
  questions, picked, flagged, answeredCount, submitting, submitLabel, onGo, onSubmit,
}: {
  questions: RunnerQuestion[];
  picked: Record<string, string>;
  flagged: Set<string>;
  answeredCount: number;
  submitting: boolean;
  submitLabel: string;
  onGo: (i: number) => void;
  onSubmit: () => void;
}) {
  const unanswered = questions.map((q, i) => ({ q, i })).filter(({ q }) => !isAnswered(q, picked[q.id]));
  const flaggedList = questions.map((q, i) => ({ q, i })).filter(({ q }) => flagged.has(q.id));

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-bold text-navy mb-2">Review your answers</h2>
      <p className="text-ink-soft mb-5">
        {answeredCount} of {questions.length} answered. There is no negative marking, so answer every question before you submit.
      </p>
      {unanswered.length > 0 && (
        <div className="mb-4">
          <p className="text-[13px] font-semibold text-red-600 mb-2">Unanswered ({unanswered.length})</p>
          <div className="flex flex-wrap gap-1.5">
            {unanswered.map(({ i }) => (
              <button key={i} type="button" onClick={() => onGo(i)} className="w-8 h-8 rounded border border-red-300 text-[12px] font-mono text-red-600 hover:bg-red-50">{i + 1}</button>
            ))}
          </div>
        </div>
      )}
      {flaggedList.length > 0 && (
        <div className="mb-4">
          <p className="text-[13px] font-semibold text-amber mb-2">Flagged ({flaggedList.length})</p>
          <div className="flex flex-wrap gap-1.5">
            {flaggedList.map(({ i }) => (
              <button key={i} type="button" onClick={() => onGo(i)} className="w-8 h-8 rounded border border-amber text-[12px] font-mono text-amber hover:bg-amber-soft">{i + 1}</button>
            ))}
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={onSubmit}
        disabled={submitting}
        className="mt-4 w-full py-3 rounded-lg bg-teal-deep text-white font-semibold text-[15px] hover:bg-teal-deep/90 disabled:opacity-50"
      >
        {submitting ? 'Submitting…' : submitLabel}
      </button>
    </div>
  );
}
