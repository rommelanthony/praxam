// MMI Train: AI prompt builders and output cleaners for the AI drills.
// Pure (no server imports) so the client can share the result types.
// Marking guidance matches lib/mmi/feedback.ts: views are never right or
// wrong, seeing both sides is expected, changing your mind is fine.
import { schoolPhrase, type Bank, type Station } from '../content';
import { tableAsText } from '../table';
import type { Framework } from '../frameworks';

export type AiKind = 'unpack' | 'opening' | 'ladder' | 'tighten' | 'personal';

export type UnpackAi = {
  steps: Array<{ key: string; verdict: 'good' | 'thin' | 'missing'; note: string }>;
  strongest: string;
  oneFix: string;
};
export type OpeningAi = { namesIssue: boolean; signposts: boolean; clean: boolean; comment: string; tryInstead: string };
export type LadderScores = { depth: number; consistency: number; flexibility: number };
export type LadderAi = { scores: LadderScores; summary: string; rungs: Array<{ wentWell: string; tryInstead: string }>; nextStep: string };
export type TrainAi =
  | (UnpackAi & { kind: 'unpack' })
  | (OpeningAi & { kind: 'opening' })
  | (LadderAi & { kind: 'ladder' })
  | (TightenAi & { kind: 'tighten' })
  | (PersonalAi & { kind: 'personal' });

export const LADDER_LABELS: Record<keyof LadderScores, { label: string; what: string }> = {
  depth: { label: 'Depth', what: 'Goes beyond the first answer with reasons, examples and consequences.' },
  consistency: { label: 'Consistency', what: 'Later answers fit with earlier ones, or any change is explained.' },
  flexibility: { label: 'Flexibility', what: 'Takes the new angle seriously and adapts, without caving or digging in.' },
};

const ROLE = (bank: Bank, st?: Station) =>
  `You are an experienced reviewer for a ${st ? schoolPhrase(st) : 'medical or dental school'} Multiple Mini Interview in ${bank.place}, coaching an applicant (usually 18-19 years old) in a short practice drill. Be specific, fair, warm and direct. Judge thinking, not grammar or spelling. Never judge whether their opinion is right or wrong; on debatable issues seeing more than one side is expected, and changing their mind with a reason is a strength.`;

function stationBlock(st: Station): string {
  return `STATION
Scenario: ${st.scenario}${st.table ? `\nData shown to the applicant (fictional):\n${tableAsText(st.table)}` : ''}
Question: ${st.question}
Points a strong answer might cover (not a checklist; credit other sound points):
${st.keyPoints.map((k) => '- ' + k).join('\n')}`;
}

/** Quote student text safely inside the prompt. */
function q(text: string, max: number): string {
  return `"""${text.slice(0, max).replace(/"""/g, '"')}"""`;
}

export function unpackPrompt(bank: Bank, st: Station, fw: Framework, notes: Record<string, string>): string {
  const steps = fw.steps.map((s) => `- ${s.key} (${s.label}: ${s.ask}): ${q(notes[s.key] ?? '', 200)}`).join('\n');
  return `${ROLE(bank, st)}
DRILL
The applicant had 30 seconds of prep time to jot a few words for each step of a ${fw.label} framework. Notes are meant to be brief: a few words per step is ideal, so do not penalise brevity. Judge whether each note points at something useful for this specific station.
${stationBlock(st)}
THEIR NOTES, BY STEP
${steps}
Return ONLY JSON with exactly these keys:
{"steps":[${fw.steps.map((s) => `{"key":"${s.key}","verdict":"good|thin|missing","note":"one short sentence"}`).join(',')}],"strongest":"one sentence on the best part of the plan","one_fix":"one sentence: the single change that would most improve this plan"}
Use "missing" when the note is empty or off-topic, "thin" when it is generic and could apply to any station, "good" when it is specific to this station.`;
}

export function openingPrompt(bank: Bank, st: Station, text: string): string {
  return `${ROLE(bank, st)}
DRILL
The applicant had 10 seconds to read the station and 20 seconds to type the first two sentences they would say. A strong opening names the real issue or tension straight away, signposts where the answer will go, and has no throat-clearing or filler.
${stationBlock(st)}
THEIR OPENING
${q(text, 800)}
Return ONLY JSON with exactly these keys:
{"names_issue":true|false,"signposts":true|false,"clean":true|false,"comment":"one or two sentences of specific feedback","try_instead":"a better two-sentence opening for this station, in a natural spoken voice an 18-year-old could use"}`;
}

export function ladderPrompt(bank: Bank, st: Station, rungs: Array<{ q: string; a: string; usedS: number; allowedS: number }>): string {
  const body = rungs
    .map((r, i) => `${i === 0 ? 'MAIN QUESTION' : `FOLLOW-UP ${i}`} (${r.usedS}s used of ${r.allowedS}s): ${r.q}\nANSWER: ${q(r.a, 1500)}`)
    .join('\n\n');
  return `${ROLE(bank, st)}
DRILL
A follow-up ladder. The applicant typed a short answer to the station, then answered ${rungs.length - 1} follow-up questions one at a time, under time pressure, without seeing them in advance. Interviewers use follow-ups to test depth, whether the applicant stays consistent, and whether they can adapt to a new angle.
${stationBlock(st)}
THE LADDER
${body}
SCORE (integers 1-5; 3 = adequate, 5 = outstanding for an applicant)
- depth: ${LADDER_LABELS.depth.what}
- consistency: ${LADDER_LABELS.consistency.what}
- flexibility: ${LADDER_LABELS.flexibility.what}
Return ONLY JSON with exactly these keys:
{"scores":{"depth":n,"consistency":n,"flexibility":n},"summary":"2 sentences","rungs":[${rungs.map(() => '{"went_well":"one sentence","try_instead":"one concrete better line or move"}').join(',')}],"next_step":"one sentence: what to practise next"}
Give exactly one entry in "rungs" per answer above, in order. Empty or very short answers score low on depth but say kindly what to add.`;
}

function str(x: unknown, max = 600): string {
  return typeof x === 'string' ? x.trim().slice(0, max) : '';
}
function score(x: unknown): number {
  const v = Math.round(Number(x));
  return v >= 1 && v <= 5 ? v : 3;
}
function obj(x: unknown): Record<string, unknown> {
  return x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
}

export function cleanUnpack(raw: unknown, fw: Framework): UnpackAi {
  const o = obj(raw);
  const list = Array.isArray(o.steps) ? o.steps.map(obj) : [];
  const steps = fw.steps.map((s): UnpackAi['steps'][number] => {
    const r = list.find((x) => x.key === s.key) ?? {};
    const v = r.verdict;
    return { key: s.key, verdict: v === 'good' || v === 'thin' || v === 'missing' ? v : 'thin', note: str(r.note, 300) };
  });
  if (!list.length) throw new Error('bad_json');
  return { steps, strongest: str(o.strongest), oneFix: str(o.one_fix) };
}

export function cleanOpening(raw: unknown): OpeningAi {
  const o = obj(raw);
  if (!('comment' in o) && !('try_instead' in o)) throw new Error('bad_json');
  return { namesIssue: o.names_issue === true, signposts: o.signposts === true, clean: o.clean === true, comment: str(o.comment), tryInstead: str(o.try_instead) };
}

export function cleanLadder(raw: unknown, n: number): LadderAi {
  const o = obj(raw);
  const s = obj(o.scores);
  if (!('scores' in o)) throw new Error('bad_json');
  const list = Array.isArray(o.rungs) ? o.rungs.map(obj) : [];
  const rungs = Array.from({ length: n }, (_, i) => ({ wentWell: str(list[i]?.went_well, 300), tryInstead: str(list[i]?.try_instead, 300) }));
  return { scores: { depth: score(s.depth), consistency: score(s.consistency), flexibility: score(s.flexibility) }, summary: str(o.summary), rungs, nextStep: str(o.next_step) };
}

// ---- Story bank (PR 4) ----

export type TightenAi = { spoken: string; missing: string[]; notes: string[] };
export type PersonalAi = {
  fits: boolean;
  parts: { situation: boolean; action: boolean; result: boolean; reflection: boolean };
  reflection: 'real' | 'generic' | 'missing';
  comment: string;
  tryInstead: string;
};

type StoryText = { title: string; situation: string; action: string; result: string; reflection: string };

export function tightenPrompt(bank: Bank, story: StoryText, attrLabels: string[]): string {
  return `${ROLE(bank)}
TASK
The applicant has written down a personal experience to use in interview answers. Rewrite it as a spoken answer of 60-90 seconds (about 140-210 words), first person, natural and plain, in the structure Situation, Action, Result, Reflection.
RULES
- NEVER invent details, people, numbers, feelings or outcomes that are not in their notes. If a part is thin, keep it short rather than making things up.
- Keep their own words where you can. Cut repetition and filler. Keep "I" for their own actions.
- Remove names or details that could identify another person.
- If the reflection is missing or generic (for example "I learnt teamwork is important"), list it in "missing" and explain in "notes" what a real reflection would say, without writing one for them.
Attributes they want this story to show: ${attrLabels.join(', ') || 'not chosen yet'}
THEIR NOTES
Title: ${q(story.title, 80)}
Situation: ${q(story.situation, 600)}
What they did: ${q(story.action, 800)}
Result: ${q(story.result, 600)}
Reflection: ${q(story.reflection, 800)}
Return ONLY JSON with exactly these keys:
{"spoken":"the 60-90 second version","missing":["any of situation, action, result, reflection that are missing or too thin"],"notes":["1-3 short tips, one sentence each"]}`;
}

export function personalPrompt(bank: Bank, prompt: string, attr: { label: string; description: string }, answer: string, usedS: number, story: StoryText | null): string {
  return `${ROLE(bank)}
DRILL
A personal question. The applicant had 30 seconds to choose an experience, then 90 seconds to type their answer. A strong answer uses one specific, real example, makes their own actions clear, says what happened, and ends with an honest reflection that links to being a health professional.
Question: ${prompt}
Attribute being tested: ${attr.label} (${attr.description})
${story ? `Their own notes on the story they chose (to check it fits; do not mark them on details they left out under time pressure):\nSituation: ${q(story.situation, 600)}\nWhat they did: ${q(story.action, 800)}\nResult: ${q(story.result, 600)}\nReflection: ${q(story.reflection, 800)}` : 'They did not pick a story from their bank.'}
THEIR ANSWER (${usedS}s used of 90s)
${q(answer, 2000)}
Return ONLY JSON with exactly these keys:
{"fits":true|false,"parts":{"situation":true|false,"action":true|false,"result":true|false,"reflection":true|false},"reflection":"real|generic|missing","comment":"2 sentences of specific feedback","try_instead":"one concrete improvement, such as a better closing reflection line in their voice, using only facts from their answer"}
"fits" means the example genuinely shows the attribute being tested. "real" reflection means a specific lesson and how it changed what they do, not a cliché.`;
}

export function cleanTighten(raw: unknown): TightenAi {
  const o = obj(raw);
  const spoken = str(o.spoken, 2000);
  if (!spoken) throw new Error('bad_json');
  const parts = new Set(['situation', 'action', 'result', 'reflection']);
  const missing = Array.isArray(o.missing) ? o.missing.filter((x): x is string => typeof x === 'string' && parts.has(x)) : [];
  const notes = Array.isArray(o.notes) ? o.notes.map((x) => str(x, 300)).filter(Boolean).slice(0, 3) : [];
  return { spoken, missing, notes };
}

export function cleanPersonal(raw: unknown): PersonalAi {
  const o = obj(raw);
  if (!('parts' in o) && !('comment' in o)) throw new Error('bad_json');
  const p = obj(o.parts);
  const r = o.reflection;
  return {
    fits: o.fits === true,
    parts: { situation: p.situation === true, action: p.action === true, result: p.result === true, reflection: p.reflection === true },
    reflection: r === 'real' || r === 'generic' || r === 'missing' ? r : 'generic',
    comment: str(o.comment),
    tryInstead: str(o.try_instead),
  };
}
