'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import type { Question } from '@/db/schema';
import ChartPassage from '@/components/practice/ChartPassage';
import QuestionImages from '@/components/practice/QuestionImages';
import ExplanationBody from '@/components/practice/ExplanationBody';
import YesNoStatements from '@/components/practice/YesNoStatements';
import { isAnswerCorrect, isYesNo } from '@/lib/questions/yesno';
import { gradeAnswer } from '@/lib/questions/grading';
import { openPaywall } from '@/components/PaywallModal';
import { SUBTEST_NAMES } from '@/lib/questions/labels';
import ExamRunner, { type ExamItem } from '@/components/exam/ExamRunner';
import Calculator from '@/components/exam/Calculator';
import ReportQuestion from '@/components/practice/ReportQuestion';
import PracticeSetup, { type PracticeConfig } from '@/components/exam/PracticeSetup';
import { isActiveSubtest } from '@/lib/questions/active';
import { hasCalculator, isTimedSubtest, timeBudgetSeconds } from '@/lib/exam/pace';

type PaywallState = {
  reason: string;
  subtest: string;
  attempted: number;
  freeLimit: number;
};

const SUBTEST_LABELS: Record<string, string> = {
  'verbal-reasoning': 'Verbal Reasoning',
  'decision-making': 'Decision Making',
  'quantitative-reasoning': 'Quantitative Reasoning',
  'abstract-reasoning': 'Abstract Reasoning',
  'situational-judgement': 'Situational Judgement',
};

const SLUG_TO_KEY: Record<string, string> = {
  'verbal-reasoning': 'verbal_reasoning',
  'decision-making': 'decision_making',
  'quantitative-reasoning': 'quantitative_reasoning',
  'abstract-reasoning': 'abstract_reasoning',
  'situational-judgement': 'situational_judgement',
};

type QuestionState = 'unanswered' | 'correct' | 'wrong';

export default function SubtestPage() {
  const { subtest } = useParams<{ subtest: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const label = SUBTEST_LABELS[subtest] ?? subtest;
  const subtestKey = SLUG_TO_KEY[subtest];

  // Setup screen first, unless the URL already says what to run
  // (?mode=timed&n=20, used by "Practice again").
  // ?review=1 = "Retry my misses": due questions from the review queue,
  // always in Tutor mode so the explanation shows straight away.
  const isReview = searchParams.get('review') === '1';
  // ?topic=… = "Drill this" from Progress (Pro).
  const topic = searchParams.get('topic');
  const [config, setConfig] = useState<PracticeConfig | null>(() => {
    if (isReview) return { mode: 'tutor', count: 20 };
    const m = searchParams.get('mode');
    const n = parseInt(searchParams.get('n') ?? '', 10);
    if ((m === 'tutor' || m === 'timed') && n > 0 && n <= 80) return { mode: m, count: n };
    return null;
  });
  const [timeLimitS, setTimeLimitS] = useState(0);
  const [calcOpen, setCalcOpen] = useState(false);
  const pendingAnswer = useRef<Promise<unknown> | null>(null);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [state, setState] = useState<QuestionState>('unanswered');
  const [score, setScore] = useState({ correct: 0, wrong: 0 });
  const [loading, setLoading] = useState(false);
  const [startMs, setStartMs] = useState(Date.now());
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionError, setSessionError] = useState(false);
  const [paywall, setPaywall] = useState<PaywallState | null>(null);
  const [retired, setRetired] = useState(false);

  // Fire the paywall modal with practice-specific copy. Used by both
  // fetchQuestions (when the bulk fetch returns the paywall arm) and the
  // inline "Upgrade to Pro" button on the lock state (when the user closes
  // the modal and wants it back).
  const triggerPaywallModal = useCallback((pw: PaywallState) => {
    openPaywall({
      title: `You've used today's ${pw.freeLimit} free questions`,
      body: <>More free questions open up over the next 24 hours. A UCAT Pass unlocks the full bank, unlimited, until your test.</>,
    });
  }, []);

  const fetchQuestions = useCallback(async (cfg: PracticeConfig) => {
    setLoading(true);
    setSessionError(false);
    setPaywall(null);
    const key = SLUG_TO_KEY[subtest];
    const res = await fetch(
      isReview
        ? `/api/review?subtest=${key}&limit=${cfg.count}`
        : `/api/questions?subtest=${key}&limit=${cfg.count}${topic ? `&topic=${encodeURIComponent(topic)}` : ''}`,
    );
    const data = await res.json();

    // Abstract Reasoning left the UCAT in 2025 and is no longer served.
    if (data.retired) {
      setRetired(true);
      setLoading(false);
      return;
    }

    // Free user hit the 10-per-subtest hard-stop. Show lock state + fire
    // the paywall modal. Don't try to create a session — there are no
    // questions to attach to it.
    if (data.paywall) {
      setPaywall(data.paywall);
      triggerPaywallModal(data.paywall);
      setLoading(false);
      return;
    }

    const qs: Question[] = data.questions ?? [];
    setQuestions(qs);
    // Budget from the questions actually served (whole passage sets can run
    // a little over the requested count).
    const limitS = cfg.mode === 'timed' && isTimedSubtest(key) ? timeBudgetSeconds(key, qs.length) : 0;
    setTimeLimitS(limitS);
    if (qs.length > 0) {
      try {
        const sres = await fetch('/api/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subtest: key,
            questionIds: qs.map((q) => q.id),
            mode: cfg.mode,
            timeLimitS: limitS || undefined,
          }),
        });
        const sdata = await sres.json();
        if (sres.ok && sdata.id) {
          setSessionId(sdata.id);
        } else {
          setSessionError(true);
        }
      } catch (e) {
        console.error('[practice] session create failed:', e);
        setSessionError(true);
      }
    }
    setLoading(false);
    setStartMs(Date.now());
  }, [isReview, subtest, topic, triggerPaywallModal]);

  useEffect(() => { if (config) fetchQuestions(config); }, [config, fetchQuestions]);

  const submitTimed = useCallback(async (items: ExamItem[]) => {
    const res = await fetch('/api/answers/batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, items }),
    });
    if (!res.ok) throw new Error('submit failed');
    router.push(`/app/practice/${subtest}/results?session=${sessionId}`);
  }, [router, sessionId, subtest]);

  const current = questions[index];
  const isLast = index === questions.length - 1;
  // SJ scale items: one step from the key earns partial credit (UCAT rule).
  // Uses the shared grading rule (lib/questions/grading.ts) so display and marks agree.
  const sjGrade =
    current && state !== 'unanswered' && !isYesNo(current) && gradeAnswer(current, picked).partial
      ? 'partial'
      : null;
  const progress = questions.length > 0 ? (index / questions.length) * 100 : 0;

  function pick(letter: string) {
    if (state !== 'unanswered') return;
    if (!sessionId) return;
    setPicked(letter);
    const correct = isAnswerCorrect(current, letter);
    setState(correct ? 'correct' : 'wrong');
    setScore((s) => ({
      correct: s.correct + (correct ? 1 : 0),
      wrong: s.wrong + (correct ? 0 : 1),
    }));
    pendingAnswer.current = fetch('/api/answers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId: current.id,
        sessionId,
        pickedLetter: letter,
        isCorrect: correct,
        timeTakenMs: Date.now() - startMs,
      }),
    });
  }

  async function next() {
    if (isLast) {
      // Make sure the last answer is saved before the results page reads it.
      await pendingAnswer.current?.catch(() => null);
      router.push(`/app/practice/${subtest}/results?session=${sessionId}`);
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
    setState('unanswered');
    setStartMs(Date.now());
  }

  if (!config && isActiveSubtest(subtestKey)) return (
    <PracticeSetup
      label={label}
      subtest={subtestKey}
      onStart={setConfig}
    />
  );

  if (loading || (config && !sessionId && !sessionError && !paywall && !retired && questions.length > 0)) return (
    <div className="container-px py-16 flex items-center justify-center">
      <div className="text-ink-soft text-sm animate-pulse">Loading questions…</div>
    </div>
  );

  if (sessionError) return (
    <div className="container-px py-16 text-center">
      <p className="text-ink-soft mb-4">Couldn&apos;t start practice session. Refresh to try again.</p>
      <button onClick={() => router.back()} className="text-teal-deep underline text-sm">Go back</button>
    </div>
  );

  // Paywall lock state: free user has used all 10 free questions in this
  // subtest. Persistent (survives modal close) and reload-safe (re-fetch
  // would return the same paywall response). Click "Upgrade to Pro" to
  // re-open the modal.
  if (paywall) return (
    <div className="container-px py-16 max-w-2xl mx-auto text-center">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-violet mb-2">Daily limit reached</p>
      <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-navy mb-3">
        You&apos;ve used today&apos;s {paywall.freeLimit} free questions
      </h1>
      <p className="text-ink-soft mb-6">More free questions open up over the next 24 hours. A UCAT Pass unlocks the full bank, unlimited, until your test.</p>
      <button
        type="button"
        onClick={() => triggerPaywallModal(paywall)}
        className="btn btn-teal"
      >
        See the UCAT Pass
      </button>
    </div>
  );

  if (retired || !isActiveSubtest(subtestKey)) return (
    <div className="container-px py-16 max-w-2xl mx-auto text-center">
      <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-navy mb-3">
        Abstract Reasoning is no longer in the UCAT
      </h1>
      <p className="text-ink-soft mb-6">
        UCAT removed Abstract Reasoning from 2025. The test now has four subtests: Verbal Reasoning,
        Decision Making, Quantitative Reasoning and Situational Judgement.
      </p>
      <button onClick={() => router.push('/app/practice')} className="btn btn-teal">Choose a subtest</button>
    </div>
  );

  if (!current) return (
    <div className="container-px py-16 text-center">
      <p className="text-ink-soft mb-4">
        {isReview ? 'Nothing due for review in this subtest right now. Nice work.' : 'No questions available for this subtest yet.'}
      </p>
      <button onClick={() => router.back()} className="text-teal-deep underline text-sm">Go back</button>
    </div>
  );

  if (config?.mode === 'timed' && sessionId) return (
    <ExamRunner
      title={`${label} · Timed`}
      subtest={subtestKey}
      questions={questions}
      timeLimitS={timeLimitS}
      onSubmit={submitTimed}
      reportSource="timed"
    />
  );

  return (
    <div className="container-px py-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep">
          {label}{isReview ? ' · Retry my misses' : topic ? ` · ${topic.replace(/_/g, ' ')}` : ''}
        </p>
        <div className="flex items-center gap-3">
          {hasCalculator(subtestKey) && (
            <button
              type="button"
              onClick={() => setCalcOpen((o) => !o)}
              aria-pressed={calcOpen}
              className="px-2.5 py-1 rounded-md border border-line text-[12px] font-semibold text-navy hover:border-teal-soft"
            >
              Calculator
            </button>
          )}
          <span className="text-[13px] text-ink-muted font-mono">{index + 1} / {questions.length}</span>
        </div>
      </div>
      {calcOpen && <Calculator onClose={() => setCalcOpen(false)} />}

      {/* Progress bar */}
      <div className="w-full bg-line rounded-full h-1 mb-8">
        <div className="bg-teal-deep h-1 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      {/* Passage — ChartPassage renders __chart__ JSON specs as SVG, plain text otherwise */}
      {current.passage && (
        <div className="bg-surface border border-line rounded-lg p-5 mb-6 text-[15px] text-ink leading-relaxed">
          {current.passageTitle && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-3">
              {current.passageTitle}
            </p>
          )}
          <ChartPassage passage={current.passage} />
        </div>
      )}

      {/* Images — AR set panels + test shape, or any other figures */}
      <QuestionImages imageRoles={current.imageRoles} imageRefs={current.imageRefs} />

      {/* Question stem */}
      <div className="mb-6">
        <p className="text-[17px] font-semibold text-navy leading-snug">{current.stem}</p>
      </div>

      {/* Answer choices — Yes/No statement sets use their own control */}
      {isYesNo(current) ? (
        <div className="mb-8">
          <YesNoStatements
            key={current.id}
            choices={current.choices as Array<{ label: string; text: string }>}
            answerKey={current.correctAnswer!}
            submitted={state === 'unanswered' ? null : picked}
            onSubmit={pick}
            disabled={!sessionId}
          />
        </div>
      ) : (
      <div className="flex flex-col gap-3 mb-8">
        {(current.choices as Array<{ label: string; text: string }>).map((c) => {
          const isCorrect = c.label === current.correctAnswer;
          const isPicked = c.label === picked;
          let cls = 'flex items-start gap-3 p-4 rounded-lg border text-[15px] transition-all text-left ';
          if (state === 'unanswered') {
            cls += 'border-line hover:border-teal-soft hover:bg-teal-50/30 bg-surface cursor-pointer';
          } else if (isCorrect) {
            cls += 'border-green-400 bg-green-50 text-green-900 cursor-default';
          } else if (isPicked && !isCorrect && sjGrade === 'partial') {
            cls += 'border-amber-400 bg-amber-50 text-amber-900 cursor-default';
          } else if (isPicked && !isCorrect) {
            cls += 'border-red-400 bg-red-50 text-red-900 cursor-default';
          } else {
            cls += 'border-line bg-surface opacity-40 cursor-default';
          }
          return (
            <button
              key={c.label}
              onClick={() => pick(c.label)}
              disabled={state !== 'unanswered'}
              className={cls}
            >
              <span className="flex-shrink-0 w-6 h-6 rounded border border-current flex items-center justify-center text-[12px] font-bold mt-0.5">
                {c.label}
              </span>
              <span>{c.text}</span>
            </button>
          );
        })}
      </div>
      )}

      {/* Explanation */}
      {state !== 'unanswered' && current.explanation && (
        <div className={`rounded-lg p-4 mb-6 text-[14px] leading-relaxed border ${
          state === 'correct'
            ? 'bg-green-50 border-green-200 text-green-900'
            : sjGrade === 'partial'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-red-50 border-red-200 text-red-900'
        }`}>
          <p className="font-semibold mb-1">
            {state === 'correct'
              ? '✓ Correct'
              : sjGrade === 'partial'
                ? '≈ Close: partial credit (one step from the best answer)'
                : '✗ Incorrect'}
          </p>
          <ExplanationBody text={current.explanation} isCorrect={state === 'correct'} />
        </div>
      )}

      {/* Next button */}
      {state !== 'unanswered' && (
        <button
          onClick={next}
          className="w-full py-3 rounded-lg bg-navy text-white font-semibold text-[15px] hover:bg-navy/90 transition-all"
        >
          {isLast ? 'Finish session →' : 'Next question →'}
        </button>
      )}

      {/* Score tracker */}
      <div className="flex items-center gap-4 mt-6 text-[13px] font-mono">
        <span className="text-green-600">✓ {score.correct} correct</span>
        <span className="text-red-500">✗ {score.wrong} wrong</span>
        <ReportQuestion itemId={current.id} source="practice" className="ml-auto font-sans" />
      </div>
    </div>
  );
}
