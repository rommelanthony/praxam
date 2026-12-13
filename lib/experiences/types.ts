// Experience planner: the student's activities (done, doing, planned) and the
// qualities medical schools and MMI stations look for. Pure, client-safe.

/** The seven things AU/NZ selection (mostly the interview) looks for in experiences. */
export type QualityKey = 'empathy' | 'teamwork' | 'leadership' | 'insight' | 'community' | 'resilience' | 'cultural';

export const QUALITIES: Array<{ key: QualityKey; label: string; what: string; mmi: string[] }> = [
  { key: 'empathy', label: 'Empathy and care', what: 'Time spent helping people who are unwell, old, disabled or struggling, face to face.', mmi: ['comm', 'ethics'] },
  { key: 'teamwork', label: 'Teamwork', what: 'Working with others toward a shared goal, including when it got hard.', mmi: ['team'] },
  { key: 'leadership', label: 'Leadership', what: 'Taking responsibility for people or a project: organising, teaching, deciding.', mmi: ['team', 'flex'] },
  { key: 'insight', label: 'Insight into medicine', what: 'Seeing what health care is really like: the work, the limits, the people.', mmi: ['critical', 'ethics'] },
  { key: 'community', label: 'Community service', what: 'Giving your time to people outside your own circle, over months not days.', mmi: ['equity'] },
  { key: 'resilience', label: 'Resilience', what: 'Sticking with something demanding: a job, caring for family, training, setbacks.', mmi: ['resilience'] },
  { key: 'cultural', label: 'Cultural safety', what: 'Working with and learning from communities different from your own, including Aboriginal and Torres Strait Islander, Māori and Pacific peoples, and (in the UK) diverse and underserved communities.', mmi: ['cultural', 'equity'] },
];

export type CategoryKey =
  | 'health_volunteer' | 'aged_care' | 'disability' | 'first_aid' | 'community' | 'tutoring'
  | 'cultural' | 'leadership_role' | 'team_activity' | 'paid_work' | 'carer' | 'research' | 'work_experience' | 'rural_health' | 'other';

export const CATEGORIES: Array<{ key: CategoryKey; label: string; qualities: QualityKey[]; people: boolean }> = [
  { key: 'health_volunteer', label: 'Hospital or health volunteering', qualities: ['empathy', 'insight'], people: true },
  { key: 'aged_care', label: 'Aged care (visiting, activities)', qualities: ['empathy', 'insight', 'community'], people: true },
  { key: 'disability', label: 'Disability support', qualities: ['empathy', 'community', 'resilience'], people: true },
  { key: 'first_aid', label: 'First aid or lifesaving (St John, surf club)', qualities: ['teamwork', 'insight', 'resilience'], people: true },
  { key: 'community', label: 'Community volunteering (Red Cross, food bank)', qualities: ['community', 'empathy'], people: true },
  { key: 'tutoring', label: 'Tutoring, coaching or mentoring', qualities: ['leadership', 'empathy'], people: true },
  { key: 'cultural', label: 'Cultural or community group', qualities: ['cultural', 'community'], people: true },
  { key: 'leadership_role', label: 'Leadership role (captain, prefect, club lead)', qualities: ['leadership', 'teamwork'], people: false },
  { key: 'team_activity', label: 'Team sport, music or performing', qualities: ['teamwork', 'resilience'], people: false },
  { key: 'paid_work', label: 'Part-time job', qualities: ['resilience', 'teamwork', 'empathy'], people: true },
  { key: 'carer', label: 'Caring for a family member', qualities: ['empathy', 'resilience'], people: true },
  { key: 'research', label: 'Science or research project', qualities: ['insight'], people: false },
  { key: 'work_experience', label: 'Health work experience or shadowing', qualities: ['insight'], people: false },
  { key: 'rural_health', label: 'Rural or remote health program', qualities: ['insight', 'community', 'cultural'], people: false },
  { key: 'other', label: 'Something else', qualities: [], people: false },
];

export type Status = 'done' | 'doing' | 'planned';
export type Role = 'member' | 'lead';

export type Activity = {
  id: string;
  title: string;
  org: string;
  category: CategoryKey;
  status: Status;
  /** YYYY-MM */
  start: string;
  /** YYYY-MM, or '' while ongoing / not set */
  end: string;
  hoursPerWeek: number;
  role: Role;
  /** Face-to-face with patients, clients or the public who need help. */
  people: boolean;
  qualities: QualityKey[];
  notes: string;
  /** Opportunity id this came from, if any. */
  from?: string;
};

export type RegionKey = 'nsw' | 'vic' | 'qld' | 'wa' | 'sa' | 'tas' | 'act' | 'nt' | 'nz-north' | 'nz-south' | 'uk-eng' | 'uk-sco' | 'uk-wal' | 'uk-ni';
export type Country = 'au' | 'nz' | 'uk';
export const countryOf = (r: RegionKey | ''): Country | '' => (!r ? '' : r.startsWith('nz') ? 'nz' : r.startsWith('uk') ? 'uk' : 'au');
export const REGIONS: Array<{ key: RegionKey; label: string; country: Country }> = [
  { key: 'nsw', label: 'New South Wales', country: 'au' },
  { key: 'vic', label: 'Victoria', country: 'au' },
  { key: 'qld', label: 'Queensland', country: 'au' },
  { key: 'wa', label: 'Western Australia', country: 'au' },
  { key: 'sa', label: 'South Australia', country: 'au' },
  { key: 'tas', label: 'Tasmania', country: 'au' },
  { key: 'act', label: 'ACT', country: 'au' },
  { key: 'nt', label: 'Northern Territory', country: 'au' },
  { key: 'nz-north', label: 'NZ: North Island', country: 'nz' },
  { key: 'nz-south', label: 'NZ: South Island', country: 'nz' },
  { key: 'uk-eng', label: 'UK: England', country: 'uk' },
  { key: 'uk-sco', label: 'UK: Scotland', country: 'uk' },
  { key: 'uk-wal', label: 'UK: Wales', country: 'uk' },
  { key: 'uk-ni', label: 'UK: Northern Ireland', country: 'uk' },
];

export type ExperiencePlan = { v: 1; region: RegionKey | ''; age: number | null; activities: Activity[]; updatedAt: number };

export const EMPTY_PLAN: ExperiencePlan = { v: 1, region: '', age: null, activities: [], updatedAt: 0 };
export const ACTIVITY_LIMIT = 30;

const QKEYS = new Set<string>(QUALITIES.map((q) => q.key));
const CKEYS = new Set<string>(CATEGORIES.map((c) => c.key));
const RKEYS = new Set<string>(REGIONS.map((r) => r.key));
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

const str = (x: unknown, max: number) => (typeof x === 'string' ? x.trim().slice(0, max) : '');

/** Trim and bound a plan from the client or storage. Never throws. */
export function cleanPlan(raw: unknown): ExperiencePlan {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const region = typeof o.region === 'string' && RKEYS.has(o.region) ? (o.region as RegionKey) : '';
  const ageN = Number(o.age);
  const age = Number.isInteger(ageN) && ageN >= 12 && ageN <= 60 ? ageN : null;
  const list = Array.isArray(o.activities) ? o.activities : [];
  const seen = new Set<string>();
  const activities: Activity[] = [];
  for (const r of list.slice(0, ACTIVITY_LIMIT)) {
    const a = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const id = str(a.id, 40);
    const title = str(a.title, 80);
    if (!id || !title || seen.has(id)) continue;
    seen.add(id);
    const category = (CKEYS.has(a.category as string) ? a.category : 'other') as CategoryKey;
    const hpw = Number(a.hoursPerWeek);
    activities.push({
      id,
      title,
      org: str(a.org, 80),
      category,
      status: a.status === 'done' || a.status === 'doing' || a.status === 'planned' ? a.status : 'planned',
      start: MONTH.test(String(a.start)) ? String(a.start) : '',
      end: MONTH.test(String(a.end)) ? String(a.end) : '',
      hoursPerWeek: Number.isFinite(hpw) ? Math.min(Math.max(Math.round(hpw * 2) / 2, 0), 40) : 0,
      role: a.role === 'lead' ? 'lead' : 'member',
      people: a.people === true,
      qualities: Array.isArray(a.qualities) ? [...new Set(a.qualities.filter((q): q is QualityKey => typeof q === 'string' && QKEYS.has(q)))] : [],
      notes: str(a.notes, 600),
      ...(typeof a.from === 'string' && a.from ? { from: a.from.slice(0, 40) } : {}),
    });
  }
  const t = Number(o.updatedAt);
  return { v: 1, region, age, activities, updatedAt: Number.isFinite(t) && t > 0 ? t : 0 };
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
