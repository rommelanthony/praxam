import type { Rng } from './types';

// Small seeded PRNG (mulberry32) so generators are testable and repeatable.
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const int = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
export const pick = <T,>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];

export function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Shuffle the correct option in with the distractors; returns options + key. */
export function withKey(rng: Rng, correct: string, distractors: string[]): { options: string[]; answerIndex: number } {
  const uniq = Array.from(new Set(distractors.filter((d) => d !== correct)));
  const options = shuffle(rng, [correct, ...uniq.slice(0, 3)]);
  return { options, answerIndex: options.indexOf(correct) };
}

export const round = (n: number, dp = 0) => {
  const f = 10 ** dp;
  return Math.round((n + Number.EPSILON) * f) / f;
};

/** 12,345.6 style with up to dp decimals, trailing zeros dropped. */
export const fmt = (n: number, dp = 2) =>
  round(n, dp).toLocaleString('en-GB', { maximumFractionDigits: dp });

export const money = (n: number) =>
  '$' + round(n, 2).toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(round(n, 2)) ? 0 : 2, maximumFractionDigits: 2 });
