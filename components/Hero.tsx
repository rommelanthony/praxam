import Link from 'next/link';

// Example dashboard shown in the hero. Labelled as an example: these are not
// real user numbers.
const subtests = [
  { code: 'VR', name: 'Verbal Reasoning', score: 640, prev: 600 },
  { code: 'DM', name: 'Decision Making', score: 710, prev: 690 },
  { code: 'QR', name: 'Quantitative Reasoning', score: 670, prev: 680 },
  { code: 'SJ', name: 'Situational Judgement', band: 'Band 2' },
];
const week = [1, 1, 1, 0, 1, 1, 1];

function HeroPanel() {
  return (
    <div className="panel shadow-lg overflow-hidden" aria-label="Example PracXAM dashboard">
      <div className="flex items-center justify-between px-5 py-3 border-b border-line bg-paper">
        <span className="eyebrow">Example dashboard</span>
        <span className="font-mono text-[12px] text-ink-muted"><span className="hidden sm:inline">UCAT · </span>41 days to go</span>
      </div>

      <div className="grid grid-cols-2 border-b border-line">
        <div className="p-5 border-r border-line">
          <div className="text-[12.5px] text-ink-muted mb-1">Last mock (est.)</div>
          <div className="num text-[2rem] font-semibold leading-none text-navy">2,020</div>
          <div className="num text-[12.5px] text-teal-deep mt-1.5">+50 vs previous</div>
        </div>
        <div className="p-5">
          <div className="text-[12.5px] text-ink-muted mb-1">Streak</div>
          <div className="num text-[2rem] font-semibold leading-none text-navy">12<span className="text-[15px] text-ink-muted font-normal"> days</span></div>
          <div className="flex gap-1 mt-2.5">
            {week.map((d, i) => (
              <span key={i} className={`w-4 h-4 rounded-[3px] ${d ? 'bg-teal' : 'bg-surface-cool border border-line'}`} />
            ))}
          </div>
        </div>
      </div>

      <ul className="px-5 pt-1 pb-2">
        {subtests.map((s) => {
          const pct = s.score ? ((s.score - 300) / 600) * 100 : 70;
          const delta = s.score && s.prev ? s.score - s.prev : null;
          return (
            <li key={s.code} className="grid grid-cols-[34px_1fr_64px] items-center gap-3 py-2.5 border-t border-line first:border-t-0">
              <span className="font-mono text-[12px] font-semibold text-ink-soft">{s.code}</span>
              <div>
                <div className="h-2 rounded-sm bg-surface-cool overflow-hidden">
                  <div className="h-full bg-navy" style={{ width: `${pct}%` }} />
                </div>
              </div>
              <span className="num text-right text-[13.5px] text-navy">
                {s.score ?? s.band}
                {delta !== null && (
                  <span className={`block text-[11px] ${delta >= 0 ? 'text-teal-deep' : 'text-red'}`}>
                    {delta >= 0 ? '+' : '−'}{Math.abs(delta)}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mx-5 mb-5 mt-1 rounded-md border border-line bg-paper p-3.5 flex items-start gap-3">
        <span className="mt-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider bg-mark text-navy px-1.5 py-0.5 rounded-sm">Next</span>
        <p className="text-[14px] leading-snug text-ink">
          QR · percentage change. <span className="text-ink-soft">58% accuracy over your last 24. Ten-question timed drill, about 7 min.</span>
        </p>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <header className="hero">
      <div className="container-px grid gap-12 lg:gap-16 items-center lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="eyebrow mb-4">Medicine and dentistry entry prep &nbsp;/&nbsp; UK, Australia, New Zealand</p>
          <p className="font-display text-[clamp(1.3rem,2.2vw,1.6rem)] font-semibold text-teal-deep mb-2">Train hard.</p>
          <h1 className="hero-title">
            Crush the exams.<br />
            Nail the interviews.<br />
            <span className="hl">Get the offer.</span>
          </h1>
          <p className="font-display italic text-[clamp(1.4rem,2.4vw,1.8rem)] text-navy -mt-2 mb-6">Become a doctor or dentist.</p>
          <p className="hero-sub">
            Build the skills the UCAT tests and practise on realistic questions sourced from past papers, with full mocks. Get ready
            for any interview question, with stations sourced from past interviews. Plan every application with a free planner that keeps you on track. Built for medicine and dentistry
            in Australia, New Zealand and the UK.
          </p>
          <div className="flex gap-3 flex-wrap items-center">
            <Link href="/sign-up" className="btn btn-navy btn-large">Start practising free</Link>
            <Link href="#sample" className="btn btn-outline btn-large">Try a question</Link>
          </div>
          <p className="mt-5 text-[13.5px] text-ink-muted">Free account, no card. Upgrade with a one-off pass only if you want more.</p>
        </div>
        <HeroPanel />
      </div>
    </header>
  );
}
