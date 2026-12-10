// Subtests that are part of the current UCAT. Abstract Reasoning was removed
// from UCAT (UK and ANZ) from the 2025 sitting onwards, so it is hidden from
// the product. AR rows stay in the database (never hard-delete) and keep their
// labels so past results still render.
export const ACTIVE_SUBTESTS = [
  'verbal_reasoning',
  'decision_making',
  'quantitative_reasoning',
  'situational_judgement',
] as const;

export const RETIRED_SUBTESTS = ['abstract_reasoning'] as const;

export function isActiveSubtest(subtest: string): boolean {
  return (ACTIVE_SUBTESTS as readonly string[]).includes(subtest);
}
