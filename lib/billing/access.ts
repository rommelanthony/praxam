// Who can use what. Pass access is a date on the profile; profiles.plan = 'pro'
// is a manual override that unlocks everything (staff, comps, early testers).
export type Area = 'ucat' | 'interview' | 'any';

type AccessFields = {
  plan: string;
  ucatAccessUntil?: Date | null;
  interviewAccessUntil?: Date | null;
};

const live = (d: Date | null | undefined, now: Date) => !!d && d.getTime() > now.getTime();

export function hasAccess(p: AccessFields, area: Area, now = new Date()): boolean {
  if (p.plan === 'pro') return true;
  const ucat = live(p.ucatAccessUntil, now);
  const interview = live(p.interviewAccessUntil, now);
  if (area === 'ucat') return ucat;
  if (area === 'interview') return interview;
  return ucat || interview;
}

/** The 'free' | 'pro' value the existing gating code expects, for one area. */
export function planFor(p: AccessFields, area: Area, now = new Date()): 'free' | 'pro' {
  return hasAccess(p, area, now) ? 'pro' : 'free';
}
