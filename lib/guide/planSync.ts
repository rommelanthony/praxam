// Pure helpers for saving Pathway Planner plans to an account. No React or
// browser APIs here so they can be unit-tested and used by the API route.
import { SCHOOLS } from './schools';

export type PlanData = { year: number; ids: string[]; done: string[] };

const VALID = new Set(SCHOOLS.flatMap((s) => s.programs.map((p) => p.id)));
const MAX_DONE = 500;

/** Validate untrusted input (request body or localStorage). Returns null if unusable. */
export function sanitizePlan(input: unknown): PlanData | null {
  if (!input || typeof input !== 'object') return null;
  const o = input as Record<string, unknown>;
  const year = Number(o.year);
  if (!Number.isInteger(year) || year < 2015 || year > 2045) return null;
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.length <= 120) : []);
  return {
    year,
    ids: [...new Set(strings(o.ids))].filter((id) => VALID.has(id)),
    done: [...new Set(strings(o.done))].slice(0, MAX_DONE),
  };
}

/**
 * Decide what the plan should be after signing in.
 * - No saved plan yet: the browser copy becomes the saved plan.
 * - First sign-in on this browser (not yet linked): pull the browser copy in
 *   by merging it into the saved plan, so nothing made before signing in is lost.
 * - Already linked: the saved plan wins, so removals on another device stick.
 * `push` says whether the result differs from what is saved.
 */
export function reconcile(local: PlanData, server: PlanData | null, linked: boolean): { plan: PlanData; push: boolean } {
  if (!server) return { plan: local, push: local.ids.length > 0 || local.done.length > 0 };
  if (linked) return { plan: server, push: false };
  const ids = [...new Set([...server.ids, ...local.ids])];
  const done = [...new Set([...server.done, ...local.done])];
  const plan = { year: server.ids.length ? server.year : local.year, ids, done };
  const push = ids.length !== server.ids.length || done.length !== server.done.length || plan.year !== server.year;
  return { plan, push };
}
