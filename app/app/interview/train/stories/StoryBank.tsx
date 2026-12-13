'use client';
// Story bank worksheet: write experiences as Situation / Action / Result /
// Reflection, tag them with attributes, see coverage, and tighten with AI (Pro).
import Link from 'next/link';
import { useState } from 'react';
import type { Edition } from '@/lib/mmi/content';
import { openPaywall } from '@/components/PaywallModal';
import { postAi } from '@/components/mmi/TrainAiResult';
import { missingParts, PRIVACY_NOTE, STORY_FIELDS, STORY_LIMIT, STORY_TARGET, TITLE_MAX, type StoryField } from '@/lib/mmi/train/stories';

export type StoryRow = { id: string; title: string; situation: string; action: string; result: string; reflection: string; attributes: string[]; tightened: string | null; experienceId: string | null };
type Attr = { key: string; label: string; description: string };
export type ActivityOption = { id: string; title: string };
type Draft = Omit<StoryRow, 'id' | 'tightened'> & { id?: string };

const EMPTY: Draft = { title: '', situation: '', action: '', result: '', reflection: '', attributes: [], experienceId: null };
const PART_LABEL: Record<StoryField, string> = { situation: 'situation', action: 'what you did', result: 'result', reflection: 'reflection' };

export default function StoryBank({ edition, pro, attributes, initial, activities = [], start }: { edition: Edition; pro: boolean; attributes: Attr[]; initial: StoryRow[]; activities?: ActivityOption[]; start?: ActivityOption | null }) {
  const [stories, setStories] = useState<StoryRow[]>(initial);
  // Opened from the experience planner (?activity=): start a draft linked to that activity.
  const [draft, setDraft] = useState<Draft | null>(start ? { ...EMPTY, title: start.title, experienceId: start.id } : initial.length ? null : { ...EMPTY });
  const activityTitle = (id: string | null) => (id ? activities.find((a) => a.id === id)?.title ?? null : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [tighten, setTighten] = useState<Record<string, { status: 'loading' | 'error'; message?: string } | { status: 'done'; missing: string[]; notes: string[] }>>({});
  const label = (k: string) => attributes.find((a) => a.key === k)?.label ?? k;

  const coverage = attributes.map((a) => ({ ...a, n: stories.filter((s) => s.attributes.includes(a.key)).length }));
  const gaps = coverage.filter((c) => c.n === 0);

  async function save() {
    if (!draft) return;
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/mmi/stories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) });
      const j = (await r.json().catch(() => ({}))) as { story?: StoryRow; error?: string };
      if (!r.ok || !j.story) {
        setError(j.error === 'title_required' ? 'Give the story a short title.' : j.error === 'limit' ? `You can keep up to ${STORY_LIMIT} stories. Delete one to add another.` : 'Couldn’t save. Please try again.');
        return;
      }
      const row = j.story;
      setStories((prev) => [row, ...prev.filter((s) => s.id !== row.id)]);
      setDraft(null);
    } catch {
      setError('Couldn’t save. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    const r = await fetch('/api/mmi/stories', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }).catch(() => null);
    if (r?.ok) setStories((prev) => prev.filter((s) => s.id !== id));
    setConfirmDelete(null);
  }

  async function runTighten(id: string) {
    if (!pro) return openPaywall({ title: 'AI Tighten is part of the Interview Pass' });
    setTighten((t) => ({ ...t, [id]: { status: 'loading' } }));
    const r = await postAi({ kind: 'tighten', edition, storyId: id });
    if (r.ok && r.feedback.kind === 'tighten') {
      const fb = r.feedback;
      setStories((prev) => prev.map((s) => (s.id === id ? { ...s, tightened: fb.spoken } : s)));
      setTighten((t) => ({ ...t, [id]: { status: 'done', missing: fb.missing, notes: fb.notes } }));
    } else {
      setTighten((t) => ({ ...t, [id]: { status: 'error', message: r.ok ? 'The AI check didn’t work this time.' : r.message } }));
    }
  }

  return (
    <div className="container-px py-10 max-w-[860px]">
      <Link href={`/app/interview/train?edition=${edition}`} className="text-[14px] text-teal-deep hover:underline">← Train</Link>
      <h1 className="mt-2 text-[1.8rem] font-bold text-navy">Story bank</h1>
      <p className="text-ink-soft mb-2 max-w-[66ch]">
        Interviewers ask about your own experiences. Have {STORY_TARGET} or so ready, each written as what happened, what you did, how it turned out and what you learnt. One good story can answer several questions.
      </p>
      <p className="mb-3 rounded-md bg-surface-cool p-3 text-[14px] text-ink-soft">🔒 {PRIVACY_NOTE}</p>
      <p className="mb-6 text-[14px] text-ink-soft">
        This is also your STAR journal for the <Link href="/pathway/experiences" className="text-teal-deep underline underline-offset-2">experience planner</Link>: link a story to an activity to see your gaps in one place.
      </p>

      <section className="mb-8" aria-labelledby="cov">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-2">
          <h2 id="cov" className="text-[1.15rem] font-bold text-navy">Coverage of the 8 attributes</h2>
          <span className="text-[13.5px] text-ink-muted">{stories.length} of {STORY_TARGET} stories{gaps.length ? ` · ${gaps.length} attribute${gaps.length === 1 ? '' : 's'} with no story yet` : ' · every attribute covered'}</span>
        </div>
        <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {coverage.map((c) => (
            <li key={c.key} title={c.description} className={`rounded-md border p-3 text-[14px] ${c.n ? 'border-teal bg-teal-soft' : 'border-dashed border-amber bg-amber-soft'}`}>
              <div className="font-semibold text-navy leading-snug">{c.label}</div>
              <div className={c.n ? 'text-teal-deep' : 'text-amber'}>{c.n ? `${c.n} stor${c.n === 1 ? 'y' : 'ies'}` : 'No story yet'}</div>
            </li>
          ))}
        </ul>
      </section>

      {draft ? (
        <StoryForm draft={draft} setDraft={setDraft} attributes={attributes} activities={activities} onSave={save} onCancel={() => { setDraft(null); setError(''); }} busy={busy} error={error} canCancel={stories.length > 0} />
      ) : (
        <div className="mb-6 flex flex-wrap gap-3">
          <button type="button" className="btn btn-teal" onClick={() => setDraft({ ...EMPTY, attributes: gaps.slice(0, 1).map((g) => g.key) })} disabled={stories.length >= STORY_LIMIT}>
            Add a story
          </button>
          <Link href={`/app/interview/train/personal?edition=${edition}`} className="btn btn-navy">
            Practise a personal question
            {!pro && <span className="ml-2 rounded-pill bg-violet-soft px-2 py-0.5 text-[12px] font-semibold text-violet">Pass</span>}
          </Link>
        </div>
      )}

      <ol className="space-y-4">
        {stories.map((s) => {
          const miss = missingParts(s);
          const t = tighten[s.id];
          return (
            <li key={s.id} className="rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <h3 className="text-[1.1rem] font-bold text-navy">{s.title}</h3>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn btn-ghost min-h-[44px]" onClick={() => setDraft({ ...s })}>Edit</button>
                  {confirmDelete === s.id ? (
                    <span className="flex items-center gap-2 text-[14px]">
                      Delete this story?
                      <button type="button" className="btn btn-ghost min-h-[44px] text-amber" onClick={() => remove(s.id)}>Yes, delete</button>
                      <button type="button" className="btn btn-ghost min-h-[44px]" onClick={() => setConfirmDelete(null)}>Keep</button>
                    </span>
                  ) : (
                    <button type="button" className="btn btn-ghost min-h-[44px]" onClick={() => setConfirmDelete(s.id)}>Delete</button>
                  )}
                </div>
              </div>
              {activityTitle(s.experienceId) && <p className="mb-2 text-[13.5px] text-ink-muted">From: {activityTitle(s.experienceId)}</p>}
              {s.attributes.length > 0 && (
                <ul className="mb-3 flex flex-wrap gap-2">
                  {s.attributes.map((a) => <li key={a} className="rounded-pill bg-surface-cool px-2 py-0.5 text-[12.5px] font-semibold text-navy">{label(a)}</li>)}
                </ul>
              )}
              <dl className="grid gap-2 text-[14.5px]">
                {STORY_FIELDS.map((f) => (
                  <div key={f.key}>
                    <dt className="font-semibold text-navy">{f.label}</dt>
                    <dd className={`whitespace-pre-wrap ${s[f.key] ? 'text-ink-soft' : 'text-amber italic'}`}>{s[f.key] || 'Not written yet'}</dd>
                  </div>
                ))}
              </dl>
              {miss.length > 0 && <p className="mt-2 text-[14px] text-amber">Missing: {miss.map((m) => PART_LABEL[m]).join(', ')}.</p>}

              <div className="mt-4 rounded-md bg-surface-cool p-4">
                {s.tightened ? (
                  <>
                    <div className="mb-1 text-[13px] font-semibold uppercase tracking-wider text-ink-muted">Spoken version (60–90 seconds)</div>
                    <p className="whitespace-pre-wrap text-ink">{s.tightened}</p>
                    <p className="mt-2 text-[12.5px] text-ink-muted">AI rewrite of your notes. Check every detail is true, then say it out loud in your own words.</p>
                  </>
                ) : (
                  <p className="text-[14px] text-ink-soft">Turn your notes into a 60–90 second spoken answer. The AI only uses what you wrote and never adds details.</p>
                )}
                {t?.status === 'done' && (t.missing.length > 0 || t.notes.length > 0) && (
                  <ul className="mt-2 list-disc pl-5 text-[14px] text-ink">
                    {t.missing.length > 0 && <li>Thin or missing: {t.missing.map((m) => PART_LABEL[m as StoryField] ?? m).join(', ')}.</li>}
                    {t.notes.map((n) => <li key={n}>{n}</li>)}
                  </ul>
                )}
                {t?.status === 'error' && <p role="alert" className="mt-2 text-[14px] text-amber">{t.message}</p>}
                <button type="button" className="btn btn-ghost mt-3 min-h-[44px]" onClick={() => runTighten(s.id)} disabled={t?.status === 'loading' || miss.length === 4}>
                  {t?.status === 'loading' ? 'Tightening…' : s.tightened ? 'Tighten again' : 'Tighten with AI'}
                  {!pro && <span className="ml-2 rounded-pill bg-violet-soft px-2 py-0.5 text-[12px] font-semibold text-violet">Pass</span>}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function StoryForm({ draft, setDraft, attributes, activities, onSave, onCancel, busy, error, canCancel }: {
  draft: Draft;
  setDraft: (d: Draft) => void;
  attributes: Attr[];
  activities: ActivityOption[];
  onSave: () => void;
  onCancel: () => void;
  busy: boolean;
  error: string;
  canCancel: boolean;
}) {
  return (
    <form className="mb-8 rounded-lg border-2 border-navy bg-surface p-5" onSubmit={(e) => { e.preventDefault(); onSave(); }}>
      <h2 className="text-[1.15rem] font-bold text-navy mb-3">{draft.id ? 'Edit story' : 'New story'}</h2>
      <label htmlFor="st-title" className="block font-semibold text-navy">Short title</label>
      <input
        id="st-title"
        value={draft.title}
        maxLength={TITLE_MAX}
        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        placeholder="For example: Running the junior coding club"
        className="mt-1 mb-4 w-full min-h-[44px] rounded-md border-2 border-line bg-surface px-3 text-[15px] text-ink focus:border-navy focus:outline-none"
      />
      {activities.length > 0 && (
        <>
          <label htmlFor="st-activity" className="block font-semibold text-navy">Which activity is it from? <span className="font-normal text-ink-muted">· optional</span></label>
          <select
            id="st-activity"
            value={draft.experienceId ?? ''}
            onChange={(e) => setDraft({ ...draft, experienceId: e.target.value || null })}
            className="mt-1 mb-4 w-full min-h-[44px] rounded-md border-2 border-line bg-surface px-3 text-[15px] text-ink focus:border-navy focus:outline-none"
          >
            <option value="">Not linked</option>
            {activities.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </>
      )}
      {STORY_FIELDS.map((f) => (
        <div key={f.key} className="mb-4">
          <label htmlFor={`st-${f.key}`} className="block font-semibold text-navy">{f.label} <span className="font-normal text-ink-muted">· {f.hint}</span></label>
          <textarea
            id={`st-${f.key}`}
            value={draft[f.key]}
            maxLength={f.max}
            rows={3}
            onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
            className="mt-1 w-full rounded-md border-2 border-line bg-surface p-3 text-[15px] text-ink focus:border-navy focus:outline-none"
          />
        </div>
      ))}
      <fieldset className="mb-4">
        <legend className="font-semibold text-navy mb-1">Which attributes does it show? Pick up to three.</legend>
        <div className="grid sm:grid-cols-2 gap-1">
          {attributes.map((a) => {
            const on = draft.attributes.includes(a.key);
            return (
              <label key={a.key} className="flex min-h-[44px] items-center gap-3 text-[15px] text-ink">
                <input
                  type="checkbox"
                  className="h-5 w-5"
                  checked={on}
                  disabled={!on && draft.attributes.length >= 3}
                  onChange={(e) => setDraft({ ...draft, attributes: e.target.checked ? [...draft.attributes, a.key] : draft.attributes.filter((x) => x !== a.key) })}
                />
                {a.label}
              </label>
            );
          })}
        </div>
      </fieldset>
      {error && <p role="alert" className="mb-3 text-[14px] text-amber">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-teal" disabled={busy || !draft.title.trim()}>{busy ? 'Saving…' : 'Save story'}</button>
        {canCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
