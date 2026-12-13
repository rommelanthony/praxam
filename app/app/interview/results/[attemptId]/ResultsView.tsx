'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { MmiFeedback } from '@/db/schema';
import { deliveryStats } from '@/lib/mmi/delivery';
import type { StudyData } from '@/lib/mmi/train/study';
import StudyPanel from '@/components/mmi/StudyPanel';
import StationTable from '@/components/mmi/StationTable';
import type { StationTable as StationTableData } from '@/lib/mmi/content';

export type ResultItem = {
  id: string;
  position: number;
  stationId: string;
  title: string;
  domain: string;
  scenario: string;
  table: StationTableData | null;
  question: string;
  attributes: Array<{ key: string; label: string; levels: { '1': string; '3': string; '5': string } }>;
  mediaUrl: string | null;
  mediaKind: 'video' | 'audio' | null;
  durationS: number;
  allowedS: number;
  wordCount: number;
  transcript: string;
  notes: string;
  answerMode: 'speak' | 'type';
  aiStatus: 'pending' | 'done' | 'error' | 'skipped';
  aiFeedback: MmiFeedback | null;
  createdAt: string;
  selfScores: Record<string, number>;
  study: StudyData | null;
  /** AI scores from the user's previous marked attempt at the same station, if any. */
  previous: { scores: Record<string, number>; createdAt: string; attemptId: string } | null;
};

type Props = {
  attemptId: string;
  edition: 'nz' | 'au' | 'uk';
  kind: 'mock' | 'single';
  expected: number;
  startedAt: string;
  attributeLabels: Record<string, string>;
  items: ResultItem[];
};

const BAND_STYLE: Record<string, { bg: string; fg: string }> = {
  Strong: { bg: 'var(--teal-soft)', fg: 'var(--teal-deep)' },
  Competent: { bg: 'var(--navy-soft)', fg: 'var(--navy)' },
  Developing: { bg: 'hsl(34, 62%, 93%)', fg: 'hsl(32, 75%, 32%)' },
  Limited: { bg: 'hsl(34, 62%, 93%)', fg: 'hsl(32, 75%, 32%)' },
};

const avg = (a: number[]) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null);

export default function ResultsView({ attemptId, edition, kind, expected, startedAt, attributeLabels, items: initial }: Props) {
  const [items, setItems] = useState(initial);
  const kicked = useRef(false);

  // Feedback is generated server-side after each station. Re-trigger any that
  // were left pending (e.g. tab closed early), then poll until done.
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const hasPending = items.some((i) => i.aiStatus === 'pending');
  useEffect(() => {
    if (!hasPending) return;
    if (!kicked.current) {
      kicked.current = true;
      for (const p of itemsRef.current.filter((i) => i.aiStatus === 'pending')) {
        if (Date.now() - new Date(p.createdAt).getTime() > 45_000) {
          void fetch('/api/mmi/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ responseId: p.id }) }).catch(() => {});
        }
      }
    }
    const started = Date.now();
    const id = window.setInterval(async () => {
      if (Date.now() - started > 4 * 60_000) return window.clearInterval(id);
      const res = await fetch(`/api/mmi/attempts/${attemptId}`).catch(() => null);
      if (!res?.ok) return;
      const data = (await res.json()) as { responses: Array<{ id: string; aiStatus: ResultItem['aiStatus']; aiFeedback: MmiFeedback | null }> };
      setItems((cur) => cur.map((it) => {
        const u = data.responses.find((r) => r.id === it.id);
        return u ? { ...it, aiStatus: u.aiStatus, aiFeedback: u.aiFeedback } : it;
      }));
    }, 4000);
    return () => window.clearInterval(id);
  }, [attemptId, hasPending]);

  const setSelf = (id: string, key: string, n: number) => {
    const target = itemsRef.current.find((it) => it.id === id);
    if (!target) return;
    const selfScores = { ...target.selfScores, [key]: n };
    setItems((cur) => cur.map((it) => (it.id === id ? { ...it, selfScores } : it)));
    void fetch('/api/mmi/marks', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ responseId: id, scores: selfScores }) }).catch(() => {});
  };

  const keys = Object.keys(attributeLabels);
  const summary = keys.map((k) => {
    const ai = items.filter((i) => i.aiStatus === 'done' && i.aiFeedback?.scores[k] != null).map((i) => i.aiFeedback!.scores[k]);
    const me = items.filter((i) => i.selfScores[k] != null).map((i) => i.selfScores[k]);
    return { k, label: attributeLabels[k], ai: avg(ai), aiN: ai.length, me: avg(me), meN: me.length };
  });
  const missing = expected - items.length;

  return (
    <div className="container-px py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">{kind === 'mock' ? 'Full mock' : 'Single station'} · {new Date(startedAt).toLocaleString('en-NZ', { dateStyle: 'medium', timeStyle: 'short' })}</p>
          <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy">Your MMI feedback</h1>
          <p className="text-ink-soft max-w-[64ch] mt-2">Each station is scored 1–5 on the three attributes it tests. This is AI practice feedback, not a predicted interview score: real MMI reviewers are people. Watch your recordings and mark yourself too.</p>
        </div>
        <Link href={`/app/interview?edition=${edition}`} className="btn btn-navy">Back to interview practice</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {summary.map((s) => (
          <div key={s.k} className="rounded-md border border-line bg-surface p-4">
            <div className="text-[13px] text-ink-muted">{s.label}</div>
            <div className="text-[1.8rem] font-extrabold text-navy font-mono">{s.ai ?? s.me ?? '–'}</div>
            <div className="text-[12.5px] text-ink-muted">{s.ai ? `AI · ${s.aiN} station${s.aiN === 1 ? '' : 's'}${s.me ? ` · you ${s.me}` : ''}` : s.me ? `your marks · ${s.meN}` : 'not assessed'}</div>
          </div>
        ))}
      </div>

      {missing > 0 && <p className="rounded-md p-3 mb-6 bg-surface-cool text-ink-soft">{missing} station{missing === 1 ? ' was' : 's were'} not answered in this attempt.</p>}

      <div className="space-y-6">
        {items.map((it) => (
          <article key={it.id} className="rounded-lg border border-line bg-surface p-[clamp(16px,2.5vw,28px)]">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
              <div>
                <div className="text-[13px] text-ink-muted">Station {it.position + 1} · {it.domain} · {it.durationS}s of {it.allowedS}s · {it.wordCount} words</div>
                <h2 className="text-[1.25rem] font-bold text-navy">{it.title}</h2>
                <p className="text-[14.5px] text-ink-soft mt-1">{it.question}</p>
                {it.table && <details className="mt-2"><summary className="cursor-pointer text-[14px] text-teal-deep">Show the data</summary><StationTable table={it.table} /></details>}
              </div>
              {it.aiStatus === 'done' && it.aiFeedback && (
                <span className="px-3 py-1 rounded-pill text-[13px] font-bold" style={{ background: BAND_STYLE[it.aiFeedback.band]?.bg, color: BAND_STYLE[it.aiFeedback.band]?.fg }}>{it.aiFeedback.band}</span>
              )}
            </div>

            {it.mediaUrl ? (
              <Recording src={it.mediaUrl} kind={it.mediaKind === 'audio' ? 'audio' : 'video'} />
            ) : (
              <p className="text-[14px] text-ink-muted mb-4">{it.mediaKind ? 'This recording has been deleted (recordings are kept for 30 days).' : 'No recording for this station.'}</p>
            )}

            <Feedback item={it} />

            <details className="mt-4 border-t border-line pt-3">
              <summary className="cursor-pointer font-semibold text-navy py-1">Mark it yourself{it.attributes.every((a) => it.selfScores[a.key]) ? ' (done)' : ''}</summary>
              <p className="text-[14px] text-ink-soft my-2">Watch your answer, then choose the level that fits best. Your marks are saved as you go.</p>
              <div className="space-y-3">
                {it.attributes.map((a) => (
                  <div key={a.key} className="rounded-md border border-line p-3">
                    <div className="font-semibold text-navy">{a.label}</div>
                    <div className="text-[13px] text-ink-muted my-1 space-y-0.5">
                      <div>1: {a.levels['1']}</div>
                      <div>3: {a.levels['3']}</div>
                      <div>5: {a.levels['5']}</div>
                    </div>
                    <div className="flex gap-2 mt-2" role="radiogroup" aria-label={`${a.label} mark`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          role="radio"
                          aria-checked={it.selfScores[a.key] === n}
                          onClick={() => setSelf(it.id, a.key, n)}
                          className={`w-11 h-11 rounded-md border-2 font-bold ${it.selfScores[a.key] === n ? 'bg-navy border-navy text-white' : 'border-line text-navy hover:border-teal'}`}
                        >
                          {n}
                        </button>
                      ))}
                      {it.aiFeedback?.scores[a.key] != null && it.aiStatus === 'done' && <span className="self-center text-[13px] text-ink-muted ml-2">AI: {it.aiFeedback.scores[a.key]}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </details>

            {it.previous && it.aiStatus === 'done' && it.aiFeedback && <Compare item={it} />}

            {it.transcript && it.wordCount >= 20 && <Delivery item={it} />}

            {it.study && (
              <details className="mt-3 border-t border-line pt-3">
                <summary className="cursor-pointer font-semibold text-navy py-1">Study this station</summary>
                <div className="mt-2"><StudyPanel data={it.study} showModel /></div>
              </details>
            )}

            <details className="mt-3 border-t border-line pt-3">
              <summary className="cursor-pointer font-semibold text-navy py-1">Your answer{it.answerMode === 'speak' ? ' (transcript)' : ''}</summary>
              <p className="text-ink-soft mt-2 whitespace-pre-wrap">{it.transcript || 'No transcript captured.'}</p>
              {it.notes && <p className="text-[14px] text-ink-muted mt-2">Notes: {it.notes}</p>}
            </details>

            <div className="mt-4">
<div className="flex flex-wrap gap-3">
              <Link href={`/app/interview/session?edition=${edition}&station=${encodeURIComponent(it.stationId)}`} className="btn btn-ghost">Try this station again</Link>
              {it.study && <Link href={`/app/interview/train/station/${encodeURIComponent(it.stationId)}?edition=${edition}`} className="btn btn-ghost">Plan it with the framework first</Link>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/**
 * Browser-recorded WebM files have no duration in their header, so Chrome
 * shows an endless timeline and the seek bar doesn't work. Jumping to the end
 * once makes the browser work out the real length, then we rewind.
 */
function Recording({ src, kind }: { src: string; kind: 'video' | 'audio' }) {
  const ref = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const fixDuration = () => {
    const m = ref.current;
    if (!m || Number.isFinite(m.duration)) return;
    const done = () => {
      if (!Number.isFinite(m.duration)) return;
      m.removeEventListener('durationchange', done);
      m.removeEventListener('timeupdate', done);
      m.currentTime = 0;
    };
    m.addEventListener('durationchange', done);
    m.addEventListener('timeupdate', done);
    m.currentTime = 1e101;
  };
  return kind === 'video' ? (
    <video ref={ref} src={src} controls playsInline preload="metadata" onLoadedMetadata={fixDuration} className="w-full max-w-[560px] rounded-md bg-black mb-4" />
  ) : (
    <audio ref={ref} src={src} controls preload="metadata" onLoadedMetadata={fixDuration} className="w-full max-w-[560px] mb-4" />
  );
}

function Feedback({ item }: { item: ResultItem }) {
  const f = item.aiFeedback;
  if (item.aiStatus === 'pending') {
    return <p className="rounded-md p-3 bg-surface-cool text-ink-soft text-[14.5px]">Writing your feedback… this usually takes under a minute.</p>;
  }
  if (item.aiStatus === 'skipped') {
    return <p className="rounded-md p-3 bg-surface-cool text-ink-soft text-[14.5px]">There wasn&apos;t enough of a transcript to mark automatically. Watch your recording and mark yourself below.</p>;
  }
  if (item.aiStatus === 'error' || !f) {
    return <p className="rounded-md p-3 text-[14.5px]" style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}>Feedback could not be generated for this station. You can still mark yourself below.</p>;
  }
  return (
    <div className="space-y-4">
      <p className="text-ink">{f.summary}</p>
      <div className="space-y-2 max-w-[560px]">
        {item.attributes.map((a) => (
          <div key={a.key} className="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)_2.5rem] items-center gap-3 text-[14px]">
            <span className="text-ink-soft">{a.label}</span>
            <div className="h-2 rounded-pill bg-surface-cool overflow-hidden"><div className="h-full bg-navy" style={{ width: `${(f.scores[a.key] ?? 0) * 20}%` }} /></div>
            <span className="text-right font-mono">{f.scores[a.key]}/5</span>
          </div>
        ))}
      </div>
      {f.strengths.length > 0 && (
        <div>
          <h3 className="font-bold text-navy mb-1">What worked</h3>
          <ul className="list-disc pl-5 text-ink-soft space-y-1">{f.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </div>
      )}
      {f.improvements.length > 0 && (
        <div>
          <h3 className="font-bold text-navy mb-1">To improve</h3>
          <div className="space-y-2">
            {f.improvements.map((x, i) => (
              <div key={i} className="border-l-4 pl-3" style={{ borderColor: 'hsl(355, 65%, 47%)' }}>
                <div className="font-semibold text-navy">{x.issue}</div>
                {x.quote && <div className="italic text-ink-muted">“{x.quote}”</div>}
                <div className="text-ink-soft">Try: {x.tryInstead}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      {f.missed.length > 0 && (
        <div>
          <h3 className="font-bold text-navy mb-1">Points you missed</h3>
          <ul className="list-disc pl-5 text-ink-soft space-y-1">{f.missed.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </div>
      )}
      {f.outline.length > 0 && (
        <details>
          <summary className="cursor-pointer font-semibold text-navy">Outline of a strong answer</summary>
          <ul className="list-disc pl-5 text-ink-soft space-y-1 mt-2">{f.outline.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </details>
      )}
    </div>
  );
}

/** Pace, fillers and time use from the transcript. No AI involved. */
function Delivery({ item }: { item: ResultItem }) {
  const spoken = item.answerMode === 'speak';
  const d = deliveryStats(item.transcript, item.durationS, item.allowedS, spoken);
  const tiles = [
    spoken && d.wpm !== null ? { label: 'Words per minute', value: String(d.wpm), hint: 'aim 125–160' } : null,
    spoken && d.fillersPerMin !== null ? { label: 'Fillers per minute', value: String(d.fillersPerMin), hint: d.fillers.slice(0, 3).map((f) => `${f.word} ×${f.count}`).join(', ') || 'none spotted' } : null,
    { label: 'Time used', value: `${d.timeUsedPct}%`, hint: `${item.durationS}s of ${item.allowedS}s` },
  ].filter((t): t is { label: string; value: string; hint: string } => !!t);
  return (
    <details className="mt-3 border-t border-line pt-3">
      <summary className="cursor-pointer font-semibold text-navy py-1">Delivery</summary>
      <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-md bg-surface-cool p-3">
            <div className="text-[12.5px] text-ink-muted">{t.label}</div>
            <div className="text-[1.4rem] font-extrabold text-navy">{t.value}</div>
            <div className="text-[12.5px] text-ink-muted">{t.hint}</div>
          </div>
        ))}
      </div>
      <ul className="mt-3 list-disc pl-5 space-y-1 text-[14.5px] text-ink-soft">
        {d.tips.map((t) => <li key={t}>{t}</li>)}
      </ul>
      {spoken && <p className="mt-2 text-[12.5px] text-ink-muted">Counted from the automatic transcript, which can miss or mishear fillers.</p>}
    </details>
  );
}

/** Pass 3 of the guided loop: this attempt's AI scores next to the last attempt at the same station. */
function Compare({ item }: { item: ResultItem }) {
  const prev = item.previous!;
  const now = item.aiFeedback!.scores;
  const rows = item.attributes.map((a) => ({ label: a.label, before: prev.scores[a.key], after: now[a.key] })).filter((r) => r.before != null && r.after != null);
  if (!rows.length) return null;
  const total = rows.reduce((s, r) => s + (r.after - r.before), 0);
  return (
    <div className="mt-3 rounded-md border border-line bg-surface-cool p-4">
      <p className="font-semibold text-navy mb-2">
        Compared with your last attempt ({new Date(prev.createdAt).toLocaleDateString('en-NZ', { dateStyle: 'medium' })})
        <span className={`ml-2 text-[14px] ${total > 0 ? 'text-teal-deep' : total < 0 ? 'text-amber' : 'text-ink-muted'}`}>{total > 0 ? `+${total}` : total} overall</span>
      </p>
      <ul className="grid sm:grid-cols-3 gap-2">
        {rows.map((r) => (
          <li key={r.label} className="rounded-md bg-surface p-2 text-[14px]">
            <div className="text-ink-muted text-[12.5px]">{r.label}</div>
            <div className="font-bold text-navy">{r.before} → {r.after}</div>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[12.5px] text-ink-muted">AI practice scores vary a little between attempts; look for a trend over several tries.</p>
    </div>
  );
}
