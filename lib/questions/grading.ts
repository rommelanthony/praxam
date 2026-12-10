// Marks for every question format, in one place.
//
// UCAT ANZ scoring (ucat.edu.au/about-ucat-anz/scoring):
//   - VR, QR, single-answer DM: 1 mark.
//   - DM multiple-statement (Yes/No): 2 marks, 1 for partially correct.
//   - SJ: full marks for the key, "partial marks if your response is close".
//     We give 0.5 for the adjacent point on the 4-point scale.
//   - No negative marking.
//
// `allCorrect` stays strict (exact key) so XP, streaks and the existing
// `answers.is_correct` column keep their meaning. `marks` is for display
// and for scaled-score estimates.
import { gradeYesNo, isYesNo } from './yesno';

type Gradable = { subtest?: string | null; correctAnswer: string | null; choices: unknown };
export type Grade = { marks: number; maxMarks: number; allCorrect: boolean; partial: boolean };

const SJ_SCALE = ['A', 'B', 'C', 'D'];

function isSjScale(q: Gradable): boolean {
  if (q.subtest !== 'situational_judgement') return false;
  const choices = q.choices as Array<{ label: string }> | null;
  return (
    Array.isArray(choices) &&
    choices.length === 4 &&
    choices.every((c, i) => c.label === SJ_SCALE[i]) &&
    !!q.correctAnswer &&
    SJ_SCALE.includes(q.correctAnswer)
  );
}

export function gradeAnswer(q: Gradable, picked: string | null | undefined): Grade {
  if (isYesNo(q)) {
    const g = gradeYesNo(picked, q.correctAnswer!);
    return { marks: picked ? g.marks : 0, maxMarks: 2, allCorrect: !!picked && g.allCorrect, partial: !!picked && g.marks === 1 };
  }
  if (picked == null || picked === '') return { marks: 0, maxMarks: 1, allCorrect: false, partial: false };
  if (picked === q.correctAnswer) return { marks: 1, maxMarks: 1, allCorrect: true, partial: false };
  if (isSjScale(q)) {
    const d = Math.abs(SJ_SCALE.indexOf(picked) - SJ_SCALE.indexOf(q.correctAnswer!));
    if (d === 1) return { marks: 0.5, maxMarks: 1, allCorrect: false, partial: true };
  }
  return { marks: 0, maxMarks: 1, allCorrect: false, partial: false };
}
