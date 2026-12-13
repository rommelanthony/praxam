'use client';
// Shared runner for the QR and VR skill trainers. Items are generated in the
// browser; results and personal bests stay on this device (localStorage), like
// the Casper typing drill. Two modes: a 60-second sprint, or a set of 10.
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import Calculator from '@/components/exam/Calculator';
import { makeRng } from '@/lib/skills/rng';
import { QUANT_DRILLS } from '@/lib/skills/quant';
import { VERBAL_DRILLS } from '@/lib/skills/verbal';
import type { DrillDef, SkillItem } from '@/lib/skills/types';
import { openPaywall } from '@/components/PaywallModal';
import { FREE_SKILL_ROUNDS_PER_DAY } from '@/lib/billing/limits';

type Kind = 'quant' | 'verbal';
type Mode = 'sprint' | 'set';
type Phase = 'menu' | 'run' | 'done';
type Answered = { item: SkillItem; picked: string; correct: boolean; sec: number };
type Run = { at: number; mode: Mode; correct: number; answered: number; avgSec: number };
type Store = Record<string, { sprint?: number; set?: number; runs: Run[] }>;

const SET_SIZE = 10;
const LETTERS = ['A', 'B', 'C', 'D'];

const COPY: Record<Kind, { eyebrow: string; title: string; sub: string }> = {
  quant: {
    eyebrow: 'Skills · Quantitative',
    title: 'Quantitative skills trainer',
    sub: 'Short drills for the maths under UCAT Quantitative Reasoning and Decision Making. In the real test you have about 43 seconds a question, so the arithmetic has to be quick and automatic.',
  },
  verbal: {
    eyebrow: 'Skills · Verbal',
    title: 'Verbal skills trainer',
    sub: 'Drills for the logic of UCAT Verbal Reasoning: what a passage proves, what it leaves open, and how to find the sentence that settles it. Pair it with the speed-reading trainer.',
  },
};

const storeKey = (k: Kind) => `pracxam.skills.${k}`;
function loadStore(k: Kind): Store {
  try {
    return JSON.parse(localStorage.getItem(storeKey(k)) || '{}');
  } catch {
    return {};
  }
}

// Free plan: FREE_SKILL_ROUNDS_PER_DAY rounds in any 24 hours, across both trainers.
// Kept in this browser, like the trainers' results.
const ROUNDS_KEY = 'pracxam.skills.rounds';
const DAY_MS = 24 * 60 * 60 * 1000;
function roundsToday(): number[] {
  try {
    const all = JSON.parse(localStorage.getItem(ROUNDS_KEY) || '[]') as number[];
    return all.filter((t) => typeof t === 'number' && Date.now() - t < DAY_MS);
  } catch {
    return [];
  }
}

function parseNum(s: string): number | null {
  const t = s.replace(/[,$€%\s]/g, '').replace(/[−–]/g, '-');
  if (!t || !/^-?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

function answerText(it: SkillItem): string {
  if (it.options && it.answerIndex !== undefined) return it.options[it.answerIndex];
  if (it.sentences && it.answerIndex !== undefined) return `Sentence ${it.answerIndex + 1}`;
  return String(it.answerValue);
}

export default function SkillTrainer({ kind, pro = false }: { kind: Kind; pro?: boolean }) {
  const [freeLeft, setFreeLeft] = useState(FREE_SKILL_ROUNDS_PER_DAY);
  useEffect(() => {
    if (!pro) setFreeLeft(Math.max(0, FREE_SKILL_ROUNDS_PER_DAY - roundsToday().length));
  }, [pro]);
  const drills: DrillDef[] = kind === 'quant' ? QUANT_DRILLS : VERBAL_DRILLS;
  const copy = COPY[kind];
  const [phase, setPhase] = useState<Phase>('menu');
  const [mode, setMode] = useState<Mode>('sprint');
  const [drill, setDrill] = useState<DrillDef>(drills[0]);
  const [item, setItem] = useState<SkillItem | null>(null);
  const [log, setLog] = useState<Answered[]>([]);
  const [feedback, setFeedback] = useState<Answered | null>(null);
  const [typed, setTyped] = useState('');
  const [left, setLeft] = useState(60);
  const [store, setStore] = useState<Store>({});
  const [calcOpen, setCalcOpen] = useState(false);

  const rngRef = useRef(makeRng(1));
  const itemStart = useRef(0);
  // Sprint clock: time used so far, excluding time spent reading feedback on misses.
  const used = useRef(0);
  const runningSince = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<Answered[]>([]);
  logRef.current = log;

  useEffect(() => setStore(loadStore(kind)), [kind]);

  const nextItem = useCallback((d: DrillDef) => {
    setItem(d.make(rngRef.current));
    setTyped('');
    setFeedback(null);
    itemStart.current = Date.now();
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const start = (d: DrillDef, m: Mode = mode) => {
    if (!pro) {
      const recent = roundsToday();
      if (recent.length >= FREE_SKILL_ROUNDS_PER_DAY) {
        setFreeLeft(0);
        openPaywall({
          title: `You've used today's ${FREE_SKILL_ROUNDS_PER_DAY} free rounds`,
          body: <>More free rounds open up over the next 24 hours. A UCAT Pass unlocks the skill trainers, unlimited.</>,
        });
        return;
      }
      const next = [...recent, Date.now()];
      try { localStorage.setItem(ROUNDS_KEY, JSON.stringify(next)); } catch { /* private mode: allow */ }
      setFreeLeft(FREE_SKILL_ROUNDS_PER_DAY - next.length);
    }
    rngRef.current = makeRng((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
    setDrill(d);
    setMode(m);
    setLog([]);
    used.current = 0;
    runningSince.current = Date.now();
    setLeft(d.sprintSec ?? 60);
    setPhase('run');
    nextItem(d);
    window.scrollTo({ top: 0 });
  };

  const finish = useCallback(() => {
    const rows = logRef.current;
    setPhase('done');
    setCalcOpen(false);
    runningSince.current = null;
    if (rows.length === 0) return;
    const correct = rows.filter((r) => r.correct).length;
    const avgSec = rows.reduce((s, r) => s + r.sec, 0) / rows.length;
    const score = mode === 'sprint' ? correct : Math.round((correct / rows.length) * 100);
    setStore((prev) => {
      const cur = prev[drill.id] ?? { runs: [] };
      const next: Store = {
        ...prev,
        [drill.id]: {
          ...cur,
          [mode]: Math.max(cur[mode] ?? 0, score),
          runs: [{ at: Date.now(), mode, correct, answered: rows.length, avgSec: Math.round(avgSec * 10) / 10 }, ...cur.runs].slice(0, 30),
        },
      };
      try {
        localStorage.setItem(storeKey(kind), JSON.stringify(next));
      } catch {
        /* storage full or blocked: results still show on screen */
      }
      return next;
    });
  }, [drill.id, kind, mode]);
  const finishRef = useRef(finish);
  finishRef.current = finish;

  // Sprint countdown.
  useEffect(() => {
    if (phase !== 'run' || mode !== 'sprint') return;
    const id = window.setInterval(() => {
      const live = runningSince.current ? (Date.now() - runningSince.current) / 1000 : 0;
      const l = (drill.sprintSec ?? 60) - used.current - live;
      setLeft(Math.max(0, l));
      if (l <= 0) {
        window.clearInterval(id);
        finishRef.current();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, mode, drill]);

  const submit = (picked: number | string) => {
    if (!item || feedback) return;
    let correct = false;
    let shown = '';
    if (typeof picked === 'number') {
      correct = picked === item.answerIndex;
      shown = item.options ? item.options[picked] : `Sentence ${picked + 1}`;
    } else {
      const n = parseNum(picked);
      if (n === null) return;
      correct = Math.abs(n - (item.answerValue ?? NaN)) <= (item.tolerance ?? 0) + 1e-9;
      shown = picked;
    }
    const sec = (Date.now() - itemStart.current) / 1000;
    const row: Answered = { item, picked: shown, correct, sec };
    const rows = [...logRef.current, row];
    logRef.current = rows;
    setLog(rows);

    if (correct && mode === 'sprint') {
      // Keep momentum: a brief flash, then the next item.
      setFeedback(row);
      setTimeout(() => nextItem(drill), 450);
      return;
    }
    if (mode === 'sprint' && runningSince.current) {
      used.current += (Date.now() - runningSince.current) / 1000;
      runningSince.current = null; // pause while reading the explanation
    }
    setFeedback(row);
  };

  const advance = () => {
    if (mode === 'set' && logRef.current.length >= SET_SIZE) return finish();
    if (mode === 'sprint') runningSince.current = Date.now();
    nextItem(drill);
  };

  // Keyboard: A–D or 1–4 to answer, Enter to continue.
  useEffect(() => {
    if (phase !== 'run' || !item) return;
    const onKey = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement | null;
      if (tgt && (tgt.closest('[data-calculator]') || tgt.tagName === 'TEXTAREA')) return;
      if (e.key === 'Enter' && feedback && !feedback.correct) {
        e.preventDefault();
        advance();
        return;
      }
      if (e.key === 'Enter' && feedback && feedback.correct && mode === 'set') {
        e.preventDefault();
        advance();
        return;
      }
      if (feedback || drill.answer !== 'choice' || !item.options) return;
      const k = e.key.toUpperCase();
      const i = '1234'.includes(k) ? Number(k) - 1 : LETTERS.indexOf(k);
      if (i >= 0 && i < item.options.length) submit(i);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const correctCount = log.filter((r) => r.correct).length;

  if (phase === 'menu') {
    return (
      <div className="container-px py-12">
        <Link href="/app/training" className="text-[14px] text-ink-soft hover:text-navy">← Skills trainers</Link>
        <div className="mt-3 mb-8 max-w-[70ch]">
          <p className="eyebrow mb-2">{copy.eyebrow}</p>
          <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-semibold tracking-tight text-navy mb-2">{copy.title}</h1>
          <p className="text-ink-soft text-[17px]">{copy.sub}</p>
        </div>

        <div className="inline-flex rounded-md border border-line bg-surface p-1 mb-6" role="tablist" aria-label="Drill length">
          {(['sprint', 'set'] as Mode[]).map((m) => (
            <button key={m} role="tab" aria-selected={m === mode} onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-sm text-[14px] font-semibold ${m === mode ? 'bg-navy text-white' : 'text-ink-soft hover:text-navy'}`}>
              {m === 'sprint' ? 'Sprint' : `Set of ${SET_SIZE}`}
            </button>
          ))}
        </div>
        <p className="text-[14px] text-ink-muted -mt-3 mb-6">
          {mode === 'sprint'
            ? 'Answer as many as you can before the clock runs out: 60 seconds, or 2 minutes for the longer drills. The clock pauses while you read an explanation.'
            : `${SET_SIZE} questions at your own pace, with an explanation after each. Shows your time per question against the target.`}
        </p>

        <div className="grid md:grid-cols-2 gap-4">
          {drills.map((d) => {
            const s = store[d.id];
            const best = s?.[mode];
            return (
              <article key={d.id} className="panel p-6 flex flex-col">
                <div className="flex items-baseline justify-between gap-3 mb-2">
                  <h2 className="font-display text-[1.35rem] font-semibold text-navy">{d.title}</h2>
                  <span className="font-mono text-[11.5px] font-semibold uppercase tracking-wider text-teal-deep whitespace-nowrap">{d.forTest}</span>
                </div>
                <p className="text-[14.5px] text-ink-soft mb-4 flex-grow">{d.blurb}</p>
                <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="text-[13px] text-ink-muted num">
                    Target {d.targetSec}s each
                    {mode === 'sprint' && <> · {(d.sprintSec ?? 60) / 60} min sprint</>}
                    {best !== undefined && <> · Best {mode === 'sprint' ? `${best} correct` : `${best}%`}</>}
                  </span>
                  <button className="btn btn-navy" onClick={() => start(d)}>Start</button>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-6 text-[13px] text-ink-muted">
          Questions are generated fresh each time. Results are saved in this browser only.
          {!pro && <> Free plan: {freeLeft} of {FREE_SKILL_ROUNDS_PER_DAY} rounds left today, across both trainers.</>}
        </p>
      </div>
    );
  }

  if (phase === 'done') {
    const n = log.length;
    const avg = n ? log.reduce((s, r) => s + r.sec, 0) / n : 0;
    const pct = n ? Math.round((correctCount / n) * 100) : 0;
    const topics = Object.entries(
      log.reduce<Record<string, { n: number; c: number }>>((acc, r) => {
        const t = (acc[r.item.topic] ??= { n: 0, c: 0 });
        t.n++;
        if (r.correct) t.c++;
        return acc;
      }, {}),
    );
    const misses = log.filter((r) => !r.correct);
    const best = store[drill.id]?.[mode];
    return (
      <div className="container-px py-12 max-w-[860px]">
        <button onClick={() => setPhase('menu')} className="block text-[14px] text-ink-soft hover:text-navy">← All drills</button>
        <p className="eyebrow mt-4 mb-1">{drill.title} · {mode === 'sprint' ? 'Sprint' : `Set of ${SET_SIZE}`}</p>
        <h1 className="text-[clamp(1.7rem,3vw,2.2rem)] font-semibold text-navy mb-6">
          {n === 0 ? 'No answers this time' : mode === 'sprint' ? `${correctCount} correct in ${(drill.sprintSec ?? 60) / 60 === 1 ? '60 seconds' : `${(drill.sprintSec ?? 60) / 60} minutes`}` : `${correctCount} of ${n} correct`}
        </h1>
        {n > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              ['Accuracy', `${pct}%`],
              ['Avg per question', `${avg.toFixed(1)}s`],
              [mode === 'sprint' ? 'Best sprint' : 'Best set', best === undefined ? '—' : mode === 'sprint' ? String(best) : `${best}%`],
            ].map(([k, v]) => (
              <div key={k} className="panel p-4">
                <div className="text-[12.5px] text-ink-muted">{k}</div>
                <div className="num text-[1.6rem] font-semibold text-navy">{v}</div>
              </div>
            ))}
          </div>
        )}
        {n > 0 && (
          <p className="text-ink-soft mb-6">
            {avg <= drill.targetSec && pct >= 80
              ? `Fast and accurate: under the ${drill.targetSec}s target. Try the other mode or a harder drill.`
              : pct < 70
                ? 'Accuracy first. Read each explanation below, then go again at a steady pace.'
                : `Accurate, but slower than the ${drill.targetSec}s target. Repeat the sprint until it feels automatic.`}
          </p>
        )}
        {topics.length > 1 && (
          <section className="panel mb-6">
            <h2 className="px-5 pt-4 pb-2 text-[1.05rem] font-semibold text-navy">By topic</h2>
            <ul>
              {topics.map(([t, v]) => (
                <li key={t} className="flex justify-between px-5 py-2.5 border-t border-line text-[14.5px]">
                  <span className="text-ink">{t}</span>
                  <span className={`num ${v.c === v.n ? 'text-teal-deep' : 'text-ink-soft'}`}>{v.c}/{v.n}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {misses.length > 0 && (
          <section className="mb-8">
            <h2 className="text-[1.05rem] font-semibold text-navy mb-3">Your misses</h2>
            <ul className="flex flex-col gap-3">
              {misses.map((r) => (
                <li key={r.item.id} className="panel p-4 text-[14.5px]">
                  <p className="font-medium text-navy mb-1">{r.item.prompt}</p>
                  <p className="text-ink-soft">You said <span className="text-red">{r.picked}</span>; answer <span className="text-teal-deep font-semibold">{answerText(r.item)}</span>.</p>
                  <p className="text-ink-soft mt-1">{r.item.explain}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-teal" onClick={() => start(drill)}>Go again</button>
          <button className="btn btn-outline" onClick={() => setPhase('menu')}>Choose another drill</button>
        </div>
      </div>
    );
  }

  // ---- run
  if (!item) return null;
  const answered = !!feedback;
  return (
    <div className="container-px py-8 max-w-[860px]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <p className="eyebrow">{drill.title}</p>
          <p className="text-[14px] text-ink-soft num">
            {mode === 'sprint' ? `${correctCount} correct · ${log.length} answered` : `Question ${Math.min(log.length + (answered ? 0 : 1), SET_SIZE)} of ${SET_SIZE}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {drill.calculator && (
            <button className="btn btn-outline" onClick={() => setCalcOpen((o) => !o)} aria-pressed={calcOpen}>Calculator</button>
          )}
          {mode === 'sprint' && <span className="font-mono text-[1.5rem] font-semibold text-navy w-20 text-right" aria-live="off">{Math.floor(Math.ceil(left) / 60)}:{String(Math.ceil(left) % 60).padStart(2, '0')}</span>}
          <button className="btn btn-ghost" onClick={() => finish()}>End</button>
        </div>
      </div>

      <div className="panel p-[clamp(18px,3vw,32px)]">
        {item.sentences && drill.answer !== 'sentence' && (
          <p className="text-[16.5px] leading-relaxed text-ink bg-paper border border-line rounded-md p-4 mb-5">
            {item.sentences.map((s, i) => (
              <span key={i}><sup className="font-mono text-[10.5px] text-ink-muted mr-0.5">{i + 1}</sup>{s} </span>
            ))}
          </p>
        )}
        {item.context && !item.sentences && (
          <p className="text-[16.5px] leading-relaxed text-ink bg-paper border border-line rounded-md p-4 mb-5">{item.context}</p>
        )}
        {item.table && (
          <div className="mb-5 overflow-x-auto">
            <table className="w-full text-[14.5px] border-collapse">
              <caption className="text-left text-[13px] font-semibold text-ink-soft mb-2">{item.table.caption}</caption>
              <thead>
                <tr>
                  {item.table.columns.map((c, i) => (
                    <th key={c} className={`border border-line bg-surface-cool px-3 py-2 font-semibold text-navy ${i ? 'text-right' : 'text-left'}`}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {item.table.rows.map((r) => (
                  <tr key={String(r[0])}>
                    {r.map((v, i) => (
                      <td key={i} className={`border border-line px-3 py-2 ${i ? 'text-right num' : 'text-ink'}`}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {drill.answer === 'sentence' && <p className="text-[13px] text-ink-muted mb-1">Tap the sentence that proves or disproves:</p>}
        <p className={`font-semibold text-navy mb-5 ${item.prompt.length < 24 ? 'font-mono text-[2rem]' : 'text-[18px]'}`}>{item.prompt}</p>

        {drill.answer === 'choice' && item.options && (
          <div className="flex flex-col gap-2">
            {item.options.map((o, i) => {
              const isKey = i === item.answerIndex;
              const isPicked = feedback?.picked === o;
              const cls = !answered
                ? 'border-line hover:border-navy bg-surface'
                : isKey
                  ? 'border-teal bg-teal-soft'
                  : isPicked
                    ? 'border-red bg-red-soft'
                    : 'border-line bg-surface opacity-60';
              return (
                <button key={o} disabled={answered} onClick={() => submit(i)}
                  className={`text-left flex gap-3 items-baseline rounded-md border px-4 py-3 text-[15.5px] transition-colors ${cls}`}>
                  <span className="font-mono text-[13px] font-semibold text-ink-muted w-4">{LETTERS[i]}</span>
                  <span className="text-ink">{o}</span>
                </button>
              );
            })}
          </div>
        )}

        {drill.answer === 'sentence' && item.sentences && (
          <div className="flex flex-col gap-1.5">
            {item.sentences.map((s, i) => {
              const isKey = i === item.answerIndex;
              const isPicked = feedback?.picked === `Sentence ${i + 1}`;
              const cls = !answered ? 'hover:bg-mark/40 border-transparent' : isKey ? 'bg-teal-soft border-teal' : isPicked ? 'bg-red-soft border-red' : 'border-transparent opacity-60';
              return (
                <button key={i} disabled={answered} onClick={() => submit(i)}
                  className={`text-left rounded-md border px-3 py-2 text-[16px] leading-relaxed text-ink transition-colors ${cls}`}>
                  <span className="font-mono text-[12px] text-ink-muted mr-2">{i + 1}</span>{s}
                </button>
              );
            })}
          </div>
        )}

        {drill.answer === 'number' && (
          <form onSubmit={(e) => { e.preventDefault(); submit(typed); }} className="flex flex-wrap items-center gap-3">
            <input ref={inputRef} value={typed} onChange={(e) => setTyped(e.target.value)} disabled={answered}
              inputMode="decimal" autoComplete="off" aria-label="Your answer"
              className={`w-48 rounded-md border-2 px-3 py-2.5 font-mono text-[1.3rem] focus:outline-none ${answered ? (feedback?.correct ? 'border-teal bg-teal-soft' : 'border-red bg-red-soft') : 'border-line focus:border-teal'}`} />
            {item.unit && <span className="text-[14px] text-ink-muted">{item.unit}</span>}
            {!answered && <button className="btn btn-navy" type="submit" disabled={parseNum(typed) === null}>Check</button>}
          </form>
        )}

        {feedback && !(feedback.correct && mode === 'sprint') && (
          <div className={`mt-5 rounded-md p-4 border ${feedback.correct ? 'border-teal bg-teal-soft' : 'border-red bg-red-soft'}`}>
            <p className="font-semibold text-navy mb-1">
              {feedback.correct ? 'Correct.' : `Not quite. The answer is ${answerText(item)}.`}
            </p>
            <p className="text-ink-soft text-[15px]">{item.explain}</p>
            <button className="btn btn-navy mt-3" onClick={advance} autoFocus>
              {mode === 'set' && log.length >= SET_SIZE ? 'See results' : 'Next'} <span className="font-mono text-[12px] opacity-70">Enter</span>
            </button>
          </div>
        )}
        {feedback && feedback.correct && mode === 'sprint' && (
          <p className="mt-4 font-semibold text-teal-deep" role="status">Correct</p>
        )}
      </div>

      {calcOpen && <div data-calculator><Calculator onClose={() => setCalcOpen(false)} /></div>}
    </div>
  );
}
