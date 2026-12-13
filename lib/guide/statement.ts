// AI feedback on a medicine personal statement (Pro only, shares the daily AI cap).
// Pure: kinds, limits, prompt builder, output cleaner and the free sample review.

export type StatementKind = 'ucas' | 'anz' | 'rural' | 'equity';

export const STATEMENT_KINDS: Record<StatementKind, { label: string; country: string; help: string; maxChars: number }> = {
  ucas: {
    label: 'UCAS personal statement (UK)',
    country: 'the UK',
    help: 'Three questions, 4,000 characters in total, at least 350 characters per answer.',
    maxChars: 4000,
  },
  anz: {
    label: 'School statement (Australia or NZ)',
    country: 'Australia or New Zealand',
    help: 'A school-specific "why medicine" statement, such as Otago Alternative or a scholarship.',
    maxChars: 6000,
  },
  rural: {
    label: 'Rural background or rural stream statement',
    country: 'Australia or New Zealand',
    help: 'For rural pathways and rural-stream programs.',
    maxChars: 6000,
  },
  equity: {
    label: 'Equity or educational disadvantage statement',
    country: 'Australia, New Zealand or the UK',
    help: 'For equity, access or contextual schemes.',
    maxChars: 6000,
  },
};

/** UCAS questions for 2026 entry onwards. */
export const UCAS_QUESTIONS = [
  'Why do you want to study this course or subject?',
  'How have your qualifications and studies helped you prepare for this course or subject?',
  'What else have you done to prepare outside of education, and why are these experiences useful?',
] as const;

export const MIN_CHARS = 400;
export const UCAS_MIN_PER_ANSWER = 350;

export type StatementInput = { kind: StatementKind; text: string; answers?: [string, string, string]; prompt?: string; limit?: number };

export type StatementReview = {
  summary: string;
  scores: Array<{ area: string; score: number; note: string }>;
  strengths: string[];
  fixes: Array<{ quote: string; issue: string; suggestion: string }>;
  cliches: string[];
  interviewRisks: string[];
  nextStep: string;
};

export const AREAS = ['Motivation for medicine', 'Insight into the role', 'Reflection on experiences', 'Qualities shown', 'Structure and clarity'] as const;

/** Total characters as UCAS counts them (spaces and line breaks included). */
export function charCount(input: StatementInput): number {
  if (input.kind === 'ucas' && input.answers) return input.answers.reduce((n, a) => n + a.length, 0);
  return input.text.length;
}

export function wordCount(s: string): number {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}

/** Returns an error code, or null when the statement can be reviewed. */
export function validateStatement(input: StatementInput): string | null {
  if (!(input.kind in STATEMENT_KINDS)) return 'bad_kind';
  const max = STATEMENT_KINDS[input.kind].maxChars;
  if (input.kind === 'ucas') {
    const a = input.answers;
    if (!a || a.length !== 3) return 'bad_answers';
    if (a.some((x) => x.trim().length < UCAS_MIN_PER_ANSWER)) return 'too_short';
    if (charCount(input) > max) return 'too_long';
    return null;
  }
  if (input.text.trim().length < MIN_CHARS) return 'too_short';
  if (input.text.length > max) return 'too_long';
  return null;
}

/** Bounds and normalises client input. */
export function cleanInput(raw: unknown): StatementInput {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const kind = (typeof o.kind === 'string' && o.kind in STATEMENT_KINDS ? o.kind : 'anz') as StatementKind;
  const str = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '');
  const answers = Array.isArray(o.answers) && o.answers.length === 3
    ? (o.answers.map((x) => str(x, 4000)) as [string, string, string])
    : undefined;
  const limit = typeof o.limit === 'number' && Number.isInteger(o.limit) && o.limit > 0 && o.limit < 5000 ? o.limit : undefined;
  return { kind, text: str(o.text, 8000), answers: kind === 'ucas' ? answers : undefined, prompt: str(o.prompt, 400) || undefined, limit };
}

export function statementPrompt(input: StatementInput): string {
  const k = STATEMENT_KINDS[input.kind];
  const body = input.kind === 'ucas' && input.answers
    ? UCAS_QUESTIONS.map((q, i) => `QUESTION ${i + 1}: ${q}\nANSWER:\n${input.answers![i]}`).join('\n\n')
    : input.text;
  const limitLine = input.limit ? `The school's limit is ${input.limit} words; the statement has ${wordCount(input.text)} words.` : '';
  return `You are an experienced medical school admissions assessor in ${k.country}. Give honest, specific, encouraging feedback on a student's ${k.label}.

Rules:
- Feedback only. Never rewrite the whole statement or write new paragraphs for them; suggest how to fix a line in their own words. Panels want the student's own voice.
- Base everything on what the student wrote. Never invent experiences or facts about them.
- Medicine panels look for: genuine and well-reasoned motivation, realistic insight into what doctors do (including the hard parts), reflection on experiences (what they learned, not just what they did), qualities such as empathy, teamwork, resilience, communication and integrity, and clear structure.
- Flag clichés ("ever since I was young", "I want to help people" without evidence, quotes), lists without reflection, and claims they could not back up in an interview.
${input.kind === 'ucas' ? `- UCAS 2026 format: three questions, 4,000 characters in total, at least 350 characters per answer. The same statement goes to all their choices, so it should not name one university. Check each answer actually answers its question.` : ''}
${input.kind === 'rural' ? '- Rural statements: check they show a real connection to rural communities and an understanding of rural health needs, not just where they lived.' : ''}
${input.kind === 'equity' ? '- Equity statements: be sensitive. Check the impact on their studies is clear and factual and that they show how they responded, without asking for more personal detail.' : ''}
- Plain words, short sentences, ${input.kind === 'ucas' ? 'British' : 'Australian/NZ'} spelling. The reader is about 17.
${input.prompt ? `The school's question: "${input.prompt}"` : ''}
${limitLine}

STATEMENT
"""
${body}
"""

Return JSON only:
{
  "summary": "2-3 sentences: the honest overall picture",
  "scores": [${AREAS.map((a) => `{"area": "${a}", "score": 1-5, "note": "one sentence"}`).join(', ')}],
  "strengths": ["up to 3 specific strengths, quoting or naming the part"],
  "fixes": [{"quote": "a short exact quote from the statement (under 20 words)", "issue": "what is weak, one sentence", "suggestion": "how to improve it in their own words, one or two sentences"}],
  "cliches": ["phrases to cut or replace, quoted exactly"],
  "interviewRisks": ["claims an interviewer is likely to probe, with what to prepare"],
  "nextStep": "the single most useful edit to make first"
}
Give up to 5 fixes, 4 clichés and 3 interview risks.`;
}

const s = (x: unknown, max: number) => (typeof x === 'string' ? x.trim().slice(0, max) : '');
const arr = (x: unknown) => (Array.isArray(x) ? x : []);

export function cleanReview(raw: unknown): StatementReview {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const summary = s(o.summary, 700);
  if (!summary) throw new Error('bad');
  const scores = AREAS.map((area) => {
    const r = (arr(o.scores).find((x) => (x as Record<string, unknown>)?.area === area) ?? {}) as Record<string, unknown>;
    const n = Math.round(Number(r.score));
    return { area, score: Number.isFinite(n) ? Math.min(5, Math.max(1, n)) : 3, note: s(r.note, 240) };
  });
  return {
    summary,
    scores,
    strengths: arr(o.strengths).map((x) => s(x, 280)).filter(Boolean).slice(0, 3),
    fixes: arr(o.fixes).map((f) => { const r = (f ?? {}) as Record<string, unknown>; return { quote: s(r.quote, 200), issue: s(r.issue, 280), suggestion: s(r.suggestion, 400) }; }).filter((f) => f.issue).slice(0, 5),
    cliches: arr(o.cliches).map((x) => s(x, 120)).filter(Boolean).slice(0, 4),
    interviewRisks: arr(o.interviewRisks).map((x) => s(x, 280)).filter(Boolean).slice(0, 3),
    nextStep: s(o.nextStep, 300),
  };
}

/** A worked example shown to free users (fictional student, written by us). */
export const SAMPLE_EXCERPT = `Ever since I was young I have wanted to be a doctor because I love science and want to help people. Last year I volunteered at an aged care home every Saturday for eight months. I helped with activities and talked to residents. One resident, Mrs K, had dementia and often became upset in the afternoons. I learned that sitting with her and asking about her garden calmed her more than telling her where she was. This showed me that medicine is not only about curing disease but about understanding the person...`;

export const SAMPLE_REVIEW: StatementReview = {
  summary: 'A promising draft with one strong, specific experience. The opening is generic and the statement tells more than it reflects. Lead with Mrs K and spend more words on what you learned about care, and fewer on listing.',
  scores: [
    { area: 'Motivation for medicine', score: 2, note: 'Science and helping people could fit nursing or research too. Say why a doctor\'s role in particular.' },
    { area: 'Insight into the role', score: 3, note: 'The dementia example shows you understand care beyond cure. Add what you saw of the doctors or nurses there.' },
    { area: 'Reflection on experiences', score: 4, note: 'Mrs K is specific and shows real learning. This is the best part of the draft.' },
    { area: 'Qualities shown', score: 3, note: 'Commitment (8 months) and empathy come through. Teamwork and resilience are not shown yet.' },
    { area: 'Structure and clarity', score: 3, note: 'Clear sentences. The opening wastes your first line on a cliché.' },
  ],
  strengths: [
    'Eight months of weekly volunteering shows commitment, not a one-off.',
    'The Mrs K moment is specific and shows you adapted how you communicate.',
    'The last sentence links the experience to what medicine is really about.',
  ],
  fixes: [
    { quote: 'Ever since I was young I have wanted to be a doctor', issue: 'A very common opening that tells the panel nothing about you.', suggestion: 'Start with the afternoon Mrs K became upset and what you tried. Let the moment do the work.' },
    { quote: 'I love science and want to help people', issue: 'Fits many careers, so it does not explain why medicine.', suggestion: 'Name what you have seen doctors do that you want to do yourself, such as making decisions with uncertain information or caring for someone over time.' },
    { quote: 'I helped with activities and talked to residents', issue: 'A list of tasks with no reflection.', suggestion: 'Cut it or replace it with one thing you noticed about how staff worked as a team.' },
  ],
  cliches: ['Ever since I was young', 'want to help people'],
  interviewRisks: ['"Why not nursing?" Prepare a specific answer about the doctor\'s role that you saw or read about.', 'Expect follow-up on Mrs K: what did you find hard, and what would you do differently?'],
  nextStep: 'Rewrite your first paragraph to open with the Mrs K moment.',
};
