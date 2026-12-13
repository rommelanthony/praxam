'use client';
// The student's plan (final school year, chosen programs, ticked checklist items),
// kept in localStorage so it survives reloads and is shared between the school
// cards ("Add to my plan") and the plan view. Same key as the old planner, so
// existing plans carry over.
import { useCallback, useEffect, useState } from 'react';
import { SCHOOLS } from './schools';

export const PLAN_STORE = 'pracxam.planner.v1';
const EVENT = 'pracxam-plan';

export type PlanState = { year: number; ids: string[]; done: string[] };

export function defaultYear(now = new Date()) {
  return now.getMonth() >= 10 ? now.getFullYear() + 1 : now.getFullYear();
}

const VALID = new Set(SCHOOLS.flatMap((s) => s.programs.map((p) => p.id)));

function read(): PlanState {
  try {
    const s = JSON.parse(localStorage.getItem(PLAN_STORE) ?? 'null') as Partial<PlanState> | null;
    return {
      year: typeof s?.year === 'number' ? s.year : defaultYear(),
      ids: (s?.ids ?? []).filter((id) => VALID.has(id)),
      done: s?.done ?? [],
    };
  } catch {
    return { year: defaultYear(), ids: [], done: [] };
  }
}

function write(next: PlanState) {
  localStorage.setItem(PLAN_STORE, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

export function usePlan() {
  const [state, setState] = useState<PlanState>({ year: defaultYear(), ids: [], done: [] });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const sync = () => setState(read());
    sync();
    setLoaded(true);
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const update = useCallback((fn: (s: PlanState) => PlanState) => write(fn(read())), []);

  return {
    ...state,
    loaded,
    setYear: (year: number) => update((s) => ({ ...s, year })),
    has: (id: string) => state.ids.includes(id),
    toggle: (id: string) => update((s) => ({ ...s, ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
    add: (ids: string[]) => update((s) => ({ ...s, ids: [...new Set([...s.ids, ...ids.filter((i) => VALID.has(i))])] })),
    clear: () => update((s) => ({ ...s, ids: [] })),
    toggleDone: (k: string) => update((s) => ({ ...s, done: s.done.includes(k) ? s.done.filter((x) => x !== k) : [...s.done, k] })),
  };
}

export type Plan = ReturnType<typeof usePlan>;
