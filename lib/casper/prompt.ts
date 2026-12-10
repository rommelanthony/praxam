// Prompt and output cleaning for Casper-style feedback. Pure (no server-only
// import) so it can be unit tested.
import type { CasperAnswer, CasperFeedback } from '@/db/schema';
import { COMPETENCIES, bandOf, type CompetencyKey, type Scenario } from './content';

function strongExample(sc: Scenario): string {
  const ex = sc.exemplars?.find((e) => e.level === 'strong');
  if (!ex) return '';
  return `ONE EXAMPLE OF A STRONG ANSWER (for calibration only; other approaches can score just as well):\n1: ${ex.answers[0]}\n2: ${ex.answers[1]}\n\n`;
}

export function buildPrompt(sc: Scenario, answers: CasperAnswer[]): string {
  const comps = sc.competencies
    .map((k) => {
      const c = COMPETENCIES[k];
      return `${k}: ${c.label} - ${c.description}\n   1 = ${c.levels['1']}\n   3 = ${c.levels['3']}\n   5 = ${c.levels['5']}\n   (2 and 4 fall between these)`;
    })
    .join('\n');
  const how =
    sc.format === 'video'
      ? 'Each answer was spoken to camera in 1 minute and auto-transcribed. Ignore transcription errors and filler words; judge content and structure only. About 100-150 words is a full answer.'
      : 'Both answers were typed in a combined 3.5 minutes with no editing time. Ignore spelling, grammar and short notes-style sentences; judge content only. About 60-120 words per answer is typical.';
  const qa = sc.questions
    .map((q, i) => {
      const a = answers[i];
      const kp = sc.keyPoints[i].map((p) => `   - ${p}`).join('\n');
      return `QUESTION ${i + 1}: ${q}\nPoints a strong answer might cover (not a checklist; credit other sound points):\n${kp}\nANSWER ${i + 1} (${a?.words ?? 0} words, ${a?.durationS ?? 0}s of ${a?.allowedS ?? 0}s):\n"""${a?.text ?? ''}"""`;
    })
    .join('\n\n');
  return `You are an experienced rater for an online situational judgement test used in medical and health school admissions (the Casper format). You are giving practice feedback to an applicant, often 17-19 years old. Be specific, fair, warm and direct.
HOW THESE ANSWERS ARE JUDGED
- There is no single right answer. Raters judge the reasoning: does the applicant consider the people involved, gather facts before acting, weigh options and justify a fair, practical, honest choice?
- Never penalise a view you disagree with if it is reasoned and respectful.
- Strong answers avoid snap judgements and assumptions, consider each person's perspective, say concretely what they would do and say, and keep everyone's dignity.
- Personal questions reward a specific real example, honest reflection and what they learnt.
- ${how}
SCENARIO (${sc.format === 'video' ? 'video-response' : 'typed-response'})${sc.role ? `\nRole: ${sc.role}` : ''}
${sc.scene}

${qa}

${strongExample(sc)}SCORE THESE ${sc.competencies.length} COMPETENCIES across both answers (integers 1-5; 3 = adequate, 5 = outstanding for an applicant):
${comps}
Return ONLY JSON with exactly these keys:
{"scores":{${sc.competencies.map((k) => `"${k}":n`).join(',')}},"summary":"2 sentences","per_question":[{"good":"one thing done well in answer 1","fix":"the most important gap in answer 1","try_instead":"a concrete better sentence they could have written or said"},{"good":"...","fix":"...","try_instead":"..."}],"strengths":["2 specific strengths"],"missed_points":["important points not covered"],"model_outline":[["3-4 short bullets for a strong answer to question 1"],["3-4 short bullets for question 2"]]}
Keep every item to one sentence. If an answer is blank, say so in "fix" and score as if that part were missing.`;
}

function str(x: unknown): string {
  return typeof x === 'string' ? x : '';
}
function strArr(x: unknown, max = 8): string[] {
  return Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string' && !!v.trim()).slice(0, max) : [];
}

/** Validate and normalise model output. Unknown keys are dropped; missing scores default to 3. */
export function cleanFeedback(raw: unknown, competencies: CompetencyKey[]): Omit<CasperFeedback, 'model'> {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const rawScores = (o.scores && typeof o.scores === 'object' ? o.scores : {}) as Record<string, unknown>;
  const scores: Record<string, number> = {};
  for (const k of competencies) {
    const v = Math.round(Number(rawScores[k]));
    scores[k] = v >= 1 && v <= 5 ? v : 3;
  }
  const pq = Array.isArray(o.per_question) ? o.per_question : [];
  const perQuestion = [0, 1].map((i) => {
    const x = (pq[i] && typeof pq[i] === 'object' ? pq[i] : {}) as Record<string, unknown>;
    return { good: str(x.good), fix: str(x.fix), tryInstead: str(x.try_instead) };
  });
  const outlineRaw = Array.isArray(o.model_outline) ? o.model_outline : [];
  const outline = [0, 1].map((i) => strArr(outlineRaw[i], 5));
  return {
    scores,
    band: bandOf(scores),
    summary: str(o.summary),
    perQuestion,
    strengths: strArr(o.strengths),
    missed: strArr(o.missed_points),
    outline,
  };
}
