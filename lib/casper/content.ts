// Casper-style situational judgement practice: competencies, timings, formats
// and the scenario bank. Content is versioned in the repo (lib/casper/data/*.json)
// so every edit goes through a PR. Safe to import from client and server.
// "Casper" is Acuity Insights' test; this is independent practice in the same
// format, not affiliated with or endorsed by Acuity.
import a from './data/scenarios-a.json';
import b from './data/scenarios-b.json';
import c from './data/scenarios-c.json';

export type CompetencyKey = 'collab' | 'comm' | 'empathy' | 'ethics' | 'equity' | 'motivation' | 'problem' | 'resilience' | 'self';

export type Competency = {
  label: string;
  description: string;
  levels: { '1': string; '3': string; '5': string };
};

export const COMPETENCIES: Record<CompetencyKey, Competency> = {
  collab: {
    label: 'Collaboration',
    description: 'Works with others toward a shared goal: shares load, values input, handles friction in a team.',
    levels: { '1': 'Acts alone or blames others; ignores the team.', '3': 'Involves others in a sensible but generic way.', '5': 'Brings the right people in, shares responsibility, and keeps the relationship and the goal intact.' },
  },
  comm: {
    label: 'Communication',
    description: 'Gets information across clearly and respectfully, and listens before acting.',
    levels: { '1': 'Unclear, vague or disrespectful; no plan for the conversation.', '3': 'Clear enough; would talk to the people involved.', '5': 'Says who they would speak to, how, and in what words; asks before assuming; tone fits the person.' },
  },
  empathy: {
    label: 'Empathy',
    description: 'Recognises how each person in the situation feels and why, and responds to it.',
    levels: { '1': 'Considers only their own view.', '3': 'Acknowledges others have feelings.', '5': 'Names specific feelings and reasons for several people, including those they disagree with, and lets that shape the action.' },
  },
  ethics: {
    label: 'Ethics',
    description: 'Identifies the principles in tension (honesty, harm, autonomy, duty) and acts with integrity.',
    levels: { '1': 'Misses the ethical issue or chooses a dishonest shortcut.', '3': 'Sees the main issue and picks a defensible action.', '5': 'Names the competing principles, weighs them, and chooses an honest, proportionate action they can justify.' },
  },
  equity: {
    label: 'Equity',
    description: 'Treats people fairly, notices disadvantage and bias, and avoids snap judgements.',
    levels: { '1': 'Judges quickly or treats unequal needs as equal.', '3': 'Treats people consistently.', '5': 'Notices who is disadvantaged or unheard, checks their own assumptions, and adjusts so the outcome is fair.' },
  },
  motivation: {
    label: 'Motivation',
    description: 'Shows drive, commitment and a sense of purpose that fits the goal.',
    levels: { '1': 'Gives up or gives a generic reason.', '3': 'Shows reasonable commitment.', '5': 'Gives a specific, personal reason and shows sustained effort when it was hard.' },
  },
  problem: {
    label: 'Problem solving',
    description: 'Gathers facts, considers options and consequences, and picks a practical next step.',
    levels: { '1': 'Jumps to one action with no facts or options.', '3': 'Gives a reasonable plan.', '5': 'Gets the facts first, weighs two or more options by their consequences, and gives a realistic first step plus a fallback.' },
  },
  resilience: {
    label: 'Resilience',
    description: 'Copes with setbacks and pressure, learns from them, and keeps going.',
    levels: { '1': 'Denies the setback or is derailed by it.', '3': 'Recovers in a general way.', '5': 'Describes a real setback honestly, how they coped, and what they now do differently.' },
  },
  self: {
    label: 'Self-awareness',
    description: 'Knows their own limits, biases and impact on others, and reflects honestly.',
    levels: { '1': 'No reflection, or only praise of self.', '3': 'Some reflection on their role.', '5': 'Owns their part, names a limit or bias, and says what they learnt and changed.' },
  },
};

export const COMPETENCY_KEYS = Object.keys(COMPETENCIES) as CompetencyKey[];

export type ScenarioFormat = 'video' | 'typed';
export type ScenarioKind = 'interpersonal' | 'personal' | 'quote' | 'policy';

export type Scenario = {
  id: string;
  format: ScenarioFormat;
  kind: ScenarioKind;
  title: string;
  /** Video scenarios: "You are ..." role prompt. */
  role?: string;
  /** Scenario text. Video scenarios are short scripts (lines separated by \n) read aloud in place of a clip. */
  scene: string;
  questions: [string, string];
  competencies: CompetencyKey[];
  /** Points a strong answer might cover, per question (not a checklist). */
  keyPoints: [string[], string[]];
  guide: {
    /** What strong looks like for this scenario. */
    approach: string[];
    /** Common ways answers fall short. */
    pitfalls: string[];
  };
  status: 'staging' | 'live' | 'retired';
};

const ALL: Scenario[] = [...(a as Scenario[]), ...(b as Scenario[]), ...(c as Scenario[])];

/** Official-format timings (Acuity, 2026–27 general cycle; checked 10 Dec 2026). */
export const TIMING = {
  video: { reflectS: 30, countdownS: 10, answerS: 60 },
  typed: { reflectS: 30, answerS: 210 },
  breaks: { afterVideoS: 600, midTypedS: 300 },
} as const;

export type MockKind = 'full' | 'half' | 'single';

export const MOCKS: Record<Exclude<MockKind, 'single'>, { label: string; description: string; video: number; typed: number; breaks: boolean }> = {
  full: { label: 'Full Casper-style test', description: '11 scenarios: 4 video then 7 typed, about 65–85 minutes, with optional breaks.', video: 4, typed: 7, breaks: true },
  half: { label: 'Half test', description: '5 scenarios: 2 video then 3 typed, about 30 minutes. No breaks.', video: 2, typed: 3, breaks: false },
};

/**
 * Server-only. Scenarios are reviewed before going live. Staging content shows
 * in development and Vercel previews, and in production only when
 * MMI_INCLUDE_STAGING=1 (shared with the MMI bank).
 */
export function includeStaging(): boolean {
  if (process.env.MMI_INCLUDE_STAGING === '1') return true;
  if (process.env.VERCEL_ENV) return process.env.VERCEL_ENV !== 'production';
  return process.env.NODE_ENV !== 'production';
}

export function getScenarios(opts: { staging?: boolean } = {}): Scenario[] {
  const staging = opts.staging ?? includeStaging();
  return ALL.filter((s) => s.status === 'live' || (staging && s.status === 'staging'));
}

export function allScenarios(): Scenario[] {
  return ALL;
}

export function getScenario(id: string): Scenario | undefined {
  return ALL.find((s) => s.id === id);
}

export function isMockKind(x: unknown): x is MockKind {
  return x === 'full' || x === 'half' || x === 'single';
}

/** Video scenarios first, then typed, as in the real test. Prefers unseen scenarios. */
export function pickScenarios(pool: Scenario[], kind: Exclude<MockKind, 'single'>, seen: Set<string>, rand: () => number = Math.random): Scenario[] {
  const spec = MOCKS[kind];
  const take = (format: ScenarioFormat, n: number) => {
    const list = pool.filter((s) => s.format === format);
    const shuffled = list.map((s) => ({ s, k: (seen.has(s.id) ? 1 : 0) + rand() * 0.999 })).sort((x, y) => x.k - y.k);
    return shuffled.slice(0, n).map((x) => x.s);
  };
  return [...take('video', spec.video), ...take('typed', spec.typed)];
}

/** Positions after which an optional break is offered (index of the scenario just finished). */
export function breakPoints(scenarios: Scenario[], kind: MockKind): Array<{ after: number; seconds: number }> {
  if (kind !== 'full') return [];
  const lastVideo = scenarios.map((s) => s.format).lastIndexOf('video');
  const out: Array<{ after: number; seconds: number }> = [];
  if (lastVideo >= 0 && lastVideo < scenarios.length - 1) out.push({ after: lastVideo, seconds: TIMING.breaks.afterVideoS });
  const midTyped = lastVideo + 4;
  if (midTyped < scenarios.length - 1) out.push({ after: midTyped, seconds: TIMING.breaks.midTypedS });
  return out;
}

export function allowedSeconds(format: ScenarioFormat): number {
  return format === 'video' ? TIMING.video.answerS : TIMING.typed.answerS;
}

export function bandOf(scores: Record<string, number>): 'Strong' | 'Competent' | 'Developing' | 'Limited' {
  const v = Object.values(scores).filter((n) => typeof n === 'number');
  if (!v.length) return 'Limited';
  const m = v.reduce((x, y) => x + y, 0) / v.length;
  return m >= 4.25 ? 'Strong' : m >= 3.25 ? 'Competent' : m >= 2.25 ? 'Developing' : 'Limited';
}

export function countWords(text: string | null | undefined): number {
  return (String(text ?? '').trim().match(/\S+/g) ?? []).length;
}

/** Words per minute from a character count (standard 5 characters = 1 word). */
export function wpm(chars: number, seconds: number): number {
  return seconds > 0 ? Math.round(chars / 5 / (seconds / 60)) : 0;
}
