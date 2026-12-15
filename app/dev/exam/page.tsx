// Dev preview: Timed-mode exam runner with sample questions (no DB).
// Visit http://localhost:3000/dev/exam to check layout, navigator, flags,
// keyboard shortcuts, calculator and the review screen.
'use client';
import { useState } from 'react';
import ExamRunner, { type ExamItem } from '@/components/exam/ExamRunner';
import type { Question } from '@/db/schema';

const base = { topic: null, difficulty: null, passageTitle: null, passageId: null, explanation: null, groupExplanation: null, imageRefs: [], imageRoles: {}, source: null, flags: [], isFree: false };
const passage = 'Table: Clinic visits by month. January 1,240; February 1,180; March 1,410; April 1,355. The clinic budget is $86,000 a month.';
const QS = [
  { ...base, id: 'dev-q1', subtest: 'quantitative_reasoning', passageId: 'p1', passageTitle: 'Clinic visits', passage, stem: 'What was the mean number of visits per month?', choices: [{ label: 'A', text: '1,296' }, { label: 'B', text: '1,320' }, { label: 'C', text: '1,250' }, { label: 'D', text: '1,355' }, { label: 'E', text: '1,410' }], correctAnswer: 'A' },
  { ...base, id: 'dev-q2', subtest: 'quantitative_reasoning', passageId: 'p1', passageTitle: 'Clinic visits', passage, stem: 'What was the budget per visit in March, to the nearest dollar?', choices: [{ label: 'A', text: '$58' }, { label: 'B', text: '$61' }, { label: 'C', text: '$63' }, { label: 'D', text: '$69' }, { label: 'E', text: '$73' }], correctAnswer: 'B' },
  { ...base, id: 'dev-q3', subtest: 'decision_making', stem: 'Place Yes if the conclusion follows, No if it does not.', choices: [{ label: 'A', text: 'Some nurses work nights.' }, { label: 'B', text: 'All doctors work nights.' }, { label: 'C', text: 'No nurse works days.' }], correctAnswer: 'YNN' },
] as unknown as Question[];

export default function ExamPreview() {
  const [done, setDone] = useState<ExamItem[] | null>(null);
  if (done) return <pre className="container-px py-10 text-[13px]">{JSON.stringify(done, null, 2)}</pre>;
  return <ExamRunner title="Quantitative Reasoning · Timed" subtest="quantitative_reasoning" questions={QS} timeLimitS={130} onSubmit={(items) => setDone(items)} reportSource="timed" />;
}
