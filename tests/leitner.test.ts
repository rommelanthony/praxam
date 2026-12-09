import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewState, isDue } from '../lib/review/leitner';

const d = (day: number) => new Date(Date.UTC(2026, 11, 1 + day));

test('never missed: not in queue', () => {
  assert.equal(reviewState([{ isCorrect: true, at: d(0) }]), null);
});
test('a miss is due straight away (box 0)', () => {
  const s = reviewState([{ isCorrect: false, at: d(0) }]);
  assert.equal(s?.box, 0);
  assert.equal(isDue(s, d(0)), true);
});
test('correct after miss moves up a box with spacing', () => {
  const s = reviewState([{ isCorrect: false, at: d(0) }, { isCorrect: true, at: d(0) }]);
  assert.equal(s?.box, 1);
  assert.equal(isDue(s, d(0)), false);
  assert.equal(isDue(s, d(1)), true);
});
test('a new miss resets to box 0', () => {
  const s = reviewState([
    { isCorrect: false, at: d(0) }, { isCorrect: true, at: d(1) }, { isCorrect: true, at: d(2) }, { isCorrect: false, at: d(5) },
  ]);
  assert.equal(s?.box, 0);
  assert.equal(s?.misses, 2);
});
test('graduates after 5 correct in a row', () => {
  const a = [{ isCorrect: false, at: d(0) }, ...[1, 2, 5, 12, 26].map((x) => ({ isCorrect: true, at: d(x) }))];
  assert.equal(reviewState(a), null);
  assert.equal(reviewState(a.slice(0, 5))?.box, 4);
});
test('order independent; unanswered (null) counts as a miss', () => {
  const s = reviewState([{ isCorrect: true, at: d(2) }, { isCorrect: null, at: d(1) }]);
  assert.equal(s?.box, 1);
});
