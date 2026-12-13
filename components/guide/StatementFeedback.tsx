'use client';
// Personal statement AI feedback. Pro users get a live review; everyone else
// sees a worked sample and an upgrade or sign-in prompt. Drafts stay in this browser.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MIN_CHARS, SAMPLE_EXCERPT, SAMPLE_REVIEW, STATEMENT_KINDS, UCAS_MIN_PER_ANSWER, UCAS_QUESTIONS,
  charCount, validateStatement, wordCount,
  type StatementInput, type StatementKind, type StatementReview,
} from '@/lib/guide/statement';

export type Access = 'signed-out' | 'free' | 'pro';

const KEY = 'pracxam.statement.v1';
const link = 'underline decoration-line-strong underline-offset-2 hover:decoration-navy';
const field = 'w-full rounded-md border border-line-strong bg-surface px-3 py-2.5 text-[15px] leading-relaxed text-ink focus:outline-none focus:shadow-glow focus:border-teal';

type Draft = { kind: StatementKind; text: string; answers: [string, string, string]; prompt: string; limit: string };
const EMPTY: Draft = { kind: 'ucas', text: '', answers: ['', '', ''], prompt: '', limit: '' };

const ERRORS: Record<string, string> = {
  too_short: 'Write a bit more first.',
  too_long: 'That is over the character limit.',
  pro_only: 'Statement feedback is a Pro feature.',
  not_configured: 'AI feedback isn’t switched on yet.',
  Unauthorized: 'Sign in to get feedback.',
};

export default function StatementFeedback({ access, initialKind }: { access: Access; initialKind?: StatementKind }) {
  const [d, setD] = useState<Draft>({ ...EMPTY, kind: initialKind ?? EMPTY.kind });
  const [loaded, setLoaded] = useState(false);
  const [state, setState] = useState<{ status: 'idle' | 'loading' | 'done' | 'error'; review?: StatementReview; message?: string; aiLeft?: number }>({ status: 'idle' });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (saved && typeof saved === 'object') setD((cur) => ({ ...cur, ...saved, kind: initialKind ?? saved.kind ?? cur.kind }));
    } catch { /* ignore */ }
    setLoaded(true);
  }, [initialKind]);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(d));
  }, [d, loaded]);

  const kind = STATEMENT_KINDS[d.kind];
  const input: StatementInput = {
    kind: d.kind,
    text: d.text,
    answers: d.kind === 'ucas' ? d.answers : undefined,
    prompt: d.prompt || undefined,
    limit: Number(d.limit) > 0 ? Math.round(Number(d.limit)) : undefined,
  };
  const chars = charCount(input);
  const invalid = validateStatement(input);

  async function run() {
    setState({ status: 'loading' });
    const r = await fetch('/api/pathway-statement', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) }).catch(() => null);
    const j = (await r?.json().catch(() => ({}))) as { review?: StatementReview; error?: string; cap?: number; aiLeft?: number };
    if (r?.ok && j.review) return setState({ status: 'done', review: j.review, aiLeft: j.aiLeft });
    const message = j.error === 'ai_daily_cap' ? `You’ve used today’s ${j.cap ?? ''} AI checks. Try again tomorrow.` : ERRORS[j.error ?? ''] ?? 'The feedback didn’t work this time. Please try again.';
    setState({ status: 'error', message });
  }

  return (
    <div className="grid lg:grid-cols-[1.15fr_1fr] gap-8 items-start">
      <div>
        <fieldset className="mb-5">
          <legend className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-2">What are you writing?</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(STATEMENT_KINDS) as StatementKind[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={d.kind === k}
                onClick={() => setD({ ...d, kind: k })}
                className={`rounded-pill border px-3 py-1.5 text-[14px] transition-colors ${d.kind === k ? 'border-navy bg-navy text-white' : 'border-line-strong text-ink-soft hover:border-navy'}`}
              >
                {STATEMENT_KINDS[k].label}
              </button>
            ))}
          </div>
          <p className="text-[13.5px] text-ink-muted mt-2">{kind.help}</p>
        </fieldset>

        {d.kind === 'ucas' ? (
          <div className="space-y-4">
            {UCAS_QUESTIONS.map((q, i) => {
              const n = d.answers[i].length;
              return (
                <label key={q} className="block">
                  <span className="block text-[15px] font-semibold text-navy mb-1">{i + 1}. {q}</span>
                  <textarea
                    rows={6}
                    value={d.answers[i]}
                    onChange={(e) => { const a = [...d.answers] as Draft['answers']; a[i] = e.target.value; setD({ ...d, answers: a }); }}
                    className={field}
                  />
                  <span className={`num block text-right text-[12.5px] ${n > 0 && n < UCAS_MIN_PER_ANSWER ? 'text-amber-800' : 'text-ink-muted'}`}>
                    {n} characters{n < UCAS_MIN_PER_ANSWER ? ` · at least ${UCAS_MIN_PER_ANSWER}` : ''}
                  </span>
                </label>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-[1fr_140px] gap-3">
              <label className="block text-[14px] text-ink-soft">
                The school&apos;s question (optional)
                <input value={d.prompt} maxLength={400} onChange={(e) => setD({ ...d, prompt: e.target.value })} className={`${field} mt-1`} placeholder="e.g. Why do you want to study medicine?" />
              </label>
              <label className="block text-[14px] text-ink-soft">
                Word limit
                <input type="number" min={0} value={d.limit} onChange={(e) => setD({ ...d, limit: e.target.value })} className={`${field} mt-1`} />
              </label>
            </div>
            <label className="block">
              <span className="block text-[15px] font-semibold text-navy mb-1">Your statement</span>
              <textarea rows={16} value={d.text} onChange={(e) => setD({ ...d, text: e.target.value })} className={field} />
              <span className="num block text-right text-[12.5px] text-ink-muted">
                {wordCount(d.text)} words{input.limit ? ` of ${input.limit}` : ''} · {d.text.length} characters
              </span>
            </label>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          {d.kind === 'ucas' && (
            <span className={`num text-[14px] ${chars > kind.maxChars ? 'text-red-700 font-semibold' : 'text-ink-soft'}`}>{chars.toLocaleString()} / {kind.maxChars.toLocaleString()} characters</span>
          )}
          {access === 'pro' ? (
            <button type="button" onClick={run} disabled={!!invalid || state.status === 'loading'} className="btn btn-navy disabled:opacity-50">
              {state.status === 'loading' ? 'Reading your statement…' : 'Get feedback'}
            </button>
          ) : access === 'free' ? (
            <Link href="/pricing" className="btn btn-navy">Unlock feedback with Pro</Link>
          ) : (
            <Link href="/sign-in?next=/pathway/statement" className="btn btn-navy">Sign in to get feedback</Link>
          )}
          {access === 'pro' && invalid === 'too_short' && (
            <span className="text-[13.5px] text-ink-muted">{d.kind === 'ucas' ? `Each answer needs at least ${UCAS_MIN_PER_ANSWER} characters.` : `Write at least ${MIN_CHARS} characters first.`}</span>
          )}
        </div>
        <p className="text-[13px] text-ink-muted mt-3">
          Your draft is saved in this browser only. When you ask for feedback, the text is sent to our AI provider to write the review and is not stored by PracXAM.
          Feedback is a coach, not a ghostwriter: it points out what to fix, in your own words.
        </p>
        {state.status === 'error' && <p role="alert" className="mt-3 text-[14.5px] text-red-700">{state.message}</p>}
      </div>

      <div aria-live="polite">
        {state.status === 'done' && state.review ? (
          <>
            <ReviewView review={state.review} />
            {typeof state.aiLeft === 'number' && <p className="text-[13px] text-ink-muted mt-3">{state.aiLeft} AI checks left today.</p>}
          </>
        ) : access === 'pro' ? (
          <div className="panel p-5 text-[15px] text-ink-soft">
            <h2 className="font-semibold text-navy mb-1">What you’ll get</h2>
            <p>A score on five things panels look for, your strengths, up to five lines to fix with a reason and a suggestion, clichés to cut, and the questions an interviewer is likely to ask about what you wrote.</p>
          </div>
        ) : (
          <div>
            <div className="panel p-4 mb-3 bg-surface">
              <p className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-1">Sample · a fictional draft</p>
              <p className="text-[14px] text-ink-soft italic leading-relaxed">{SAMPLE_EXCERPT}</p>
            </div>
            <ReviewView review={SAMPLE_REVIEW} sample />
            <div className="panel p-5 mt-3 border-navy">
              <p className="text-[15px] text-ink">
                <strong className="font-semibold text-navy">Get this for your own statement.</strong>{' '}
                {access === 'free'
                  ? 'Statement feedback is part of Pro. Passes open soon.'
                  : 'Sign in, then unlock statement feedback with Pro.'}
              </p>
              <Link href={access === 'free' ? '/pricing' : '/sign-in?next=/pathway/statement'} className={`inline-block mt-2 text-[14.5px] font-semibold text-teal-deep ${link}`}>
                {access === 'free' ? 'See Pro and passes →' : 'Sign in →'}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ReviewView({ review, sample }: { review: StatementReview; sample?: boolean }) {
  return (
    <div className="panel p-5 space-y-5 text-[15px]">
      <div>
        <h2 className="font-semibold text-navy text-[1.15rem] mb-1">{sample ? 'Sample feedback' : 'Your feedback'}</h2>
        <p className="text-ink">{review.summary}</p>
      </div>
      <ul className="space-y-2.5">
        {review.scores.map((s) => (
          <li key={s.area}>
            <div className="flex items-baseline justify-between gap-2 text-[14.5px]">
              <span className="font-semibold text-navy">{s.area}</span>
              <span className="num text-[12.5px] text-ink-muted">{s.score} / 5</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-surface-cool overflow-hidden" role="img" aria-label={`${s.area}: ${s.score} out of 5`}>
              <div className={`h-full ${s.score >= 4 ? 'bg-teal' : s.score === 3 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${s.score * 20}%` }} />
            </div>
            {s.note && <p className="text-[13.5px] text-ink-soft mt-1">{s.note}</p>}
          </li>
        ))}
      </ul>
      {review.strengths.length > 0 && (
        <Block title="Strengths"><ul className="list-disc pl-5 space-y-1">{review.strengths.map((x) => <li key={x}>{x}</li>)}</ul></Block>
      )}
      {review.fixes.length > 0 && (
        <Block title="Fix these first">
          <ol className="space-y-3">
            {review.fixes.map((f, i) => (
              <li key={i} className="border-l-2 border-amber-400 pl-3">
                {f.quote && <p className="italic text-ink-soft">“{f.quote}”</p>}
                <p className="text-ink mt-0.5">{f.issue}</p>
                {f.suggestion && <p className="text-teal-deep mt-0.5">Try: {f.suggestion}</p>}
              </li>
            ))}
          </ol>
        </Block>
      )}
      {review.cliches.length > 0 && (
        <Block title="Clichés to cut">
          <div className="flex flex-wrap gap-2">{review.cliches.map((c) => <span key={c} className="rounded-pill bg-surface-cool px-2.5 py-0.5 text-[13.5px] line-through decoration-red-400">{c}</span>)}</div>
        </Block>
      )}
      {review.interviewRisks.length > 0 && (
        <Block title="Be ready to be asked"><ul className="list-disc pl-5 space-y-1">{review.interviewRisks.map((x) => <li key={x}>{x}</li>)}</ul></Block>
      )}
      {review.nextStep && <p className="rounded-md bg-teal/10 px-3 py-2 text-ink"><strong className="font-semibold">Do this first:</strong> {review.nextStep}</p>}
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-1.5">{title}</h3>
      {children}
    </div>
  );
}
