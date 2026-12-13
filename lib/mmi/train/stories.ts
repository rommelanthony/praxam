// MMI Train: story bank rules and the personal drill's prompts. Pure, client-safe.
import type { AttributeKey } from '../content';

/** The 8 MMI attributes, in display order (same keys in both editions). */
export const ATTRIBUTE_KEYS: AttributeKey[] = ['comm', 'team', 'resilience', 'ethics', 'critical', 'flex', 'equity', 'cultural'];

export const STORY_LIMIT = 12;
export const STORY_TARGET = 8;
export const STORY_FIELDS = [
  { key: 'situation', label: 'Situation', hint: 'Where were you, and what was going on? One or two sentences.', max: 600 },
  { key: 'action', label: 'What you did', hint: 'Your own actions. Say “I”, not “we”.', max: 800 },
  { key: 'result', label: 'Result', hint: 'What happened because of what you did?', max: 600 },
  { key: 'reflection', label: 'Reflection', hint: 'What did you learn, and how will you use it as a health professional?', max: 800 },
] as const;
export type StoryField = (typeof STORY_FIELDS)[number]['key'];
export const TITLE_MAX = 80;

/** Personal drill timings (seconds). */
export const PERSONAL_PREP_S = 30;
export const PERSONAL_ANSWER_S = 90;

export type StoryInput = { title: string; situation: string; action: string; result: string; reflection: string; attributes: string[]; experienceId: string | null };

/** Trim and bound a story from the client. Returns null if it has no title. */
export function cleanStory(raw: unknown, valid: Set<string>): StoryInput | null {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const s = (x: unknown, max: number) => (typeof x === 'string' ? x.trim().slice(0, max) : '');
  const title = s(o.title, TITLE_MAX);
  if (!title) return null;
  const out: StoryInput = { title, situation: '', action: '', result: '', reflection: '', attributes: [], experienceId: null };
  for (const f of STORY_FIELDS) out[f.key] = s(o[f.key], f.max);
  // Link to an activity in the student's experience plan (/pathway/experiences).
  out.experienceId = typeof o.experienceId === 'string' && /^[a-z0-9]{1,40}$/i.test(o.experienceId) ? o.experienceId : null;
  out.attributes = Array.isArray(o.attributes) ? Array.from(new Set(o.attributes.filter((a): a is string => typeof a === 'string' && valid.has(a)))).slice(0, 3) : [];
  return out;
}

/** Which STAR parts are still empty. */
export function missingParts(st: Pick<StoryInput, StoryField>): StoryField[] {
  return STORY_FIELDS.filter((f) => !st[f.key].trim()).map((f) => f.key);
}

/** Interview-style prompts for each attribute. Written for PracXAM. */
export const PERSONAL_PROMPTS: Record<AttributeKey, string[]> = {
  comm: [
    'Tell us about a time you had to explain something to someone who found it hard to understand.',
    'Describe a time a conversation went badly. What did you do next?',
  ],
  equity: [
    'Tell us about a time you noticed someone being left out or treated unfairly. What did you do?',
    'Describe a time you helped someone get access to something they were missing out on.',
  ],
  ethics: [
    'Tell us about a time you had to choose between two things that both felt right.',
    'Describe a time you did the right thing even though it was the harder option.',
  ],
  critical: [
    'Tell us about a time you changed your mind after looking at the evidence.',
    'Describe a problem you worked out by asking the right questions first.',
  ],
  cultural: [
    'Tell us about a time you worked with someone whose background was very different from yours. What did you learn about yourself?',
    'Describe a time you realised your own assumptions were wrong.',
  ],
  team: [
    'Tell us about a time you took the lead in a group.',
    'Describe a time a team you were in disagreed. What part did you play?',
  ],
  resilience: [
    'Tell us about a setback and how you handled it.',
    'Describe a time you were under real pressure. How did you look after yourself?',
  ],
  flex: [
    'Tell us about a time your plan fell apart and you had to change course quickly.',
    'Describe a time you solved a problem in a way nobody else had tried.',
  ],
};

export const PRIVACY_NOTE =
  'Your stories are private to you. Leave out names or details that could identify other people, such as a patient, a classmate or a family member.';
