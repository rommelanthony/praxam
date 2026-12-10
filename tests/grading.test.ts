import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gradeAnswer } from '../lib/questions/grading';
import { paceSeconds, timeBudgetSeconds, formatClock, hasCalculator } from '../lib/exam/pace';

const sjChoices = ['A', 'B', 'C', 'D'].map((label) => ({ label, text: label }));
const yn = ['A', 'B', 'C', 'D', 'E'].map((label) => ({ label, text: label }));

test('SJ exact = 1, adjacent = 0.5, far = 0', () => {
  const q = { subtest: 'situational_judgement', correctAnswer: 'B', choices: sjChoices };
  assert.deepEqual(gradeAnswer(q, 'B'), { marks: 1, maxMarks: 1, allCorrect: true, partial: false });
  assert.equal(gradeAnswer(q, 'A').marks, 0.5);
  assert.equal(gradeAnswer(q, 'C').marks, 0.5);
  assert.equal(gradeAnswer(q, 'D').marks, 0);
  assert.equal(gradeAnswer(q, 'C').allCorrect, false);
});

test('non-SJ adjacent gets no partial credit', () => {
  const q = { subtest: 'verbal_reasoning', correctAnswer: 'B', choices: sjChoices };
  assert.equal(gradeAnswer(q, 'C').marks, 0);
});

test('DM Yes/No 2/1/0, unanswered 0', () => {
  const q = { subtest: 'decision_making', correctAnswer: 'YNYNY', choices: yn };
  assert.equal(gradeAnswer(q, 'YNYNY').marks, 2);
  assert.equal(gradeAnswer(q, 'YNYNN').marks, 1);
  assert.equal(gradeAnswer(q, 'NNYNN').marks, 0);
  assert.equal(gradeAnswer(q, null).marks, 0);
  assert.equal(gradeAnswer(q, null).maxMarks, 2);
});

test('unanswered single-answer = 0', () => {
  assert.equal(gradeAnswer({ subtest: 'quantitative_reasoning', correctAnswer: 'A', choices: sjChoices }, null).marks, 0);
});

test('official pace', () => {
  assert.equal(paceSeconds('verbal_reasoning'), 30);
  assert.equal(timeBudgetSeconds('verbal_reasoning', 44), 22 * 60);
  assert.equal(timeBudgetSeconds('quantitative_reasoning', 36), 26 * 60);
  assert.equal(timeBudgetSeconds('situational_judgement', 69), 26 * 60);
  assert.equal(timeBudgetSeconds('decision_making', 35), 37 * 60);
  assert.equal(formatClock(65), '1:05');
  assert.equal(formatClock(-3), '0:00');
  assert.equal(hasCalculator('decision_making'), true);
  assert.equal(hasCalculator('verbal_reasoning'), false);
});
