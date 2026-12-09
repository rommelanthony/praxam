// MMI Train: station types and the drill registry. Pure, safe on client and server.
// Station types are the answer-framework keys in lib/mmi/frameworks.ts.
import type { Edition, Station } from '../content';
import { DOMAIN_FRAMEWORK, FRAMEWORKS, type Framework, type FrameworkKey } from '../frameworks';

export type StationType = FrameworkKey;

/** A station's framework: its guide's type if it has one, else its domain's default. Situational stations without a guide return null. */
export function stationType(st: Station): StationType | null {
  const g = st.guide?.type;
  if (g && g in FRAMEWORKS) return g;
  return DOMAIN_FRAMEWORK[st.domain] ?? null;
}

export function frameworkOf(st: Station): Framework | null {
  const t = stationType(st);
  return t ? FRAMEWORKS[t] : null;
}

export function typeLabel(t: StationType, edition: Edition): string {
  if (t === 'indigenous') return edition === 'nz' ? 'Hauora Māori' : 'Aboriginal and Torres Strait Islander health';
  return FRAMEWORKS[t].label;
}

/** "Frame → Facts → People …" */
export function stepRoute(t: StationType): string {
  return FRAMEWORKS[t].steps.map((s) => s.label).join(' → ');
}

export type DrillKey = 'spot' | 'unpack' | 'pairs' | 'lines' | 'opening';

export type DrillInfo = {
  key: DrillKey;
  letter: string;
  title: string;
  blurb: string;
  skill: string;
  minutes: number;
  free: boolean;
};

export const OPENING_CHECKS = [
  { key: 'issue', label: 'I named the real issue or tension in my first sentence' },
  { key: 'signpost', label: 'I said where I was going (for example "I’ll look at… then…")' },
  { key: 'clean', label: 'No throat-clearing or filler ("So, um, basically…")' },
] as const;

export const ITEMS_PER_ROUND = 5;
/** Unpack drill prep time, matching the real MMI (seconds). */
export const UNPACK_S = 30;
/** Opening sprint timings (seconds). */
export const OPENING_READ_S = 10;
export const OPENING_WRITE_S = 20;
/** Free plan: rounds per day across the free drills. */
export const FREE_ROUNDS_PER_DAY = 3;

export const DRILLS: DrillInfo[] = [
  { key: 'spot', letter: 'A', title: 'Spot the type', blurb: 'Read a prompt and name the station type before you answer. Each type has its own route.', skill: 'Recognising the question', minutes: 2, free: true },
  { key: 'unpack', letter: 'B', title: 'Unpack in 30 seconds', blurb: 'Read a station and jot one line per step of its framework in 30 seconds, exactly like real prep time. Then compare with a strong plan.', skill: 'Using your 30 seconds of prep', minutes: 4, free: false },
  { key: 'pairs', letter: 'C', title: 'Strong or weak?', blurb: 'Two answers to the same prompt. Pick the one an assessor would mark higher, and see why.', skill: 'Knowing what assessors reward', minutes: 4, free: false },
  { key: 'lines', letter: 'D', title: 'Fix the line', blurb: 'A weak sentence from an answer. Pick the rewrite that fixes it.', skill: 'Wording: fair, specific, professional', minutes: 3, free: true },
  { key: 'opening', letter: 'E', title: 'Opening sprint', blurb: '10 seconds to read, 20 seconds to write your first two sentences. Train yourself to start strong.', skill: 'Starting straight away', minutes: 3, free: true },
];

export function getDrill(key: string): DrillInfo | undefined {
  return DRILLS.find((d) => d.key === key);
}
