// Answer frameworks: one per station type, plus the per-station `guide` shape.
// Content source: the answer-guides spec (spec-2026-12-09-mmi-answer-guides.md §2–3); keys approved by Rommel 2026-12-09.
import type { AttributeKey } from './content';

export type FrameworkKey =
  | 'ethics' | 'issue' | 'equity' | 'indigenous' | 'experience' | 'insight'
  | 'career' | 'communicate' | 'badnews' | 'data' | 'prioritise' | 'quirky';

export type StepKey =
  | 'frame' | 'facts' | 'people' | 'options' | 'weigh' | 'decide' | 'safeguard'
  | 'causes' | 'sides' | 'position' | 'actions' | 'measure'
  | 'who' | 'why' | 'impact' | 'partner'
  | 'context' | 'voices' | 'system' | 'strengths' | 'self'
  | 'situation' | 'role' | 'action' | 'result' | 'reflect' | 'link'
  | 'claim' | 'evidence' | 'downside' | 'managing'
  | 'honest' | 'tested' | 'reality' | 'support' | 'forward'
  | 'open' | 'explore' | 'acknowledge' | 'explain' | 'check' | 'plan'
  | 'setting' | 'perception' | 'permission' | 'tell' | 'emotion' | 'next'
  | 'read' | 'calculate' | 'interpret' | 'limits' | 'recommend'
  | 'criteria' | 'rank' | 'justify' | 'delegate' | 'review'
  | 'clarify' | 'angle' | 'example';

export type Framework = {
  key: FrameworkKey;
  label: string;
  whenToUse: string;
  oneLiner: string; // memory hook
  steps: { key: StepKey; label: string; ask: string }[];
  timePlan: string; // for a 3-minute answer
};

export type Guide = {
  type: FrameworkKey;
  whatItTests: string;
  goodLooksLike: { point: string; attribute: AttributeKey }[];
  levels: { developing: string; competent: string; strong: string };
  steps: { key: StepKey; say: string }[];
  modelAnswer: string;
  modelNotes: { step: StepKey; why: string }[];
  pitfalls: string[];
  followUps: string[];
  practice: { prompt: string; twist: string }[];
  knowledge?: { fact: string; source: string; checked: string }[];
  reviewedAt?: string;
};

export const FRAMEWORKS: Record<FrameworkKey, Framework> = {
  ethics: {
    key: 'ethics', label: 'Ethical dilemma',
    whenToUse: 'Any question where two good values pull in different directions: consent, confidentiality, honesty, fairness, conflicts of interest.',
    oneLiner: 'Name the tension, find the facts, weigh it fairly, commit, make it safe.',
    steps: [
      { key: 'frame', label: 'Frame', ask: 'In one sentence, what are the two values pulling against each other?' },
      { key: 'facts', label: 'Facts', ask: 'What would you want to know before deciding? Say it instead of assuming.' },
      { key: 'people', label: 'People', ask: 'Who is affected, including the less obvious people?' },
      { key: 'options', label: 'Options', ask: 'What are two or three realistic options, including one you will reject?' },
      { key: 'weigh', label: 'Weigh', ask: 'Test each option against respect for choice, doing good, avoiding harm, fairness, and the law or professional rules.' },
      { key: 'decide', label: 'Decide', ask: 'Where do you land, and which consideration tips the balance?' },
      { key: 'safeguard', label: 'Make it safe', ask: 'Who would you involve, what would you check, and how would you follow up?' },
    ],
    timePlan: '0:00–0:20 frame · 0:20–1:00 facts and people · 1:00–2:15 options and weighing · 2:15–3:00 decision and safeguards',
  },
  issue: {
    key: 'issue', label: 'Healthcare issue or policy',
    whenToUse: 'Current issues and "should we…?" policy questions: taxes, bans, AI, waiting times, public health.',
    oneLiner: 'Why it matters, why it happens, both sides, my view, what I would do, how I would know.',
    steps: [
      { key: 'frame', label: 'Frame', ask: 'What is the issue and why does it matter for health?' },
      { key: 'causes', label: 'Causes', ask: 'What is driving it? Think people, services and the wider system.' },
      { key: 'sides', label: 'Both sides', ask: 'What is the strongest case for, and the strongest case against?' },
      { key: 'position', label: 'Position', ask: 'What is your view, and what are its limits?' },
      { key: 'actions', label: 'Actions', ask: 'What would you do, at more than one level?' },
      { key: 'measure', label: 'Measure', ask: 'How would you know it was working?' },
    ],
    timePlan: '0:00–0:20 frame · 0:20–1:00 causes · 1:00–1:50 both sides · 1:50–2:40 position and actions · 2:40–3:00 measure',
  },
  equity: {
    key: 'equity', label: 'Equity and access',
    whenToUse: 'Questions about who misses out, gaps between groups, fairness of access or outcomes.',
    oneLiner: 'Who, why (structures, not blame), so what, what helps, with whom, how measured.',
    steps: [
      { key: 'who', label: 'Who', ask: 'Which groups are most affected? Be specific.' },
      { key: 'why', label: 'Why', ask: 'For each group, what is the mechanism? Look past money to time, distance, trust and discrimination.' },
      { key: 'impact', label: 'Impact', ask: 'What happens as a result, for people and for the system?' },
      { key: 'actions', label: 'Actions', ask: 'What could help at the person, service and system level? Name a trade-off.' },
      { key: 'partner', label: 'Partner', ask: 'Who should design and deliver this with you?' },
      { key: 'measure', label: 'Measure', ask: 'What would show the gap is closing?' },
    ],
    timePlan: '0:00–0:45 who and why · 0:45–1:15 impact · 1:15–2:30 actions and partners · 2:30–3:00 measure and close',
  },
  indigenous: {
    key: 'indigenous', label: 'Hauora Māori / Aboriginal and Torres Strait Islander health',
    whenToUse: 'Questions about Indigenous health gaps, services, workforce, racism or culturally grounded care.',
    oneLiner: 'History and rights, whose voice, what the system does, what already works, what I would do, what I bring.',
    steps: [
      { key: 'context', label: 'Context', ask: 'What history and rights frame this (for example Te Tiriti o Waitangi, colonisation, self-determination)?' },
      { key: 'voices', label: 'Voices', ask: 'Whose knowledge and leadership should guide the answer?' },
      { key: 'system', label: 'System', ask: 'How do institutions, access and racism contribute, beyond individual choices?' },
      { key: 'strengths', label: 'Strengths', ask: 'What community-led or culturally grounded approaches already work?' },
      { key: 'actions', label: 'Actions', ask: 'What would you support, as a system and as one health professional?' },
      { key: 'self', label: 'Self', ask: 'How does your own background shape your view, and what are you still learning?' },
    ],
    timePlan: '0:00–0:30 context · 0:30–1:15 system and voices · 1:15–2:20 strengths and actions · 2:20–3:00 self-reflection and close',
  },
  experience: {
    key: 'experience', label: 'Personal experience (STAR + reflect)',
    whenToUse: '"Describe a time when…" questions: teamwork, conflict, leadership, mistakes, helping others.',
    oneLiner: 'Short set-up, your part, what you did, what happened, what you learned, why it matters for medicine.',
    steps: [
      { key: 'situation', label: 'Situation', ask: 'Where, who and what, in two sentences.' },
      { key: 'role', label: 'Your role', ask: 'What was your position or view, and why?' },
      { key: 'action', label: 'Action', ask: 'What did you actually do and say? Be concrete.' },
      { key: 'result', label: 'Result', ask: 'What happened, honestly?' },
      { key: 'reflect', label: 'Reflect', ask: 'What did you learn about yourself or others? What would you do differently?' },
      { key: 'link', label: 'Link', ask: 'Where have you used this since, and why does it matter in health care?' },
    ],
    timePlan: '0:00–0:20 situation · 0:20–1:30 role and action · 1:30–1:50 result · 1:50–2:40 reflect · 2:40–3:00 link',
  },
  insight: {
    key: 'insight', label: 'Personal insight',
    whenToUse: 'Questions about your traits, values, weaknesses, feedback, beliefs and growth.',
    oneLiner: 'Say it, prove it, admit the downside, show how you manage it, link it to patients.',
    steps: [
      { key: 'claim', label: 'Claim', ask: 'State the trait, value or change plainly.' },
      { key: 'evidence', label: 'Evidence', ask: 'Give one specific example that shows it.' },
      { key: 'downside', label: 'Downside', ask: 'When does it cause problems, honestly?' },
      { key: 'managing', label: 'Managing it', ask: 'What do you do about it, and what has changed?' },
      { key: 'link', label: 'Link', ask: 'How would it help or hinder you with patients and teams?' },
    ],
    timePlan: '0:00–0:15 claim · 0:15–1:15 evidence · 1:15–1:45 downside · 1:45–2:30 managing · 2:30–3:00 link',
  },
  career: {
    key: 'career', label: 'Career choice and motivation',
    whenToUse: 'Why medicine, coping, wellbeing, the future of the job, setbacks, "why this programme".',
    oneLiner: 'Be honest, show you tested it, know the hard parts, know your supports, look forward.',
    steps: [
      { key: 'honest', label: 'Honest answer', ask: 'What is your real answer, in a sentence, without clichés?' },
      { key: 'tested', label: 'Tested', ask: 'How have you tested this against real experience?' },
      { key: 'reality', label: 'Reality', ask: 'What do you know about the hard parts of the job?' },
      { key: 'support', label: 'Support', ask: 'What will keep you well and growing: people, habits, help-seeking?' },
      { key: 'forward', label: 'Forward', ask: 'What does this mean for the doctor you want to become?' },
    ],
    timePlan: '0:00–0:20 honest answer · 0:20–1:20 tested · 1:20–2:00 reality · 2:00–2:40 support · 2:40–3:00 forward',
  },
  communicate: {
    key: 'communicate', label: 'Communication / role-play',
    whenToUse: '"Speak to them now", explaining, persuading, apologising, giving instructions.',
    oneLiner: 'Open warmly, ask first, name the feeling, explain simply, check back, agree a plan.',
    steps: [
      { key: 'open', label: 'Open', ask: 'Greet, introduce yourself if needed, and say why you are talking.' },
      { key: 'explore', label: 'Explore', ask: 'What do they already know, think or worry about?' },
      { key: 'acknowledge', label: 'Acknowledge', ask: 'Name the feeling you notice before moving on.' },
      { key: 'explain', label: 'Explain', ask: 'One idea at a time, plain words, one analogy.' },
      { key: 'check', label: 'Check', ask: 'Ask them to put it in their own words (teach-back).' },
      { key: 'plan', label: 'Plan', ask: 'Agree the next step and when to come back or ask for help.' },
    ],
    timePlan: '0:00–0:20 open · 0:20–0:50 explore and acknowledge · 0:50–2:00 explain · 2:00–2:30 check · 2:30–3:00 plan',
  },
  badnews: {
    key: 'badnews', label: 'Breaking difficult news',
    whenToUse: 'Telling someone something they do not want to hear. Plain-language version of the published SPIKES sequence (Baile et al., 2000).',
    oneLiner: 'Right place, what they know, ask first, tell clearly, stay with the feeling, next steps together.',
    steps: [
      { key: 'setting', label: 'Setting', ask: 'Private, unhurried, at their level.' },
      { key: 'perception', label: 'Perception', ask: 'What do they already know or expect?' },
      { key: 'permission', label: 'Permission', ask: 'Check they want to hear it now.' },
      { key: 'tell', label: 'Tell', ask: 'A short warning, then the news in plain words. Then stop.' },
      { key: 'emotion', label: 'Emotion', ask: 'Silence, then name and accept the reaction.' },
      { key: 'next', label: 'Next steps', ask: 'Offer choices and support; agree when you will check in.' },
    ],
    timePlan: 'News within the first 30–40 s · most of the time on emotion and next steps',
  },
  data: {
    key: 'data', label: 'Data and calculation',
    whenToUse: 'Tables, charts, rates, doses and percentages.',
    oneLiner: 'Read it right, work it out loud, say what it means, say what it cannot tell you, then recommend.',
    steps: [
      { key: 'read', label: 'Read', ask: 'What are the units, axes, time period and source?' },
      { key: 'calculate', label: 'Calculate', ask: 'Show your working out loud and sense-check the answer.' },
      { key: 'interpret', label: 'Interpret', ask: 'What is the main pattern?' },
      { key: 'limits', label: 'Limits', ask: 'What can the data not tell you?' },
      { key: 'recommend', label: 'Recommend', ask: 'What would you do or want to find out next?' },
    ],
    timePlan: 'Read 20 s · calculate 60 s · interpret and limits 60 s · recommend 40 s',
  },
  prioritise: {
    key: 'prioritise', label: 'Prioritisation',
    whenToUse: 'Ranking tasks, patients or commitments that cannot all be done.',
    oneLiner: 'Set criteria first, rank, justify, hand off what you can, revisit.',
    steps: [
      { key: 'criteria', label: 'Criteria', ask: 'Urgency, safety, impact, deadlines, who else can do it.' },
      { key: 'rank', label: 'Rank', ask: 'Give the order clearly.' },
      { key: 'justify', label: 'Justify', ask: 'One reason per item, tied to your criteria.' },
      { key: 'delegate', label: 'Delegate', ask: 'What can be handed off, delayed or declined, and how?' },
      { key: 'review', label: 'Review', ask: 'What would make you change the order?' },
    ],
    timePlan: 'Criteria 30 s · rank and justify 1:45 · delegate 30 s · review 15 s',
  },
  quirky: {
    key: 'quirky', label: 'Quirky, quote or picture',
    whenToUse: 'Unexpected prompts: "if you were an object…", quotes, images, abstract questions.',
    oneLiner: 'Clarify what it could mean, pick an angle, give an example, link it back.',
    steps: [
      { key: 'clarify', label: 'Clarify', ask: 'What could this mean? Offer two readings.' },
      { key: 'angle', label: 'Angle', ask: 'Choose one and say why.' },
      { key: 'example', label: 'Example', ask: 'A concrete example or story.' },
      { key: 'link', label: 'Link', ask: 'Connect it to health care or the kind of doctor you want to be.' },
    ],
    timePlan: 'Clarify 30 s · angle 30 s · example 1:15 · link 45 s',
  },
};

/** Default framework per domain (both editions). Situational stations set `guide.type` per station. */
export const DOMAIN_FRAMEWORK: Record<string, FrameworkKey> = {
  'Equity': 'equity', 'Equity and social justice': 'equity',
  'Moral/ethical': 'ethics', 'Ethics': 'ethics',
  'Healthcare issue': 'issue',
  'Career choice': 'career', 'Motivation and insight': 'career',
  'Personal insight': 'insight',
  'Personal experience': 'experience', 'Teamwork and experience': 'experience',
  'Communication': 'communicate',
  'Hauora Māori': 'indigenous', 'Aboriginal and Torres Strait Islander health': 'indigenous',
};
