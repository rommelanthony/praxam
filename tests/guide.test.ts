import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCHOOLS, allPrograms } from '../lib/guide/schools';
import { REGIONS, PORTALS, TESTS, ibFor, alevelFor } from '../lib/guide/shared';
import { applyYearFor, buildPlan, resolveDate, toIcs } from '../lib/guide/planner';
import { TEMPLATES } from '../lib/guide/templates';

test('every program has sources, a lastChecked date and valid references', () => {
  const ids = new Set<string>();
  const templateIds = new Set(TEMPLATES.map((t) => t.id));
  for (const { school, program } of allPrograms()) {
    assert.ok(!ids.has(program.id), `duplicate program id ${program.id}`);
    ids.add(program.id);
    assert.ok(program.sources.length > 0, `${program.id} has no source`);
    for (const s of program.sources) assert.match(s.url, /^https:\/\//, `${program.id} source not https`);
    assert.match(program.lastChecked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(REGIONS.some((r) => r.code === school.region && r.country === school.country), `${school.id} region`);
    for (const p of program.applyVia) assert.ok(PORTALS[p], `${program.id} portal ${p}`);
    const dateIds = new Set([...program.keyDates.map((d) => d.id), ...Object.values(TESTS).flatMap((t) => t.keyDates.map((d) => d.id))]);
    for (const s of program.steps) {
      if (s.dateId) assert.ok(dateIds.has(s.dateId), `${program.id} step date ${s.dateId}`);
      if (s.templateId) assert.ok(templateIds.has(s.templateId), `${program.id} template ${s.templateId}`);
    }
    for (const d of program.keyDates) assert.ok(d.month >= 1 && d.month <= 12, `${program.id} month`);
  }
  assert.ok(SCHOOLS.length >= 20);
});

test('apply year depends on timing', () => {
  const ucatSchool = allPrograms().find((x) => x.program.id === 'unsw-bmed-md')!.program;
  const otago = allPrograms().find((x) => x.program.id === 'otago-hsfy')!.program;
  const grad = allPrograms().find((x) => x.program.id === 'deakin-md')!.program;
  assert.equal(applyYearFor(ucatSchool, 2027), 2027);
  assert.equal(applyYearFor(otago, 2027), 2028);
  assert.equal(applyYearFor(grad, 2027), 2030);
  // UK: Year 13 ends in summer, so UCAS goes in the October before.
  assert.equal(applyYearFor(ucatSchool, 2027, 'UK'), 2026);
  assert.equal(applyYearFor(grad, 2027, 'UK'), 2029);
});

test('dates from the checked cycle are exact; shifted ones are estimates', () => {
  const kd = { id: 'x', label: 'x', month: 9, day: 30, yearOffset: 0, kind: 'apply' as const };
  const same = resolveDate(kd, 2026, 2026);
  assert.equal(same.estimated, false);
  assert.equal(same.label, '30 Sep 2026');
  const later = resolveDate(kd, 2028, 2026);
  assert.equal(later.estimated, true);
  assert.equal(later.label, '~ 30 Sep 2028');
  const offer = resolveDate({ ...kd, month: 1, yearOffset: 1, approx: true }, 2027, 2026);
  assert.equal(offer.year, 2028);
  assert.equal(offer.label, '~ Jan 2028');
});

test('plan dedupes shared UCAT dates and sorts the timeline', () => {
  const plan = buildPlan(['unsw-bmed-md', 'monash-direct', 'auckland-mbchb'], 2027, new Date('2026-12-13'));
  const ucatWindow = plan.timeline.filter((t) => t.label.startsWith('UCAT ANZ testing window'));
  assert.equal(ucatWindow.length, 1);
  assert.deepEqual(ucatWindow[0].for.sort(), ['Monash', 'UNSW']);
  const sorted = [...plan.timeline].sort((a, b) => a.when.year - b.when.year || a.when.month - b.when.month);
  assert.deepEqual(plan.timeline.map((t) => t.when.year * 100 + t.when.month), sorted.map((t) => t.when.year * 100 + t.when.month));
  assert.ok(plan.tests.some((t) => t.test.id === 'casper'));
  assert.ok(plan.portals.some((p) => p.id === 'uac'));
  assert.ok(plan.programs.every((p) => p.checklist.length > 0));
});

test('ics export has one event per future item', () => {
  const plan = buildPlan(['jcu-mbbs'], 2027, new Date('2026-12-13'));
  const ics = toIcs(plan.timeline);
  const events = ics.split('BEGIN:VEVENT').length - 1;
  assert.equal(events, plan.timeline.filter((t) => !t.past).length);
  assert.match(ics, /DTSTART;VALUE=DATE:2027\d{4}/);
});

test('grade equivalents', () => {
  assert.equal(ibFor(96), 'about 40+ IB');
  assert.equal(ibFor(99.95), 'about 45+ IB');
  assert.equal(alevelFor(90), 'about BBB');
  assert.equal(alevelFor(99.95), 'above AAA (A* grades likely needed)');
});

test('next deadline projects forward once the checked date has passed', async () => {
  const { nextDeadline } = await import('../lib/guide/planner');
  const unsw = allPrograms().find((x) => x.program.id === 'unsw-bmed-md')!.program;
  const d = nextDeadline(unsw, new Date('2026-12-13'))!;
  assert.equal(d.year, 2027);
  assert.equal(d.estimated, true);
  const early = nextDeadline(unsw, new Date('2026-08-01'))!;
  assert.equal(early.label, '30 Sep 2026');
});

test('UK plan: UCAS in the October before Year 13 ends, UCAT (UK) that summer', () => {
  const plan = buildPlan(['edinburgh-a100'], 2027, new Date('2026-06-01'));
  const p = plan.programs[0];
  assert.equal(p.applyYear, 2026);
  assert.equal(p.startYear, 2027);
  const ucas = plan.timeline.find((t) => t.key.includes('ucas-deadline'));
  assert.ok(ucas, 'has the UCAS deadline');
  assert.equal(ucas!.when.year, 2026);
  assert.equal(ucas!.when.month, 10);
  assert.ok(plan.portals.some((x) => x.id === 'ucas'));
  assert.ok(plan.tests.some((t) => t.test.id === 'ucat-uk'));
});

test('dentistry programs: tagged, in every country, and kept off the medicine pages', async () => {
  const { courseOf } = await import('../lib/site/courses');
  const dental = allPrograms().filter(({ program }) => courseOf(program) !== 'medicine');
  for (const c of ['AU', 'NZ', 'UK'] as const) assert.ok(dental.some(({ school }) => school.country === c), `no dentistry in ${c}`);
  for (const { program } of dental) assert.ok(program.course, `${program.id} untagged`);
  // Otago dentistry has an interview but no UCAT.
  const otago = dental.find(({ program }) => program.id === 'otago-bds')!.program;
  assert.deepEqual(otago.tests, ['none']);
  // A dental-only school (Portsmouth) still has a school page.
  assert.ok(SCHOOLS.find((s) => s.id === 'portsmouth')?.programs.every((p) => courseOf(p) === 'dentistry'));
});
