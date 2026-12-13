import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AREAS, SAMPLE_REVIEW, cleanInput, cleanReview, statementPrompt, validateStatement } from '../lib/guide/statement';

const long = (n: number) => 'a'.repeat(n);

test('UCAS: three answers, 350 each, 4,000 in total', () => {
  assert.equal(validateStatement({ kind: 'ucas', text: '', answers: [long(400), long(400), long(400)] }), null);
  assert.equal(validateStatement({ kind: 'ucas', text: '', answers: [long(400), long(100), long(400)] }), 'too_short');
  assert.equal(validateStatement({ kind: 'ucas', text: '', answers: [long(2000), long(1500), long(600)] }), 'too_long');
  assert.equal(validateStatement({ kind: 'anz', text: long(100) }), 'too_short');
  assert.equal(validateStatement({ kind: 'anz', text: long(1200) }), null);
});

test('cleanInput bounds junk and keeps answers only for UCAS', () => {
  const i = cleanInput({ kind: 'nope', text: 5, answers: ['x', 'y', 'z'], limit: -3 });
  assert.equal(i.kind, 'anz');
  assert.equal(i.text, '');
  assert.equal(i.answers, undefined);
  assert.equal(i.limit, undefined);
  const u = cleanInput({ kind: 'ucas', answers: ['a', 'b', 'c'] });
  assert.deepEqual(u.answers, ['a', 'b', 'c']);
});

test('prompt carries the questions and never asks for a rewrite', () => {
  const p = statementPrompt({ kind: 'ucas', text: '', answers: ['ANS1', 'ANS2', 'ANS3'] });
  assert.match(p, /Why do you want to study this course/);
  assert.match(p, /ANS3/);
  assert.match(p, /Never rewrite the whole statement/);
});

test('cleanReview clamps scores, fills every area and caps lists', () => {
  const r = cleanReview({ summary: 'ok', scores: [{ area: AREAS[0], score: 9 }], fixes: Array(9).fill({ issue: 'x' }), cliches: Array(9).fill('c') });
  assert.equal(r.scores.length, AREAS.length);
  assert.equal(r.scores[0].score, 5);
  assert.equal(r.fixes.length, 5);
  assert.equal(r.cliches.length, 4);
  assert.throws(() => cleanReview({}));
  assert.deepEqual(cleanReview(SAMPLE_REVIEW).scores.map((s) => s.area), [...AREAS]);
});
