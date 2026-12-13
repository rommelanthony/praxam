'use client';
// The experience plan: kept in localStorage so it works without an account,
// and synced to /api/experiences when signed in. Newest copy wins.
import { useCallback, useEffect, useRef, useState } from 'react';
import { cleanPlan, EMPTY_PLAN, type ExperiencePlan } from './types';

export const EXP_STORE = 'pracxam.experiences.v1';

export type JournalEntry = { id: string; title: string; experienceId: string | null; attributes: string[]; filled: number; tightened: boolean };
export type SyncState = 'local' | 'checking' | 'saved' | 'saving' | 'error';

function readLocal(): ExperiencePlan {
  try {
    return cleanPlan(JSON.parse(localStorage.getItem(EXP_STORE) ?? 'null'));
  } catch {
    return EMPTY_PLAN;
  }
}

function writeLocal(p: ExperiencePlan) {
  try {
    localStorage.setItem(EXP_STORE, JSON.stringify(p));
  } catch {
    /* storage full or blocked: the in-memory copy still works */
  }
}

async function push(p: ExperiencePlan): Promise<boolean> {
  const r = await fetch('/api/experiences', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan: p }) }).catch(() => null);
  return !!r?.ok;
}

export function useExperiences() {
  const [plan, setPlan] = useState<ExperiencePlan>(EMPTY_PLAN);
  const [loaded, setLoaded] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [sync, setSync] = useState<SyncState>('checking');
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const signed = useRef(false);

  useEffect(() => {
    const local = readLocal();
    setPlan(local);
    setLoaded(true);
    (async () => {
      const r = await fetch('/api/experiences', { cache: 'no-store' }).catch(() => null);
      if (!r || r.status === 401 || !r.ok) {
        setSignedIn(false);
        setSync('local');
        return;
      }
      signed.current = true;
      setSignedIn(true);
      const j = (await r.json().catch(() => ({}))) as { plan?: unknown };
      const server = j.plan ? cleanPlan(j.plan) : null;
      if (!server || local.updatedAt > server.updatedAt) {
        // First sign-in on this browser, or edited here since: keep this copy.
        if (local.activities.length || local.region) setSync((await push(local)) ? 'saved' : 'error');
        else setSync('saved');
      } else {
        setPlan(server);
        writeLocal(server);
        setSync('saved');
      }
      const s = await fetch('/api/mmi/stories', { cache: 'no-store' }).catch(() => null);
      if (s?.ok) setJournal(((await s.json().catch(() => ({}))) as { stories?: JournalEntry[] }).stories ?? []);
    })();
  }, []);

  const update = useCallback((fn: (p: ExperiencePlan) => ExperiencePlan) => {
    setPlan((prev) => {
      const next = { ...fn(prev), updatedAt: Date.now() };
      writeLocal(next);
      if (signed.current) {
        setSync('saving');
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(async () => setSync((await push(next)) ? 'saved' : 'error'), 800);
      }
      return next;
    });
  }, []);

  return { plan, loaded, signedIn, sync, journal, update };
}
