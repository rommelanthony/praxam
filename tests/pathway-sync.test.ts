import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reconcile, sanitizePlan } from '../lib/guide/planSync';
import { safeNext } from '../lib/auth/next';
import { allPrograms } from '../lib/guide/schools';

const [a, b, c] = allPrograms().map((p) => p.program.id);

test('sanitizePlan validates year, drops unknown ids and dupes', () => {
  assert.equal(sanitizePlan(null), null);
  assert.equal(sanitizePlan({ year: 1990, ids: [] }), null);
  assert.deepEqual(sanitizePlan({ year: 2027, ids: [a, a, 'nope', 5], done: ['x', 'x'] }), { year: 2027, ids: [a], done: ['x'] });
});

test('reconcile: no saved plan uploads the browser copy', () => {
  const local = { year: 2027, ids: [a], done: [] };
  assert.deepEqual(reconcile(local, null, false), { plan: local, push: true });
  assert.equal(reconcile({ year: 2027, ids: [], done: [] }, null, false).push, false);
});

test('reconcile: first sign-in merges browser copy into saved plan', () => {
  const r = reconcile({ year: 2028, ids: [b, c], done: ['g:cv'] }, { year: 2027, ids: [a, b], done: [] }, false);
  assert.deepEqual(r.plan, { year: 2027, ids: [a, b, c], done: ['g:cv'] });
  assert.equal(r.push, true);
});

test('reconcile: linked browser takes the saved plan as-is', () => {
  const server = { year: 2027, ids: [a], done: [] };
  assert.deepEqual(reconcile({ year: 2027, ids: [a, b], done: [] }, server, true), { plan: server, push: false });
});

test('safeNext only allows same-site paths', () => {
  assert.equal(safeNext('/pathway?view=plan'), '/pathway?view=plan');
  assert.equal(safeNext('//evil.com'), '/app');
  assert.equal(safeNext('/\\evil.com'), '/app');
  assert.equal(safeNext('https://evil.com'), '/app');
  assert.equal(safeNext(null), '/app');
});

test('feed ics has a name and reminders; plain download does not', async () => {
  const { buildPlan, toIcs } = await import('../lib/guide/planner');
  const plan = buildPlan([a], new Date().getFullYear() + 1);
  const feed = toIcs(plan.timeline, { name: 'Med dates' });
  assert.match(feed, /X-WR-CALNAME:Med dates/);
  assert.match(feed, /TRIGGER:-P7D/);
  assert.doesNotMatch(toIcs(plan.timeline), /VALARM/);
  assert.equal((feed.match(/BEGIN:VEVENT/g) ?? []).length, (feed.match(/END:VEVENT/g) ?? []).length);
});
