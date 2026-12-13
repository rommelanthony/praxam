'use client';
// Experience planner (/pathway/experiences): the student's activities, a
// strength score for each quality schools look for, the gaps, local ideas to
// fill them, and links into the STAR journal (the MMI story bank).
// Works without an account (browser copy); sign in to save and journal.
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { CATEGORIES, QUALITIES, REGIONS, ACTIVITY_LIMIT, newId, type Activity, type CategoryKey, type QualityKey, type RegionKey } from '@/lib/experiences/types';
import { OPPORTUNITIES, OPPS_LAST_CHECKED, rulesFor, oppsFor, type Opportunity } from '@/lib/experiences/opportunities';
import { duration, hours, overall, portfolioTips, qualitiesOf, scoreQualities, suggestFor, ym } from '@/lib/experiences/score';
import type { ExperienceReview } from '@/lib/experiences/review';
import { useExperiences } from '@/lib/experiences/useExperiences';

const link = 'underline decoration-line-strong underline-offset-2 hover:decoration-navy';
const input = 'w-full min-h-[44px] rounded-md border border-line-strong bg-surface px-3 text-[15px] text-ink focus:outline-none focus:shadow-glow focus:border-teal';
const qLabel = (k: QualityKey) => QUALITIES.find((q) => q.key === k)?.label ?? k;
const STATUS: Record<Activity['status'], { label: string; cls: string }> = {
  done: { label: 'Done', cls: 'bg-navy-soft text-navy' },
  doing: { label: 'Doing now', cls: 'bg-teal-soft text-teal-deep' },
  planned: { label: 'Planned', cls: 'bg-amber-soft text-amber' },
};
const BAND = { strong: 'bg-teal', developing: 'bg-amber', gap: 'bg-red' } as const;
const BAND_LABEL = { strong: 'Strong', developing: 'Developing', gap: 'Gap' } as const;

type Draft = Omit<Activity, 'id'> & { id?: string };
const blank = (): Draft => ({ title: '', org: '', category: 'community', status: 'doing', start: ym(), end: '', hoursPerWeek: 2, role: 'member', people: false, qualities: [], notes: '' });

export default function ExperiencePlanner() {
  const { plan, loaded, signedIn, sync, journal, update } = useExperiences();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [filter, setFilter] = useState<QualityKey | ''>('');
  const [review, setReview] = useState<{ status: 'idle' | 'loading' } | { status: 'error'; message: string } | { status: 'done'; data: ExperienceReview }>({ status: 'idle' });

  const acts = plan.activities;
  const scores = useMemo(() => scoreQualities(acts), [acts]);
  const journalled = useMemo(() => new Set(journal.map((j) => j.experienceId).filter((x): x is string => !!x)), [journal]);
  const tips = useMemo(() => portfolioTips(acts, journalled), [acts, journalled]);
  const ideas = useMemo(() => suggestFor(scores, acts, plan.region, plan.age), [scores, acts, plan.region, plan.age]);
  const sum = overall(scores, acts.filter((a) => a.status !== 'planned').length);
  const list = useMemo(() => oppsFor(plan.region).filter((o) => !filter || o.qualities.includes(filter)), [plan.region, filter]);

  function saveDraft() {
    if (!draft || !draft.title.trim()) return;
    const a: Activity = { ...draft, id: draft.id ?? newId(), title: draft.title.trim().slice(0, 80) };
    update((p) => ({ ...p, activities: draft.id ? p.activities.map((x) => (x.id === a.id ? a : x)) : [a, ...p.activities].slice(0, ACTIVITY_LIMIT) }));
    setDraft(null);
  }

  function addOpp(o: Opportunity) {
    if (acts.length >= ACTIVITY_LIMIT) return;
    const cat = CATEGORIES.find((c) => c.key === o.category);
    const a: Activity = { id: newId(), title: o.name, org: '', category: o.category, status: 'planned', start: '', end: '', hoursPerWeek: 2, role: 'member', people: !!cat?.people, qualities: o.qualities, notes: '', from: o.id };
    update((p) => ({ ...p, activities: [a, ...p.activities] }));
  }

  async function runReview() {
    setReview({ status: 'loading' });
    const r = await fetch('/api/experiences/review', { method: 'POST' }).catch(() => null);
    const j = (await r?.json().catch(() => ({}))) as { review?: ExperienceReview; error?: string; cap?: number };
    if (r?.ok && j.review) return setReview({ status: 'done', data: j.review });
    const message =
      j.error === 'pro_only' ? 'AI review comes with the Interview Pass.' :
      j.error === 'ai_daily_cap' ? `You’ve used today’s ${j.cap ?? ''} AI checks. Try again tomorrow.` :
      j.error === 'empty' ? 'Add an activity first.' :
      j.error === 'not_configured' ? 'AI review isn’t switched on yet.' :
      'The review didn’t work this time. Please try again.';
    setReview({ status: 'error', message });
  }

  if (!loaded) return <div className="panel p-6 text-ink-muted">Loading…</div>;

  return (
    <div className="space-y-10">
      {/* Who and where */}
      <div className="flex flex-wrap items-end gap-4">
        <label className="text-[14.5px] text-ink-soft">
          Where you live
          <select value={plan.region} onChange={(e) => update((p) => ({ ...p, region: e.target.value as RegionKey | '' }))} className={`${input} mt-1 font-semibold min-w-[220px]`}>
            <option value="">Choose…</option>
            {REGIONS.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
          </select>
        </label>
        <label className="text-[14.5px] text-ink-soft">
          Your age
          <input type="number" min={12} max={60} value={plan.age ?? ''} onChange={(e) => update((p) => ({ ...p, age: e.target.value ? Math.round(Number(e.target.value)) : null }))} className={`${input} mt-1 w-[110px] font-semibold`} />
        </label>
        <p className="text-[13.5px] text-ink-muted pb-2.5" aria-live="polite">
          {signedIn === false ? (
            <>Saved in this browser. <Link href="/sign-in?next=/pathway/experiences" className={link}>Sign in free</Link> to keep it on any device and write STAR journal entries.</>
          ) : sync === 'saving' ? 'Saving…' : sync === 'error' ? 'Couldn’t save to your account. Your browser copy is safe.' : signedIn ? 'Saved to your account.' : ''}
        </p>
      </div>

      {/* Strength and gaps */}
      <section aria-labelledby="strength">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
          <h2 id="strength" className="text-[1.35rem] font-semibold text-navy">How strong are your experiences?</h2>
          <span className="text-[14px] text-ink-muted">{sum.label} · {sum.strong} of 7 strong{sum.gaps ? ` · ${sum.gaps} gap${sum.gaps === 1 ? '' : 's'}` : ''}</span>
        </div>
        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3 panel p-5">
          {scores.map((s) => (
            <li key={s.key}>
              <div className="flex items-baseline justify-between gap-2 text-[14.5px]">
                <span className="font-semibold text-navy" title={QUALITIES.find((q) => q.key === s.key)?.what}>{s.label}</span>
                <span className="num text-[12.5px] text-ink-muted">{BAND_LABEL[s.band]} · {s.score}{s.withPlans > s.score ? ` → ${s.withPlans} with plans` : ''}</span>
              </div>
              <div className="relative mt-1 h-2 rounded-full bg-surface-cool overflow-hidden" role="img" aria-label={`${s.label}: ${s.score} out of 100${s.withPlans > s.score ? `, ${s.withPlans} with planned activities` : ''}`}>
                <div className="absolute inset-y-0 left-0 bg-line-strong" style={{ width: `${s.withPlans}%` }} />
                <div className={`absolute inset-y-0 left-0 ${BAND[s.band]}`} style={{ width: `${s.score}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="text-[13px] text-ink-muted mt-2">Scored from how long you’ve kept each activity going, the hours, and whether you led or worked face to face with people. Planned activities show in grey until you start them.</p>
        <ul className="mt-4 space-y-2">
          {tips.map((t) => (
            <li key={t.id} className={`rounded-md px-4 py-3 text-[14.5px] ${t.tone === 'good' ? 'bg-teal-soft text-ink' : 'bg-amber-soft text-ink'}`}>
              <span className="font-semibold mr-1">{t.tone === 'good' ? 'Strength:' : 'Next:'}</span>{t.text}
            </li>
          ))}
        </ul>
      </section>

      {/* Ideas for gaps */}
      {ideas.length > 0 && (
        <section aria-labelledby="ideas">
          <h2 id="ideas" className="text-[1.35rem] font-semibold text-navy mb-1">Ideas to fill your gaps{plan.region ? ` near you` : ''}</h2>
          {!plan.region && <p className="text-[14px] text-ink-muted mb-3">Choose where you live to see local ones first.</p>}
          <ul className="grid md:grid-cols-2 gap-3 mt-3">
            {ideas.map((o) => <OppCard key={o.id} o={o} fills={o.fills} onAdd={() => addOpp(o)} added={acts.some((a) => a.from === o.id)} />)}
          </ul>
        </section>
      )}

      {/* Activities */}
      <section aria-labelledby="acts">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
          <h2 id="acts" className="text-[1.35rem] font-semibold text-navy">My activities</h2>
          {!draft && <button type="button" className="btn btn-teal" onClick={() => setDraft(blank())} disabled={acts.length >= ACTIVITY_LIMIT}>Add an activity</button>}
        </div>
        {draft && <ActivityForm draft={draft} setDraft={setDraft} onSave={saveDraft} onCancel={() => setDraft(null)} />}
        {!acts.length && !draft && <p className="panel p-5 text-ink-soft">Nothing yet. Add what you already do, or pick an idea above. Sport, music, a part-time job and caring for family all count.</p>}
        <ul className="space-y-3">
          {acts.map((a) => {
            const entries = journal.filter((j) => j.experienceId === a.id);
            return (
              <li key={a.id} className="panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[1.05rem] font-semibold text-navy">{a.title}{a.org && <span className="font-normal text-ink-soft"> · {a.org}</span>}</h3>
                    <p className="text-[13.5px] text-ink-muted mt-0.5">
                      <span className={`rounded-pill px-2 py-0.5 text-[12px] font-semibold mr-2 ${STATUS[a.status].cls}`}>{STATUS[a.status].label}</span>
                      {CATEGORIES.find((c) => c.key === a.category)?.label} · ~{duration(a)} months · {a.hoursPerWeek} h/week (~{hours(a)} h){a.role === 'lead' ? ' · Lead role' : ''}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" className="btn btn-ghost min-h-[44px]" onClick={() => setDraft({ ...a })}>Edit</button>
                    <button type="button" className="btn btn-ghost min-h-[44px]" onClick={() => update((p) => ({ ...p, activities: p.activities.filter((x) => x.id !== a.id) }))}>Remove</button>
                  </div>
                </div>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {qualitiesOf(a).map((q) => <li key={q} className="rounded-pill bg-surface-cool px-2 py-0.5 text-[12.5px] text-navy">{qLabel(q)}</li>)}
                </ul>
                {a.notes && <p className="mt-2 text-[14.5px] text-ink-soft whitespace-pre-wrap">{a.notes}</p>}
                {a.status !== 'planned' && (
                  <div className="mt-3 border-t border-line pt-3 text-[14px] flex flex-wrap items-center gap-3">
                    {entries.length ? (
                      <span className="text-teal-deep">STAR journal: {entries.map((e) => `${e.title} (${e.filled}/4)`).join(', ')}</span>
                    ) : (
                      <span className="text-ink-muted">No STAR journal entry yet.</span>
                    )}
                    {signedIn ? (
                      <Link href={`/app/interview/train/stories?activity=${a.id}`} className={`${link} text-navy font-semibold`}>{entries.length ? 'Add another entry' : 'Write it up (STAR)'}</Link>
                    ) : (
                      <Link href="/sign-in?next=/pathway/experiences" className={`${link} text-navy`}>Sign in to journal</Link>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* AI review */}
      <section aria-labelledby="ai" className="rounded-lg border border-line-strong bg-surface p-5">
        <h2 id="ai" className="text-[1.15rem] font-semibold text-navy">
          AI review of your experiences <span className="ml-1 rounded-pill bg-violet-soft px-2 py-0.5 text-[12px] font-semibold text-violet align-middle">Interview Pass</span>
        </h2>
        <p className="text-[14.5px] text-ink-soft mt-1 max-w-[70ch]">An interviewer’s read of your plan: what stands out, what looks thin, and the questions your activities could answer. It only uses what you wrote.</p>
        {signedIn ? (
          <button type="button" className="btn btn-navy mt-3" onClick={runReview} disabled={review.status === 'loading' || !acts.length}>{review.status === 'loading' ? 'Reviewing…' : review.status === 'done' ? 'Review again' : 'Review my experiences'}</button>
        ) : (
          <Link href="/sign-in?next=/pathway/experiences" className="btn btn-outline mt-3">Sign in to use</Link>
        )}
        {review.status === 'error' && <p role="alert" className="mt-3 text-[14px] text-amber">{review.message}</p>}
        {review.status === 'done' && <ReviewView r={review.data} />}
      </section>

      {/* All opportunities */}
      <section aria-labelledby="find">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
          <h2 id="find" className="text-[1.35rem] font-semibold text-navy">Find opportunities{plan.region ? ` in ${REGIONS.find((r) => r.key === plan.region)?.label}` : ''}</h2>
          <label className="text-[14px] text-ink-soft flex items-center gap-2">
            Builds
            <select value={filter} onChange={(e) => setFilter(e.target.value as QualityKey | '')} className="rounded-md border border-line-strong bg-surface px-2.5 py-1.5 text-[14.5px]">
              <option value="">Any quality</option>
              {QUALITIES.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}
            </select>
          </label>
        </div>
        <ul className="grid md:grid-cols-2 gap-3">
          {list.map((o) => <OppCard key={o.id} o={o} onAdd={() => addOpp(o)} added={acts.some((a) => a.from === o.id)} />)}
        </ul>
        <p className="text-[13px] text-ink-muted mt-3">
          {OPPORTUNITIES.length} hand-picked ideas, last checked {OPPS_LAST_CHECKED}. Each links to the organisation’s own page; ages, checks and intakes change, so read it before you apply.
          Know a good one? <a href="mailto:hello@pracxam.com?subject=Experience%20idea" className={link}>Tell us</a>.
        </p>
      </section>

      <section aria-labelledby="rules">
        <h2 id="rules" className="text-[1.35rem] font-semibold text-navy mb-3">Good to know</h2>
        <dl className="grid md:grid-cols-2 gap-3">
          {rulesFor(plan.region).map((r) => (
            <div key={r.title} className="panel p-4">
              <dt className="font-semibold text-navy">{r.title}</dt>
              <dd className="text-[14.5px] text-ink-soft mt-1 leading-relaxed">{r.body}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

function OppCard({ o, fills, onAdd, added }: { o: Opportunity; fills?: QualityKey[]; onAdd: () => void; added: boolean }) {
  return (
    <li className="panel p-4 flex flex-col">
      <div className="flex items-start justify-between gap-2">
        <a href={o.url} target="_blank" rel="noopener noreferrer" className={`font-semibold text-navy ${link}`}>{o.name}</a>
        {Array.isArray(o.where) && <span className="shrink-0 rounded-pill bg-mark px-2 py-0.5 text-[11.5px] font-semibold text-navy">Local</span>}
      </div>
      <p className="text-[14.5px] text-ink-soft mt-1">{o.what}</p>
      <p className="text-[13.5px] text-ink-muted mt-1">{o.minAge ? `${o.minAge}+. ` : ''}{o.uni ? 'For uni students. ' : ''}{o.catch}</p>
      <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] text-teal-deep">{fills?.length ? `Fills: ${fills.map(qLabel).join(', ')}` : o.qualities.map(qLabel).join(' · ')}</span>
        <button type="button" className="btn btn-outline !py-1.5 !px-3 text-[14px]" onClick={onAdd} disabled={added}>{added ? 'In my plan' : 'Add to plan'}</button>
      </div>
    </li>
  );
}

function ActivityForm({ draft, setDraft, onSave, onCancel }: { draft: Draft; setDraft: (d: Draft) => void; onSave: () => void; onCancel: () => void }) {
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft({ ...draft, [k]: v });
  const cat = CATEGORIES.find((c) => c.key === draft.category);
  const qs = draft.qualities.length ? draft.qualities : cat?.qualities ?? [];
  return (
    <form className="mb-4 rounded-lg border-2 border-navy bg-surface p-5 grid gap-4" onSubmit={(e) => { e.preventDefault(); onSave(); }}>
      <h3 className="text-[1.1rem] font-semibold text-navy">{draft.id ? 'Edit activity' : 'New activity'}</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="text-[14.5px] font-semibold text-navy">What is it?
          <input className={`${input} mt-1 font-normal`} value={draft.title} maxLength={80} placeholder="For example: Weekend aged care visits" onChange={(e) => set('title', e.target.value)} required />
        </label>
        <label className="text-[14.5px] font-semibold text-navy">Where or who with? <span className="font-normal text-ink-muted">· optional</span>
          <input className={`${input} mt-1 font-normal`} value={draft.org} maxLength={80} onChange={(e) => set('org', e.target.value)} />
        </label>
        <label className="text-[14.5px] font-semibold text-navy">Type
          <select className={`${input} mt-1 font-normal`} value={draft.category} onChange={(e) => { const c = CATEGORIES.find((x) => x.key === e.target.value); setDraft({ ...draft, category: e.target.value as CategoryKey, qualities: [], people: c?.people ?? draft.people }); }}>
            {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </label>
        <label className="text-[14.5px] font-semibold text-navy">Status
          <select className={`${input} mt-1 font-normal`} value={draft.status} onChange={(e) => set('status', e.target.value as Activity['status'])}>
            <option value="doing">Doing now</option>
            <option value="done">Done</option>
            <option value="planned">Planned</option>
          </select>
        </label>
        <label className="text-[14.5px] font-semibold text-navy">Started (or will start)
          <input type="month" className={`${input} mt-1 font-normal`} value={draft.start} onChange={(e) => set('start', e.target.value)} />
        </label>
        <label className="text-[14.5px] font-semibold text-navy">Finished <span className="font-normal text-ink-muted">· blank if ongoing</span>
          <input type="month" className={`${input} mt-1 font-normal`} value={draft.end} onChange={(e) => set('end', e.target.value)} />
        </label>
        <label className="text-[14.5px] font-semibold text-navy">Hours a week (average)
          <input type="number" min={0} max={40} step={0.5} className={`${input} mt-1 font-normal`} value={draft.hoursPerWeek} onChange={(e) => set('hoursPerWeek', Math.min(40, Math.max(0, Number(e.target.value) || 0)))} />
        </label>
        <div className="grid gap-1 text-[14.5px] text-ink">
          <label className="flex min-h-[44px] items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={draft.role === 'lead'} onChange={(e) => set('role', e.target.checked ? 'lead' : 'member')} />I led, trained or organised others</label>
          <label className="flex min-h-[44px] items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={draft.people} onChange={(e) => set('people', e.target.checked)} />Face to face with people who needed help</label>
        </div>
      </div>
      <fieldset>
        <legend className="text-[14.5px] font-semibold text-navy mb-1">What does it show? <span className="font-normal text-ink-muted">· we’ve ticked the usual ones; change them if yours is different</span></legend>
        <div className="flex flex-wrap gap-2">
          {QUALITIES.map((q) => {
            const on = qs.includes(q.key);
            return (
              <label key={q.key} className={`flex min-h-[40px] items-center gap-2 rounded-pill border px-3 text-[14px] cursor-pointer ${on ? 'border-teal bg-teal-soft text-teal-deep' : 'border-line-strong text-ink-soft'}`}>
                <input type="checkbox" className="sr-only" checked={on} onChange={() => set('qualities', on ? qs.filter((x) => x !== q.key) : [...qs, q.key])} />
                {q.label}
              </label>
            );
          })}
        </div>
      </fieldset>
      <label className="text-[14.5px] font-semibold text-navy">Notes <span className="font-normal text-ink-muted">· what you do, a moment you remember. No names of patients or clients.</span>
        <textarea className={`${input} mt-1 font-normal py-2`} rows={3} maxLength={600} value={draft.notes} onChange={(e) => set('notes', e.target.value)} />
      </label>
      <div className="flex gap-3">
        <button type="submit" className="btn btn-teal" disabled={!draft.title.trim()}>Save activity</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function ReviewView({ r }: { r: ExperienceReview }) {
  return (
    <div className="mt-4 grid gap-4 text-[14.5px]">
      <p className="text-ink">{r.summary}</p>
      {r.strengths.length > 0 && (
        <div><h3 className="font-semibold text-navy">Stands out</h3><ul className="list-disc pl-5 text-ink-soft">{r.strengths.map((s) => <li key={s}>{s}</li>)}</ul></div>
      )}
      {r.gaps.length > 0 && (
        <div><h3 className="font-semibold text-navy">Looks thin</h3><ul className="list-disc pl-5 text-ink-soft">{r.gaps.map((g) => <li key={g.why}><strong className="text-ink">{g.quality}:</strong> {g.why} <em>Try: {g.idea}</em></li>)}</ul></div>
      )}
      {r.questions.length > 0 && (
        <div><h3 className="font-semibold text-navy">Questions your activities could answer</h3><ul className="list-disc pl-5 text-ink-soft">{r.questions.map((q) => <li key={q.question}>“{q.question}” <span className="text-ink-muted">({q.activity})</span> {q.tip}</li>)}</ul></div>
      )}
      {r.nextStep && <p className="rounded-md bg-mark/50 px-3 py-2"><strong>This month:</strong> {r.nextStep}</p>}
      <p className="text-[12.5px] text-ink-muted">AI feedback. Check it against what you know, and against each school’s own pages.</p>
    </div>
  );
}
