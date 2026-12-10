'use client';
// The Casper-style sitting. Video scenarios: role + scene read aloud → optional
// 30 s reflection → for each question, 10 s countdown then 1 min recorded answer.
// Typed scenarios: optional 30 s reflection → both questions together, 3.5 min
// to type. No going back. Optional breaks in the full test.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useMmiRecorder, type RecordMode } from '@/lib/mmi/useMmiRecorder';
import { LiveTranscript, readAloud, speechRecognitionSupported, stopReading } from '@/lib/mmi/speech';
import { TIMING, breakPoints, countWords, type MockKind } from '@/lib/casper/format';
import type { Scenario as FullScenario } from '@/lib/casper/content';

type Scenario = Pick<FullScenario, 'id' | 'format' | 'kind' | 'title' | 'role' | 'scene' | 'questions'>;

type Phase = 'intro' | 'check' | 'read' | 'reflect' | 'countdown' | 'resp' | 'typed' | 'break' | 'finishing';
type Answer = { text: string; durationS: number; clip: { blob: Blob; mime: string } | null };
type Props = { userId: string; kind: MockKind; label: string; scenarios: Scenario[]; serverTranscribe: boolean };

const fmt = (s: number) => {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

export default function CasperRunner({ userId, kind, label, scenarios, serverTranscribe }: Props) {
  const router = useRouter();
  const rec = useMmiRecorder();
  const hasVideo = scenarios.some((s) => s.format === 'video');
  const breaks = breakPoints(scenarios, kind);

  const [phase, setPhase] = useState<Phase>('intro');
  const [index, setIndex] = useState(0);
  const [q, setQ] = useState(0);
  const [endAt, setEndAt] = useState(0);
  const [now, setNow] = useState(0);
  const [readOn, setReadOn] = useState(true);
  const [videoMode, setVideoMode] = useState<'speak' | 'type'>('speak');
  const [typed, setTyped] = useState<[string, string]>(['', '']);
  const [live, setLive] = useState({ text: '', interim: '' });
  const [recording, setRecording] = useState(false);
  const [saved, setSaved] = useState({ done: 0, failed: 0 });
  const [startError, setStartError] = useState<string | null>(null);
  const [srSupported, setSrSupported] = useState(false);

  const attemptRef = useRef<string | null>(null);
  const tokenRef = useRef(0);
  const phaseRef = useRef<Phase>('intro');
  const endAtRef = useRef(0);
  const respStartRef = useRef(0);
  const ltRef = useRef<LiveTranscript | null>(null);
  const endingRef = useRef(false);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const answersRef = useRef<Answer[]>([]);
  const typedRef = useRef<[string, string]>(['', '']);
  const selfViewRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);

  const sc = scenarios[index];
  typedRef.current = typed;

  useEffect(() => setSrSupported(speechRecognitionSupported()), []);

  const go = useCallback((p: Phase, seconds = 0) => {
    phaseRef.current = p;
    setPhase(p);
    const e = seconds ? Date.now() + seconds * 1000 : 0;
    endAtRef.current = e;
    setEndAt(e);
    setNow(Date.now());
  }, []);

  useEffect(() => {
    const s = rec.stream.current;
    for (const v of [previewRef.current, selfViewRef.current]) {
      if (v && s && rec.mode === 'video' && v.srcObject !== s) {
        v.srcObject = s;
        void v.play().catch(() => {});
      }
    }
  }, [phase, rec.state, rec.mode, rec.stream]);

  // ---------- save (background, in order) ----------
  const saveScenario = useCallback(
    (position: number, answers: Answer[]) => {
      const attemptId = attemptRef.current!;
      queueRef.current = queueRef.current.then(async () => {
        const supabase = createClient();
        let uploadFailed = 0;
        const out = [];
        for (let i = 0; i < answers.length; i++) {
          const a = answers[i];
          let mediaPath: string | null = null;
          if (a.clip) {
            const ext = a.clip.mime.includes('mp4') ? 'mp4' : 'webm';
            const path = `${userId}/casper-${attemptId}/${position}-${i}.${ext}`;
            for (let tries = 0; tries < 3 && !mediaPath; tries++) {
              const { error } = await supabase.storage.from('mmi-recordings').upload(path, a.clip.blob, { contentType: a.clip.mime.split(';')[0], upsert: true });
              if (!error) mediaPath = path;
              else await new Promise((r) => setTimeout(r, 1000 * (tries + 1)));
            }
            if (!mediaPath) uploadFailed++;
          }
          out.push({ text: a.text, durationS: a.durationS, mediaPath, mime: a.clip?.mime ?? null, bytes: a.clip?.blob.size ?? null });
        }
        try {
          const res = await fetch('/api/casper/responses', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ attemptId, position, answers: out }),
          });
          const data = (await res.json().catch(() => ({}))) as { id?: string };
          if (!res.ok || !data.id) throw new Error('save_failed');
          void fetch('/api/casper/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ responseId: data.id }), keepalive: true }).catch(() => {});
          setSaved((s) => ({ done: s.done + 1, failed: s.failed + uploadFailed }));
        } catch {
          setSaved((s) => ({ ...s, failed: s.failed + 1 }));
        }
      });
    },
    [userId],
  );

  const finishAll = useCallback(async () => {
    go('finishing');
    await queueRef.current;
    const id = attemptRef.current;
    if (id) await fetch(`/api/casper/attempts/${id}`, { method: 'PATCH' }).catch(() => {});
    rec.close();
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    router.replace(id ? `/app/casper/results/${id}` : '/app/casper');
  }, [go, rec, router]);

  // ---------- flow ----------
  const startScenario = useCallback(
    (i: number) => {
      const token = ++tokenRef.current;
      const s = scenarios[i];
      setIndex(i);
      setQ(0);
      setTyped(['', '']);
      answersRef.current = [];
      if (s.format === 'video' && readOn) {
        go('read');
        void readAloud(`${s.role ? s.role + '. ' : ''}${s.scene.replace(/\n/g, ' ')}`, 'en-NZ').then(() => {
          if (token === tokenRef.current && phaseRef.current === 'read') go('reflect', TIMING.video.reflectS);
        });
      } else go('reflect', s.format === 'video' ? TIMING.video.reflectS : TIMING.typed.reflectS);
    },
    [go, readOn, scenarios],
  );

  const afterScenario = useCallback(
    (position: number) => {
      saveScenario(position, answersRef.current);
      if (position >= scenarios.length - 1) return void finishAll();
      const br = breaks.find((b) => b.after === position);
      if (br) go('break', br.seconds);
      else startScenario(position + 1);
    },
    [breaks, finishAll, go, saveScenario, scenarios.length, startScenario],
  );

  const startAnswering = useCallback(() => {
    stopReading();
    if (sc.format === 'typed') {
      respStartRef.current = Date.now();
      go('typed', TIMING.typed.answerS);
    } else go('countdown', TIMING.video.countdownS);
  }, [go, sc]);

  const startResp = useCallback(() => {
    respStartRef.current = Date.now();
    endingRef.current = false;
    setTyped(['', '']);
    setLive({ text: '', interim: '' });
    if (videoMode === 'speak') {
      setRecording(rec.startClip());
      if (srSupported) {
        const lt = new LiveTranscript('en-NZ', (text, interim) => setLive({ text, interim }));
        ltRef.current = lt;
        lt.start();
      }
    }
    go('resp', TIMING.video.answerS);
  }, [go, rec, srSupported, videoMode]);

  const endResp = useCallback(async () => {
    if (phaseRef.current !== 'resp' || endingRef.current) return;
    endingRef.current = true;
    const durationS = Math.min(TIMING.video.answerS, Math.round((Date.now() - respStartRef.current) / 1000));
    const clip = videoMode === 'speak' ? await rec.stopClip() : null;
    setRecording(false);
    let text = typedRef.current[0].trim();
    if (videoMode === 'speak') text = ltRef.current ? await ltRef.current.stop() : '';
    ltRef.current = null;
    answersRef.current.push({ text, durationS, clip: clip ? { blob: clip.blob, mime: clip.mime } : null });
    if (answersRef.current.length < 2) {
      setQ(1);
      go('countdown', TIMING.video.countdownS);
    } else afterScenario(index);
  }, [afterScenario, go, index, rec, videoMode]);

  const endTyped = useCallback(() => {
    if (phaseRef.current !== 'typed') return;
    phaseRef.current = 'finishing';
    const durationS = Math.min(TIMING.typed.answerS, Math.round((Date.now() - respStartRef.current) / 1000));
    answersRef.current = typedRef.current.map((t) => ({ text: t.trim(), durationS, clip: null }));
    afterScenario(index);
  }, [afterScenario, index]);

  const handlers = useRef<Record<string, () => void>>({});
  handlers.current = {
    reflect: startAnswering,
    countdown: startResp,
    resp: () => void endResp(),
    typed: endTyped,
    break: () => startScenario(index + 1),
  };
  useEffect(() => {
    if (!['reflect', 'countdown', 'resp', 'typed', 'break'].includes(phase)) return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (endAtRef.current && t >= endAtRef.current) {
        endAtRef.current = 0;
        handlers.current[phase]?.();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => () => {
    stopReading();
    void ltRef.current?.stop();
  }, []);

  const begin = async () => {
    setStartError(null);
    const res = await fetch('/api/casper/attempts', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind, scenarioIds: scenarios.map((s) => s.id), recordMode: hasVideo && videoMode === 'speak' ? rec.mode : 'none' }),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string };
    if (!res.ok || !data.id) {
      setStartError('The test could not be started. Check your connection and try again.');
      return;
    }
    attemptRef.current = data.id;
    try {
      await document.documentElement.requestFullscreen?.();
    } catch {
      /* optional */
    }
    startScenario(0);
  };

  const leave = async () => {
    stopReading();
    tokenRef.current++;
    const p = phaseRef.current;
    phaseRef.current = 'finishing'; // stops timers and the end handlers below
    const durationS = Math.round((Date.now() - respStartRef.current) / 1000);
    if (p === 'resp') {
      const clip = videoMode === 'speak' ? await rec.stopClip() : null;
      const text = videoMode === 'speak' ? (ltRef.current ? await ltRef.current.stop() : '') : typedRef.current[0].trim();
      ltRef.current = null;
      answersRef.current.push({ text, durationS: Math.min(TIMING.video.answerS, durationS), clip: clip ? { blob: clip.blob, mime: clip.mime } : null });
    } else if (p === 'typed') {
      answersRef.current = typedRef.current.map((t) => ({ text: t.trim(), durationS: Math.min(TIMING.typed.answerS, durationS), clip: null }));
    }
    const partial = answersRef.current.length > 0 && p !== 'break';
    if (attemptRef.current && partial) saveScenario(index, answersRef.current);
    if (attemptRef.current && (partial || saved.done > 0 || index > 0)) return finishAll();
    rec.close();
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    router.push('/app/casper');
  };

  // ---------- screens ----------
  if (phase === 'intro') {
    const nVideo = scenarios.filter((s) => s.format === 'video').length;
    const nTyped = scenarios.length - nVideo;
    return (
      <Shell>
        <div className="max-w-[760px] mx-auto">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">{label}</p>
          <h1 className="text-[clamp(1.7rem,3vw,2.2rem)] font-bold text-navy mb-4">Before you begin</h1>
          <ul className="space-y-2 text-ink-soft text-[16px] mb-6 list-disc pl-5">
            {nVideo > 0 && <li>{nVideo} video-response scenario{nVideo === 1 ? '' : 's'}: the scene is read aloud, you get up to 30 seconds to reflect, then each of 2 questions has a 10-second countdown and 1 minute to answer on camera.</li>}
            {nTyped > 0 && <li>{nTyped} typed-response scenario{nTyped === 1 ? '' : 's'}: up to 30 seconds to reflect, then both questions appear together and you have 3 minutes 30 seconds to type both answers.</li>}
            {breaks.length > 0 && <li>Optional breaks: 10 minutes after the video section and 5 minutes after the fourth typed scenario. You can skip them.</li>}
            <li>Timers move on automatically and you cannot go back. Spelling is not marked, so write in plain, quick sentences.</li>
            <li>There is no single right answer. Show how you think: consider each person, get the facts, weigh options and say what you would actually do.</li>
            <li>This is independent practice in the Casper format, not the real test and not affiliated with Acuity Insights.</li>
          </ul>
          {hasVideo && (
            <>
              <fieldset className="mb-5">
                <legend className="font-semibold text-navy mb-2">Video answers</legend>
                <div className="flex flex-wrap gap-3">
                  <Choice checked={videoMode === 'speak'} onChange={() => setVideoMode('speak')} title="Speak on camera (recommended)" body={srSupported || serverTranscribe ? 'Recorded and transcribed for feedback, like the real test.' : 'Recorded. Live transcripts need Chrome or Edge, so AI feedback may be limited.'} />
                  <Choice checked={videoMode === 'type'} onChange={() => setVideoMode('type')} title="Type instead" body="For when you cannot speak aloud. The real test requires speaking." />
                </div>
              </fieldset>
              <label className="flex items-center gap-3 mb-8 text-ink-soft">
                <input type="checkbox" checked={readOn} onChange={(e) => setReadOn(e.target.checked)} className="w-5 h-5 accent-teal" />
                Read video scenes aloud (stands in for the video clip)
              </label>
            </>
          )}
          {startError && <p className="rounded-md p-3 mb-4 text-[14px]" style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}>{startError}</p>}
          <div className="flex flex-wrap gap-3">
            {hasVideo && videoMode === 'speak' ? (
              <button className="btn btn-teal btn-large" onClick={() => { setPhase('check'); void rec.open('video'); }}>Continue to camera check</button>
            ) : (
              <button className="btn btn-teal btn-large" onClick={() => void begin()}>Start</button>
            )}
            <Link className="btn btn-ghost btn-large" href="/app/casper">Back</Link>
          </div>
        </div>
      </Shell>
    );
  }

  if (phase === 'check') {
    const ready = rec.state === 'ready';
    return (
      <Shell>
        <div className="max-w-[900px] mx-auto">
          <h1 className="text-[clamp(1.7rem,3vw,2.2rem)] font-bold text-navy mb-2">Camera and microphone check</h1>
          <p className="text-ink-soft mb-6">Recordings are private to you, stored securely and deleted after 30 days.</p>
          <div className="inline-flex rounded-pill border border-line bg-surface p-1 mb-6" role="radiogroup" aria-label="Recording">
            {(['video', 'audio', 'none'] as RecordMode[]).map((m) => (
              <button key={m} role="radio" aria-checked={rec.mode === m} onClick={() => void rec.open(m)} className={`px-4 py-2 rounded-pill text-[14px] font-semibold min-h-[40px] ${rec.mode === m ? 'bg-navy text-white' : 'text-ink-soft'}`}>
                {m === 'video' ? 'Video and audio' : m === 'audio' ? 'Audio only' : 'No recording'}
              </button>
            ))}
          </div>
          <div className="grid md:grid-cols-[minmax(0,360px)_minmax(0,1fr)] gap-6 items-start">
            <div className="rounded-lg overflow-hidden bg-navy aspect-[4/3] grid place-items-center text-white/70">
              {rec.mode === 'video' && ready ? (
                <video ref={previewRef} muted playsInline autoPlay className="w-full h-full object-cover" style={{ transform: 'scaleX(-1)' }} />
              ) : (
                <span className="px-6 text-center">{rec.state === 'requesting' ? 'Waiting for permission…' : rec.mode === 'audio' ? 'Audio only' : rec.mode === 'none' ? 'Not recording' : 'Camera off'}</span>
              )}
            </div>
            <div>
              {rec.mode !== 'none' && (
                <>
                  <div className="text-[14px] font-semibold text-navy mb-1">Microphone level: say a few words</div>
                  <div className="h-3 rounded-pill bg-surface-cool border border-line overflow-hidden mb-4">
                    <div className="h-full bg-teal transition-[width] duration-75" style={{ width: `${Math.round(rec.level * 100)}%` }} />
                  </div>
                </>
              )}
              {rec.error && <p className="rounded-md p-3 mb-4 text-[14px]" style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}>{rec.error}</p>}
              {rec.mode === 'none' && !srSupported && <p className="rounded-md p-3 mb-4 text-[14px] bg-surface-cool text-ink-soft">Without a recording or a live transcript (Chrome or Edge), video answers cannot get feedback.</p>}
              {startError && <p className="rounded-md p-3 mb-4 text-[14px]" style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}>{startError}</p>}
              <button className="btn btn-teal btn-large" disabled={!ready} onClick={() => void begin()} style={!ready ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}>
                Start test
              </button>
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  if (phase === 'finishing') {
    return (
      <Shell>
        <div className="max-w-[520px] mx-auto text-center py-20">
          <div className="w-12 h-12 mx-auto mb-6 rounded-full border-4 border-teal-soft border-t-teal animate-spin" />
          <h1 className="text-[1.6rem] font-bold text-navy mb-2">Saving your answers</h1>
          <p className="text-ink-soft">{saved.done} of {scenarios.length} saved. Please keep this tab open.</p>
        </div>
      </Shell>
    );
  }

  if (phase === 'break') {
    const left = endAt ? Math.max(0, (endAt - now) / 1000) : 0;
    return (
      <Shell>
        <div className="max-w-[560px] mx-auto text-center py-16">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">Optional break</p>
          <div className="text-[3rem] font-extrabold font-mono text-navy mb-2">{fmt(left)}</div>
          <p className="text-ink-soft mb-6">Stretch, drink some water, rest your eyes. The next section starts automatically when the timer ends.</p>
          <button className="btn btn-teal btn-large" onClick={() => startScenario(index + 1)}>Skip break and continue</button>
        </div>
      </Shell>
    );
  }

  const total = phase === 'reflect' ? (sc.format === 'video' ? TIMING.video.reflectS : TIMING.typed.reflectS) : phase === 'countdown' ? TIMING.video.countdownS : phase === 'resp' ? TIMING.video.answerS : phase === 'typed' ? TIMING.typed.answerS : 1;
  const left = endAt ? Math.max(0, (endAt - now) / 1000) : total;
  const showQuestions = phase === 'countdown' || phase === 'resp' || phase === 'typed';
  const header = (
    <div className="flex items-center justify-between mb-4 gap-3">
      <span className="text-[14px] text-ink-muted">
        Scenario {index + 1} of {scenarios.length} · {sc.format === 'video' ? 'Video response' : 'Typed response'}
      </span>
      <div className="flex items-center gap-4">
        <span className={`font-mono text-[1.3rem] font-bold ${phase === 'typed' && left < 30 ? 'text-red' : 'text-navy'}`} aria-live="off">{phase === 'read' ? '—' : fmt(left)}</span>
        <button className="btn btn-ghost" onClick={() => void leave()}>Leave test</button>
      </div>
    </div>
  );
  const scene = (
    <div className="flex flex-col gap-3">
      {sc.role && <p className="text-[14px] font-semibold text-teal-deep">{sc.role}</p>}
      <h1 className="text-[clamp(1.3rem,2.2vw,1.7rem)] font-bold text-navy">{sc.title}</h1>
      <p className="text-[17px] leading-relaxed text-ink whitespace-pre-line">{sc.scene}</p>
    </div>
  );

  if (sc.format === 'typed') {
    return (
      <Shell>
        {header}
        <div className="rounded-xl border border-line bg-surface shadow-md p-[clamp(20px,3vw,40px)] flex flex-col gap-5">
          {scene}
          {phase === 'reflect' && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-ink-soft">Reflection time. The questions appear when you are ready.</span>
              <button className="btn btn-teal" onClick={startAnswering}>Show questions</button>
            </div>
          )}
          {showQuestions &&
            sc.questions.map((question, i) => (
              <label key={i} className="block">
                <span className="block text-[16px] font-semibold text-navy border-l-4 border-teal pl-3 mb-2">{i + 1}. {question}</span>
                <textarea
                  autoFocus={i === 0}
                  value={typed[i]}
                  spellCheck={false}
                  onPaste={(e) => e.preventDefault()}
                  onChange={(e) => setTyped((t) => (i === 0 ? [e.target.value, t[1]] : [t[0], e.target.value]))}
                  rows={6}
                  className="w-full rounded-md border-2 border-line focus:border-teal p-3 text-[16px] focus:outline-none"
                />
                <span className="text-[13px] text-ink-muted">{countWords(typed[i])} words</span>
              </label>
            ))}
          {phase === 'typed' && (
            <div>
              <button className="btn btn-navy" onClick={endTyped}>Submit and continue</button>
              <span className="ml-3 text-[13px] text-ink-muted">You cannot come back to this scenario.</span>
            </div>
          )}
        </div>
      </Shell>
    );
  }

  const words = videoMode === 'speak' ? countWords(live.text + ' ' + live.interim) : countWords(typed[0]);
  return (
    <Shell>
      {header}
      <div className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] rounded-xl overflow-hidden border border-line bg-surface shadow-md">
        <div className="p-[clamp(20px,3vw,40px)] flex flex-col gap-4">
          {scene}
          {showQuestions && <p className="text-[17px] font-semibold text-navy border-l-4 border-teal pl-4">Question {q + 1} of 2: {sc.questions[q]}</p>}
          {phase === 'resp' && videoMode === 'type' && (
            <textarea autoFocus value={typed[0]} spellCheck={false} onChange={(e) => setTyped([e.target.value, ''])} rows={6} className="w-full rounded-md border-2 border-teal p-3 text-[16px] focus:outline-none" />
          )}
          {phase === 'resp' && <p className="text-[13px] text-ink-muted">{words} words{videoMode === 'speak' && !srSupported && serverTranscribe ? ' · transcribed after the test' : ''}</p>}
        </div>
        <div className="bg-navy text-white p-[clamp(20px,3vw,36px)] flex flex-col items-center justify-center gap-5 min-h-[340px]">
          {rec.mode === 'video' && rec.state === 'ready' && videoMode === 'speak' && (
            <video ref={selfViewRef} muted playsInline autoPlay className="w-[200px] aspect-[4/3] object-cover rounded-md border-2 border-white/30" style={{ transform: 'scaleX(-1)' }} />
          )}
          <div className="text-center">
            <div className="text-[3rem] font-extrabold font-mono leading-none">{phase === 'read' ? '—' : fmt(left)}</div>
            <div className="text-[14px] text-white/80 mt-1">
              {phase === 'read' ? 'Playing scene' : phase === 'reflect' ? 'Reflection (optional)' : phase === 'countdown' ? 'Recording starts soon' : recording ? 'Recording' : 'Answer time'}
            </div>
          </div>
          <span className={`w-3 h-3 rounded-full ${recording ? 'bg-red animate-pulse' : 'bg-white/30'}`} aria-hidden />
          {phase === 'read' && <button className="btn" style={{ background: 'rgba(255,255,255,.12)', color: 'white' }} onClick={() => { stopReading(); go('reflect', TIMING.video.reflectS); }}>Skip scene</button>}
          {phase === 'reflect' && <button className="btn" style={{ background: 'rgba(255,255,255,.12)', color: 'white' }} onClick={startAnswering}>I am ready</button>}
          {phase === 'resp' && <button className="btn" style={{ background: 'rgba(255,255,255,.12)', color: 'white' }} onClick={() => void endResp()}>Finish answer</button>}
          {saved.failed > 0 && <p className="text-[13px] text-amber-soft text-center">{saved.failed} upload{saved.failed === 1 ? '' : 's'} failed. Other answers are still being saved.</p>}
        </div>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="fixed inset-0 z-[60] overflow-auto bg-paper"><div className="container-px py-8">{children}</div></div>;
}

function Choice({ checked, onChange, title, body }: { checked: boolean; onChange: () => void; title: string; body: string }) {
  return (
    <label className={`flex-1 min-w-[240px] cursor-pointer rounded-md border-2 p-4 ${checked ? 'border-teal bg-teal-soft' : 'border-line bg-surface'}`}>
      <input type="radio" className="sr-only" checked={checked} onChange={onChange} />
      <span className="block font-semibold text-navy">{title}</span>
      <span className="block text-[14px] text-ink-soft mt-1">{body}</span>
    </label>
  );
}
