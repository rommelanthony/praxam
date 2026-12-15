// Free interview diagnostic: unified skills, item types and scoring. Pure and
// client-safe (no station or scenario data is imported here).
//
// MMI attributes and Casper-style competencies overlap, so both map onto one
// set of skills for the result. Scores are self-assessed: the student ticks the
// points a strong answer covers and rates each skill against written level
// descriptors. The result says so plainly.

export type SkillKey = 'comm' | 'ethics' | 'empathy' | 'equity' | 'team' | 'problem' | 'resilience' | 'insight';

export const SKILLS: Record<SkillKey, { label: string; fix: string; href: string }> = {
  comm: { label: 'Communication', fix: 'Signpost your answer (“I’d look at three things…”) and finish on time. Structure drills fix this fast.', href: '/app/interview/train' },
  ethics: { label: 'Ethical reasoning', fix: 'Name the two values in tension, weigh the options, then commit and say how you would make it safe.', href: '/app/interview/train' },
  empathy: { label: 'Empathy', fix: 'Name what each person is feeling and why, including the person you disagree with, before deciding what to do.', href: '/app/casper' },
  equity: { label: 'Equity and fairness', fix: 'Ask who is disadvantaged or unheard, and how your action changes that for them.', href: '/app/interview' },
  team: { label: 'Teamwork', fix: 'Show how you bring the right people in and share the load, with a real example ready.', href: '/app/interview/train' },
  problem: { label: 'Problem solving', fix: 'Get the facts first, weigh two options by their consequences, and give a first step plus a fallback.', href: '/app/casper' },
  resilience: { label: 'Resilience and adaptability', fix: 'Have two honest setback stories: what happened, how you coped, what you do differently now.', href: '/app/interview/train' },
  insight: { label: 'Motivation and self-awareness', fix: 'Replace generic reasons with a specific moment, and say what you learnt about yourself from it.', href: '/app/interview/train' },
};

export const SKILL_KEYS = Object.keys(SKILLS) as SkillKey[];

/** MMI attribute → skill. */
export const MMI_SKILL: Record<string, SkillKey> = {
  comm: 'comm', equity: 'equity', ethics: 'ethics', critical: 'problem', cultural: 'equity', team: 'team', resilience: 'resilience', flex: 'resilience',
};

/** Casper-style competency → skill. */
export const CASPER_SKILL: Record<string, SkillKey> = {
  collab: 'team', comm: 'comm', empathy: 'empathy', ethics: 'ethics', equity: 'equity', motivation: 'insight', problem: 'problem', resilience: 'resilience', self: 'insight',
};

export type Levels = { '1': string; '3': string; '5': string };

/** One rubric line the student rates 1–5. */
export type RateLine = { key: string; label: string; skill: SkillKey; levels: Levels };
/** One point a strong answer covers. `skills` = which skills it counts towards. */
export type CheckPoint = { text: string; skills: SkillKey[] };

export type DiagItem = {
  id: string;
  kind: 'mmi' | 'casper';
  title: string;
  /** Scenario text (MMI scenario, or Casper scene). */
  scene: string;
  role?: string;
  questions: string[];
  table?: { caption: string; columns: string[]; rows: (string | number)[][]; note?: string };
  prepS: number;
  answerS: number;
  whatItTests?: string;
  checks: CheckPoint[];
  rate: RateLine[];
  /** Sent to signed-in students only. */
  model?: { label: string; text: string; notes: string[] } | null;
};

export type ItemAnswer = { text: string[]; checked: number[]; ratings: Record<string, number>; seconds: number };

export type SkillResult = { skill: SkillKey; label: string; pct: number; rating: number | null; coverage: number | null; sources: number };

export function scoreInterview(items: DiagItem[], answers: Record<string, ItemAnswer>): { skills: SkillResult[]; focus: SkillResult[]; overall: number; coverage: number; words: number } {
  const acc = new Map<SkillKey, { ratings: number[]; hit: number; total: number }>();
  const get = (k: SkillKey) => acc.get(k) ?? (acc.set(k, { ratings: [], hit: 0, total: 0 }), acc.get(k)!);
  let hitAll = 0;
  let totalAll = 0;
  let words = 0;
  for (const it of items) {
    const a = answers[it.id];
    if (!a) continue;
    words += a.text.reduce((n, t) => n + (t.trim().match(/\S+/g)?.length ?? 0), 0);
    for (const r of it.rate) {
      const v = a.ratings[r.key];
      if (typeof v === 'number' && v >= 1 && v <= 5) get(r.skill).ratings.push(v);
    }
    it.checks.forEach((c, i) => {
      const hit = a.checked.includes(i);
      totalAll += 1;
      if (hit) hitAll += 1;
      for (const s of c.skills) {
        const e = get(s);
        e.total += 1;
        if (hit) e.hit += 1;
      }
    });
  }
  const skills: SkillResult[] = [];
  for (const [skill, e] of acc) {
    const rating = e.ratings.length ? e.ratings.reduce((x, y) => x + y, 0) / e.ratings.length : null;
    const coverage = e.total ? e.hit / e.total : null;
    const parts = [rating != null ? (rating - 1) / 4 : null, coverage].filter((x): x is number => x != null);
    if (!parts.length) continue;
    skills.push({ skill, label: SKILLS[skill].label, pct: parts.reduce((x, y) => x + y, 0) / parts.length, rating, coverage, sources: e.ratings.length + e.total });
  }
  skills.sort((a, b) => b.pct - a.pct);
  const focus = [...skills].filter((s) => s.pct < 0.75).sort((a, b) => a.pct - b.pct).slice(0, 3);
  const overall = skills.length ? skills.reduce((n, s) => n + s.pct, 0) / skills.length : 0;
  return { skills, focus, overall, coverage: totalAll ? hitAll / totalAll : 0, words };
}

export function skillBand(pct: number): 'strength' | 'developing' | 'priority' {
  return pct >= 0.75 ? 'strength' : pct >= 0.5 ? 'developing' : 'priority';
}
