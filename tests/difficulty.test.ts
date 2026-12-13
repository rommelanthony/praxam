import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bandFor } from '../lib/questions/difficulty';

const rules = { minAnswers: 30, minUsers: 15, easyAt: 0.75, hardBelow: 0.45 };

test('no band until enough answers and people', () => {
  assert.equal(bandFor({ answers: 29, users: 20, score: 0.9 }, rules), null);
  assert.equal(bandFor({ answers: 40, users: 14, score: 0.9 }, rules), null);
});
test('bands by first-attempt score', () => {
  assert.equal(bandFor({ answers: 30, users: 15, score: 0.75 }, rules), 'easy');
  assert.equal(bandFor({ answers: 30, users: 15, score: 0.6 }, rules), 'medium');
  assert.equal(bandFor({ answers: 30, users: 15, score: 0.449 }, rules), 'hard');
});
