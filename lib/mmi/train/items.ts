// MMI Train: build a drill round and grade it. Pure functions; the caller
// supplies the RNG and the bank. Grading re-derives correctness on the server
// from item ids, so a client can't post a made-up score.
import type { Bank, Station, StationTable } from '../content';
import pairsData from './pairs.json';
import linesData from './lines.json';
import { ITEMS_PER_ROUND, OPENING_CHECKS, stationType, stepRoute, typeLabel, type DrillKey, type StationType } from './types';
import { FRAMEWORKS, type StepKey } from '../frameworks';

type Status = 'staging' | 'live' | 'retired';
type PairRow = { id: string; prompt: string; a: string; b: string; better: 'a' | 'b'; tag: string; why: string; status: Status };
type LineRow = { id: string; context: string; weak: string; flaw: string; options: string[]; why: string; status: Status };

const PAIRS = pairsData as { tags: Record<string, string>; items: PairRow[] };
const LINES = linesData as { flaws: Record<string, string>; items: LineRow[] };

export type SpotItem = { kind: 'spot'; id: string; title: string; scenario: string; table: StationTable | null; question: string; options: Array<{ key: StationType; label: string }>; answer: StationType; cue: string; steps: string };
export type PairItem = { kind: 'pairs'; id: string; prompt: string; sides: Array<{ key: 'a' | 'b'; text: string }>; better: 'a' | 'b'; tagLabel: string; why: string };
export type LineItem = { kind: 'lines'; id: string; context: string; weak: string; flawLabel: string; options: Array<{ idx: number; text: string }>; why: string };
export type UnpackItem = {
  kind: 'unpack';
  id: string;
  title: string;
  scenario: string;
  question: string;
  typeLabel: string;
  steps: Array<{ key: StepKey; label: string; ask: string }>;
  /** The station guide's plan per step, when the station has a guide. */
  plan: Array<{ key: StepKey; say: string }> | null;
  keyPoints: string[];
  timePlan: string;
};
export type OpeningItem = { kind: 'opening'; id: string; title: string; scenario: string; question: string; typeLabel: string; steps: string };
/** Follow-up ladder: one station, then its guide's follow-up questions one at a time. */
export type LadderItem = { kind: 'ladder'; id: string; title: string; scenario: string; table: StationTable | null; question: string; typeLabel: string; steps: string; probes: string[] };
export type DrillItem = SpotItem | UnpackItem | PairItem | LineItem | OpeningItem | LadderItem;

/** Stations that can run as a ladder: at least 2 written follow-ups. */
export function ladderStations(bank: Bank): Array<{ st: Station; t: StationType }> {
  return typedStations(bank).filter((x) => (x.st.guide?.followUps?.length ?? 0) >= 2);
}

export function ladderItem(st: Station, t: StationType, edition: Bank['edition']): LadderItem {
  return {
    kind: 'ladder',
    id: st.id,
    title: st.title,
    scenario: st.scenario,
    table: st.table ?? null,
    question: st.question,
    typeLabel: typeLabel(t, edition),
    steps: stepRoute(t),
    probes: (st.guide?.followUps ?? []).slice(0, 3),
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Prefer items not seen recently; fall back to recent ones if the pool runs out. */
function pickFresh<T extends { id: string }>(pool: T[], recent: Set<string>, n: number, rand: () => number): T[] {
  const fresh = shuffle(pool.filter((x) => !recent.has(x.id)), rand);
  const seen = shuffle(pool.filter((x) => recent.has(x.id)), rand);
  return fresh.concat(seen).slice(0, n);
}

/** Types whose stations overlap enough that either label could be fair. */
const CONFUSABLE: StationType[][] = [
  ['equity', 'issue', 'indigenous'],
  ['insight', 'career', 'experience'],
  ['communicate', 'badnews'],
  ['ethics', 'communicate'],
];
function confusable(a: StationType, b: StationType): boolean {
  return CONFUSABLE.some((g) => g.includes(a) && g.includes(b));
}

function contentVisible(status: Status, staging: boolean) {
  return status === 'live' || (staging && status === 'staging');
}

function typedStations(bank: Bank): Array<{ st: Station; t: StationType }> {
  return bank.stations.flatMap((st) => {
    const t = stationType(st);
    return t ? [{ st, t }] : [];
  });
}

export function buildRound(drill: DrillKey, bank: Bank, opts: { staging: boolean; recent: Set<string>; rand?: () => number }): DrillItem[] {
  const rand = opts.rand ?? Math.random;
  const n = ITEMS_PER_ROUND;
  const edition = bank.edition;

  if (drill === 'spot') {
    const pool = typedStations(bank).map((x) => ({ id: x.st.id, ...x }));
    // Spread across types: shuffle, then take at most 2 per type.
    const picked: typeof pool = [];
    const perType: Record<string, number> = {};
    for (const x of pickFresh(pool, opts.recent, pool.length, rand)) {
      if ((perType[x.t] ?? 0) >= 2) continue;
      perType[x.t] = (perType[x.t] ?? 0) + 1;
      picked.push(x);
      if (picked.length === n) break;
    }
    const allTypes = Array.from(new Set(pool.map((x) => x.t)));
    return picked.map(({ st, t }) => {
      // Never offer a type that could also fairly describe this station.
      const distractors = shuffle(allTypes.filter((k) => k !== t && !confusable(t, k)), rand).slice(0, 3);
      return {
        kind: 'spot',
        id: st.id,
        title: st.title,
        scenario: st.scenario,
        table: st.table ?? null,
        question: st.question,
        options: shuffle([t, ...distractors], rand).map((k) => ({ key: k, label: typeLabel(k, edition) })),
        answer: t,
        cue: FRAMEWORKS[t].whenToUse,
        steps: stepRoute(t),
      };
    });
  }

  if (drill === 'unpack') {
    // Prefer stations that already have a written guide, so the reveal is a full plan.
    const all = typedStations(bank).filter((x) => x.st.style === 'core').map((x) => ({ id: x.st.id, ...x }));
    const guided = all.filter((x) => x.st.guide);
    const pool = guided.length >= n ? guided : all;
    return pickFresh(pool, opts.recent, n, rand).map(({ st, t }) => ({
      kind: 'unpack',
      id: st.id,
      title: st.title,
      scenario: st.scenario,
      question: st.question,
      typeLabel: typeLabel(t, edition),
      steps: FRAMEWORKS[t].steps,
      plan: st.guide?.type === t ? st.guide.steps : null,
      keyPoints: st.keyPoints,
      timePlan: FRAMEWORKS[t].timePlan,
    }));
  }

  if (drill === 'personal') return []; // built from the user's story bank on the drill page

  if (drill === 'ladder') {
    // One station per round: the ladder itself is the round.
    const pool = ladderStations(bank).map((x) => ({ id: x.st.id, ...x }));
    return pickFresh(pool, opts.recent, 1, rand).map(({ st, t }) => ladderItem(st, t, edition));
  }

  if (drill === 'pairs') {
    const pool = PAIRS.items.filter((p) => contentVisible(p.status, opts.staging));
    return pickFresh(pool, opts.recent, n, rand).map((p) => {
      // Fixed A/B order: the explanations refer to "A" and "B". The stored
      // content already varies which side is stronger (22 A / 18 B).
      return {
        kind: 'pairs',
        id: p.id,
        prompt: p.prompt,
        sides: [{ key: 'a' as const, text: p.a }, { key: 'b' as const, text: p.b }],
        better: p.better,
        tagLabel: PAIRS.tags[p.tag] ?? p.tag,
        why: p.why,
      };
    });
  }

  if (drill === 'lines') {
    const pool = LINES.items.filter((l) => contentVisible(l.status, opts.staging));
    return pickFresh(pool, opts.recent, n, rand).map((l) => ({
      kind: 'lines',
      id: l.id,
      context: l.context,
      weak: l.weak,
      flawLabel: LINES.flaws[l.flaw] ?? l.flaw,
      options: shuffle(l.options.map((text, idx) => ({ idx, text })), rand),
      why: l.why,
    }));
  }

  // opening
  const pool = typedStations(bank).filter((x) => x.st.style === 'core').map((x) => ({ id: x.st.id, ...x }));
  return pickFresh(pool, opts.recent, n, rand).map(({ st, t }) => ({
    kind: 'opening',
    id: st.id,
    title: st.title,
    scenario: st.scenario,
    question: st.question,
    typeLabel: typeLabel(t, edition),
    steps: stepRoute(t),
  }));
}

export type RawAnswer = { itemId: string; choice: unknown; text?: unknown };
export type GradedAnswer = { itemId: string; choice: string | number | string[] | null; correct: boolean | null; text?: string };

/**
 * Re-derive correctness on the server. For 'pairs' the client sends the side's
 * key ('a'|'b' as stored in pairs.json); for 'lines' the option's original
 * index (0 = best rewrite).
 */
export function gradeRound(drill: DrillKey, bank: Bank, answers: RawAnswer[]): { graded: GradedAnswer[]; correct: number; total: number } | null {
  if (drill === 'ladder' || drill === 'personal') return null; // AI-marked; saved by /api/mmi/drills/ai
  if (!Array.isArray(answers) || answers.length < 1 || answers.length > ITEMS_PER_ROUND) return null;
  const graded: GradedAnswer[] = [];
  for (const a of answers) {
    const id = typeof a?.itemId === 'string' ? a.itemId.slice(0, 80) : '';
    if (!id) return null;
    if (drill === 'spot') {
      const st = bank.stations.find((s) => s.id === id);
      if (!st) return null;
      const choice = typeof a.choice === 'string' ? a.choice.slice(0, 20) : null;
      graded.push({ itemId: id, choice, correct: choice === stationType(st) });
    } else if (drill === 'unpack') {
      const st = bank.stations.find((s) => s.id === id);
      const t = st ? stationType(st) : null;
      if (!st || !t) return null;
      const valid = new Set<string>(FRAMEWORKS[t].steps.map((x) => x.key));
      const ticks = Array.isArray(a.choice) ? Array.from(new Set(a.choice.filter((c): c is string => typeof c === 'string' && valid.has(c)))) : [];
      const text = typeof a.text === 'string' ? a.text.slice(0, 2000) : '';
      // Self-marked: counts when at least half the framework's steps were covered.
      graded.push({ itemId: id, choice: ticks, correct: ticks.length >= Math.ceil(valid.size / 2), text });
    } else if (drill === 'pairs') {
      const p = PAIRS.items.find((x) => x.id === id);
      if (!p) return null;
      const choice = a.choice === 'a' || a.choice === 'b' ? a.choice : null;
      graded.push({ itemId: id, choice, correct: choice === p.better });
    } else if (drill === 'lines') {
      const l = LINES.items.find((x) => x.id === id);
      if (!l) return null;
      const choice = Number.isInteger(a.choice) && (a.choice as number) >= 0 && (a.choice as number) < l.options.length ? (a.choice as number) : null;
      graded.push({ itemId: id, choice, correct: choice === 0 });
    } else {
      const st = bank.stations.find((s) => s.id === id);
      if (!st) return null;
      const valid = new Set<string>(OPENING_CHECKS.map((c) => c.key));
      const ticks = Array.isArray(a.choice) ? Array.from(new Set(a.choice.filter((c): c is string => typeof c === 'string' && valid.has(c)))) : [];
      const text = typeof a.text === 'string' ? a.text.slice(0, 1200) : '';
      // Self-marked: an opening "counts" when at least 2 of 3 checks are ticked.
      graded.push({ itemId: id, choice: ticks, correct: ticks.length >= 2, text });
    }
  }
  return { graded, correct: graded.filter((g) => g.correct).length, total: graded.length };
}
