'use client';
// Free interview diagnostic: two MMI stations and two typed Casper-style
// scenarios, each timed, then self-assessed against the points a strong
// answer covers and written level descriptors. Ends with a skills breakdown and
// a plan. Works without an account; model answers need a free account.
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Upsell, { type PlanStep } from '@/components/diagnostic/Upsell';
import { formatClock } from '@/lib/exam/pace';
import { SKILLS, scoreInterview, skillBand, type DiagItem, type ItemAnswer } from '@/lib/diagnostic/interview';

type Edition = 'nz' | 'au' | 'uk';
type Stage = 'intro' | 'read' | 'answer' | 'rate' | 'model' | 'result';
type Saved = { edition: Edition; ids: string[]; answers: Record<string, ItemAnswer>; at: number };

const STORE = 'pracxam:diagnostic:interview';
const EDITION_LABEL: Record<Edition, string> = { au: 'Australia', nz: 'New Zealand', uk: 'United Kingdom' };
const BAND_STYLE = { strength: 'bg-teal-soft text-teal-deep', developing: 'bg-amber-soft text-amber', priority: 'bg-red-soft text-red' } as const;
const BAND_WORD = { strength: 'Strength', developing: 'Developing', priority: 'Priority' } as const;

function loadSaved(): Saved | null {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) ?? 'null') as Saved | null;
    return s && Date.now() - s.at < 7 * 24 * 3600 * 1000 ? s : null;
  } catch { return null; }
}

export default function DiagnosticInterview({ edition, items, signedIn, hasPass, live, founding }: {
  edition: Edition; items: DiagItem[]; signedIn: boolean; hasPass: boolean; live: boolean; founding: boolean;
}) {
  const [stage, setStage] = useState<Stage>('intro');
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ItemAnswer>>({});
  const ids = useMemo(() => items.map((i) => i.id), [items]);
  const [savedMatch, setSavedMatch] = useState(false);

  // No edition chosen yet: start from the visitor's likely country.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('edition')) return;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const guess: Edition | null = tz.startsWith('Pacific/Auckland') || tz === 'Pacific/Chatham' ? 'nz' : tz === 'Europe/London' || tz === 'Europe/Belfast' ? 'uk' : null;
    if (guess && guess !== edition) window.location.replace(`/diagnostic/interview?edition=${guess}`);
  }, [edition]);

  useEffect(() => {
    const s = loadSaved();
    if (!s || s.edition !== edition || s.ids.join() !== ids.join()) return;
    const resume = new URLSearchParams(window.location.search).get('resume') === '1';
    // Rated items only: an item counts as done once every skill has a rating.
    const done = ids.filter((id) => Object.keys(s.answers[id]?.ratings ?? {}).length > 0);
    if (done.length === ids.length) {
      setSavedMatch(true);
      setAnswers(s.answers);
      if (resume) setStage('result');
    } else if (resume && done.length > 0) {
      // Signed up part-way through: carry on from the next item.
      setAnswers(s.answers);
      setIdx(done.length);
      setStage('read');
    }
  }, [edition, ids]);

  // Each step starts at the top of the page.
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [stage, idx]);

  const item = items[idx];
  const ans = item ? answers[item.id] : undefined;
  const setAns = (patch: Partial<ItemAnswer>) =>
    setAnswers((prev) => {
      const base: ItemAnswer = prev[item.id] ?? { text: item.questions.map(() => ''), checked: [], ratings: {}, seconds: 0 };
      return { ...prev, [item.id]: { ...base, ...patch } };
    });

  function next() {
    if (idx + 1 < items.length) {
      setIdx(idx + 1);
      setStage('read');
    } else {
      localStorage.setItem(STORE, JSON.stringify({ edition, ids, answers, at: Date.now() } satisfies Saved));
      setStage('result');
    }
  }

  if (stage === 'intro') {
    const mmi = items.filter((i) => i.kind === 'mmi').length;
    const casper = items.length - mmi;
    return (
      <div className="container-px py-12 md:py-16 max-w-3xl">
        <p className="section-eyebrow">Free interview diagnostic</p>
        <h1 className="section-title mb-4">See which interview skills need work, in about 20 minutes.</h1>
        <p className="section-sub mb-6">
          {mmi} MMI stations and {casper} Casper-style scenarios, timed like the real thing. After each one you check your
          answer against what a strong answer covers and rate yourself on each skill using clear descriptors. You finish with a
          skills breakdown and a plan. No account needed.
        </p>
        <div className="mb-6 flex flex-wrap items-center gap-2 text-[14px]">
          <span className="text-ink-soft">Interviewing in:</span>
          {(['au', 'nz', 'uk'] as Edition[]).map((e) => (
            <Link key={e} href={`/diagnostic/interview?edition=${e}`} className={`px-3 py-1.5 rounded-md border ${e === edition ? 'border-navy bg-surface font-semibold text-navy' : 'border-line text-ink-soft'}`}>
              {EDITION_LABEL[e]}
            </Link>
          ))}
        </div>
        <ol className="flex flex-col gap-2 mb-8">
          {items.map((it, i) => (
            <li key={it.id} className="rounded-lg border border-line bg-surface p-4 flex justify-between gap-3">
              <span><span className="font-mono text-[12px] text-teal-deep mr-2">{i + 1}</span><span className="font-semibold text-navy">{it.kind === 'mmi' ? 'MMI station' : 'Casper-style scenario'}</span></span>
              <span className="text-[13.5px] text-ink-muted">{formatClock(it.prepS)} to read · {formatClock(it.answerS)} to answer</span>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => { setIdx(0); setStage('read'); }} className="btn btn-navy text-[15px] px-6 py-3">Start the diagnostic →</button>
        {savedMatch && <button type="button" onClick={() => setStage('result')} className="ml-4 text-[14px] underline text-ink-soft">See my last result</button>}
        <p className="mt-6 text-[13px] text-ink-muted max-w-xl">
          Type your answers, or say them out loud and jot your key points: real MMIs are spoken. Casper-style answers are typed,
          as in the real test. This is independent practice, not affiliated with Acuity Insights.
        </p>
      </div>
    );
  }

  if (stage === 'result') return <Results items={items} answers={answers} edition={edition} signedIn={signedIn} hasPass={hasPass} live={live} founding={founding} />;
  if (!item) return null;

  const header = (
    <div className="flex items-center justify-between mb-2">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep">
        {idx + 1} of {items.length} · {item.kind === 'mmi' ? 'MMI station' : 'Casper-style scenario'}
      </p>
    </div>
  );

  const prompt = (
    <div className="panel p-5 mb-5">
      {item.role && <p className="text-[13px] font-semibold text-ink-muted mb-2">{item.role}</p>}
      <p className="text-ink whitespace-pre-line mb-3">{item.scene}</p>
      {item.table && (
        <div className="overflow-x-auto mb-3">
          <table className="text-[13.5px] w-full">
            <caption className="text-left text-ink-muted mb-1">{item.table.caption}</caption>
            <thead><tr>{item.table.columns.map((c) => <th key={c} className="text-left p-1.5 border-b border-line">{c}</th>)}</tr></thead>
            <tbody>{item.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="p-1.5 border-b border-line">{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {item.questions.map((q, i) => <p key={q} className="font-semibold text-navy mt-2">{item.questions.length > 1 ? `${i + 1}. ` : ''}{q}</p>)}
    </div>
  );

  if (stage === 'read') {
    return (
      <div className="container-px py-10 max-w-3xl">
        {header}
        <h1 className="text-[clamp(1.4rem,2.6vw,1.9rem)] font-bold text-navy mb-4">Read and plan</h1>
        {prompt}
        <Countdown key={`r${item.id}`} seconds={item.prepS} label="Reading time" onDone={() => setStage('answer')} />
        <button type="button" onClick={() => setStage('answer')} className="mt-4 w-full py-3 rounded-lg bg-navy text-white font-semibold">I&apos;m ready to answer →</button>
      </div>
    );
  }

  if (stage === 'answer') {
    return (
      <AnswerStage key={`a${item.id}`} item={item} header={header} prompt={prompt} onDone={(text, seconds) => { setAns({ text, seconds }); setStage('rate'); }} />
    );
  }

  if (stage === 'rate') {
    const a = ans ?? { text: [], checked: [], ratings: {}, seconds: 0 };
    const allRated = item.rate.every((r) => a.ratings[r.key]);
    return (
      <div className="container-px py-10 max-w-3xl">
        {header}
        <h1 className="text-[clamp(1.4rem,2.6vw,1.9rem)] font-bold text-navy mb-2">Check your answer</h1>
        {item.whatItTests && <p className="text-ink-soft mb-4">{item.whatItTests}</p>}
        {a.text.some((t) => t.trim()) && (
          <details className="panel p-4 mb-5 text-[14px]">
            <summary className="cursor-pointer text-ink-muted">Your answer</summary>
            {a.text.map((t, i) => <p key={i} className="mt-2 whitespace-pre-line text-ink">{t || '(blank)'}</p>)}
          </details>
        )}
        <h2 className="font-semibold text-navy mb-2">Tick each point your answer covered</h2>
        <ul className="flex flex-col gap-2 mb-6">
          {item.checks.map((c, i) => (
            <li key={i}>
              <label className="flex gap-3 items-start rounded-lg border border-line bg-surface p-3 cursor-pointer">
                <input type="checkbox" className="mt-1" checked={a.checked.includes(i)} onChange={(e) => setAns({ checked: e.target.checked ? [...a.checked, i] : a.checked.filter((x) => x !== i) })} />
                <span className="text-[14.5px] text-ink">{c.text}</span>
              </label>
            </li>
          ))}
        </ul>
        <h2 className="font-semibold text-navy mb-1">Rate yourself honestly on each skill</h2>
        <p className="text-[13.5px] text-ink-muted mb-3">Pick the level that best matches what you actually said, not what you meant to say.</p>
        <div className="flex flex-col gap-4 mb-6">
          {item.rate.map((r) => (
            <fieldset key={r.key} className="rounded-lg border border-line bg-surface p-4">
              <legend className="px-1 font-semibold text-navy">{r.label}</legend>
              <div className="grid grid-cols-5 gap-1.5 mb-3" role="radiogroup" aria-label={r.label}>
                {[1, 2, 3, 4, 5].map((v) => (
                  <button key={v} type="button" role="radio" aria-checked={a.ratings[r.key] === v} onClick={() => setAns({ ratings: { ...a.ratings, [r.key]: v } })}
                    className={`py-2 rounded-md border text-[14px] font-semibold ${a.ratings[r.key] === v ? 'border-navy bg-navy text-white' : 'border-line text-ink-soft hover:border-navy'}`}>
                    {v}
                  </button>
                ))}
              </div>
              <dl className="text-[13px] text-ink-soft grid gap-1">
                {(['1', '3', '5'] as const).map((l) => <div key={l} className="flex gap-2"><dt className="font-mono text-ink-muted w-4">{l}</dt><dd>{r.levels[l]}</dd></div>)}
              </dl>
            </fieldset>
          ))}
        </div>
        <button type="button" disabled={!allRated} onClick={() => setStage('model')} className="w-full py-3 rounded-lg bg-navy text-white font-semibold disabled:opacity-50">
          {allRated ? 'Save and see what strong looks like →' : 'Rate every skill to continue'}
        </button>
      </div>
    );
  }

  // stage === 'model'
  return (
    <div className="container-px py-10 max-w-3xl">
      {header}
      <h1 className="text-[clamp(1.4rem,2.6vw,1.9rem)] font-bold text-navy mb-4">What strong looks like</h1>
      {item.model ? (
        <div className="panel p-5 mb-5">
          <p className="text-[13px] font-semibold text-teal-deep mb-2">{item.model.label}</p>
          <p className="text-ink whitespace-pre-line mb-4">{item.model.text}</p>
          <ul className="text-[14px] text-ink-soft flex flex-col gap-1">{item.model.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      ) : (
        <div className="panel p-5 mb-5">
          <p className="text-ink mb-3">
            {signedIn
              ? 'There is no model answer for this one yet.'
              : 'See a model answer for this question, with the framework it uses and the pitfalls to avoid. Free account, about 30 seconds. Your answers so far are kept.'}
          </p>
          {!signedIn && (
            <Link href={`/sign-up?next=${encodeURIComponent(`/diagnostic/interview?edition=${edition}&resume=1`)}`} onClick={() => localStorage.setItem(STORE, JSON.stringify({ edition, ids, answers, at: Date.now() } satisfies Saved))} className="btn btn-navy">
              Create a free account
            </Link>
          )}
        </div>
      )}
      <button type="button" onClick={next} className="w-full py-3 rounded-lg bg-navy text-white font-semibold">
        {idx + 1 < items.length ? 'Next →' : 'See my skills breakdown →'}
      </button>
    </div>
  );
}

function Countdown({ seconds, label, onDone }: { seconds: number; label: string; onDone: () => void }) {
  const end = useRef(Date.now() + seconds * 1000);
  const [left, setLeft] = useState(seconds);
  const done = useRef(false);
  useEffect(() => {
    const t = setInterval(() => {
      const l = Math.round((end.current - Date.now()) / 1000);
      setLeft(l);
      if (l <= 0 && !done.current) { done.current = true; onDone(); }
    }, 250);
    return () => clearInterval(t);
  }, [onDone]);
  return (
    <div className="flex items-center justify-between rounded-lg bg-surface-cool px-4 py-2">
      <span className="text-[13.5px] text-ink-soft">{label}</span>
      <span className={`font-mono text-[15px] ${left <= 30 ? 'text-red font-semibold' : 'text-navy'}`} role="timer">{formatClock(left)}</span>
    </div>
  );
}

function AnswerStage({ item, header, prompt, onDone }: { item: DiagItem; header: React.ReactNode; prompt: React.ReactNode; onDone: (text: string[], seconds: number) => void }) {
  const [text, setText] = useState<string[]>(item.questions.map(() => ''));
  const started = useRef(Date.now());
  const textRef = useRef(text);
  textRef.current = text;
  const finish = () => onDone(textRef.current, Math.round((Date.now() - started.current) / 1000));
  return (
    <div className="container-px py-10 max-w-3xl">
      {header}
      <h1 className="text-[clamp(1.4rem,2.6vw,1.9rem)] font-bold text-navy mb-4">Answer</h1>
      {prompt}
      <Countdown seconds={item.answerS} label={item.kind === 'mmi' ? 'Answer time (speak it, or type it)' : 'Time for both answers'} onDone={finish} />
      <div className="flex flex-col gap-4 mt-4">
        {item.questions.map((q, i) => (
          <label key={q} className="block">
            {item.questions.length > 1 && <span className="block text-[13.5px] font-semibold text-navy mb-1">Answer {i + 1}</span>}
            <textarea
              value={text[i]}
              onChange={(e) => setText((t) => t.map((x, j) => (j === i ? e.target.value : x)))}
              rows={item.kind === 'mmi' ? 9 : 6}
              spellCheck={false}
              placeholder={item.kind === 'mmi' ? 'Type your answer, or your key points if you are answering out loud.' : 'Type your answer.'}
              className="w-full rounded-lg border border-line bg-surface p-3 text-[15px] focus:outline-none focus:border-teal"
            />
          </label>
        ))}
      </div>
      <button type="button" onClick={finish} className="mt-4 w-full py-3 rounded-lg bg-navy text-white font-semibold">I&apos;m done →</button>
    </div>
  );
}

function Results({ items, answers, edition, signedIn, hasPass, live, founding }: {
  items: DiagItem[]; answers: Record<string, ItemAnswer>; edition: Edition; signedIn: boolean; hasPass: boolean; live: boolean; founding: boolean;
}) {
  const r = scoreInterview(items, answers);
  const steps: PlanStep[] = r.focus.map((s) => ({ title: s.label, body: SKILLS[s.skill].fix, href: SKILLS[s.skill].href }));
  const extras: PlanStep[] = [
    { title: 'Full MMI circuit', body: 'Seven timed stations back to back, with answer guides and feedback on every answer.', href: '/app/interview' },
    { title: 'Full Casper-style test', body: 'All 11 scenarios in the real order and timings, then compare your answers with weak to strong examples.', href: '/app/casper' },
    { title: 'Build your story bank', body: 'Turn your experiences into ready-to-use examples for teamwork, setbacks and motivation questions.', href: '/app/interview/train' },
  ];
  for (const e of extras) if (steps.length < 3) steps.push(e);

  const heading = r.focus.length ? `Start with ${r.focus[0].label.toLowerCase()}.` : 'A strong start. Now do it under full interview conditions.';
  const intro = 'The Interview Pass gives you 200+ MMI stations with answer guides and model answers, all 66 Casper-style scenarios, training drills for each skill, and feedback on every answer, so you are not only marking yourself.';

  return (
    <div className="container-px py-12 md:py-16 max-w-4xl">
      <p className="section-eyebrow">Your interview diagnostic</p>
      <h1 className="section-title mb-3">Your interview skills, {EDITION_LABEL[edition]}</h1>
      <p className="section-sub mb-8">
        You covered {Math.round(r.coverage * 100)}% of the points strong answers make, across {items.length} questions and {r.words} words.
        These scores come from your own ratings and ticks, so they are only as honest as you were. Use them to decide where to start.
      </p>

      <div className="panel p-5 md:p-6 mb-8">
        <ul className="flex flex-col gap-4">
          {r.skills.map((s) => {
            const band = skillBand(s.pct);
            return (
              <li key={s.skill}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-navy">{s.label}</span>
                  <span className={`text-[12px] font-semibold px-2 py-0.5 rounded ${BAND_STYLE[band]}`}>{BAND_WORD[band]}</span>
                </div>
                <div className="h-2 rounded bg-line overflow-hidden" aria-hidden="true">
                  <div className="h-full bg-teal" style={{ width: `${Math.max(4, Math.round(s.pct * 100))}%` }} />
                </div>
                <p className="text-[12.5px] text-ink-muted mt-1">
                  {s.rating != null ? `Self-rating ${s.rating.toFixed(1)}/5` : ''}
                  {s.rating != null && s.coverage != null ? ' · ' : ''}
                  {s.coverage != null ? `${Math.round(s.coverage * 100)}% of key points` : ''}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <Upsell
        area="interview"
        heading={heading}
        intro={intro}
        steps={steps.slice(0, 3)}
        signedIn={signedIn}
        hasPass={hasPass}
        live={live}
        founding={founding}
        freeLine="5 MMI stations with answer guides and 1 Casper-style set, free."
        resumePath={`/diagnostic/interview?edition=${edition}&resume=1`}
      />

      <section className="mt-10" aria-labelledby="models-h">
        <h2 id="models-h" className="font-display text-[1.4rem] font-semibold text-navy mb-3">Model answers</h2>
        {items.some((i) => i.model) ? (
          <div className="flex flex-col gap-3">
            {items.filter((i) => i.model).map((i) => (
              <details key={i.id} className="panel p-5">
                <summary className="cursor-pointer font-semibold text-navy">{i.kind === 'mmi' ? 'MMI' : 'Casper-style'} · {i.title}</summary>
                <p className="mt-3 text-[13px] font-semibold text-teal-deep">{i.model!.label}</p>
                <p className="mt-2 text-ink whitespace-pre-line">{i.model!.text}</p>
                <ul className="mt-3 text-[14px] text-ink-soft flex flex-col gap-1">{i.model!.notes.map((n) => <li key={n}>{n}</li>)}</ul>
              </details>
            ))}
          </div>
        ) : (
          <div className="panel p-6">
            <p className="text-ink mb-3">See a model answer for each of these questions, with the framework it uses and the pitfalls to avoid, and keep this result. Free account, about 30 seconds.</p>
            <Link href={`/sign-up?next=${encodeURIComponent(`/diagnostic/interview?edition=${edition}&resume=1`)}`} className="btn btn-navy">Create a free account</Link>
            <Link href={`/sign-in?next=${encodeURIComponent(`/diagnostic/interview?edition=${edition}&resume=1`)}`} className="ml-3 text-[14px] underline text-ink-soft">I have an account</Link>
          </div>
        )}
      </section>
      <p className="mt-6 text-[13px] text-ink-muted">Questions change each week, so you can take it again to check your progress.</p>
    </div>
  );
}
