// Pure planning logic for the Application Planner: turns a list of programs and
// the student's final year of school into a dated timeline and a checklist.
// No React here so it can be unit-tested (tests/guide.test.ts).
import { findProgram } from './schools';
import { PORTALS, TESTS } from './shared';
import type { DateKind, KeyDate, Portal, Program, School, TestInfo } from './types';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export type ResolvedDate = {
  year: number;
  month: number;
  day?: number;
  /** Date shifted from another cycle, or the source gave only a month. */
  estimated: boolean;
  label: string;
};

export type TimelineItem = {
  key: string;
  when: ResolvedDate;
  label: string;
  kind: DateKind;
  /** School short names this item applies to. */
  for: string[];
  past: boolean;
  url?: string;
};

export type ChecklistItem = {
  key: string;
  label: string;
  detail?: string;
  when?: ResolvedDate;
  templateId?: string;
  url?: string;
};

export type ProgramPlan = {
  school: School;
  program: Program;
  applyYear: number;
  startYear: number;
  checklist: ChecklistItem[];
};

export type Plan = {
  finalSchoolYear: number;
  programs: ProgramPlan[];
  timeline: TimelineItem[];
  portals: Portal[];
  tests: { test: TestInfo; years: number[]; for: string[] }[];
  templateIds: string[];
};

/**
 * Year the student applies, given their final year of school.
 * UK school years end in summer, so UK school leavers apply (UCAS, October) in
 * the calendar year before they finish, and graduates in the final year of a degree.
 */
export function applyYearFor(program: Program, finalSchoolYear: number, country?: string): number {
  if (country === 'UK') return program.timing === 'graduate' ? finalSchoolYear + 2 : finalSchoolYear - 1;
  if (program.timing === 'first-year') return finalSchoolYear + 1;
  if (program.timing === 'graduate') return finalSchoolYear + 3; // earliest: final year of a 3-year degree
  return finalSchoolYear;
}

export function resolveDate(kd: KeyDate, applyYear: number, cycle: number): ResolvedDate {
  const year = applyYear + kd.yearOffset;
  const shifted = applyYear !== cycle;
  const estimated = shifted || !!kd.approx;
  const m = MONTHS[kd.month - 1];
  let label: string;
  if (kd.approx || !kd.day) label = `${m} ${year}`;
  else label = `${kd.day} ${m} ${year}`;
  if (estimated) label = `~ ${label}`;
  return { year, month: kd.month, day: kd.approx ? undefined : kd.day, estimated, label };
}

function sortValue(d: ResolvedDate): number {
  return d.year * 10000 + d.month * 100 + (d.day ?? 15);
}

function isPast(d: ResolvedDate, today: Date): boolean {
  const end = new Date(Date.UTC(d.year, d.month - 1, d.day ?? 28));
  return end.getTime() < today.getTime();
}

export function buildPlan(programIds: string[], finalSchoolYear: number, today = new Date()): Plan {
  const picked = programIds.map(findProgram).filter((x): x is NonNullable<typeof x> => !!x);
  const timeline = new Map<string, TimelineItem>();
  const tests = new Map<string, { test: TestInfo; years: Set<number>; for: Set<string> }>();
  const portals = new Map<string, Portal>();
  const templateIds = new Set<string>();

  const programs: ProgramPlan[] = picked.map(({ school, program }) => {
    const applyYear = applyYearFor(program, finalSchoolYear, school.country);
    const byId = new Map<string, ResolvedDate>();

    // Program dates
    for (const kd of program.keyDates) {
      const when = resolveDate(kd, applyYear, program.cycle);
      byId.set(kd.id, when);
      const key = `${program.id}:${kd.id}`;
      timeline.set(key, { key, when, label: kd.label, kind: kd.kind, for: [school.short], past: isPast(when, today), url: program.sources[0]?.url });
    }

    // Shared tests (deduped across programs by test + date + year)
    const testSteps: ChecklistItem[] = [];
    for (const t of program.tests) {
      if (t === 'none' || t === 'psychometric') continue;
      const test = TESTS[t];
      const entry = tests.get(t) ?? { test, years: new Set<number>(), for: new Set<string>() };
      entry.years.add(applyYear);
      entry.for.add(school.short);
      tests.set(t, entry);
      for (const kd of test.keyDates) {
        const when = resolveDate(kd, applyYear, test.cycle);
        byId.set(kd.id, when);
        const key = `${t}:${kd.id}:${when.year}`;
        const existing = timeline.get(key);
        if (existing) {
          if (!existing.for.includes(school.short)) existing.for.push(school.short);
        } else {
          timeline.set(key, { key, when, label: kd.label, kind: 'test', for: [school.short], past: isPast(when, today), url: test.url });
        }
      }
      if (t === 'ucat') {
        testSteps.push({ key: `${program.id}:ucat-book`, label: `Book UCAT ANZ for ${applyYear}`, detail: 'Apply for the concession scheme first if you are eligible.', when: byId.get('ucat-close'), url: test.url });
        testSteps.push({ key: `${program.id}:ucat-sit`, label: 'Sit UCAT ANZ', when: byId.get('ucat-window'), url: test.url });
      } else if (t === 'gamsat') {
        testSteps.push({ key: `${program.id}:gamsat`, label: `Register for and sit GAMSAT (September ${applyYear - 1} or March ${applyYear})`, when: byId.get('gamsat-reg'), url: test.url });
      } else if (t === 'ucat-uk') {
        testSteps.push({ key: `${program.id}:ucatuk-book`, label: `Register and book UCAT (UK) for summer ${applyYear}`, detail: 'Apply for the bursary or access arrangements early if you need them.', when: byId.get('ucatuk-book'), url: test.url });
        testSteps.push({ key: `${program.id}:ucatuk-sit`, label: 'Sit UCAT (UK) before mid September', detail: 'Sitting in July or August gives you your score before you choose schools.', when: byId.get('ucatuk-close'), url: test.url });
      } else if (t === 'gamsat-uk') {
        testSteps.push({ key: `${program.id}:gamsatuk`, label: `Sit GAMSAT (March or September ${applyYear}, or the year before)`, when: byId.get('gamsatuk-reg'), url: test.url });
      } else if (t === 'casper') {
        testSteps.push({ key: `${program.id}:casper`, label: `Book Casper for ${school.short} (${applyYear})`, detail: 'Test dates are set per program on the Acuity site.', url: test.url });
      }
    }

    for (const p of program.applyVia) portals.set(p, PORTALS[p]);

    const steps: ChecklistItem[] = program.steps.map((s, i) => {
      if (s.templateId) templateIds.add(s.templateId);
      return {
        key: `${program.id}:step${i}`,
        label: s.label,
        detail: s.detail,
        when: s.dateId ? byId.get(s.dateId) : undefined,
        templateId: s.templateId,
      };
    });

    const prep: ChecklistItem[] = [
      { key: `${program.id}:check`, label: `Read ${school.short}'s current admissions page and confirm every date`, url: program.sources[0]?.url },
    ];

    return {
      school,
      program,
      applyYear,
      startYear: applyYear + 1,
      checklist: [...prep, ...testSteps, ...steps],
    };
  });

  return {
    finalSchoolYear,
    programs,
    timeline: [...timeline.values()].sort((a, b) => sortValue(a.when) - sortValue(b.when)),
    portals: [...portals.values()],
    tests: [...tests.values()].map((t) => ({ test: t.test, years: [...t.years].sort(), for: [...t.for] })),
    templateIds: [...templateIds],
  };
}

// ---- Calendar export ---------------------------------------------------------

function pad(n: number) { return String(n).padStart(2, '0'); }

function icsEscape(s: string) { return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }

/** All-day events. Month-only dates go on the 1st and say "(approx.)". */
/** iCalendar text. With `feed`, adds a calendar name, a refresh hint and
 *  reminders (7 days and 1 day before) for tests, applications and documents. */
export function toIcs(items: TimelineItem[], feed?: { name: string }): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PracXAM//Pathway Planner//EN', 'CALSCALE:GREGORIAN'];
  if (feed) lines.push(`X-WR-CALNAME:${icsEscape(feed.name)}`, 'REFRESH-INTERVAL;VALUE=DURATION:PT12H', 'X-PUBLISHED-TTL:PT12H', 'METHOD:PUBLISH');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  for (const it of items) {
    if (it.past) continue;
    const d = it.when;
    const day = d.day ?? 1;
    const start = `${d.year}${pad(d.month)}${pad(day)}`;
    const next = new Date(Date.UTC(d.year, d.month - 1, day + 1));
    const end = `${next.getUTCFullYear()}${pad(next.getUTCMonth() + 1)}${pad(next.getUTCDate())}`;
    const summary = `${it.label}${d.estimated ? ' (approx.)' : ''} · ${it.for.join(', ')}`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${icsEscape(it.key)}@pracxam.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${icsEscape(summary)}`,
      `DESCRIPTION:${icsEscape('Check the official page before relying on this date. ' + (it.url ?? ''))}`,
    );
    if (feed && (it.kind === 'apply' || it.kind === 'test' || it.kind === 'docs')) {
      for (const [trigger, when] of [['-P7D', 'in 1 week'], ['-P1D', 'tomorrow']]) {
        lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER:${trigger}`, `DESCRIPTION:${icsEscape(`${it.label} ${when}`)}`, 'END:VALARM');
      }
    }
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/** The next application deadline for a program on or after `today`, projecting
 *  the checked cycle forward when its dates have passed. */
export function nextDeadline(program: Program, today = new Date()): ResolvedDate | undefined {
  const applies = program.keyDates.filter((d) => d.kind === 'apply');
  if (!applies.length) return undefined;
  for (let y = program.cycle; y <= program.cycle + 4; y++) {
    const hits = applies
      .map((kd) => resolveDate(kd, y, program.cycle))
      .filter((d) => !isPast(d, today))
      .sort((a, b) => sortValue(a) - sortValue(b));
    if (hits.length) return hits[0];
  }
  return undefined;
}
