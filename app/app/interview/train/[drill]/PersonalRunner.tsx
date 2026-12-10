'use client';
// Drill G: "Tell us about a time…". 30 s to pick a story from your bank,
// 90 s to type the answer, then AI checks the fit and the reflection.
import Link from 'next/link';
import { useRef, useState } from 'react';
import type { Edition } from '@/lib/mmi/content';
import type { PersonalAi } from '@/lib/mmi/train/prompts';
import { PERSONAL_ANSWER_S, PERSONAL_PREP_S } from '@/lib/mmi/train/stories';
import type { DrillInfo } from '@/lib/mmi/train/types';
import { postAi } from '@/components/mmi/TrainAiResult';
import { useCountdown } from './useCountdown';

type StoryLite = { id: string; title: string; situation: string; attributes: string[] };
type Props = { drill: DrillInfo; edition: Edition; attribute: { key: string; label: string }; prompt: string; promptIdx: number; stories: StoryLite[] };
type Phase = 'ready' | 'prep' | 'answer' | 'marking' | 'done' | 'error';

const REFLECTION: Record<PersonalAi['reflection'], { label: string; ok: boolean }> = {
  real: { label: 'Real reflection', ok: true },
  generic: { label: 'Generic reflection', ok: false },
  missing: { label: 'No reflection', ok: false },
};

export default function PersonalRunner({ drill, edition, attribute, prompt, promptIdx, stories }: Props) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [storyId, setStoryId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [usedS, setUsedS] = useState(PERSONAL_ANSWER_S);
  const [fb, setFb] = useState<PersonalAi | null>(null);
  const [error, setError] = useState('');
  const started = useRef(0);
  const area = useRef<HTMLTextAreaElement>(null);
  const prepLeft = useCountdown(PERSONAL_PREP_S, phase === 'prep', () => startAnswer());
  const answerLeft = useCountdown(PERSONAL_ANSWER_S, phase === 'answer', () => finish());
  // Stories tagged with this attribute first.
  const sorted = [...stories].sort((a, b) => Number(b.attributes.includes(attribute.key)) - Number(a.attributes.includes(attribute.key)));
  const chosen = stories.find((s) => s.id === storyId) ?? null;

  function startAnswer() {
    started.current = Date.now();
    setPhase('answer');
    setTimeout(() => area.current?.focus(), 0);
  }

  function finish() {
    const used = Math.min(PERSONAL_ANSWER_S, Math.max(1, Math.round((Date.now() - started.current) / 1000)));
    setUsedS(used);
    void mark(used);
  }

  async function mark(used: number) {
    if (!text.trim()) {
      setError('Nothing to check: the answer was empty.');
      setPhase('error');
      return;
    }
    setPhase('marking');
    const r = await postAi({ kind: 'personal', edition, attribute: attribute.key, promptIdx, text, usedS: used, storyId });
    if (r.ok && r.feedback.kind === 'personal') {
      setFb(r.feedback);
      setPhase('done');
    } else {
      setError(r.ok ? 'The AI check didn’t work this time.' : r.message);
      setPhase('error');
    }
  }

  const question = (
    <div className="rounded-lg border border-line bg-surface-cool p-5 mb-5">
      <div className="text-[12.5px] font-semibold uppercase tracking-wider text-ink-muted mb-1">Personal question · {attribute.label}</div>
      <p className="text-[1.15rem] font-semibold text-navy">{prompt}</p>
    </div>
  );

  let body: React.ReactNode;
  if (phase === 'ready') {
    body = (
      <div className="rounded-lg border border-line bg-surface p-6 text-center">
        <p className="text-ink-soft mb-2">You’ll get {PERSONAL_PREP_S} seconds to read a personal question and pick an experience, then {PERSONAL_ANSWER_S} seconds to type your answer.</p>
        <p className="text-ink-soft mb-4">Use one specific example. Say what you did, what happened, and what you learnt.</p>
        {stories.length === 0 && (
          <p className="mb-4 rounded-md bg-amber-soft p-3 text-[14px] text-ink">
            Your story bank is empty. You can still answer, but it’s easier with a few stories ready. <Link className="text-teal-deep underline" href={`/app/interview/train/stories?edition=${edition}`}>Add stories</Link>
          </p>
        )}
        <button type="button" className="btn btn-teal btn-large" autoFocus onClick={() => setPhase('prep')}>Show the question</button>
      </div>
    );
  } else if (phase === 'prep') {
    body = (
      <>
        {question}
        <div className="mb-3 flex items-center justify-between rounded-md bg-navy p-4 text-white" aria-live="polite">
          <span>Pick your story… {prepLeft}s</span>
          <button type="button" className="btn" style={{ background: 'rgba(255,255,255,.12)', color: 'white' }} onClick={startAnswer}>Start answering</button>
        </div>
        {sorted.length > 0 && (
          <fieldset>
            <legend className="mb-2 font-semibold text-navy">Which experience will you use?</legend>
            <div className="grid gap-2">
              {sorted.map((s) => (
                <label key={s.id} className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-md border-2 p-3 ${storyId === s.id ? 'border-navy bg-surface' : 'border-line bg-surface'}`}>
                  <input type="radio" name="story" className="mt-1 h-5 w-5" checked={storyId === s.id} onChange={() => setStoryId(s.id)} />
                  <span>
                    <span className="font-semibold text-navy">{s.title}</span>
                    {s.attributes.includes(attribute.key) && <span className="ml-2 rounded-pill bg-teal-soft px-2 py-0.5 text-[12px] font-semibold text-teal-deep">Tagged {attribute.label}</span>}
                    {s.situation && <span className="block text-[14px] text-ink-soft">{s.situation.slice(0, 140)}{s.situation.length > 140 ? '…' : ''}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </>
    );
  } else if (phase === 'answer') {
    body = (
      <>
        {question}
        {chosen && <p className="mb-3 text-[14px] text-ink-soft">Your story: <strong className="text-navy">{chosen.title}</strong></p>}
        <div className="rounded-lg border-2 border-navy bg-surface p-4">
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="personal-answer" className="font-semibold text-navy">Your answer</label>
            <span className="rounded-pill bg-navy px-3 py-1 text-[14px] font-semibold text-white" aria-live="polite">{answerLeft}s</span>
          </div>
          <textarea id="personal-answer" ref={area} value={text} onChange={(e) => setText(e.target.value)} rows={8} maxLength={2000} className="w-full rounded-md border-2 border-line bg-surface p-3 text-[15px] text-ink focus:border-navy focus:outline-none" />
          <div className="mt-2 flex justify-end">
            <button type="button" className="btn btn-navy" onClick={finish}>Done, get feedback</button>
          </div>
        </div>
      </>
    );
  } else if (phase === 'marking') {
    body = (
      <div className="rounded-lg border border-line bg-surface p-6 text-center" aria-live="polite">
        <p className="font-semibold text-navy">Reading your answer…</p>
        <p className="text-ink-soft">This takes about 10 seconds.</p>
      </div>
    );
  } else {
    const parts = fb ? ([['situation', 'Situation'], ['action', 'What you did'], ['result', 'Result'], ['reflection', 'Reflection']] as const) : [];
    body = (
      <>
        {question}
        {phase === 'error' && (
          <div role="alert" className="mb-4 rounded-md bg-amber-soft p-4 text-ink">
            <p>{error}</p>
            {text.trim() && <button type="button" className="btn btn-teal mt-3" onClick={() => mark(usedS)}>Try again</button>}
          </div>
        )}
        {fb && (
          <div className="mb-6 rounded-lg border border-line bg-surface p-6" aria-live="polite">
            <ul className="mb-3 flex flex-wrap gap-2">
              <li className={`rounded-pill px-2 py-0.5 text-[13px] font-semibold ${fb.fits ? 'bg-teal-soft text-teal-deep' : 'bg-amber-soft text-amber'}`}>{fb.fits ? '✓' : '✗'} Example shows {attribute.label.toLowerCase()}</li>
              {parts.map(([k, l]) => (
                <li key={k} className={`rounded-pill px-2 py-0.5 text-[13px] font-semibold ${fb.parts[k] ? 'bg-teal-soft text-teal-deep' : 'bg-amber-soft text-amber'}`}>{fb.parts[k] ? '✓' : '✗'} {l}</li>
              ))}
              <li className={`rounded-pill px-2 py-0.5 text-[13px] font-semibold ${REFLECTION[fb.reflection].ok ? 'bg-teal-soft text-teal-deep' : 'bg-amber-soft text-amber'}`}>{REFLECTION[fb.reflection].label}</li>
            </ul>
            {fb.comment && <p className="text-ink mb-2">{fb.comment}</p>}
            {fb.tryInstead && <p className="text-ink"><strong className="text-navy">Try:</strong> {fb.tryInstead}</p>}
            <p className="mt-2 text-[12.5px] text-ink-muted">AI practice feedback, not a predicted score. Saved to your progress.</p>
          </div>
        )}
        <div className="mb-6 rounded-md border border-line bg-surface p-4">
          <div className="text-[13px] font-semibold uppercase tracking-wider text-ink-muted mb-1">Your answer ({usedS}s)</div>
          <p className="whitespace-pre-wrap text-ink-soft">{text || <em>No answer</em>}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={`/app/interview/train/personal?edition=${edition}`} className="btn btn-teal">Another question</a>
          <Link href={`/app/interview/train/stories?edition=${edition}`} className="btn btn-navy">Story bank</Link>
          <Link href={`/app/interview/train?edition=${edition}`} className="btn btn-ghost">Back to Train</Link>
        </div>
      </>
    );
  }

  return (
    <div className="container-px py-10 max-w-[760px]">
      <Link href={`/app/interview/train?edition=${edition}`} className="text-[14px] text-teal-deep hover:underline">← Train</Link>
      <h1 className="mt-2 text-[1.7rem] font-bold text-navy">{drill.title}</h1>
      <p className="text-ink-soft mb-6">{drill.blurb}</p>
      {body}
    </div>
  );
}
