'use client';
// Free UCAT diagnostic: intro → four short timed sections → results, weak
// areas and a personalised plan. Works without an account; signing up unlocks
// the answer-by-answer review (the result is kept in this browser and
// re-graded after sign-up).
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { UCAT_BANK_SIZE } from '@/lib/site/stats';
import type { Question } from '@/db/schema';
import ExamRunner, { type ExamItem } from '@/components/exam/ExamRunner';
import ExplanationBody from '@/components/practice/ExplanationBody';
import ReportQuestion from '@/components/practice/ReportQuestion';
import ChartPassage from '@/components/practice/ChartPassage';
import Upsell, { type PlanStep } from '@/components/diagnostic/Upsell';
import { SUBTEST_NAMES } from '@/lib/questions/labels';
import { formatClock } from '@/lib/exam/pace';
import { isYesNo, yesNoWord } from '@/lib/questions/yesno';
import {
  BAND_LABEL, DIAG_MINUTES, DIAG_ORDER, DIAG_PLAN, DIAG_TOTAL, SUBTEST_SHORT, SUBTEST_SLUG, TOPIC_INFO, topicLabel,
  type DiagResult, type SectionResult,
} from '@/lib/diagnostic/ucat';
import type { ActiveSubtest } from '@/lib/exam/pace';

type DiagQ = Question & { format: 'yesno' | 'single' };
type Section = { subtest: ActiveSubtest; timeLimitS: number; questions: DiagQ[] };
type Review = { question: Question; picked: string | null; marks: number; maxMarks: number }[];
type Saved = { token: string; answers: ExamItem[]; at: number };

const STORE = 'pracxam:diagnostic:ucat';
const SAVE_TTL_MS = 6 * 60 * 60 * 1000;

const BRIEF: Record<ActiveSubtest, string> = {
  verbal_reasoning: 'Read a passage and answer from it alone: True / False / Can’t Tell, and best-answer questions.',
  decision_making: 'Logic puzzles, syllogisms, probability, arguments and interpreting information. Calculator available.',
  quantitative_reasoning: 'Word problems, tables and charts. Calculator available.',
  situational_judgement: 'Rate responses and considerations as a medical student should. Close answers earn partial marks.',
};

function loadSaved(): Saved | null {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) ?? 'null') as Saved | null;
    return s && Date.now() - s.at < SAVE_TTL_MS ? s : null;
  } catch { return null; }
}

export default function DiagnosticUcat({ signedIn, hasPass, live, founding }: { signedIn: boolean; hasPass: boolean; live: boolean; founding: boolean }) {
  const [stage, setStage] = useState<'intro' | 'loading' | 'brief' | 'run' | 'grading' | 'result' | 'error'>('intro');
  const [token, setToken] = useState('');
  const [sections, setSections] = useState<Section[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<ExamItem[]>([]);
  const [result, setResult] = useState<DiagResult | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [hasSaved, setHasSaved] = useState(false);

  const grade = useCallback(async (tok: string, items: ExamItem[]) => {
    setStage('grading');
    const res = await fetch('/api/diagnostic/ucat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: tok, answers: items }),
    });
    if (!res.ok) { localStorage.removeItem(STORE); setStage('error'); return; }
    const body = await res.json();
    setResult(body.result);
    setReview(body.review);
    setStage('result');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const saved = loadSaved();
    if (!saved) return;
    setHasSaved(true);
    // Back from sign-up: show the result straight away, now with the review.
    if (new URLSearchParams(window.location.search).get('resume') === '1') grade(saved.token, saved.answers);
  }, [grade]);

  // Each step starts at the top of the page.
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [stage, idx]);

  async function start() {
    setStage('loading');
    const res = await fetch('/api/diagnostic/ucat', { cache: 'no-store' });
    if (!res.ok) { setStage('error'); return; }
    const body = await res.json();
    setToken(body.token);
    setSections(body.sections.filter((s: Section) => s.questions.length > 0));
    setIdx(0);
    setAnswers([]);
    setStage('brief');
  }

  async function submitSection(items: ExamItem[]) {
    const all = [...answers, ...items];
    setAnswers(all);
    if (idx + 1 < sections.length) {
      setIdx(idx + 1);
      setStage('brief');
      return;
    }
    localStorage.setItem(STORE, JSON.stringify({ token, answers: all, at: Date.now() } satisfies Saved));
    await grade(token, all);
  }

  if (stage === 'intro' || stage === 'loading') {
    return (
      <div className="container-px py-12 md:py-16 max-w-3xl">
        <p className="section-eyebrow">Free UCAT diagnostic</p>
        <h1 className="section-title mb-4">Find your UCAT weak spots in {DIAG_MINUTES} minutes.</h1>
        <p className="section-sub mb-6">
          {DIAG_TOTAL} timed questions across the four UCAT subtests, at the real test&apos;s pace. You get a result for each
          subtest, the topics costing you the most marks, and a plan to fix them. No account needed.
        </p>
        <ul className="grid sm:grid-cols-2 gap-3 mb-8">
          {DIAG_ORDER.map((s) => (
            <li key={s} className="rounded-lg border border-line bg-surface p-4">
              <p className="font-semibold text-navy">{SUBTEST_NAMES[s]}</p>
              <p className="text-[13.5px] text-ink-soft">{DIAG_PLAN[s].reduce((n, t) => n + t.count, 0)} questions · {DIAG_PLAN[s].map((t) => topicLabel(s, t.topic)).join(', ')}</p>
            </li>
          ))}
        </ul>
        <button type="button" onClick={start} disabled={stage === 'loading'} className="btn btn-navy text-[15px] px-6 py-3">
          {stage === 'loading' ? 'Loading questions…' : 'Start the diagnostic →'}
        </button>
        {hasSaved && (
          <button type="button" onClick={() => { const s = loadSaved(); if (s) grade(s.token, s.answers); }} className="ml-4 text-[14px] underline text-ink-soft">
            See my last result
          </button>
        )}
        <p className="mt-6 text-[13px] text-ink-muted max-w-xl">
          Find a quiet spot. Each section has its own timer and can&apos;t be paused, like the real test. Abstract Reasoning
          isn&apos;t included because it left the UCAT in 2025.
        </p>
      </div>
    );
  }

  if (stage === 'error') {
    return (
      <div className="container-px py-16 max-w-xl">
        <h1 className="text-2xl font-bold text-navy mb-3">Something went wrong</h1>
        <p className="text-ink-soft mb-6">We couldn&apos;t load or mark the diagnostic. Please try again.</p>
        <button type="button" onClick={start} className="btn btn-navy">Start again</button>
      </div>
    );
  }

  if (stage === 'grading') {
    return <div className="container-px py-16 flex justify-center"><p className="text-ink-soft text-sm animate-pulse">Marking your answers…</p></div>;
  }

  const sec = sections[idx];
  if (stage === 'brief' && sec) {
    return (
      <div className="container-px py-12 max-w-2xl">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">Diagnostic · section {idx + 1} of {sections.length}</p>
        <h1 className="text-[clamp(1.6rem,3vw,2.2rem)] font-bold text-navy mb-3">{SUBTEST_NAMES[sec.subtest]}</h1>
        <p className="text-ink-soft mb-3">{sec.questions.length} questions in {formatClock(sec.timeLimitS)} minutes, the real UCAT&apos;s pace.</p>
        <p className="text-ink-soft mb-6">{BRIEF[sec.subtest]}</p>
        <ul className="list-disc pl-5 text-[14px] text-ink-soft mb-6 flex flex-col gap-1">
          <li>You can flag questions and go back before you submit the section.</li>
          <li>There is no negative marking, so answer every question.</li>
        </ul>
        <button type="button" onClick={() => setStage('run')} className="w-full py-3 rounded-lg bg-navy text-white font-semibold text-[15px] hover:bg-navy/90">
          Start section →
        </button>
      </div>
    );
  }

  if (stage === 'run' && sec) {
    return (
      <ExamRunner
        key={sec.subtest}
        title={`Diagnostic · ${idx + 1}/${sections.length} ${SUBTEST_NAMES[sec.subtest]}`}
        subtest={sec.subtest}
        questions={sec.questions}
        timeLimitS={sec.timeLimitS}
        onSubmit={submitSection}
        reportSource="diagnostic"
        submitLabel={idx + 1 === sections.length ? 'Submit and see my results' : 'Submit section and continue'}
      />
    );
  }

  if (stage === 'result' && result) {
    return <Results result={result} review={review} signedIn={signedIn} hasPass={hasPass} live={live} founding={founding} onRetake={() => { localStorage.removeItem(STORE); setHasSaved(false); setStage('intro'); }} />;
  }
  return null;
}

const BAND_STYLE: Record<string, string> = {
  strength: 'bg-teal-soft text-teal-deep',
  developing: 'bg-amber-soft text-amber',
  priority: 'bg-red-soft text-red',
};

function paceNote(s: SectionResult): string | null {
  const unanswered = s.count - s.answered;
  if (unanswered > 0) return `${unanswered} left unanswered. With no negative marking, always guess.`;
  if (s.avgSeconds > s.paceSeconds * 1.1) return `${s.avgSeconds}s a question on average, slower than the ${s.paceSeconds}s the UCAT allows.`;
  return null;
}

function Results({ result, review, signedIn, hasPass, live, founding, onRetake }: {
  result: DiagResult; review: Review | null; signedIn: boolean; hasPass: boolean; live: boolean; founding: boolean; onRetake: () => void;
}) {
  const weakest = result.sections.find((s) => s.subtest === result.weakest)!;
  const slow = result.sections.filter((s) => paceNote(s));

  const steps: PlanStep[] = result.focus.map((t) => ({
    title: `${SUBTEST_SHORT[t.subtest]} · ${t.label}`,
    body: `${fmt(t.marks)}/${fmt(t.maxMarks)} marks today. ${TOPIC_INFO[`${t.subtest}:${t.topic}`]?.fix ?? 'Drill this topic with worked explanations.'}`,
    href: `/app/practice/${SUBTEST_SLUG[t.subtest]}?topic=${encodeURIComponent(t.topic)}`,
  }));
  if (slow.length && steps.length < 3) {
    steps.push({
      title: 'Build speed',
      body: `You ran short of time in ${slow.map((s) => SUBTEST_SHORT[s.subtest]).join(' and ')}. Timed sets at official pace, then a full mock, train the clock as well as the content.`,
      href: '/app/mock',
    });
  }
  while (steps.length < 3) {
    const extra: PlanStep[] = [
      { title: 'Sit a full mock', body: 'Four full sections at real length give you a scaled-score estimate and show where stamina drops.', href: '/app/mock' },
      { title: 'Review every mistake', body: 'Mistakes come back on a spaced schedule until you get them right, so they stay fixed.', href: '/app/review' },
      { title: 'Keep your strengths sharp', body: 'Mixed timed sets each week stop strong subtests slipping while you fix weak ones.', href: '/app/practice/verbal-reasoning?mode=timed&n=20' },
    ];
    const next = extra.find((e) => !steps.some((s) => s.title === e.title));
    if (!next) break;
    steps.push(next);
  }

  const heading = result.focus.length
    ? `Start with ${result.focus[0].label}. It cost you the most marks.`
    : 'A strong start. Now prove it at full length.';
  const intro = result.focus.length
    ? `The UCAT Pass gives you the full bank of ${UCAT_BANK_SIZE} explained questions, drills for each of these topics, every full mock, and topic analytics that track whether each weak spot is improving.`
    : `You did well on this short sample. The UCAT Pass gives you every full mock, the full bank of ${UCAT_BANK_SIZE} explained questions, and topic analytics to keep it that way under real test conditions.`;

  return (
    <div className="container-px py-12 md:py-16 max-w-4xl">
      <p className="section-eyebrow">Your UCAT diagnostic</p>
      <h1 className="section-title mb-3">{fmt(result.marks)} of {fmt(result.maxMarks)} marks ({Math.round(result.pct * 100)}%)</h1>
      <p className="section-sub mb-8">
        Your weakest subtest today was <strong className="text-navy">{SUBTEST_NAMES[weakest.subtest]}</strong>. This is a
        short sample, so treat it as a pointer to where to start, not a score prediction. A full mock gives a scaled-score estimate.
      </p>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        {result.sections.map((s) => {
          const note = paceNote(s);
          return (
            <div key={s.subtest} className="panel p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-navy">{SUBTEST_NAMES[s.subtest]}</p>
                <span className={`text-[12px] font-semibold px-2 py-0.5 rounded ${BAND_STYLE[s.band]}`}>{BAND_LABEL[s.band]}</span>
              </div>
              <div className="h-2 rounded bg-line overflow-hidden mb-2" aria-hidden="true">
                <div className="h-full bg-teal" style={{ width: `${Math.round(s.pct * 100)}%` }} />
              </div>
              <p className="text-[14px] text-ink-soft">{fmt(s.marks)}/{fmt(s.maxMarks)} marks · {Math.round(s.pct * 100)}%</p>
              {note && <p className="text-[13px] text-ink-muted mt-1">⏱ {note}</p>}
            </div>
          );
        })}
      </div>

      <h2 className="font-display text-[1.4rem] font-semibold text-navy mb-3">By topic</h2>
      <div className="panel overflow-x-auto mb-2">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="text-left text-ink-muted border-b border-line">
              <th className="p-3 font-medium">Topic</th><th className="p-3 font-medium">Subtest</th><th className="p-3 font-medium text-right">Marks</th>
            </tr>
          </thead>
          <tbody>
            {[...result.topics].sort((a, b) => a.pct - b.pct).map((t) => (
              <tr key={`${t.subtest}:${t.topic}`} className="border-b border-line last:border-0">
                <td className="p-3 text-navy">{t.label}{result.focus.some((f) => f.subtest === t.subtest && f.topic === t.topic) ? <span className="ml-2 text-[11px] font-semibold uppercase text-red">Focus</span> : null}</td>
                <td className="p-3 text-ink-soft">{SUBTEST_SHORT[t.subtest]}</td>
                <td className="p-3 text-right num">{fmt(t.marks)}/{fmt(t.maxMarks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Upsell
        area="ucat"
        heading={heading}
        intro={intro}
        steps={steps.slice(0, 3)}
        signedIn={signedIn}
        hasPass={hasPass}
        live={live}
        founding={founding}
        freeLine="25 UCAT questions a day and one full mock, free."
        resumePath="/diagnostic/ucat?resume=1"
      />

      <section className="mt-10" aria-labelledby="review-h">
        <h2 id="review-h" className="font-display text-[1.4rem] font-semibold text-navy mb-3">Every answer, explained</h2>
        {review ? (
          <div className="flex flex-col gap-4">
            {review.map((r, i) => <ReviewItem key={r.question.id} n={i + 1} r={r} />)}
          </div>
        ) : (
          <div className="panel p-6">
            <p className="text-ink mb-3">
              See the right answer and a worked explanation for all {result.sections.reduce((n, s) => n + s.count, 0)} questions,
              and keep this result. Free account, about 30 seconds.
            </p>
            <Link href={`/sign-up?next=${encodeURIComponent('/diagnostic/ucat?resume=1')}`} className="btn btn-navy">Create a free account</Link>
            <Link href={`/sign-in?next=${encodeURIComponent('/diagnostic/ucat?resume=1')}`} className="ml-3 text-[14px] underline text-ink-soft">I have an account</Link>
          </div>
        )}
      </section>

      <p className="mt-10 text-[13px] text-ink-muted">
        Questions change each week. <button type="button" onClick={onRetake} className="underline">Take it again</button> after some practice to see what has moved.
      </p>
    </div>
  );
}

function ReviewItem({ n, r }: { n: number; r: Review[number] }) {
  const q = r.question;
  const yn = isYesNo(q);
  const full = r.marks === r.maxMarks;
  const choices = q.choices ?? [];
  return (
    <details className="panel p-5" open={!full}>
      <summary className="cursor-pointer flex items-center justify-between gap-3">
        <span className="text-navy font-semibold">Q{n} · {SUBTEST_SHORT[q.subtest as ActiveSubtest] ?? ''} · {topicLabel(q.subtest, q.topic)}</span>
        <span className={`text-[12px] font-semibold px-2 py-0.5 rounded ${full ? BAND_STYLE.strength : r.marks > 0 ? BAND_STYLE.developing : BAND_STYLE.priority}`}>
          {fmt(r.marks)}/{r.maxMarks}
        </span>
      </summary>
      <div className="mt-4">
        {q.passage && (
          <details className="mb-3 text-[14px]">
            <summary className="cursor-pointer text-ink-muted">Show passage</summary>
            <div className="mt-2"><ChartPassage passage={q.passage} /></div>
          </details>
        )}
        <p className="text-ink mb-3 whitespace-pre-line">{q.stem}</p>
        <ul className="flex flex-col gap-1 mb-3 text-[14px]">
          {choices.map((c, i) => {
            const key = (yn ? q.correctAnswer?.[i] : q.correctAnswer) ?? undefined;
            const picked = (yn ? r.picked?.[i] : r.picked) ?? undefined;
            const isKey = !yn && c.label === key;
            const isPicked = !yn && c.label === picked;
            return (
              <li key={c.label} className={`rounded px-2 py-1 ${isKey ? 'bg-teal-soft' : isPicked ? 'bg-red-soft' : ''}`}>
                <span className="font-semibold">{c.label}.</span> {c.text}
                {yn && <span className="ml-2 text-ink-muted">Answer: {yesNoWord(key)}{picked && picked !== '-' ? ` · You: ${yesNoWord(picked)}` : ''}</span>}
                {isKey && <span className="ml-2 text-teal-deep font-semibold">Answer</span>}
                {isPicked && !isKey && <span className="ml-2 text-red">Your answer</span>}
              </li>
            );
          })}
        </ul>
        {!r.picked && <p className="text-[13px] text-ink-muted mb-2">Not answered.</p>}
        {(q.explanation || q.groupExplanation) && <ExplanationBody text={q.explanation || q.groupExplanation || ''} isCorrect={full} />}
        <div className="flex justify-end mt-2">
          <ReportQuestion itemId={q.id} source="diagnostic" />
        </div>
      </div>
    </details>
  );
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
