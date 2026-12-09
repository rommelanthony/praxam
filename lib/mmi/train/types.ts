// MMI Train: station types and the drill registry. Pure, safe on client and server.
//
// Station type keys match the answer-framework template (FrameworkKey in
// spec-2026-12-09-mmi-answer-guides.md §3). When lib/mmi/frameworks.ts lands,
// labels and step lists here should be read from it instead.
import type { Edition, Station } from '../content';

export type StationType =
  | 'ethics'
  | 'issue'
  | 'equity'
  | 'indigenous'
  | 'experience'
  | 'insight'
  | 'career'
  | 'communicate';

/** Domain → station type. Situational stations are left out until each has an explicit `guide.type`. */
const DOMAIN_TYPE: Record<string, StationType> = {
  // NZ (Auckland domains)
  Equity: 'equity',
  'Moral/ethical': 'ethics',
  'Career choice': 'career',
  'Healthcare issue': 'issue',
  'Personal insight': 'insight',
  'Personal experience': 'experience',
  'Hauora Māori': 'indigenous',
  // AU
  'Equity and social justice': 'equity',
  Ethics: 'ethics',
  'Motivation and insight': 'insight',
  'Teamwork and experience': 'experience',
  Communication: 'communicate',
  'Aboriginal and Torres Strait Islander health': 'indigenous',
};

export function stationType(st: Station & { guide?: { type?: string } }): StationType | null {
  const g = st.guide?.type;
  if (g && g in TYPE_INFO) return g as StationType;
  return DOMAIN_TYPE[st.domain] ?? null;
}

type TypeInfo = { label: string; cue: string; steps: string };

/** Short, original wording. `cue` = how to recognise it; `steps` = the order to answer in. */
export const TYPE_INFO: Record<StationType, TypeInfo> = {
  ethics: {
    label: 'Ethical dilemma',
    cue: 'Someone has to choose between two things that both matter, like honesty and loyalty, or a patient’s wishes and their safety.',
    steps: 'Frame the tension → facts you’d want → people affected → options → weigh them → decide → safeguards',
  },
  issue: {
    label: 'Health issue or policy',
    cue: 'A trend, problem or proposed rule in the health system that you’re asked to explain or take a view on.',
    steps: 'Frame → causes → both sides → your position → actions at several levels → how you’d measure it',
  },
  equity: {
    label: 'Equity',
    cue: 'Some groups get worse access or outcomes than others, and you’re asked who, why, or what to do.',
    steps: 'Who is affected → why → impact → actions → who to partner with → how you’d measure it',
  },
  indigenous: {
    label: 'Indigenous health',
    cue: 'The prompt centres Māori or Aboriginal and Torres Strait Islander health, voices or services.',
    steps: 'Context → whose voices lead → system factors → strengths → actions → your own role and learning',
  },
  experience: {
    label: 'Personal experience',
    cue: 'Asks you to describe a time you did something: worked in a team, led, failed, helped.',
    steps: 'Situation → your role → what you did → result → reflection → link to medicine',
  },
  insight: {
    label: 'Personal insight',
    cue: 'Asks what you are like: a strength, a weakness, how others see you, how you handle stress.',
    steps: 'Claim → evidence → the downside → how you manage it → link to medicine',
  },
  career: {
    label: 'Career choice',
    cue: 'About why medicine, what the job is really like, or how you’ve tested your choice.',
    steps: 'Honest motivation → how you tested it → the hard realities → your support → looking forward',
  },
  communicate: {
    label: 'Communication',
    cue: 'You’re asked to speak to someone, explain something, or handle a conversation.',
    steps: 'Open → explore what they know → acknowledge feelings → explain simply → check understanding → plan',
  },
};

export function typeLabel(t: StationType, edition: Edition): string {
  if (t === 'indigenous') return edition === 'nz' ? 'Hauora Māori' : 'Aboriginal and Torres Strait Islander health';
  return TYPE_INFO[t].label;
}

export type DrillKey = 'spot' | 'pairs' | 'lines' | 'opening';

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
/** Opening sprint timings (seconds). */
export const OPENING_READ_S = 10;
export const OPENING_WRITE_S = 20;
/** Free plan: rounds per day across the free drills. */
export const FREE_ROUNDS_PER_DAY = 3;

export const DRILLS: DrillInfo[] = [
  { key: 'spot', letter: 'A', title: 'Spot the type', blurb: 'Read a prompt and name the station type before you answer. Each type has its own route.', skill: 'Recognising the question', minutes: 2, free: true },
  { key: 'pairs', letter: 'C', title: 'Strong or weak?', blurb: 'Two answers to the same prompt. Pick the one an assessor would mark higher, and see why.', skill: 'Knowing what assessors reward', minutes: 4, free: false },
  { key: 'lines', letter: 'D', title: 'Fix the line', blurb: 'A weak sentence from an answer. Pick the rewrite that fixes it.', skill: 'Wording: fair, specific, professional', minutes: 3, free: true },
  { key: 'opening', letter: 'E', title: 'Opening sprint', blurb: '10 seconds to read, 20 seconds to write your first two sentences. Train yourself to start strong.', skill: 'Starting straight away', minutes: 3, free: true },
];

export function getDrill(key: string): DrillInfo | undefined {
  return DRILLS.find((d) => d.key === key);
}
