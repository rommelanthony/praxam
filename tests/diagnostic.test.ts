import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIAG_ORDER, DIAG_TOTAL, diagCount, diagSeconds, summarise, bandFor, type DiagGraded } from '../lib/diagnostic/ucat';
import { scoreInterview, type DiagItem } from '../lib/diagnostic/interview';
import { weekSeed } from '../lib/diagnostic/seed';

test('UCAT diagnostic covers the four current subtests only', () => {
  assert.deepEqual(DIAG_ORDER, ['verbal_reasoning', 'decision_making', 'quantitative_reasoning', 'situational_judgement']);
  assert.equal(DIAG_TOTAL, DIAG_ORDER.reduce((n, s) => n + diagCount(s), 0));
  // VR: 7 questions at 30 s = 3:30.
  assert.equal(diagSeconds('verbal_reasoning', 7), 210);
});

test('summarise: marks, bands and weakest topics', () => {
  const g = (subtest: DiagGraded['subtest'], topic: string, marks: number, maxMarks = 1, answered = true): DiagGraded =>
    ({ questionId: `${topic}${Math.random()}`, subtest, topic, marks, maxMarks, answered, timeMs: 20000 });
  const r = summarise([
    g('verbal_reasoning', 'true_false_cant_tell', 1), g('verbal_reasoning', 'true_false_cant_tell', 1),
    g('decision_making', 'syllogistic_reasoning', 0, 2), g('decision_making', 'logical_reasoning', 1),
    g('quantitative_reasoning', 'numerical_reasoning', 1), g('quantitative_reasoning', 'numerical_reasoning', 0, 1, false),
    g('situational_judgement', 'appropriateness', 0.5),
  ]);
  assert.equal(r.marks, 4.5);
  assert.equal(r.maxMarks, 8);
  assert.equal(r.weakest, 'decision_making');
  assert.equal(r.focus[0].topic, 'syllogistic_reasoning');
  assert.ok(!r.focus.some((t) => t.topic === 'true_false_cant_tell'));
  const qr = r.sections.find((s) => s.subtest === 'quantitative_reasoning')!;
  assert.equal(qr.answered, 1);
  assert.equal(bandFor(0.75), 'strength');
  assert.equal(bandFor(0.5), 'developing');
  assert.equal(bandFor(0.49), 'priority');
});

test('scoreInterview blends self-ratings with key-point coverage per skill', () => {
  const lv = { '1': 'a', '3': 'b', '5': 'c' };
  const items: DiagItem[] = [{
    id: 'x', kind: 'mmi', title: 't', scene: 's', questions: ['q'], prepS: 30, answerS: 180,
    checks: [{ text: 'p1', skills: ['ethics'] }, { text: 'p2', skills: ['ethics'] }, { text: 'p3', skills: ['comm'] }],
    rate: [{ key: 'ethics', label: 'Ethics', skill: 'ethics', levels: lv }, { key: 'comm', label: 'Comm', skill: 'comm', levels: lv }],
  }];
  const r = scoreInterview(items, { x: { text: ['one two three'], checked: [0, 1], ratings: { ethics: 5, comm: 1 }, seconds: 100 } });
  const ethics = r.skills.find((s) => s.skill === 'ethics')!;
  const comm = r.skills.find((s) => s.skill === 'comm')!;
  assert.equal(ethics.pct, 1);
  assert.equal(comm.pct, 0);
  assert.equal(r.focus[0].skill, 'comm');
  assert.equal(r.words, 3);
  assert.ok(Math.abs(r.coverage - 2 / 3) < 1e-9);
});

test('weekSeed is stable within an ISO week', () => {
  assert.equal(weekSeed(new Date('2026-12-14T00:00:00Z')), weekSeed(new Date('2026-12-20T23:00:00Z')));
  assert.notEqual(weekSeed(new Date('2026-12-14T00:00:00Z')), weekSeed(new Date('2026-12-21T00:00:00Z')));
  assert.equal(weekSeed(new Date('2027-01-01T00:00:00Z')), '2026-W53');
});
