'use client';
// MMI Train: the AI check button and its result, for unpack/opening items.
import { useState } from 'react';
import type { Edition } from '@/lib/mmi/content';
import { openPaywall } from '@/components/PaywallModal';
import type { OpeningAi, TrainAi, UnpackAi } from '@/lib/mmi/train/prompts';

export type AiState = { status: 'idle' | 'loading' | 'done' | 'error'; message?: string; feedback?: TrainAi };

/** Friendly text for an AI route failure. */
export function aiErrorText(status: number, error?: string): string {
  if (status === 402) return 'AI checks are part of the Interview Pass.';
  if (status === 429) return 'You’ve used today’s AI checks. They reset over the next 24 hours.';
  if (status === 503) return 'AI feedback isn’t switched on yet.';
  if (error === 'empty') return 'Nothing to check: this answer was empty.';
  return 'The AI check didn’t work this time. Please try again.';
}

export async function postAi(body: Record<string, unknown>): Promise<{ ok: true; feedback: TrainAi; id?: string; aiLeft: number } | { ok: false; message: string }> {
  try {
    const r = await fetch('/api/mmi/drills/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = (await r.json().catch(() => ({}))) as { feedback?: TrainAi; id?: string; aiLeft?: number; error?: string };
    if (!r.ok || !j.feedback) return { ok: false, message: aiErrorText(r.status, j.error) };
    return { ok: true, feedback: j.feedback, id: j.id, aiLeft: j.aiLeft ?? 0 };
  } catch {
    return { ok: false, message: aiErrorText(0) };
  }
}

type CheckProps = {
  pro: boolean;
  kind: 'unpack' | 'opening';
  edition: Edition;
  itemId: string;
  attemptId: string | null;
  /** Unpack notes by step key, or the opening text. */
  payload: { notes: Record<string, string> } | { text: string };
  stepLabels?: Record<string, string>;
};

export function AiCheck({ pro, kind, edition, itemId, attemptId, payload, stepLabels }: CheckProps) {
  const [st, setSt] = useState<AiState>({ status: 'idle' });
  const empty = 'text' in payload ? !payload.text.trim() : !Object.values(payload.notes).some((v) => v.trim());
  if (empty) return null;

  async function run() {
    if (!pro) return openPaywall({ title: 'AI checks are part of the Interview Pass' });
    setSt({ status: 'loading' });
    const r = await postAi({ kind, edition, itemId, attemptId, ...payload });
    setSt(r.ok ? { status: 'done', feedback: r.feedback, message: `${r.aiLeft} AI check${r.aiLeft === 1 ? '' : 's'} left today.` } : { status: 'error', message: r.message });
  }

  if (st.status === 'done' && st.feedback) {
    return (
      <div className="mt-3" aria-live="polite">
        {st.feedback.kind === 'unpack' && <UnpackResult fb={st.feedback} stepLabels={stepLabels ?? {}} />}
        {st.feedback.kind === 'opening' && <OpeningResult fb={st.feedback} />}
        <p className="mt-2 text-[12.5px] text-ink-muted">AI practice feedback, not a predicted score. {st.message}</p>
      </div>
    );
  }
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <button type="button" className="btn btn-ghost min-h-[44px]" onClick={run} disabled={st.status === 'loading'}>
        {st.status === 'loading' ? 'Checking…' : 'AI check'}
        {!pro && <span className="ml-2 rounded-pill bg-violet-soft px-2 py-0.5 text-[12px] font-semibold text-violet">Pass</span>}
      </button>
      {st.status === 'error' && <span role="alert" className="text-[14px] text-amber">{st.message}</span>}
    </div>
  );
}

const VERDICT: Record<UnpackAi['steps'][number]['verdict'], { label: string; cls: string }> = {
  good: { label: 'Specific', cls: 'bg-teal-soft text-teal-deep' },
  thin: { label: 'Generic', cls: 'bg-amber-soft text-amber' },
  missing: { label: 'Missing', cls: 'bg-surface-cool text-ink-muted' },
};

function UnpackResult({ fb, stepLabels }: { fb: UnpackAi; stepLabels: Record<string, string> }) {
  return (
    <div className="rounded-md border border-line bg-surface-cool p-4 text-[14.5px] text-ink">
      <ul className="space-y-2 mb-3">
        {fb.steps.map((s) => (
          <li key={s.key} className="flex items-start gap-2">
            <span className={`shrink-0 rounded-pill px-2 py-0.5 text-[12px] font-semibold ${VERDICT[s.verdict].cls}`}>{VERDICT[s.verdict].label}</span>
            <span><strong className="text-navy">{stepLabels[s.key] ?? s.key}:</strong> {s.note}</span>
          </li>
        ))}
      </ul>
      {fb.strongest && <p className="mb-1"><strong className="text-teal-deep">Best part:</strong> {fb.strongest}</p>}
      {fb.oneFix && <p><strong className="text-navy">One fix:</strong> {fb.oneFix}</p>}
    </div>
  );
}

function OpeningResult({ fb }: { fb: OpeningAi }) {
  const checks = [
    { ok: fb.namesIssue, label: 'Names the issue' },
    { ok: fb.signposts, label: 'Signposts' },
    { ok: fb.clean, label: 'No filler' },
  ];
  return (
    <div className="rounded-md border border-line bg-surface-cool p-4 text-[14.5px] text-ink">
      <ul className="mb-2 flex flex-wrap gap-2">
        {checks.map((c) => (
          <li key={c.label} className={`rounded-pill px-2 py-0.5 text-[12.5px] font-semibold ${c.ok ? 'bg-teal-soft text-teal-deep' : 'bg-amber-soft text-amber'}`}>
            {c.ok ? '✓' : '✗'} {c.label}
          </li>
        ))}
      </ul>
      {fb.comment && <p className="mb-2">{fb.comment}</p>}
      {fb.tryInstead && <p><strong className="text-navy">Try:</strong> “{fb.tryInstead}”</p>}
    </div>
  );
}
