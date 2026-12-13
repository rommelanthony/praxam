// Skills hub: the three core-skill trainers. The app nav's "Skills" link lands here.
import Link from 'next/link';

export const metadata = { title: 'Skills trainers — PracXAM' };

const TRAINERS = [
  {
    href: '/app/training/speed-reading',
    tag: 'VR',
    title: 'Speed reading',
    body: 'Baseline test, pacer, chunking and scan modes, with words-per-minute tracking and a comprehension check.',
  },
  {
    href: '/app/training/verbal',
    tag: 'VR · DM',
    title: 'Verbal reasoning skills',
    body: 'True, False or Can’t Tell logic, strength words like "most" and "some", finding the evidence sentence fast, and inference.',
  },
  {
    href: '/app/training/quant',
    tag: 'QR · DM',
    title: 'Quantitative skills',
    body: 'Mental maths, percentages and ratios, estimation, data tables, rates and units, and calculator sprints.',
  },
];

export default function TrainingHub() {
  return (
    <div className="container-px py-12">
      <div className="mb-8 max-w-[68ch]">
        <p className="eyebrow mb-2">Skills</p>
        <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-semibold tracking-tight text-navy mb-2">Core skills trainers</h1>
        <p className="text-ink-soft text-[17px]">
          The skills underneath the scores. Each drill takes a minute or two, so they fit around full practice sets.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {TRAINERS.map((t) => (
          <Link key={t.href} href={t.href} className="panel p-6 flex flex-col hover:border-navy transition-colors">
            <span className="font-mono text-[12px] font-semibold uppercase tracking-wider text-teal-deep mb-3">{t.tag}</span>
            <h2 className="font-display text-[1.4rem] font-semibold text-navy mb-2">{t.title}</h2>
            <p className="text-[14.5px] text-ink-soft flex-grow">{t.body}</p>
            <span className="mt-4 text-[15px] font-semibold text-navy underline decoration-line-strong underline-offset-4">Open →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
