'use client';
// Homepage product demo: 46 s of real app screens with captions and an
// original music track. Browsers only autoplay muted video, so it starts
// muted and looping (captions carry the story) with a sound toggle.
// Music: Beethoven's Ode to Joy (public domain), arranged and synthesised in-house.
// Plays only while on screen; respects reduced-motion (no autoplay).
import { useEffect, useRef, useState } from 'react';

export default function DemoVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) {
      if (v.ended || v.currentTime > v.duration - 1) v.currentTime = 0;
      v.play().catch(() => {});
    }
  };
  const togglePlay = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <section className="pb-16 md:pb-24" aria-labelledby="demo-title">
      <div className="container-px">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="section-eyebrow">See it in action</p>
            <h2 id="demo-title" className="section-title">What practising on PracXAM looks like.</h2>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-line bg-surface shadow-md">
          <video
            ref={ref}
            className="block w-full h-auto aspect-video"
            src="/video/pracxam-demo.mp4"
            poster="/video/pracxam-demo-poster.jpg"
            muted
            loop
            playsInline
            preload="metadata"
            onPlay={() => setPaused(false)}
            onPause={() => setPaused(true)}
            onClick={togglePlay}
            aria-label="PracXAM demo: a UCAT practice question with its explanation, a timed question with the calculator, mock exam results, MMI interview feedback and the Pathway Planner."
          />
          <div className="absolute right-3 bottom-3 flex gap-2">
            <button type="button" onClick={togglePlay} className="btn bg-white/90 border border-line text-navy text-[13px] px-3 py-1.5 backdrop-blur" aria-label={paused ? 'Play demo video' : 'Pause demo video'}>
              {paused ? '▶ Play' : '❚❚ Pause'}
            </button>
            <button type="button" onClick={toggleSound} className="btn bg-navy text-white text-[13px] px-3 py-1.5" aria-pressed={!muted}>
              {muted ? '🔊 Sound on' : '🔇 Sound off'}
            </button>
          </div>
        </div>
        <p className="mt-3 text-[13px] text-ink-muted">Real screens from the app, with sample answers. Music: Beethoven’s Ode to Joy, our own arrangement.</p>
      </div>
    </section>
  );
}
