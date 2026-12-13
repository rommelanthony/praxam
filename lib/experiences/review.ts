// AI review of a student's experience plan (Interview Pass / Pro, daily cap).
// Pure: prompt builder and output cleaner, shared by the route and the client.
import { CATEGORIES, QUALITIES, countryOf, type ExperiencePlan } from './types';
import { duration, hours, scoreQualities } from './score';

export type ExperienceReview = {
  summary: string;
  strengths: string[];
  gaps: Array<{ quality: string; why: string; idea: string }>;
  questions: Array<{ activity: string; question: string; tip: string }>;
  nextStep: string;
};

export function reviewPrompt(plan: ExperiencePlan, journal: Array<{ title: string; activity: string | null; filled: number }>, now?: string): string {
  const c = countryOf(plan.region);
  const uk = c === 'uk';
  const country = uk ? 'the United Kingdom' : c === 'nz' ? 'New Zealand' : c === 'au' ? 'Australia' : 'Australia or New Zealand';
  const cat = (k: string) => CATEGORIES.find((c) => c.key === k)?.label ?? k;
  const acts = plan.activities.map((a, i) =>
    `${i + 1}. "${a.title}"${a.org ? ` at ${a.org}` : ''} | ${cat(a.category)} | ${a.status} | ${a.start || 'start not set'} to ${a.end || (a.status === 'planned' ? 'not set' : 'now')} (~${duration(a, now)} months, ~${a.hoursPerWeek} h/week, ~${hours(a, now)} h total) | role: ${a.role === 'lead' ? 'lead' : 'member'}${a.people ? ' | face-to-face with people needing help' : ''}${a.notes ? `\n   Notes: ${a.notes}` : ''}`,
  ).join('\n');
  const scores = scoreQualities(plan.activities, now).map((s) => `- ${s.label}: ${s.score}/100 now, ${s.withPlans}/100 with plans`).join('\n');
  const j = journal.length ? journal.map((e) => `- "${e.title}"${e.activity ? ` (about "${e.activity}")` : ''}: ${e.filled}/4 STAR parts written`).join('\n') : '- none yet';
  return `You are an experienced medical school admissions interviewer in ${country}, coaching a high-school or gap-year applicant (age ${plan.age ?? 'about 17'}) on their extracurricular and health-related experiences.

Context you must respect:
${uk
  ? `- UK medical schools read experience through the UCAS personal statement and the interview (MMI or panel), and some score it. The Medical Schools Council says clinical shadowing is helpful but not essential: caring and volunteering roles, part-time jobs and observing health care in person or online (e.g. Observe GP) all count. Link reflections to NHS values and what doctors do.
- Depth, sustained commitment, responsibility and reflection matter more than the number of activities. Never recommend paid overseas "clinical placements".`
  : `- Most AU/NZ medical schools select on academic results, the UCAT or GAMSAT, and an interview (often MMI). Experiences mostly matter through the interview: what the applicant did, saw and learnt. Do not claim schools score a CV unless the student mentions one that does.
- Depth, sustained commitment, responsibility and reflection matter more than the number of activities. Shadowing is rare in AU/NZ and not expected; never recommend paid overseas "clinical placements".`}
- Qualities schools look for: ${QUALITIES.map((q) => q.label).join(', ')}.
- Be warm, specific and honest. Base everything on what the student wrote; never invent details about their activities.
- Plain words, short sentences, ${uk ? 'British' : 'Australian/NZ'} spelling.

ACTIVITIES
${acts || '(none)'}

RULE-BASED SCORES (from hours, months and role)
${scores}

STAR JOURNAL ENTRIES
${j}

Return JSON only:
{
  "summary": "2-3 sentences: the honest overall picture",
  "strengths": ["up to 3 specific strengths, naming the activity"],
  "gaps": [{"quality": "one of the qualities", "why": "why it looks thin, one sentence", "idea": "one realistic next step for their age and country"}],
  "questions": [{"activity": "activity title", "question": "a likely interview question this activity could answer", "tip": "what to bring out in the answer, one sentence"}],
  "nextStep": "the single most useful thing to do this month"
}
Give up to 3 gaps and 3 questions.`;
}

const s = (x: unknown, max: number) => (typeof x === 'string' ? x.trim().slice(0, max) : '');

export function cleanReview(raw: unknown): ExperienceReview {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const arr = (x: unknown) => (Array.isArray(x) ? x : []);
  const summary = s(o.summary, 600);
  if (!summary) throw new Error('bad');
  return {
    summary,
    strengths: arr(o.strengths).map((x) => s(x, 240)).filter(Boolean).slice(0, 3),
    gaps: arr(o.gaps).map((g) => { const r = (g ?? {}) as Record<string, unknown>; return { quality: s(r.quality, 40), why: s(r.why, 240), idea: s(r.idea, 240) }; }).filter((g) => g.why).slice(0, 3),
    questions: arr(o.questions).map((g) => { const r = (g ?? {}) as Record<string, unknown>; return { activity: s(r.activity, 80), question: s(r.question, 240), tip: s(r.tip, 240) }; }).filter((g) => g.question).slice(0, 3),
    nextStep: s(o.nextStep, 300),
  };
}
