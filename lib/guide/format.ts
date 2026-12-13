// Plain-text helpers shared by client cards and server pages.
import type { Program } from './types';

export const TEST_LABEL: Record<string, string> = { ucat: 'UCAT ANZ', gamsat: 'GAMSAT', casper: 'Casper', psychometric: 'Own online test', none: 'No test' };

/** Short score line for summaries and the compare table. */
export function scoreLine(p: Program): string {
  if (p.atar?.min !== undefined) return `ATAR ${p.atar.min}+`;
  if (p.entry === 'graduate') return 'Degree + GPA';
  if (p.timing === 'first-year') return 'First-year GPA';
  return 'No set minimum';
}

export function testsLine(p: Program): string {
  return p.tests.map((t) => TEST_LABEL[t]).join(' + ');
}

export function hasInterview(p: Program): boolean {
  return !/^No interview/i.test(p.interview);
}

