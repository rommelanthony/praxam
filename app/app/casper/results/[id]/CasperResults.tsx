'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { CasperFeedback } from '@/db/schema';
import type { Exemplar } from '@/lib/casper/content';

export type ResultItem = {
  id: string;
  position: number;
  title: string;
  format: 'video' | 'typed';
  role: string | null;
  scene: string;
  questions: [string, string];
  competencies: Array<{ key: string; label: string }>;
  keyPoints: [string[], string[]];
  guide: { approach: string[]; pitfalls: string[] };
  exemplars: Exemplar[];
  answers: Array<{ text: string; words: number; durationS: number; allowedS: number; mediaUrl: string | null; mediaKind: 'video' | 'audio' }>;
  aiStatus: 'pending' | 'done' | 'error' | 'skipped';
  aiFeedback: CasperFeedback | null;
  createdAt: string;
};

type Props = { attemptId: string; label: string; expected: number; startedAt: string; items: ResultItem[] };

const BAND_STYLE: Record<string, { bg: string; fg: string }> = {
  Strong: { bg: 'var(--teal-soft)', fg: 'var(--teal-deep)' },
  Competent: { bg: 'var(--navy-soft)', fg: 'var(--navy)' },
  Developing: { bg: 'hsl(34, 62%, 93%)', fg: 'hsl(32, 75%, 32%)' },
  Limited: { bg: 'hsl(34, 62%, 93%)', fg: 'hsl(32, 75%, 32%)' },
};

export default function CasperResults({ attemptId, label, expected, startedAt, items: initial }: Props) {
  const [items, setItems] = useState(initial);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const kicked = useRef(false);
  const hasPending = items.some((i) => i.aiStatus === 'pending');

  // Feedback is generated after each scenario. Re-trigger stale ones, then poll.
  useEffect(() => {
    if (!hasPending) return;
    if (!kicked.current) {
      kicked.current = true;
      for (const p of itemsRef.current.filter((i) => i.aiStatus === 'pending')) {
        if (Date.now() - new Date(p.createdAt).getTime() > 45_000) {
          void fetch('/api/casper/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ responseId: p.id }) }).catch(() => {});
        }
      }
    }
    const started = Date.now();
    const id = window.setInterval(async () => {
      if (Date.now() - started > 4 * 60_000) return window.clearInterval(id);
      const res = await fetch(`/api/casper/attempts/${attemptId}`).catch(() => null);
      if (!res?.ok) return;
      const data = (await res.json()) as { responses: Array<{ id: string; aiStatus: ResultItem['aiStatus']; aiFeedback: CasperFeedback | null; answers: Array<{ text: string; words: number }> }> };
      setItems((cur) =>
        cur.map((it) => {
          const r = data.responses.find((x) => x.id === it.id);
          return r ? { ...it, aiStatus: r.aiStatus, aiFeedback: r.aiFeedback, answers: it.answers.map((a, i) => ({ ...a, text: r.answers[i]?.text ?? a.text, words: r.answers[i]?.words ?? a.words })) } : it;
        }),
      );
      if (!data.responses.some((r) => r.aiStatus === 'pending')) window.clearInterval(id);
    }, 4000);
    return () => window.clearInterval(id);
  }, [attemptId, hasPending]);

  const retry = async (id: string) => {
    setItems((cur) => cur.map((i) => (i.id === id ? { ...i, aiStatus: 'pending' } : i)));
    await fetch('/api/casper/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ responseId: id }) }).catch(() => {});
    const res = await fetch(`/api/casper/attempts/${attemptId}`).catch(() => null);
    if (res?.ok) {
      const data = (await res.json()) as { responses: Array<{ id: string; aiStatus: ResultItem['aiStatus']; aiFeedback: CasperFeedback | null }> };
      setItems((cur) => cur.map((it) => { const r = data.responses.find((x) => x.id === it.id); return r ? { ...it, aiStatus: r.aiStatus, aiFeedback: r.aiFeedback } : it; }));
    }
  };

  // Competency averages across marked scenarios.
  const totals: Record<string, { label: string; sum: number; n: number }> = {};
  for (const it of items) {
    if (it.aiStatus !== 'done' || !it.aiFeedback) continue;
    for (const c of it.competencies) {
      const v = it.aiFeedback.scores[c.key];
      if (typeof v !== 'number') continue;
      const t = (totals[c.key] ??= { label: c.label, sum: 0, n: 0 });
      t.sum += v;
      t.n += 1;
    }
  }
  const comp = Object.values(totals).sort((a, b) => a.sum / a.n - b.sum / b.n);

  return (
    <div className="container-px py-12 max-w-[980px]">
      <Link href="/app/casper" className="text-[14px] text-ink-soft hover:text-navy">← Casper-style practice</Link>
      <h1 className="text-[clamp(1.7rem,3vw,2.2rem)] font-bold text-navy mt-3 mb-1">{label}: results</h1>
      <p className="text-ink-soft mb-6">
        {new Date(startedAt).toLocaleString('en-NZ', { dateStyle: 'medium', timeStyle: 'short' })} · {items.length} of {expected} scenario{expected === 1 ? '' : 's'} answered
        {hasPending && ' · feedback is being written…'}
      </p>

      {comp.length > 0 && (
        <section className="rounded-lg border border-line bg-surface p-5 mb-8">
          <h2 className="font-bold text-navy mb-3">Competencies (practice feedback, 1–5)</h2>
          <ul className="grid sm:grid-cols-2 gap-2">
            {comp.map((c) => (
              <li key={c.label} className="flex items-center gap-3">
                <span className="w-[140px] text-[14px] text-ink-soft">{c.label}</span>
                <span className="flex-1 h-2.5 rounded-pill bg-surface-cool border border-line overflow-hidden">
                  <span className="block h-full bg-teal" style={{ width: `${(c.sum / c.n / 5) * 100}%` }} />
                </span>
                <span className="w-8 text-right font-mono text-[14px] text-navy">{(c.sum / c.n).toFixed(1)}</span>
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-ink-muted mt-3">AI practice feedback, not a prediction of a Casper score. Lowest first: work on the top of this list.</p>
        </section>
      )}

      <ol className="space-y-6">
        {items.map((it) => (
          <li key={it.id} className="rounded-xl border border-line bg-surface p-[clamp(18px,3vw,32px)]">
            <div className="flex flex-wrap items-center gap-2 mb-2 text-[12px] font-semibold">
              <span className={`px-2 py-0.5 rounded-pill ${it.format === 'video' ? 'bg-navy text-white' : 'bg-teal-soft text-teal-deep'}`}>{it.format === 'video' ? 'Video' : 'Typed'}</span>
              {it.competencies.map((c) => <span key={c.key} className="px-2 py-0.5 rounded-pill bg-surface-cool text-ink-soft">{c.label}</span>)}
              {it.aiFeedback && it.aiStatus === 'done' && (
                <span className="px-2 py-0.5 rounded-pill" style={{ background: BAND_STYLE[it.aiFeedback.band].bg, color: BAND_STYLE[it.aiFeedback.band].fg }}>{it.aiFeedback.band}</span>
              )}
            </div>
            <h2 className="text-[1.3rem] font-bold text-navy mb-2">{it.position + 1}. {it.title}</h2>
            <details className="mb-4">
              <summary className="cursor-pointer text-[14px] text-ink-soft">Show scenario</summary>
              {it.role && <p className="mt-2 text-[14px] font-semibold text-teal-deep">{it.role}</p>}
              <p className="mt-2 whitespace-pre-line text-ink">{it.scene}</p>
            </details>

            {it.questions.map((q, i) => {
              const a = it.answers[i];
              const pq = it.aiFeedback?.perQuestion?.[i];
              return (
                <div key={i} className="mb-5">
                  <p className="font-semibold text-navy border-l-4 border-teal pl-3 mb-2">{q}</p>
                  {a?.mediaUrl && (a.mediaKind === 'audio' ? <audio controls src={a.mediaUrl} className="mb-2 w-full" /> : <video controls src={a.mediaUrl} className="mb-2 w-full max-w-[420px] rounded-md" />)}
                  <p className="text-ink-soft whitespace-pre-line bg-surface-cool rounded-md p-3">{a?.text || <em>No answer captured.</em>}</p>
                  <p className="text-[12px] text-ink-muted mt-1">{a?.words ?? 0} words{it.format === 'video' && a ? ` · ${a.durationS}s of ${a.allowedS}s` : ''}</p>
                  {pq && it.aiStatus === 'done' && (pq.good || pq.fix) && (
                    <ul className="mt-2 space-y-1 text-[15px]">
                      {pq.good && <li><strong className="text-teal-deep">Good:</strong> {pq.good}</li>}
                      {pq.fix && <li><strong className="text-navy">Fix:</strong> {pq.fix}</li>}
                      {pq.tryInstead && <li><strong className="text-navy">Try:</strong> <em>{pq.tryInstead}</em></li>}
                    </ul>
                  )}
                </div>
              );
            })}

            {it.aiStatus === 'pending' && <p className="text-ink-muted text-[14px]">Writing feedback…</p>}
            {it.aiStatus === 'skipped' && <p className="text-ink-muted text-[14px]">Too little was captured to mark. Use the guide below to self-check.</p>}
            {it.aiStatus === 'error' && (
              <p className="text-[14px] text-ink-soft">
                {it.aiFeedback?.error === 'daily_limit' ? 'You have reached today’s AI feedback limit. Try again tomorrow.' : 'Feedback could not be generated.'}{' '}
                {it.aiFeedback?.error !== 'daily_limit' && <button className="underline" onClick={() => void retry(it.id)}>Try again</button>}
              </p>
            )}
            {it.aiStatus === 'done' && it.aiFeedback && (
              <div className="rounded-lg bg-surface-cool p-4 mb-4">
                <p className="text-ink mb-3">{it.aiFeedback.summary}</p>
                <div className="flex flex-wrap gap-3 mb-3">
                  {it.competencies.map((c) => (
                    <span key={c.key} className="text-[14px]"><span className="text-ink-soft">{c.label}</span> <strong className="font-mono text-navy">{it.aiFeedback!.scores[c.key] ?? '–'}/5</strong></span>
                  ))}
                </div>
                {it.aiFeedback.missed.length > 0 && (
                  <>
                    <div className="font-semibold text-navy text-[14px]">You could also have covered</div>
                    <ul className="list-disc pl-5 text-[15px] text-ink-soft mb-3">{it.aiFeedback.missed.map((m, i) => <li key={i}>{m}</li>)}</ul>
                  </>
                )}
                {it.aiFeedback.outline.some((o) => o.length) && (
                  <>
                    <div className="font-semibold text-navy text-[14px]">Outline of a strong answer</div>
                    {it.aiFeedback.outline.map((o, i) => o.length > 0 && (
                      <div key={i} className="text-[15px] text-ink-soft mb-1">
                        <span className="font-semibold">Q{i + 1}:</span>
                        <ul className="list-disc pl-5">{o.map((x, j) => <li key={j}>{x}</li>)}</ul>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}

            <details>
              <summary className="cursor-pointer font-semibold text-navy">Answer guide</summary>
              <div className="mt-3 grid md:grid-cols-2 gap-4 text-[15px]">
                <div>
                  <div className="font-semibold text-navy mb-1">What strong looks like</div>
                  <ul className="list-disc pl-5 text-ink-soft space-y-1">{it.guide.approach.map((x, i) => <li key={i}>{x}</li>)}</ul>
                </div>
                <div>
                  <div className="font-semibold text-navy mb-1">Common pitfalls</div>
                  <ul className="list-disc pl-5 text-ink-soft space-y-1">{it.guide.pitfalls.map((x, i) => <li key={i}>{x}</li>)}</ul>
                </div>
                {it.keyPoints.map((kp, i) => (
                  <div key={i}>
                    <div className="font-semibold text-navy mb-1">Points for question {i + 1}</div>
                    <ul className="list-disc pl-5 text-ink-soft space-y-1">{kp.map((x, j) => <li key={j}>{x}</li>)}</ul>
                  </div>
                ))}
              </div>
              {it.exemplars.length > 0 && <Exemplars items={it.exemplars} questions={it.questions} />}
            </details>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/app/casper" className="btn btn-navy">Back to Casper-style practice</Link>
      </div>
    </div>
  );
}

const LEVEL_LABEL: Record<string, string> = { weak: 'Weak', fair: 'Fair', good: 'Good', strong: 'Strong' };

function Exemplars({ items, questions }: { items: Exemplar[]; questions: [string, string] }) {
  const [level, setLevel] = useState(items[items.length - 1].level);
  const ex = items.find((e) => e.level === level) ?? items[0];
  return (
    <div className="mt-5">
      <div className="font-semibold text-navy mb-2">Example answers</div>
      <div className="inline-flex rounded-pill border border-line bg-surface p-1 mb-3" role="tablist" aria-label="Answer quality">
        {items.map((e) => (
          <button key={e.level} role="tab" aria-selected={e.level === level} onClick={() => setLevel(e.level)} className={`px-3 py-1.5 rounded-pill text-[13px] font-semibold ${e.level === level ? 'bg-navy text-white' : 'text-ink-soft hover:text-navy'}`}>
            {LEVEL_LABEL[e.level]}
          </button>
        ))}
      </div>
      <div className="space-y-3 text-[15px]">
        {questions.map((q, i) => (
          <div key={i}>
            <div className="text-[13px] text-ink-muted mb-1">Q{i + 1}. {q}</div>
            <p className="bg-surface-cool rounded-md p-3 text-ink">{ex.answers[i]}</p>
          </div>
        ))}
        <p className="text-ink-soft"><strong className="text-navy">Why it is {LEVEL_LABEL[ex.level].toLowerCase()}:</strong> {ex.why}</p>
      </div>
    </div>
  );
}
