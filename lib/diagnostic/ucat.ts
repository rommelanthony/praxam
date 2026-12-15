// Free UCAT diagnostic: plan, topic labels and scoring. Pure, so it is safe to
// import from client and server and easy to test.
//
// A short timed sample of the four current subtests (Abstract Reasoning left the
// UCAT in 2025). Questions are stratified by topic so the result can point to
// weak areas, and each section runs at the official UCAT ANZ pace.
import { paceSeconds, type ActiveSubtest } from '@/lib/exam/pace';

export const DIAG_ORDER: ActiveSubtest[] = [
  'verbal_reasoning',
  'decision_making',
  'quantitative_reasoning',
  'situational_judgement',
];

/** Questions per topic, per section. Topics match questions.topic in the bank. */
export const DIAG_PLAN: Record<ActiveSubtest, { topic: string; count: number }[]> = {
  verbal_reasoning: [
    { topic: 'true_false_cant_tell', count: 4 },
    { topic: 'best_answer', count: 3 },
  ],
  decision_making: [
    { topic: 'logical_reasoning', count: 2 },
    { topic: 'syllogistic_reasoning', count: 1 },
    { topic: 'probabilistic_reasoning', count: 1 },
    { topic: 'argument_evaluation', count: 1 },
    { topic: 'data_interpretation', count: 1 },
  ],
  quantitative_reasoning: [
    { topic: 'numerical_reasoning', count: 3 },
    { topic: 'data_interpretation', count: 3 },
  ],
  situational_judgement: [
    { topic: 'appropriateness', count: 5 },
    { topic: 'importance', count: 3 },
  ],
};

export const diagCount = (s: ActiveSubtest) => DIAG_PLAN[s].reduce((n, t) => n + t.count, 0);
export const DIAG_TOTAL = DIAG_ORDER.reduce((n, s) => n + diagCount(s), 0);

/** Section time at official pace, rounded up to a whole 15 s. */
export function diagSeconds(s: ActiveSubtest, count = diagCount(s)): number {
  return Math.ceil((paceSeconds(s) * count) / 15) * 15;
}
export const DIAG_MINUTES = Math.round(DIAG_ORDER.reduce((n, s) => n + diagSeconds(s), 0) / 60);

export const SUBTEST_SHORT: Record<ActiveSubtest, string> = {
  verbal_reasoning: 'VR',
  decision_making: 'DM',
  quantitative_reasoning: 'QR',
  situational_judgement: 'SJ',
};

export const SUBTEST_SLUG: Record<ActiveSubtest, string> = {
  verbal_reasoning: 'verbal-reasoning',
  decision_making: 'decision-making',
  quantitative_reasoning: 'quantitative-reasoning',
  situational_judgement: 'situational-judgement',
};

/** Topic names and what fixing them looks like, keyed "subtest:topic". */
export const TOPIC_INFO: Record<string, { label: string; fix: string }> = {
  'verbal_reasoning:true_false_cant_tell': {
    label: 'True / False / Can’t Tell',
    fix: 'Practise the “Can’t Tell” test: answer only from the passage, and spot when a statement goes one step beyond it.',
  },
  'verbal_reasoning:best_answer': {
    label: 'Best-answer questions',
    fix: 'Find the line in the passage first, then rule options out. Most wrong answers are true but not supported.',
  },
  'decision_making:logical_reasoning': {
    label: 'Logic puzzles',
    fix: 'Set out the rules in a quick grid or list before testing options, and test the most restrictive rule first.',
  },
  'decision_making:syllogistic_reasoning': {
    label: 'Syllogisms',
    fix: 'Treat each conclusion as “must it be true?”. Quick Venn sketches stop you accepting conclusions that only might be true.',
  },
  'decision_making:probabilistic_reasoning': {
    label: 'Probability',
    fix: 'Write the fraction before you calculate. Watch for “and” (multiply) versus “or” (add) and for draws without replacement.',
  },
  'decision_making:argument_evaluation': {
    label: 'Strongest argument',
    fix: 'The strongest argument answers the question directly and is true in general, not just sometimes.',
  },
  'decision_making:data_interpretation': {
    label: 'Interpreting information',
    fix: 'Check each statement against the data. A conclusion that needs an extra assumption is a No.',
  },
  'quantitative_reasoning:numerical_reasoning': {
    label: 'Word problems',
    fix: 'Pull the numbers out into a line of working, estimate first, and use the calculator only for the last step.',
  },
  'quantitative_reasoning:data_interpretation': {
    label: 'Tables and charts',
    fix: 'Read the units and the row labels before calculating. Percentage change and averages trip most students up.',
  },
  'situational_judgement:appropriateness': {
    label: 'Appropriateness',
    fix: 'Judge what a good medical student should do: safe, honest, within their role, and with the right people involved.',
  },
  'situational_judgement:importance': {
    label: 'Importance',
    fix: 'Rank considerations by patient safety and professional duty first, then fairness, then convenience.',
  },
};

export const topicLabel = (subtest: string, topic: string | null) =>
  TOPIC_INFO[`${subtest}:${topic}`]?.label ?? (topic ? topic.replace(/_/g, ' ') : 'Mixed');

// ---------- Scoring ----------

/** One graded question, as the grader returns it. */
export type DiagGraded = {
  questionId: string;
  subtest: ActiveSubtest;
  topic: string | null;
  marks: number;
  maxMarks: number;
  answered: boolean;
  timeMs: number;
};

export type Band = 'strength' | 'developing' | 'priority';
export const BAND_LABEL: Record<Band, string> = { strength: 'Strength', developing: 'Developing', priority: 'Priority' };

export function bandFor(pct: number): Band {
  return pct >= 0.75 ? 'strength' : pct >= 0.5 ? 'developing' : 'priority';
}

export type SectionResult = {
  subtest: ActiveSubtest;
  marks: number;
  maxMarks: number;
  pct: number;
  band: Band;
  answered: number;
  count: number;
  /** Average seconds per answered question vs the official pace. */
  avgSeconds: number;
  paceSeconds: number;
};

export type TopicResult = { subtest: ActiveSubtest; topic: string; label: string; marks: number; maxMarks: number; pct: number; count: number };

export type DiagResult = {
  sections: SectionResult[];
  topics: TopicResult[];
  /** Topics below 75%, most marks lost first, at most 3. */
  focus: TopicResult[];
  marks: number;
  maxMarks: number;
  pct: number;
  weakest: ActiveSubtest;
};

export function summarise(items: DiagGraded[]): DiagResult {
  const sections: SectionResult[] = DIAG_ORDER.map((s) => {
    const rows = items.filter((i) => i.subtest === s);
    const marks = sum(rows.map((r) => r.marks));
    const maxMarks = sum(rows.map((r) => r.maxMarks));
    const answered = rows.filter((r) => r.answered);
    const pct = maxMarks ? marks / maxMarks : 0;
    return {
      subtest: s,
      marks,
      maxMarks,
      pct,
      band: bandFor(pct),
      answered: answered.length,
      count: rows.length,
      avgSeconds: answered.length ? Math.round(sum(answered.map((r) => r.timeMs)) / answered.length / 1000) : 0,
      paceSeconds: Math.round(paceSeconds(s)),
    };
  });

  const byTopic = new Map<string, TopicResult>();
  for (const i of items) {
    const key = `${i.subtest}:${i.topic ?? ''}`;
    const t = byTopic.get(key) ?? { subtest: i.subtest, topic: i.topic ?? '', label: topicLabel(i.subtest, i.topic), marks: 0, maxMarks: 0, pct: 0, count: 0 };
    t.marks += i.marks;
    t.maxMarks += i.maxMarks;
    t.count += 1;
    byTopic.set(key, t);
  }
  const topics = [...byTopic.values()].map((t) => ({ ...t, pct: t.maxMarks ? t.marks / t.maxMarks : 0 }));
  const focus = topics
    .filter((t) => t.pct < 0.75)
    // Most marks lost first, then lowest share.
    .sort((a, b) => (b.maxMarks - b.marks) - (a.maxMarks - a.marks) || a.pct - b.pct)
    .slice(0, 3);

  const marks = sum(sections.map((s) => s.marks));
  const maxMarks = sum(sections.map((s) => s.maxMarks));
  const weakest = [...sections].sort((a, b) => a.pct - b.pct)[0]?.subtest ?? 'verbal_reasoning';
  return { sections, topics, focus, marks, maxMarks, pct: maxMarks ? marks / maxMarks : 0, weakest };
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
