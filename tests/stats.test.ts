import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accuracy, paceRatio, weakestTopic, bySubtest, topicLabel } from '../lib/review/stats';

const S = [
  { subtest: 'verbal_reasoning', topic: 'tfct', attempts: 10, correct: 8, avgMs: 30000 },
  { subtest: 'verbal_reasoning', topic: 'best_answer', attempts: 6, correct: 2, avgMs: 45000 },
  { subtest: 'verbal_reasoning', topic: 'inference', attempts: 2, correct: 0, avgMs: 20000 },
  { subtest: 'verbal_reasoning', topic: 'other', attempts: 9, correct: 0, avgMs: null },
  { subtest: 'quantitative_reasoning', topic: 'ratio', attempts: 5, correct: 4, avgMs: 40000 },
];

test('accuracy and pace', () => {
  assert.equal(accuracy({ attempts: 0, correct: 0 }), null);
  assert.equal(accuracy({ attempts: 3, correct: 2 }), 67);
  assert.equal(paceRatio('verbal_reasoning', 45000), 1.5);
  assert.equal(paceRatio('verbal_reasoning', null), null);
});
test('weakest ignores small samples and untagged', () => {
  assert.equal(weakestTopic(S)?.topic, 'best_answer');
  assert.equal(weakestTopic(S, 'quantitative_reasoning')?.topic, 'ratio');
  assert.equal(weakestTopic(S, 'decision_making'), null);
});
test('roll-up by subtest weights time by attempts', () => {
  const vr = bySubtest(S).find((x) => x.subtest === 'verbal_reasoning')!;
  assert.equal(vr.attempts, 27);
  assert.equal(vr.correct, 10);
  assert.equal(vr.avgMs, Math.round((10 * 30000 + 6 * 45000 + 2 * 20000) / 18));
});
test('labels', () => {
  assert.equal(topicLabel('best_answer'), 'Best answer');
  assert.equal(topicLabel('other'), 'Untagged');
});
