'use client';
// Typing speed drill. Two modes:
// - Copy: type a short passage for 60 s; measures net words per minute and accuracy.
// - Sprint: answer one prompt in 105 s (half of a 3.5-minute typed scenario); measures output wpm.
// Results stay in this browser (localStorage).
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { wpm } from '@/lib/casper/content';

const PASSAGES = [
  'I would start by speaking with my teammate privately, because I do not yet know why the work was late. There may be a reason I cannot see, such as illness or family pressure. I would ask how they are going, explain how the delay affects the group, and offer to help plan the remaining tasks so we can still meet the deadline together.',
  'Before deciding anything, I would want to know more about what happened. I would listen to both people, ask open questions and avoid taking sides too early. If someone was put at risk, their safety comes first. After that I would look for a fair outcome that both people could accept, and I would follow up a few days later to check it was working.',
  'One time I struggled was when I failed my first driving test. I was embarrassed and wanted to give up for a while. Instead I asked the instructor what went wrong, practised the specific skills on quiet roads, and booked a new test. I passed the second time, and I learnt that asking for honest feedback early saves time and stress.',
  'Honesty matters most when it is uncomfortable. If I made a mistake that affected someone else, I would tell the person responsible as soon as possible, explain what happened without excuses, and suggest how to fix it. Hiding a mistake might feel easier in the moment, but it damages trust and can cause more harm later on.',
];

const PROMPTS = [
  'A friend asks you to sign their name on a class attendance sheet because they are running late. What do you do and why?',
  'Describe a time you had to work with someone whose opinion was very different from yours. How did you handle it?',
  'Your manager at a part-time job asks you to tell customers a product is out of stock when it is not. How do you respond?',
  'Is it ever acceptable to break a rule to help someone? Explain your view.',
  'What would you do if you saw a classmate being left out of a group project on purpose?',
];

type Mode = 'copy' | 'sprint';
type Phase = 'ready' | 'run' | 'done';
type Best = { copy?: number; sprint?: number };
const KEY = 'pracxam.casper.typing';

export default function TypingDrill() {
  const [mode, setMode] = useState<Mode>('copy');
  const [phase, setPhase] = useState<Phase>('ready');
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<{ wpm: number; acc?: number; words: number } | null>(null);
  const [best, setBest] = useState<Best>({});
  const startRef = useRef(0);
  const textRef = useRef('');
  textRef.current = text;

  const seconds = mode === 'copy' ? 60 : 105;
  const target = mode === 'copy' ? PASSAGES[idx % PASSAGES.length] : PROMPTS[idx % PROMPTS.length];

  useEffect(() => {
    try {
      setBest(JSON.parse(localStorage.getItem(KEY) || '{}'));
    } catch {
      /* ignore */
    }
    setIdx(Math.floor(Math.random() * 20));
  }, []);

  const finish = () => {
    const elapsed = Math.max(1, Math.min(seconds, (Date.now() - startRef.current) / 1000));
    const t = textRef.current;
    let r: { wpm: number; acc?: number; words: number };
    if (mode === 'copy') {
      let correct = 0;
      for (let i = 0; i < t.length; i++) if (t[i] === target[i]) correct++;
      const acc = t.length ? correct / t.length : 0;
      r = { wpm: wpm(correct, elapsed), acc: Math.round(acc * 100), words: (t.match(/\S+/g) ?? []).length };
    } else {
      r = { wpm: wpm(t.length, elapsed), words: (t.match(/\S+/g) ?? []).length };
    }
    setResult(r);
    setPhase('done');
    setBest((b) => {
      const next = { ...b, [mode]: Math.max(b[mode] ?? 0, r.wpm) };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    if (phase !== 'run') return;
    const id = window.setInterval(() => {
      const l = seconds - (Date.now() - startRef.current) / 1000;
      setLeft(Math.max(0, l));
      if (l <= 0) {
        window.clearInterval(id);
        finishRef.current();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, seconds]);

  const onType = (v: string) => {
    if (phase === 'ready' && v.length) {
      startRef.current = Date.now();
      setLeft(seconds);
      setPhase('run');
    }
    if (phase === 'done') return;
    textRef.current = v;
    setText(v);
    if (mode === 'copy' && v.length >= target.length) setTimeout(() => finishRef.current(), 0);
  };

  const reset = (m: Mode = mode, next = true) => {
    setMode(m);
    setPhase('ready');
    setText('');
    setResult(null);
    if (next) setIdx((i) => i + 1);
  };

  const verdict = (w: number) =>
    w >= 50 ? 'Comfortable: you have time to think before you type.' : w >= 40 ? 'On target for two full answers in 3.5 minutes.' : w >= 30 ? 'Workable, but keep answers tight: lead with your action, then one reason.' : 'Below target. Practise daily and use short, plain sentences in the test.';

  return (
    <div className="container-px py-12 max-w-[860px]">
      <Link href="/app/casper" className="text-[14px] text-ink-soft hover:text-navy">← Casper-style practice</Link>
      <h1 className="text-[clamp(1.7rem,3vw,2.2rem)] font-bold text-navy mt-3 mb-2">Typing speed drill</h1>
      <p className="text-ink-soft mb-6">Typed scenarios give 3.5 minutes for two answers. Around 40 words per minute lets you write two solid answers and still think first.</p>

      <div className="inline-flex rounded-pill border border-line bg-surface p-1 mb-6" role="tablist" aria-label="Drill">
        {(['copy', 'sprint'] as Mode[]).map((m) => (
          <button key={m} role="tab" aria-selected={m === mode} onClick={() => reset(m, false)} className={`px-4 py-2 rounded-pill text-[14px] font-semibold ${m === mode ? 'bg-navy text-white' : 'text-ink-soft hover:text-navy'}`}>
            {m === 'copy' ? 'Speed test (60 s)' : 'Answer sprint (1:45)'}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-line bg-surface p-[clamp(18px,3vw,32px)]">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[14px] text-ink-muted">{mode === 'copy' ? 'Type the passage exactly. The timer starts when you type.' : 'Answer the prompt as you would in the test. The timer starts when you type.'}</span>
          <span className="font-mono text-[1.4rem] font-bold text-navy">{phase === 'run' ? `${Math.ceil(left)}s` : `${seconds}s`}</span>
        </div>
        <p className={`mb-4 leading-relaxed ${mode === 'copy' ? 'text-[17px] text-ink select-none' : 'text-[17px] font-semibold text-navy border-l-4 border-teal pl-3'}`}>
          {mode === 'copy'
            ? target.split('').map((ch, i) => (
                <span key={i} className={i < text.length ? (text[i] === ch ? 'text-teal-deep' : 'bg-[hsl(355,65%,92%)] text-red') : ''}>{ch}</span>
              ))
            : target}
        </p>
        <textarea
          value={text}
          onChange={(e) => onType(e.target.value)}
          onPaste={(e) => e.preventDefault()}
          disabled={phase === 'done'}
          spellCheck={false}
          autoComplete="off"
          rows={6}
          className="w-full rounded-md border-2 border-line focus:border-teal p-3 text-[16px] focus:outline-none"
          aria-label="Type here"
        />
        {phase === 'run' && mode === 'sprint' && <button className="btn btn-ghost mt-3" onClick={finish}>Finish early</button>}
        {phase === 'done' && result && (
          <div className="mt-4 rounded-lg bg-surface-cool p-4">
            <div className="text-[2rem] font-extrabold text-navy">{result.wpm} wpm{result.acc !== undefined && <span className="text-[1rem] font-semibold text-ink-soft"> · {result.acc}% accurate</span>}</div>
            <p className="text-ink-soft">{verdict(result.wpm)}{mode === 'sprint' ? ` You wrote ${result.words} words; aim for 60–120 per answer.` : ''}</p>
            <button className="btn btn-teal mt-3" onClick={() => reset()}>Go again</button>
          </div>
        )}
      </div>
      {(best.copy || best.sprint) && (
        <p className="mt-4 text-[14px] text-ink-muted">
          Your best on this device: {best.copy ? `${best.copy} wpm speed test` : ''}{best.copy && best.sprint ? ' · ' : ''}{best.sprint ? `${best.sprint} wpm answer sprint` : ''}
        </p>
      )}
    </div>
  );
}
