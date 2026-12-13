// MMI Train progress: per-attribute averages, drill accuracy, streak and the
// "next best drill". Pure functions over rows the server loads, so they can be
// tested without a database.
import type { AttributeKey, Bank, Station } from '../content';
import { DRILLS, type DrillKey } from './types';
import { ATTRIBUTE_KEYS } from './stories';

export type ResponseRow = { stationId: string; aiScores: Record<string, number> | null; selfScores: Record<string, number> | null; createdAt: Date };
export type DrillRow = { drill: DrillKey; correct: number; total: number; createdAt: Date };
export type StoryRow = { attributes: string[] };

export type AttrStat = { key: AttributeKey; ai: number | null; aiN: number; self: number | null; selfN: number };
export type DrillStat = { key: DrillKey; rounds: number; pct: number | null; recentPct: number | null };
export type NextBest = { kind: 'drill' | 'station' | 'stories' | 'guided'; drill?: DrillKey; stationId?: string; attribute?: AttributeKey; reason: string };

/** Only the last this-many station responses count, so averages track current form. */
export const RECENT_RESPONSES = 20;
/** Attribute averages need at least this many scores before we act on them. */
export const MIN_SCORES = 2;

/** Which drill practises each attribute best. */
export const ATTRIBUTE_DRILL: Record<AttributeKey, DrillKey> = {
  comm: 'opening',
  critical: 'unpack',
  ethics: 'pairs',
  flex: 'ladder',
  team: 'personal',
  resilience: 'personal',
  equity: 'unpack',
  cultural: 'lines',
};

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);

export function attributeStats(responses: ResponseRow[]): AttrStat[] {
  const recent = [...responses].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, RECENT_RESPONSES);
  return ATTRIBUTE_KEYS.map((key) => {
    const ai = recent.flatMap((r) => (r.aiScores && Number.isFinite(r.aiScores[key]) ? [r.aiScores[key]] : []));
    const self = recent.flatMap((r) => (r.selfScores && Number.isFinite(r.selfScores[key]) ? [r.selfScores[key]] : []));
    return { key, ai: avg(ai), aiN: ai.length, self: avg(self), selfN: self.length };
  });
}

export function drillStatsFrom(rows: DrillRow[]): DrillStat[] {
  return DRILLS.map((d) => {
    const mine = rows.filter((r) => r.drill === d.key).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const pct = (rs: DrillRow[]) => {
      const t = rs.reduce((a, r) => a + r.total, 0);
      return t ? Math.round((rs.reduce((a, r) => a + r.correct, 0) / t) * 100) : null;
    };
    return { key: d.key, rounds: mine.length, pct: pct(mine), recentPct: pct(mine.slice(0, 5)) };
  });
}

/** Calendar day (YYYY-MM-DD) in the given time zone. */
export function dayKey(d: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** Consecutive days with any practice, ending today (or yesterday, so a streak survives until today ends). */
export function streak(dates: Date[], now: Date, timeZone: string): number {
  const days = new Set(dates.map((d) => dayKey(d, timeZone)));
  const oneDay = 24 * 60 * 60 * 1000;
  let cursor = now;
  if (!days.has(dayKey(cursor, timeZone))) cursor = new Date(cursor.getTime() - oneDay);
  let n = 0;
  while (days.has(dayKey(cursor, timeZone))) {
    n += 1;
    cursor = new Date(cursor.getTime() - oneDay);
  }
  return n;
}

export function timeZoneFor(edition: Bank['edition']): string {
  return edition === 'nz' ? 'Pacific/Auckland' : edition === 'uk' ? 'Europe/London' : 'Australia/Sydney';
}

/** A station that tests this attribute, unseen if possible, with a written guide preferred. */
export function stationFor(bank: Bank, attr: AttributeKey, seen: Set<string>, rand: () => number = Math.random): Station | null {
  const pool = bank.stations.filter((s) => s.style === 'core' && s.attributes.includes(attr));
  const ranked = [
    pool.filter((s) => !seen.has(s.id) && s.guide),
    pool.filter((s) => !seen.has(s.id)),
    pool,
  ].find((p) => p.length);
  return ranked ? ranked[Math.floor(rand() * ranked.length)] : null;
}

/**
 * The one thing to do next, in priority order:
 * 1. the weakest attribute with enough scores (AI marks first, else self marks) → its drill and a station;
 * 2. personal attributes weak or untested and no stories yet → story bank;
 * 3. a drill under 70% over its last 5 rounds → that drill (one 5-item round is enough to flag it);
 * 4. a drill never tried → that drill;
 * 5. otherwise a guided station.
 * Free users are steered only to drills they can open.
 */
export function nextBest(input: {
  attrs: AttrStat[];
  drills: DrillStat[];
  stories: StoryRow[];
  bank: Bank;
  seen: Set<string>;
  pro: boolean;
  label: (k: AttributeKey) => string;
  rand?: () => number;
}): NextBest {
  const { attrs, drills, stories, bank, seen, pro, label } = input;
  const open = (k: DrillKey) => pro || DRILLS.find((d) => d.key === k)?.free === true;
  const score = (a: AttrStat) => (a.aiN >= MIN_SCORES ? a.ai : a.selfN >= MIN_SCORES ? a.self : null);
  const scored = attrs.filter((a) => score(a) !== null).sort((a, b) => (score(a) as number) - (score(b) as number));
  const weakest = scored[0];

  if (weakest && (score(weakest) as number) < 4) {
    const drill = ATTRIBUTE_DRILL[weakest.key];
    const st = stationFor(bank, weakest.key, seen, input.rand);
    const src = weakest.aiN >= MIN_SCORES ? 'AI feedback' : 'your self-marks';
    if (drill === 'personal' && stories.length === 0) {
      return { kind: 'stories', attribute: weakest.key, reason: `${label(weakest.key)} is your lowest attribute in ${src}, and it’s best shown with your own experiences. Start your story bank.` };
    }
    if (open(drill)) return { kind: 'drill', drill, attribute: weakest.key, stationId: st?.id, reason: `${label(weakest.key)} is your lowest attribute in ${src} (${score(weakest)} / 5).` };
    if (st) return { kind: 'station', stationId: st.id, attribute: weakest.key, reason: `${label(weakest.key)} is your lowest attribute in ${src} (${score(weakest)} / 5). Practise it in a full station.` };
  }

  const shaky = drills.filter((d) => open(d.key) && d.rounds >= 1 && d.recentPct !== null && d.recentPct < 70 && d.key !== 'ladder' && d.key !== 'personal').sort((a, b) => (a.recentPct as number) - (b.recentPct as number))[0];
  if (shaky) return { kind: 'drill', drill: shaky.key, reason: `${DRILLS.find((d) => d.key === shaky.key)?.title} is your weakest drill so far (${shaky.recentPct}% recently). Another round will help.` };

  const untried = DRILLS.find((d) => open(d.key) && !drills.find((x) => x.key === d.key)?.rounds);
  if (untried) return { kind: 'drill', drill: untried.key, reason: `You haven’t tried ${untried.title} yet. It trains ${untried.skill.toLowerCase()}.` };

  return { kind: 'guided', reason: 'You’ve tried every drill. Put it together in a full guided station.' };
}
