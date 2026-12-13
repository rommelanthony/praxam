'use client';
// The student's plan (final school year, chosen programs, ticked checklist items).
// Always kept in localStorage so the planner works without an account. When the
// student is signed in it is also saved to their account (/api/pathway-plan) so
// it follows them across devices; the browser copy is pulled in on first sign-in.
// Same localStorage key as the old planner, so existing plans carry over.
import { useCallback, useEffect, useState } from 'react';
import { reconcile, sanitizePlan, type PlanData } from './planSync';

export const PLAN_STORE = 'pracxam.planner.v1';
const LINK_STORE = 'pracxam.planner.account'; // user id this browser's copy is linked to
const EVENT = 'pracxam-plan';

export type PlanState = PlanData;
export type SyncStatus = 'checking' | 'local' | 'saving' | 'saved' | 'error';

export function defaultYear(now = new Date()) {
  return now.getMonth() >= 10 ? now.getFullYear() + 1 : now.getFullYear();
}

function read(): PlanState {
  try {
    return sanitizePlan(JSON.parse(localStorage.getItem(PLAN_STORE) ?? 'null')) ?? { year: defaultYear(), ids: [], done: [] };
  } catch {
    return { year: defaultYear(), ids: [], done: [] };
  }
}

// ── Account sync: one per page, shared by every usePlan() instance ──
let status: SyncStatus = 'checking';
let started = false;
let calendarPath: string | null = null;
let pushTimer: ReturnType<typeof setTimeout> | undefined;
let changedWhileChecking = false; // e.g. a shared link added schools before the account answered

function emit() {
  window.dispatchEvent(new Event(EVENT));
}

function setStatus(s: SyncStatus) {
  status = s;
  emit();
}

async function push(plan: PlanState) {
  setStatus('saving');
  try {
    const res = await fetch('/api/pathway-plan', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(plan) });
    if (res.status === 401) return setStatus('local');
    setStatus(res.ok ? 'saved' : 'error');
  } catch {
    setStatus('error');
  }
}

function schedulePush() {
  if (status === 'checking') changedWhileChecking = true;
  if (status === 'local' || status === 'checking') return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => push(read()), 600);
}

async function startSync() {
  if (started) return;
  started = true;
  try {
    const res = await fetch('/api/pathway-plan', { cache: 'no-store' });
    if (!res.ok) return setStatus('local');
    const body = (await res.json()) as { plan: unknown; userId?: string; calendarPath?: string };
    calendarPath = body.calendarPath ?? null;
    const linked = !!body.userId && localStorage.getItem(LINK_STORE) === body.userId && !changedWhileChecking;
    const { plan, push: needsPush } = reconcile(read(), sanitizePlan(body.plan), linked);
    localStorage.setItem(PLAN_STORE, JSON.stringify(plan));
    if (body.userId) localStorage.setItem(LINK_STORE, body.userId);
    if (needsPush) await push(plan);
    else setStatus('saved');
  } catch {
    setStatus('local');
  }
}

function write(next: PlanState) {
  localStorage.setItem(PLAN_STORE, JSON.stringify(next));
  emit();
  schedulePush();
}

export function usePlan() {
  const [state, setState] = useState<PlanState>({ year: defaultYear(), ids: [], done: [] });
  const [sync, setSync] = useState<SyncStatus>('checking');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onChange = () => {
      setState(read());
      setSync(status);
    };
    onChange();
    setLoaded(true);
    window.addEventListener(EVENT, onChange);
    window.addEventListener('storage', onChange);
    startSync();
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  const update = useCallback((fn: (s: PlanState) => PlanState) => write(fn(read())), []);

  return {
    ...state,
    loaded,
    /** 'local' = signed out (browser only); 'saved'/'saving'/'error' = signed in. */
    sync,
    signedIn: sync === 'saved' || sync === 'saving' || sync === 'error',
    /** Path of the subscribable calendar feed (signed in only). */
    calendarPath: sync === 'local' || sync === 'checking' ? null : calendarPath,
    setYear: (year: number) => update((s) => ({ ...s, year })),
    has: (id: string) => state.ids.includes(id),
    toggle: (id: string) => update((s) => ({ ...s, ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
    add: (ids: string[]) => update((s) => sanitizePlan({ ...s, ids: [...s.ids, ...ids] }) ?? s),
    clear: () => update((s) => ({ ...s, ids: [] })),
    toggleDone: (k: string) => update((s) => ({ ...s, done: s.done.includes(k) ? s.done.filter((x) => x !== k) : [...s.done, k] })),
  };
}

export type Plan = ReturnType<typeof usePlan>;
