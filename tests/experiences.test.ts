import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanPlan, type Activity } from '../lib/experiences/types';
import { OPPORTUNITIES, oppsFor } from '../lib/experiences/opportunities';
import { duration, monthsBetween, overall, portfolioTips, scoreQualities, suggestFor } from '../lib/experiences/score';
import { cleanReview, reviewPrompt } from '../lib/experiences/review';
import { cleanStory } from '../lib/mmi/train/stories';

const NOW = '2026-12';
const act = (o: Partial<Activity>): Activity => ({ id: 'a1', title: 'Aged care visits', org: '', category: 'aged_care', status: 'doing', start: '2025-12', end: '', hoursPerWeek: 2, role: 'member', people: true, qualities: [], notes: '', ...o });

test('months and duration', () => {
  assert.equal(monthsBetween('2026-01', '2026-12'), 12);
  assert.equal(monthsBetween('2025-11', '2026-02'), 4);
  assert.equal(duration(act({}), NOW), 13);
  assert.equal(duration(act({ status: 'planned', start: '', end: '' }), NOW), 6);
});

test('cleanPlan bounds input and drops junk', () => {
  const p = cleanPlan({ region: 'vic', age: 17, activities: [act({}), act({}), { id: 'x' }, act({ id: 'b', hoursPerWeek: 999, category: 'nope' as never, qualities: ['empathy', 'bogus' as never] })] });
  assert.equal(p.region, 'vic');
  assert.equal(p.activities.length, 2, 'duplicate id and untitled row dropped');
  assert.equal(p.activities[1].hoursPerWeek, 40);
  assert.equal(p.activities[1].category, 'other');
  assert.deepEqual(p.activities[1].qualities, ['empathy']);
  assert.equal(cleanPlan(null).activities.length, 0);
  assert.equal(cleanPlan({ region: 'mars', age: 3 }).region, '');
});

test('a year of weekly people-facing aged care is strong for empathy', () => {
  const s = scoreQualities([act({})], NOW);
  const e = s.find((x) => x.key === 'empathy')!;
  assert.equal(e.band, 'strong');
  assert.equal(s.find((x) => x.key === 'leadership')!.band, 'gap');
});

test('planned activities only count "with plans"', () => {
  const s = scoreQualities([act({ status: 'planned', start: '', end: '' })], NOW);
  const e = s.find((x) => x.key === 'empathy')!;
  assert.equal(e.score, 0);
  assert.ok(e.withPlans > 0);
});

test('depth beats a long list', () => {
  const many = Array.from({ length: 5 }, (_, i) => act({ id: `s${i}`, title: `Day ${i}`, start: '2026-11', end: '2026-11', hoursPerWeek: 1, people: false }));
  const tips = portfolioTips(many, new Set(), NOW).map((t) => t.id);
  assert.ok(tips.includes('short'));
  assert.ok(tips.includes('people'));
  assert.ok(tips.includes('long'));
  const good = portfolioTips([act({ role: 'lead' })], new Set(['a1']), NOW);
  assert.ok(good.some((t) => t.id === 'long' && t.tone === 'good'));
  assert.ok(good.some((t) => t.id === 'journal' && t.tone === 'good'));
  assert.equal(overall(scoreQualities([], NOW)).strong, 0);
});

test('suggestions fill gaps, respect region and age, skip ones already added', () => {
  const acts = [act({ from: 'acvvs' })];
  const s = scoreQualities(acts, NOW);
  const ideas = suggestFor(s, acts, 'nz-north', 16, 50);
  assert.ok(ideas.length > 0);
  assert.ok(ideas.every((o) => o.where === 'nz' || (Array.isArray(o.where) && o.where.includes('nz-north'))));
  assert.ok(!ideas.some((o) => o.minAge && o.minAge > 16));
  assert.ok(!suggestFor(s, acts, 'vic', null, 50).some((o) => o.id === 'acvvs'));
});

test('opportunities: unique ids, https sources, every region has ideas', () => {
  const ids = new Set(OPPORTUNITIES.map((o) => o.id));
  assert.equal(ids.size, OPPORTUNITIES.length);
  for (const o of OPPORTUNITIES) assert.match(o.url, /^https:\/\//);
  for (const r of ['nsw', 'vic', 'qld', 'wa', 'sa', 'tas', 'act', 'nt', 'nz-north', 'nz-south', 'uk-eng', 'uk-sco', 'uk-wal', 'uk-ni'] as const) assert.ok(oppsFor(r).length >= 5, r);
});

test('AI review: prompt carries activities, cleaner bounds output', () => {
  const plan = cleanPlan({ region: 'nsw', age: 17, activities: [act({ notes: 'Play cards with residents' })] });
  const p = reviewPrompt(plan, [{ title: 'Mrs B', activity: 'Aged care visits', filled: 3 }], NOW);
  assert.match(p, /Aged care visits/);
  assert.match(p, /Australia/);
  const r = cleanReview({ summary: 'Good.', strengths: ['a', 'b', 'c', 'd'], gaps: [{ quality: 'Leadership', why: 'none', idea: 'x' }], questions: [], nextStep: 'Do it' });
  assert.equal(r.strengths.length, 3);
  assert.throws(() => cleanReview({}));
});

test('story bank keeps a safe activity link', () => {
  const valid = new Set(['team']);
  assert.equal(cleanStory({ title: 'x', experienceId: 'abc123' }, valid)?.experienceId, 'abc123');
  assert.equal(cleanStory({ title: 'x', experienceId: 'bad id;' }, valid)?.experienceId, null);
  assert.equal(cleanStory({ title: 'x' }, valid)?.experienceId, null);
});

test('under-18s are not shown uni-only ideas; two activities are not "well rounded"', () => {
  const s = scoreQualities([], NOW);
  assert.ok(!suggestFor(s, [], 'nsw', 17, 50).some((o) => o.uni));
  assert.ok(suggestFor(s, [], 'nsw', 20, 50).some((o) => o.uni));
  const all = scoreQualities([], NOW).map((q) => ({ ...q, band: 'strong' as const }));
  assert.equal(overall(all, 2).label, 'Good base');
  assert.equal(overall(all, 3).label, 'Well rounded');
});

test('UK regions get UK ideas only, and UK rules', async () => {
  const { rulesFor } = await import('../lib/experiences/opportunities');
  const eng = oppsFor('uk-eng');
  assert.ok(eng.every((o) => o.where === 'uk' || (Array.isArray(o.where) && o.where.includes('uk-eng'))));
  assert.ok(!eng.some((o) => o.id === 'stjohn-au' || o.id === 'stjohn-nz'));
  assert.ok(oppsFor('nsw').every((o) => o.where !== 'uk'));
  assert.match(rulesFor('uk-sco').map((r) => r.body).join(' '), /PVG/);
  assert.match(rulesFor('vic').map((r) => r.body).join(' '), /Working With Children/);
});
