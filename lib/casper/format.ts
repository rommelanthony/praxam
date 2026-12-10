// Casper-style format constants and pure helpers. No scenario data, so client
// components can import this without bundling the scenario bank.
import type { Scenario, ScenarioFormat } from './content';

/** Official-format timings (Acuity, 2026–27 general cycle; checked 10 Dec 2026). */
export const TIMING = {
  video: { reflectS: 30, countdownS: 10, answerS: 60 },
  typed: { reflectS: 30, answerS: 210 },
  breaks: { afterVideoS: 600, midTypedS: 300 },
} as const;

export type MockKind = 'full' | 'half' | 'single';

export const MOCKS: Record<Exclude<MockKind, 'single'>, { label: string; description: string; video: number; typed: number; breaks: boolean }> = {
  full: { label: 'Full Casper-style test', description: '11 scenarios: 4 video then 7 typed, about 65–85 minutes, with optional breaks.', video: 4, typed: 7, breaks: true },
  half: { label: 'Half test', description: '5 scenarios: 2 video then 3 typed, about 30 minutes. No breaks.', video: 2, typed: 3, breaks: false },
};

/** Positions after which an optional break is offered (index of the scenario just finished). */
export function breakPoints(scenarios: Pick<Scenario, 'format'>[], kind: MockKind): Array<{ after: number; seconds: number }> {
  if (kind !== 'full') return [];
  const lastVideo = scenarios.map((s) => s.format).lastIndexOf('video');
  const out: Array<{ after: number; seconds: number }> = [];
  if (lastVideo >= 0 && lastVideo < scenarios.length - 1) out.push({ after: lastVideo, seconds: TIMING.breaks.afterVideoS });
  const midTyped = lastVideo + 4;
  if (midTyped < scenarios.length - 1) out.push({ after: midTyped, seconds: TIMING.breaks.midTypedS });
  return out;
}

export function allowedSeconds(format: ScenarioFormat): number {
  return format === 'video' ? TIMING.video.answerS : TIMING.typed.answerS;
}

export function bandOf(scores: Record<string, number>): 'Strong' | 'Competent' | 'Developing' | 'Limited' {
  const v = Object.values(scores).filter((n) => typeof n === 'number');
  if (!v.length) return 'Limited';
  const m = v.reduce((x, y) => x + y, 0) / v.length;
  return m >= 4.25 ? 'Strong' : m >= 3.25 ? 'Competent' : m >= 2.25 ? 'Developing' : 'Limited';
}

export function countWords(text: string | null | undefined): number {
  return (String(text ?? '').trim().match(/\S+/g) ?? []).length;
}

/** Words per minute from a character count (standard 5 characters = 1 word). */
export function wpm(chars: number, seconds: number): number {
  return seconds > 0 ? Math.round(chars / 5 / (seconds / 60)) : 0;
}
