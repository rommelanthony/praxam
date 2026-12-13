// Experience planner: how strong a student's activities are for each quality,
// and what to do next. Rule-based and explainable (no AI), so it is free.
// The idea: depth, time kept up and responsibility count more than the
// number of things listed.
import { CATEGORIES, QUALITIES, type Activity, type QualityKey, type RegionKey } from './types';
import { oppsFor, type Opportunity } from './opportunities';

export type Band = 'gap' | 'developing' | 'strong';
export type QualityScore = { key: QualityKey; label: string; score: number; withPlans: number; band: Band; from: string[] };

/** Whole months between two YYYY-MM strings (inclusive of the start month). */
export function monthsBetween(start: string, end: string): number {
  if (!start) return 0;
  const [y1, m1] = start.split('-').map(Number);
  const [y2, m2] = end.split('-').map(Number);
  return Math.max(1, (y2 - y1) * 12 + (m2 - m1) + 1);
}

export function ym(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Months the activity has run (planned = its planned length; open-ended doing = up to now). */
export function duration(a: Activity, now = ym()): number {
  if (!a.start) return a.status === 'planned' ? 6 : 3;
  const end = a.end || (a.status === 'planned' ? '' : now);
  if (!end) return 6;
  return monthsBetween(a.start, end > a.start ? end : a.start);
}

/** Estimated total hours (about 4.3 weeks a month). */
export function hours(a: Activity, now = ym()): number {
  return Math.round(a.hoursPerWeek * duration(a, now) * 4.3);
}

/** 0–1.3: how much one activity is worth, before choosing qualities. */
export function depth(a: Activity, now = ym()): number {
  const h = hours(a, now);
  const m = duration(a, now);
  const hF = h >= 80 ? 1 : h >= 30 ? 0.8 : h >= 10 ? 0.55 : 0.3;
  const mF = m >= 12 ? 1 : m >= 6 ? 0.85 : m >= 3 ? 0.65 : 0.45;
  return 0.5 * hF + 0.5 * mF;
}

export function qualitiesOf(a: Activity): QualityKey[] {
  if (a.qualities.length) return a.qualities;
  return CATEGORIES.find((c) => c.key === a.category)?.qualities ?? [];
}

function contribution(a: Activity, q: QualityKey, now: string): number {
  let w = depth(a, now);
  if (q === 'leadership' && a.role === 'lead') w += 0.3;
  else if (a.role === 'lead') w += 0.1;
  if ((q === 'empathy' || q === 'insight') && a.people) w += 0.15;
  return w;
}

const toScore = (sum: number) => Math.min(100, Math.round(sum * 55));
const band = (s: number): Band => (s >= 60 ? 'strong' : s >= 25 ? 'developing' : 'gap');

export function scoreQualities(acts: Activity[], now = ym()): QualityScore[] {
  return QUALITIES.map((q) => {
    let real = 0;
    let planned = 0;
    const from: string[] = [];
    for (const a of acts) {
      if (!qualitiesOf(a).includes(q.key)) continue;
      const c = contribution(a, q.key, now);
      if (a.status === 'planned') planned += c;
      else {
        real += c;
        from.push(a.title);
      }
    }
    const score = toScore(real);
    return { key: q.key, label: q.label, score, withPlans: toScore(real + planned), band: band(score), from };
  });
}

export type Tip = { id: string; tone: 'good' | 'fix'; text: string };

/** Portfolio-level feedback: plain sentences, most important first. */
export function portfolioTips(acts: Activity[], journalled: Set<string>, now = ym()): Tip[] {
  const real = acts.filter((a) => a.status !== 'planned');
  const tips: Tip[] = [];
  if (!acts.length) return [{ id: 'start', tone: 'fix', text: 'Add what you already do, including sport, music, a part-time job or helping at home. Most students have more than they think.' }];
  const long = real.filter((a) => duration(a, now) >= 12);
  if (long.length) tips.push({ id: 'long', tone: 'good', text: `You’ve kept ${long.length === 1 ? `“${long[0].title}”` : `${long.length} activities`} going for a year or more. That commitment is what interviewers look for.` });
  else if (real.length) tips.push({ id: 'long', tone: 'fix', text: 'Nothing has run for a year yet. Pick one people-facing activity and keep it going weekly for 12 months.' });
  if (!real.some((a) => a.people)) tips.push({ id: 'people', tone: 'fix', text: 'No face-to-face caring yet. Aged care visiting, disability support or a hospital volunteer role gives you real stories about empathy and what care looks like.' });
  const short = real.filter((a) => duration(a, now) < 3);
  if (short.length >= 3 && short.length > real.length / 2) tips.push({ id: 'short', tone: 'fix', text: `${short.length} of your activities lasted under three months. Depth beats a long list: drop one and go deeper in another.` });
  if (!real.some((a) => a.role === 'lead')) tips.push({ id: 'lead', tone: 'fix', text: 'No lead role yet. Ask for responsibility where you already are: run a session, train newer members, organise an event.' });
  const total = real.reduce((n, a) => n + a.hoursPerWeek, 0) + acts.filter((a) => a.status === 'planned').reduce((n, a) => n + a.hoursPerWeek, 0);
  if (total > 20) tips.push({ id: 'load', tone: 'fix', text: `Your plan adds up to about ${Math.round(total)} hours a week. Leave room for study and the UCAT: schools rank marks first.` });
  const unwritten = real.filter((a) => !journalled.has(a.id));
  if (real.length && unwritten.length) tips.push({ id: 'journal', tone: 'fix', text: `${unwritten.length} activit${unwritten.length === 1 ? 'y has' : 'ies have'} no STAR journal entry. Write it up while you still remember the details.` });
  else if (real.length) tips.push({ id: 'journal', tone: 'good', text: 'Every activity has a journal entry. Practise saying them out loud in the Personal drill.' });
  return tips;
}

/** Opportunities that build the weakest qualities, nearest first, skipping ones already in the plan. */
export function suggestFor(scores: QualityScore[], acts: Activity[], region: RegionKey | '', age: number | null, limit = 6): Array<Opportunity & { fills: QualityKey[] }> {
  const weak = scores.filter((s) => s.withPlans < 60).sort((a, b) => a.withPlans - b.withPlans).map((s) => s.key);
  if (!weak.length) return [];
  const taken = new Set(acts.map((a) => a.from).filter(Boolean));
  return oppsFor(region)
    .filter((o) => !taken.has(o.id) && !(age !== null && o.minAge && age < o.minAge) && !(age !== null && age < 18 && o.uni))
    .map((o) => ({ ...o, fills: weak.filter((q) => o.qualities.includes(q)) }))
    .filter((o) => o.fills.length)
    .sort((a, b) => weak.indexOf(a.fills[0]) - weak.indexOf(b.fills[0]) || b.fills.length - a.fills.length || (Array.isArray(b.where) ? 1 : 0) - (Array.isArray(a.where) ? 1 : 0))
    .slice(0, limit);
}

/** One-line overall read: how many qualities are strong. */
export function overall(scores: QualityScore[], activeCount = 3): { strong: number; gaps: number; label: string } {
  const strong = scores.filter((s) => s.band === 'strong').length;
  const gaps = scores.filter((s) => s.band === 'gap').length;
  const label = strong >= 5 && activeCount >= 3 ? 'Well rounded' : strong >= 5 ? 'Good base' : strong >= 3 ? 'Good base' : strong >= 1 ? 'Getting started' : 'Just starting';
  return { strong, gaps, label };
}
