import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimateScaled, sjBandFromScaled, trimToCount, MOCK_ORDER, sectionTimeLimitS, sectionCount } from '../lib/mock/plan';

test('scaled estimate is 300–900, rounded to 10', () => {
  assert.equal(estimateScaled(0, 44), 300);
  assert.equal(estimateScaled(44, 44), 900);
  assert.equal(estimateScaled(22, 44), 600);
  assert.equal(estimateScaled(30, 44), 710);
  assert.equal(estimateScaled(0, 0), 300);
  assert.equal(estimateScaled(50, 44), 900);
});

test('trim keeps order and exact count', () => {
  const rows = Array.from({ length: 47 }, (_, i) => ({ id: `q${i}`, passageId: `p${Math.floor(i / 4)}` }));
  const t = trimToCount(rows, 44);
  assert.equal(t.length, 44);
  assert.equal(t[43].id, 'q43');
});

test('official order and timings', () => {
  assert.deepEqual(MOCK_ORDER, ['verbal_reasoning', 'decision_making', 'quantitative_reasoning', 'situational_judgement']);
  assert.equal(sectionTimeLimitS('decision_making'), 37 * 60);
  assert.equal(sectionCount('situational_judgement'), 69);
  const totalMin = MOCK_ORDER.reduce((s, x) => s + sectionTimeLimitS(x) / 60, 0);
  assert.equal(totalMin, 111);
});

test('UK SJ band estimate from the scaled estimate', () => {
  assert.equal(sjBandFromScaled(900), 1);
  assert.equal(sjBandFromScaled(780), 1);
  assert.equal(sjBandFromScaled(770), 2);
  assert.equal(sjBandFromScaled(690), 2);
  assert.equal(sjBandFromScaled(600), 3);
  assert.equal(sjBandFromScaled(590), 4);
  assert.equal(sjBandFromScaled(300), 4);
});
